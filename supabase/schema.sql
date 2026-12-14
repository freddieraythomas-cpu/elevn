-- ELEVN — Supabase schema with Row Level Security (users can only touch their own rows)
create extension if not exists vector;

create table profiles (
  user_id uuid primary key references auth.users on delete cascade,
  preferred_name text, age_group text check (age_group in ('u13','13-15','16-17','18+')),
  playing_level text, primary_position text, secondary_position text, preferred_foot text,
  experience int, goals text[], training_frequency text, equipment text[], environment text,
  height_cm numeric, weight_kg numeric, support_prefs text[],
  parent_consent jsonb, ai_memory_consent boolean default false,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- Generic per-user record tables. client_id lets offline-created rows sync idempotently.
do $$ declare t text; begin
  foreach t in array array['training_sessions','match_records','progress_records','nutrition_entries','recovery_entries','goals','journals','ai_conversations','notifications'] loop
    execute format('create table %I (id bigint generated always as identity primary key, client_id text unique not null, user_id uuid not null references auth.users on delete cascade, kind text, payload jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now())', t);
    execute format('create index on %I (user_id)', t);
    execute format('alter table %I enable row level security', t);
    execute format('create policy "own rows select" on %I for select using (auth.uid() = user_id)', t);
    execute format('create policy "own rows insert" on %I for insert with check (auth.uid() = user_id)', t);
    execute format('create policy "own rows update" on %I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    execute format('create policy "own rows delete" on %I for delete using (auth.uid() = user_id)', t);
  end loop; end $$;

alter table profiles enable row level security;
create policy "own profile" on profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Shared, read-only reference content
create table training_drills (id text primary key, data jsonb not null, updated_at timestamptz default now());
create table research_documents (
  id text primary key, title text not null, authors text not null, year int, venue text, evidence_type text,
  tags text[], summary text not null, url text, content text, embedding vector(1024), approved boolean default false
);
alter table training_drills enable row level security;
alter table research_documents enable row level security;
create policy "public read drills" on training_drills for select using (true);
create policy "read approved research" on research_documents for select using (approved);
-- No insert/update policies: only the service role (admin tooling) can change reference content.

-- Vector search for RAG (called from the advice edge function)
create or replace function match_research(query_embedding vector(1024), match_count int default 4)
returns setof research_documents language sql stable as $$
  select * from research_documents where approved order by embedding <=> query_embedding limit match_count $$;

-- Account deletion: auth.users cascade removes every user row above.

-- FA Full-Time page cache (written only by the 'fulltime' edge function via the service role; no client access)
create table fulltime_cache (url text primary key, data jsonb not null, fetched_at timestamptz not null default now());
alter table fulltime_cache enable row level security;

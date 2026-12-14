// ===== App configuration — change branding and services here =====
window.APP = {
  brand: { name: 'ELEVN', tagline: 'Football development, measured.', accent: '#C6FF00' },
  // Demo mode: all data is stored on this device only (localStorage). No server is contacted.
  demoMode: true,
  // Supabase: only the PUBLIC anon key belongs here. Never put secret/service keys in frontend code.
  supabase: { url: '', anonKey: '' },
  // URL of the deployed Supabase Edge Function "advice" (see /supabase/functions/advice). Empty = offline research engine.
  adviceEndpoint: '',
  // URL of the deployed Supabase Edge Function "fulltime" (reads a pasted FA Full-Time page). Empty = sample team only.
  fulltimeEndpoint: '',
  storagePrefix: 'elevn_v1_',
  version: '0.1.0'
};

# ELEVN — football player development app

Working brand name **ELEVN** (two slanted bars = "11" inside a hexagon). Change the name, tagline and accent colour in `www/js/config.js`; the logo lives in `U.logo()` (`www/js/ui.js`) and `www/assets/icon.svg`.

## Run it
- **Quickest:** open `www/index.html` in a browser. Everything works offline in demo mode.
- **Local server (for service worker/PWA):** `npm run serve` → http://localhost:8080
- Tap **Explore with sample data** after onboarding to see populated charts. Sample rows are flagged `sample: true`, labelled in the UI, and removable in Settings.

## What's built
| Area | Highlights |
|---|---|
| Brand & design system | Charcoal/lime tokens, cards, buttons, inputs, sliders, chips, switches, rings, SVG line/bar/radar charts, 40+ icons, transitions, reduced-motion & large-text modes |
| Navigation | 7-tab bottom bar on mobile, sidebar ≥900px, hash router, Android back button |
| Auth & onboarding | Splash, welcome, register, login, under-13 parental consent, 7-step onboarding (optional steps skippable, no diagnosis ever required), personalised plan |
| Home | Greeting, activity level, daily message, weekly stats, readiness, today's plan, highlights, targets — all from stored data |
| Progress | Self-ratings for 21 skills (clearly labelled subjective), 9 objective tests with PBs, weekly/monthly/yearly charts, first-vs-latest, strengths/work-ons, targets, timeline, 11 achievements |
| Matches | Position-aware logging (GK vs outfield), reflection, history, form chart, edit/delete |
| Training | Recommendations (position, goals, level, equipment, history, readiness), 10 position programmes, searchable/filterable library, session builder, session logging |
| **2D animations** | Canvas engine (`js/anim.js`) driven by data; 14 drills each with its own sequence. Play/pause, replay, ½× & ¼× speed, step forward/back, scrubbable timeline, captions, legend |
| Nutrition | Diary by meal, edit/delete, 32 USDA reference foods, live Open Food Facts search, custom foods, water, adjustable targets, meal plans. No deficits for under-18s; low-target warning |
| Recovery | <1-minute check-in, pain reporting with red-flag escalation (never diagnoses), readiness guide, sleep/fatigue/soreness trends, weekly load (session-RPE), rest-day suggestions, education with sources |
| Advice | Safety screening (crisis, safeguarding, eating, medical → UK helplines), 14 topics, retrieval over an approved library of 23 real sources, response split into "General suggestions" vs "What the research says", sources with evidence type, follow-ups, memory only with consent |
| Mindset | Daily message, weekly challenge, goals and milestones, confidence/pre-match/post-match/weekly journals, streak, motivation history |
| Notifications | 6 reminder types, times, quiet hours; Capacitor Local Notifications on Android |
| Privacy | Consent toggles, JSON export, full deletion, data-minimised profile, no ads/social |

## v2 additions
- **For You feed** (`js/pages/feed.js`): vertical swipe feed mixing original animated drill clips (offline), research tip cards and curated coaching videos played through YouTube's official embed player (creators keep all rights; players can add their own YouTube links). Personalised by position and goals; save clips with the heart.
- **Sound & haptics** (`js/sfx.js`): real produced sound effects from SFX Kit by Wyzowl (CC0, `www/assets/sfx`, credits included): taps, navigation, toggles, success, personal-best fanfare with confetti, 3-2-1 countdown and timer in live sessions, breathing cues. Capacitor Haptics on Android. Switch off in Settings.
- **Live training session**, **shareable player card** (self-rated), **guided pre-match breathing**, **smart insights** on Home.
- **Blender renders**: hero, wide and cones images (`www/assets/img`), and the 3D app icon. Icon/splash sources for Android are in `/assets` — run `npm run assets` to generate every Android size.

## Architecture
```
www/
  index.html, css/styles.css, manifest.json, sw.js, assets/icon.svg
  js/config.js        brand + service config (public keys only)
  js/ui.js            components, icons, charts
  js/store.js         data layer (localStorage) + Supabase sync adapter
  js/calc.js          load, readiness, levels, achievements, recommendations, sample data
  js/anim.js          reusable drill animation engine
  js/ai.js            safety → topic detection → retrieval → grounded response
  js/data/*.js        drills, research library, positions/skills/tests/foods/guidance
  js/pages/*.js       core (auth/home/profile/settings/privacy), progress, training, wellbeing, advice
supabase/schema.sql             tables + row-level security
supabase/functions/advice/      server-side LLM (keeps API key secret)
```
No build step: plain scripts so it runs from `file://` and inside Capacitor unchanged.

### Adding a drill
Add an object to `DRILLS` in `js/data/drills.js`. The `anim` block is pure data: entities `[id, team, x, y, label]` (pitch is 0–100 wide, goal line at y=0), and steps with `mv` (movements), `b` (ball to a player or a point; `k: 'shot'|'cross'`), `own`, `reset` and `scan`. No engine changes needed.

## Connecting real services (currently demo mode)
1. **Supabase:** create a project, run `supabase/schema.sql`, add `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>` before `config.js`, put your URL and **anon** key in `config.js`, set `demoMode: false`, then swap the local register/login in `js/pages/core.js` for `supabase.auth.signUp` / `signInWithPassword`. RLS ensures each user only sees their own rows.
2. **Live AI advice:** load the research library into `research_documents` (set `approved = true`, optionally add embeddings), then `supabase functions deploy advice` and `supabase secrets set ANTHROPIC_API_KEY=...`. Put the function URL in `APP.adviceEndpoint`. The key never touches the app; if the function fails the app falls back to the offline engine.
3. **My team (FA Full-Time):** run the updated `schema.sql`, then `supabase functions deploy fulltime` and put its URL in `APP.fulltimeEndpoint`. Players paste their team's Full-Time link (no login). The function only accepts `fulltime.thefa.com` team/table/fixture/result pages, fetches just the pasted pages, caches each for 3 hours and returns team-level data only (no player names). The parser finds tables by their column headers; Full-Time layouts vary between leagues, so test it on a few real leagues before launch. The FA restricts bulk access to Full-Time data, so don't add search or crawling — and check the FA's terms or ask FA Grassroots Technology before going live.
4. **Parental consent:** in production send a verification email to the parent before activating under-13 accounts (currently recorded locally).

## Android (APK / AAB)
```bash
npm install
npx cap add android
npm run assets          # generates icons/splash from assets (place a 1024px icon.png + splash.png in /assets first)
npx cap sync android
npx cap open android    # Android Studio → Build → Generate Signed Bundle / APK
```
Status bar colour, splash, back button and local notifications are already wired in `js/app.js`. Add `<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>` (Android 13+) and `SCHEDULE_EXACT_ALARM` if you need exact reminder times.

## Testing done
Automated headless run (Chromium, 390×844 and 1280×800): registration → onboarding → sample data → all 38 routes rendered with zero console errors; drill playback, advice conversation + follow-up, recovery check-in, food search + add verified.

## Honest limitations
- Demo mode stores data on-device only; auth is local until Supabase is connected.
- The offline advice engine is retrieval + curated guidance, not a generative model. Research summaries are cautious paraphrases; the links open a Google Scholar search for each exact title. Have a qualified professional review content before launch.
- Food values are approximate USDA reference values; Open Food Facts is crowd-sourced.
- Readiness and load metrics are self-reported guides, not medical measurements. Seek legal review of the UK GDPR / Children's Code position before launch.

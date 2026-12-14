// ===== Auth, onboarding, home, profile, settings, notifications, privacy =====
(function () {
  const { esc, ic, hdr, card, stat, ring, bar, empty, logo, toast, modal, close, today, fmt, fld, opt, chips, badge, arr } = U;
  const toastGo = (m, h) => { toast(m); App.go(h); };

  // ---------- Welcome / register / login / parental consent ----------
  PAGES.register = () => `<div class="auth"><div class="auth-in left">${hdr('Create account', { back: '#/welcome' })}
    <form data-form="register" class="stack">${fld('Email', '<input name="email" type="email" required autocomplete="email">')}${fld('Password', '<input name="password" type="password" minlength="8" required autocomplete="new-password">', 'At least 8 characters')}
    ${fld('Age group', `<select name="ageBand" required><option value="">Choose…</option>${opt(AGE)}</select>`, 'Players under 13 need a parent or guardian\'s consent.')}
    <label class="check"><input type="checkbox" name="terms" required><span>I've read how ${esc(APP.brand.name)} uses my data <button type="button" class="linkbtn" data-act="privacyInfo">(privacy summary)</button></span></label>
    <button class="btn full">Continue</button></form>
    ${APP.demoMode ? '<p class="fine">Demo mode: account details are stored only on this device. Connect Supabase Auth for real accounts (see README).</p>' : ''}</div></div>`;
  FORMS.register = async d => {
    if (S.get('account') && !d._ok) return U.ask('An account already exists on this device. Replace it and erase its data?', () => { S.wipe(); FORMS.register({ ...d, _ok: 1 }); }, 'Replace');
    S.set('account', { email: d.email.trim().toLowerCase(), hash: await U.hash(d.email.trim().toLowerCase() + ':' + d.password), ageBand: d.ageBand, created: Date.now(), parentConsent: null, mode: APP.demoMode ? 'demo-local' : 'supabase' });
    S.set('session', { at: Date.now() });
    S.set('settings', defaultSettings(d.ageBand));
    App.go(d.ageBand === 'u13' ? '#/consent' : '#/onboarding');
  };
  function defaultSettings(age) { const minor = age !== '18+'; return { aiMemory: false, notif: { training: { on: true, time: '17:00' }, checkin: { on: true, time: '08:30' }, hydration: { on: false, time: '12:00' }, goals: { on: false, time: '19:00' }, weekly: { on: true, time: '18:00' }, schedule: { on: false, time: '09:00' } }, quiet: ['21:30', '07:30'], minorDefaults: minor }; }
  PAGES.login = () => `<div class="auth"><div class="auth-in left">${hdr('Log in', { back: '#/welcome' })}
    <form data-form="login" class="stack">${fld('Email', '<input name="email" type="email" required autocomplete="email">')}${fld('Password', '<input name="password" type="password" required autocomplete="current-password">')}<button class="btn full">Log in</button></form>
    <p class="fine">Forgot your password? In demo mode accounts are local — you can reset by creating a new account (this erases local data).</p></div></div>`;
  FORMS.login = async d => {
    const a = S.get('account'); if (!a) return toast('No account on this device yet');
    if (a.email !== d.email.trim().toLowerCase() || a.hash !== await U.hash(d.email.trim().toLowerCase() + ':' + d.password)) return toast('Email or password not recognised');
    S.set('session', { at: Date.now() }); App.go('#/home');
  };
  PAGES.consent = () => `<div class="auth"><div class="auth-in left">${hdr('Parent or guardian consent', { kicker: 'Required for under-13s' })}
    <p class="muted">Under UK GDPR, players under 13 need a parent or guardian to agree before we store their information. Please hand the device to your parent or guardian.</p>
    <form data-form="consent" class="stack">${fld('Parent / guardian name', '<input name="pname" required>')}${fld('Parent / guardian email', '<input name="pemail" type="email" required>')}
    <label class="check"><input type="checkbox" name="ok" required><span>I am this player's parent or guardian and I consent to ${esc(APP.brand.name)} storing their football, recovery and nutrition logs. I understand I can export or delete them at any time.</span></label>
    <button class="btn full">Give consent</button></form><p class="fine">${APP.demoMode ? 'Demo mode: consent is recorded on this device. In production a verification email is sent to the parent before the account is activated.' : ''}</p></div></div>`;
  FORMS.consent = d => { const a = S.get('account'); a.parentConsent = { name: d.pname, email: d.pemail, date: today(), verified: false }; S.set('account', a); App.go('#/onboarding'); };
  ACT.privacyInfo = () => modal(`<h2>Your data, in plain English</h2><ul class="plain"><li>We only ask for what we need. Physical info, accessibility needs and diagnoses are never required.</li><li>${APP.demoMode ? 'In this demo everything stays on your device.' : 'Data is stored securely and only you can access it.'}</li><li>No adverts. No public profiles. Wellbeing and journal entries are never shared.</li><li>Advice conversations are only remembered if you switch that on.</li><li>You can export or delete all your data at any time in Profile → Privacy.</li><li>This app does not replace doctors, psychologists or qualified coaches.</li></ul>`);

  // ---------- Onboarding ----------
  const OB = [
    { t: 'What should we call you?', f: p => fld('Preferred name', `<input name="name" required maxlength="30" value="${esc(p.name || '')}" autocomplete="given-name">`) + fld('Age group', `<select name="ageGroup">${opt(AGE, p.ageGroup || S.get('account', {}).ageBand)}</select>`, 'Used to tailor training load, nutrition guidance and privacy defaults.') },
    { t: 'Your football', f: p => fld('Playing level', `<select name="level">${opt(LEVELS, p.level || 'grassroots')}</select>`) + fld('Years playing', `<select name="experience">${opt([['1', 'Under 2 years'], ['3', '2–4 years'], ['6', '5–8 years'], ['10', '9+ years']], p.experience || '3')}</select>`) },
    { t: 'Where do you play?', f: p => fld('Primary position', `<select name="pos1" required>${opt(POSITIONS.map(x => [x.id, x.name]), p.pos1 || 'cm')}</select>`) + fld('Secondary position', `<select name="pos2"><option value="">None</option>${opt(POSITIONS.map(x => [x.id, x.name]), p.pos2)}</select>`) + `<div class="fld"><span>Preferred foot</span>${chips('foot', [['right', 'Right'], ['left', 'Left'], ['both', 'Both']], [p.foot || 'right'], 'radio')}</div>` },
    { t: 'What do you want to improve?', multi: ['goals'], f: p => `<div class="fld"><span>Pick up to four</span>${chips('goals', GOALS, p.goals || [])}</div>` + fld('How often do you train?', `<select name="freq">${opt([['1-2', '1–2 times a week'], ['3-4', '3–4 times a week'], ['5+', '5+ times a week']], p.freq || '3-4')}</select>`) },
    { t: 'What can you train with?', multi: ['equipment'], f: p => `<div class="fld"><span>Equipment</span>${chips('equipment', EQUIP, p.equipment || ['ball'])}</div><div class="fld"><span>Usual training space</span>${chips('env', [['garden', 'Garden'], ['park', 'Park'], ['pitch', 'Club pitch'], ['indoor', 'Indoor / gym']], [p.env || 'park'], 'radio')}</div>` },
    { t: 'Physical info', opt: true, f: p => `<p class="muted">Optional. Only used to estimate nutrition guidance. Never shown publicly.</p>${fld('Height (cm)', `<input name="height" type="number" min="100" max="230" value="${esc(p.height || '')}" inputmode="numeric">`)}${fld('Weight (kg)', `<input name="weight" type="number" min="20" max="150" step="0.1" value="${esc(p.weight || '')}" inputmode="decimal">`)}` },
    { t: 'How can we support you?', opt: true, multi: ['support'], f: p => `<p class="muted">Optional. You never need to tell us about a diagnosis to use any feature.</p>${chips('support', [['bigText', 'Larger text'], ['reduceMotion', 'Reduced motion'], ['simple', 'Simpler, shorter instructions'], ['chunks', 'Short training blocks'], ['visual', 'Visual demos first']], p.support || [])}` }
  ];
  PAGES.onboarding = parts => {
    if (parts[0] === 'done') return obDone();
    const i = Math.min(+parts[0] || 0, OB.length - 1), st = OB[i], p = S.mem.ob || S.get('profile', {}) || {};
    return `<div class="auth"><div class="auth-in left"><div class="ob-top">${logo(28)}<span>Step ${i + 1} of ${OB.length}</span></div>${bar((i + 1) / OB.length)}
      <h1 class="ob-t">${esc(st.t)}</h1><form data-form="ob" data-step="${i}" class="stack">${st.f(p)}
      <div class="row">${i ? `<a class="btn ghost" href="#/onboarding/${i - 1}">Back</a>` : ''}${st.opt ? `<button type="button" class="btn ghost" data-act="obSkip" data-step="${i}">Skip</button>` : ''}<button class="btn grow">${i === OB.length - 1 ? 'Finish' : 'Next'}</button></div></form></div></div>`;
  };
  const obNext = i => { if (i >= OB.length - 1) { const p = { ...S.get('profile', {}), ...S.mem.ob, onboarded: true }; S.set('profile', p); applyA11y(); App.go('#/onboarding/done'); } else App.go('#/onboarding/' + (i + 1)); };
  FORMS.ob = (d, f) => { const i = +f.dataset.step; (OB[i].multi || []).forEach(k => d[k] = arr(d[k])); if (d.goals && d.goals.length > 4) return toast('Pick up to four goals'); S.mem.ob = { ...(S.mem.ob || S.get('profile', {}) || {}), ...d }; obNext(i); };
  ACT.obSkip = el => obNext(+el.dataset.step);
  function obDone() {
    const p = S.get('profile', {}), rec = C.recommend(3), pos = POSITIONS.find(x => x.id === p.pos1);
    return `<div class="auth"><div class="auth-in left">${logo(40)}<h1 class="ob-t">You're set, ${esc(p.name)}.</h1><p class="muted">Here's where we'll start, based on your answers.</p>
      ${card(`<ul class="plain"><li><b>Focus areas for ${esc(pos?.name || 'your position')}:</b> ${esc((pos?.focus || []).slice(0, 4).join(', '))}</li><li><b>Weekly aim:</b> ${C.freqN(p.freq)} sessions, plus at least one full rest day</li><li><b>Recovery:</b> a 30-second daily check-in helps us tailor your plan</li>${p.ageGroup !== '18+' ? '<li><b>Nutrition:</b> the focus is on fuelling growth and training — never dieting</li>' : ''}</ul>`, { title: 'Your plan' })}
      ${card(rec.map(r => drillRow(r.d, r.why)).join(''), { title: 'Recommended drills' })}
      <a class="btn full" href="#/home">Go to my dashboard</a><button class="btn ghost full" data-act="loadSample">Explore with sample data</button></div></div>`;
  }
  window.drillRow = (d, why) => `<a class="row-item" href="#/drill/${d.id}"><span class="ri-ic">${ic(d.cat === 'Physical' ? 'flame' : d.cat === 'Goalkeeping' ? 'shield' : 'cone')}</span><span class="ri-b"><b>${esc(d.name)}</b><small>${d.dur} min · ${'●'.repeat(d.diff)}${'○'.repeat(3 - d.diff)} · ${esc(d.cat)}${why && why.length ? ' · for ' + esc(why.slice(0, 2).join(' & ')) : ''}</small></span>${ic('next', 16)}</a>`;
  ACT.loadSample = () => { if (S.hasSample()) return toast('Sample data is already loaded'); C.loadSample(); toastGo('Sample data loaded — remove it any time in Settings', '#/home'); App.render(); };

  window.targetRow = t => {
    const test = TESTS.find(x => x.id === t.metric), l = S.list('tests').filter(x => x.test === t.metric).sort((a, b) => a.date.localeCompare(b.date)), first = l[0]?.value, last = l[l.length - 1]?.value;
    const pct = first == null ? 0 : test?.lower ? (first - last) / Math.max(.0001, first - t.target) : (last - first) / Math.max(.0001, t.target - first);
    return `<div class="tg"><div class="row sb"><b>${esc(test ? test.name : t.metric)}</b><small class="muted">target ${t.target}${esc(test?.unit || '')}${t.by ? ' by ' + fmt(t.by) : ''}</small></div>${bar(last != null && (test?.lower ? last <= t.target : last >= t.target) ? 1 : pct)}<small class="muted">${last != null ? `Latest ${last}${esc(test?.unit || '')}` : 'No results yet'}</small></div>`;
  };

  // ---------- Profile ----------
  PAGES.profile = parts => {
    if (parts[0] === 'edit') return profileEdit();
    const p = S.get('profile', {}), a = S.get('account', {}), st = C.stats(), lv = C.level();
    return `${hdr('Profile')}<section class="card prof"><div class="avatar lg">${esc((p.name || '?')[0].toUpperCase())}</div><div><h2>${esc(p.name)}</h2><p class="muted">${posName(p.pos1)}${p.pos2 ? ' / ' + posName(p.pos2) : ''} · ${esc((LEVELS.find(l => l[0] === p.level) || [])[1] || '')}</p><span class="badge acc">Level ${lv.n} · ${esc(lv.name)}</span></div></section>
    <div class="grid4">${stat('Sessions', st.sessions)}${stat('Matches', st.matches)}${stat('Check-ins', st.checkins)}${stat('Streak', st.streak, 'days')}</div>
    ${card(`<dl class="dl"><dt>Age group</dt><dd>${esc((AGE.find(x => x[0] === p.ageGroup) || [])[1] || '—')}</dd><dt>Preferred foot</dt><dd>${esc(p.foot || '—')}</dd><dt>Goals</dt><dd>${esc(arr(p.goals).map(g => (GOALS.find(x => x[0] === g) || [])[1]).join(', ') || '—')}</dd><dt>Training</dt><dd>${esc(p.freq || '—')} per week</dd><dt>Equipment</dt><dd>${esc(arr(p.equipment).map(e => (EQUIP.find(x => x[0] === e) || [])[1]).join(', ') || '—')}</dd></dl><a class="btn ghost sm" href="#/profile/edit">${ic('pen', 16)} Edit profile</a>`, { title: 'Player details' })}
    ${card([['cog', 'Settings', '#/settings'], ['bell', 'Notifications', '#/notifications'], ['lock', 'Privacy & data', '#/privacy'], ['trophy', 'Achievements & timeline', '#/progress/timeline'], ['book', 'Research library', '#/advice/library']].map(([i, t, h]) => `<a class="row-item" href="${h}"><span class="ri-ic">${ic(i)}</span><span class="ri-b"><b>${t}</b></span>${ic('next', 16)}</a>`).join(''))}
    <button class="btn ghost full" data-act="logout">Log out</button><p class="fine">${esc(a.email || '')} · ${esc(DB.status())}</p>`;
  };
  function profileEdit() {
    const p = S.get('profile', {});
    return `${hdr('Edit profile', { back: '#/profile' })}<form data-form="profileEdit" class="stack card">${OB.map(s => `<h3>${esc(s.t)}</h3>${s.f(p)}`).join('')}<button class="btn full">Save changes</button></form>`;
  }
  FORMS.profileEdit = d => { ['goals', 'equipment', 'support'].forEach(k => d[k] = arr(d[k])); S.set('profile', { ...S.get('profile', {}), ...d }); applyA11y(); toastGo('Profile saved', '#/profile'); };
  ACT.logout = () => { S.set('session', null); App.go('#/welcome'); };

  // ---------- Settings ----------
  PAGES.settings = () => {
    const p = S.get('profile', {}), sup = arr(p.support);
    return `${hdr('Settings', { back: '#/profile' })}
    ${card(`<form data-form="a11y" class="stack">${chips('support', [['bigText', 'Larger text'], ['reduceMotion', 'Reduced motion'], ['simple', 'Simpler, shorter instructions'], ['chunks', 'Short training blocks'], ['visual', 'Visual demos first']], sup)}<button class="btn sm">Save</button></form>`, { title: 'Display & support' })}
    ${card(`<form data-form="fx" class="stack"><label class="switch"><input type="checkbox" name="sound" ${S.get('settings', {}).sound !== false ? 'checked' : ''}><i></i><span>Sound effects</span></label><label class="switch"><input type="checkbox" name="haptics" ${S.get('settings', {}).haptics !== false ? 'checked' : ''}><i></i><span>Vibration (haptics)</span></label><button class="btn sm">Save</button></form>`, { title: 'Sound & feel' })}
    ${card(`<p class="small muted">Adjust daily nutrition targets.</p><a class="btn ghost sm" href="#/nutrition/targets">Nutrition targets</a>`, { title: 'Nutrition' })}
    ${card(`<p class="small">${S.hasSample() ? 'Sample data is loaded and marked as sample. Your own entries are kept separately.' : 'Load realistic example data to explore the app. It is clearly marked and can be removed at any time.'}</p>${S.hasSample() ? '<button class="btn ghost sm" data-act="clearSample">Remove sample data</button>' : '<button class="btn ghost sm" data-act="loadSample">Load sample data</button>'}`, { title: 'Sample data' })}
    ${card(`<dl class="dl"><dt>Version</dt><dd>${APP.version}</dd><dt>Storage</dt><dd>${esc(DB.status())}</dd><dt>Advice engine</dt><dd>${APP.adviceEndpoint ? 'Live (secure server)' : 'Offline research engine (demo)'}</dd></dl>`, { title: 'About' })}`;
  };
  FORMS.fx = d => { const s = S.get('settings', {}); s.sound = !!d.sound; s.haptics = !!d.haptics; S.set('settings', s); toast('Saved'); };
  FORMS.a11y = d => { S.set('profile', { ...S.get('profile', {}), support: arr(d.support) }); applyA11y(); toast('Saved'); };
  ACT.clearSample = () => { S.clearSample(); toast('Sample data removed'); App.render(); };
  window.applyA11y = () => { const s = arr(S.get('profile', {})?.support); document.body.classList.toggle('big-text', s.includes('bigText')); document.body.classList.toggle('reduce-motion', s.includes('reduceMotion')); };

  // ---------- Notifications ----------
  const NT = [['training', 'Training reminders'], ['checkin', 'Recovery check-in'], ['hydration', 'Hydration reminder'], ['goals', 'Personal goals'], ['weekly', 'Weekly reflection (Sundays)'], ['schedule', 'Training schedule updates']];
  PAGES.notifications = () => {
    const s = S.get('settings', {}), n = s.notif || {}, perm = 'Notification' in window ? Notification.permission : 'unsupported';
    return `${hdr('Notifications', { back: '#/profile' })}<form data-form="notif" class="stack">
    ${card(NT.map(([k, l]) => `<div class="nrow"><label class="switch"><input type="checkbox" name="${k}_on" ${n[k]?.on ? 'checked' : ''}><i></i><span>${l}</span></label><input type="time" name="${k}_time" value="${esc(n[k]?.time || '09:00')}"></div>`).join(''), { title: 'Reminders' })}
    ${card(`<div class="row">${fld('Quiet from', `<input type="time" name="q0" value="${esc((s.quiet || [])[0] || '21:30')}">`)}${fld('until', `<input type="time" name="q1" value="${esc((s.quiet || [])[1] || '07:30')}">`)}</div><p class="small muted">Max one reminder of each type per day. Nothing is sent during quiet hours.</p>`, { title: 'Quiet hours' })}
    <button class="btn full">Save</button></form>
    ${card(`<p class="small">Device permission: <b>${perm}</b></p>${perm === 'default' ? '<button class="btn ghost sm" data-act="askNotif">Allow notifications</button>' : ''}<p class="small muted">${window.Capacitor ? 'Reminders are scheduled on your phone, so they arrive even when the app is closed.' : 'Reminders appear inside ELEVN while the app is open.'}</p>`, { title: 'Permission' })}`;
  };
  FORMS.notif = d => { const s = S.get('settings', {}); s.notif = {}; NT.forEach(([k]) => s.notif[k] = { on: !!d[k + '_on'], time: d[k + '_time'] }); s.quiet = [d.q0, d.q1]; S.set('settings', s); Notif.schedule(); toast('Notification settings saved'); };
  ACT.askNotif = async () => { try { await Notification.requestPermission(); } catch (e) { } App.render(); };

  // ---------- Privacy ----------
  PAGES.privacy = () => {
    const s = S.get('settings', {}), a = S.get('account', {});
    return `${hdr('Privacy & data', { back: '#/profile' })}
    ${card(`<form data-form="consents" class="stack"><label class="switch"><input type="checkbox" name="aiMemory" ${s.aiMemory ? 'checked' : ''}><i></i><span>Remember advice conversations on this device</span></label><p class="small muted">Off: conversations disappear when you close the app. On: they're saved so you can continue them. ${s.minorDefaults ? 'Off by default for under-18s.' : ''}</p><button class="btn sm">Save</button></form>`, { title: 'Consent' })}
    ${card(`<ul class="plain small"><li>Journal entries, check-ins and advice chats are private and never shown publicly.</li><li>No advertising, no social feed, no public profiles.</li><li>We don't require any diagnosis or medical information.</li><li>Your rights under UK GDPR: access, correction, deletion, portability and objection.</li>${a.parentConsent ? `<li>Parental consent given by ${esc(a.parentConsent.name)} on ${fmt(a.parentConsent.date)}.</li>` : ''}</ul>`, { title: 'How your data is handled' })}
    ${card(`<button class="btn ghost full" data-act="exportData">${ic('download', 16)} Export all my data (JSON)</button><button class="btn danger full" data-act="deleteAcct">${ic('trash', 16)} Delete account and all data</button>`, { title: 'Your data' })}`;
  };
  ACT.copyExp = async () => { try { await navigator.clipboard.writeText(document.getElementById('exp').value); toast('Copied'); } catch (e) { document.getElementById('exp').select(); toast('Select all and copy'); } };
  FORMS.consents = d => { const s = S.get('settings', {}); s.aiMemory = !!d.aiMemory; if (!s.aiMemory) S.set('chats', []); S.set('settings', s); toast(s.aiMemory ? 'Conversations will be saved on this device' : 'Saved conversations removed'); };
  ACT.exportData = () => window.HOSTED ? U.modal(`<h2>Your data</h2><p class="small muted">Downloads aren't available here, so copy your data instead.</p><textarea id="exp" rows="10" readonly>${esc(JSON.stringify(S.exportAll(), null, 2))}</textarea><button class="btn full" data-act="copyExp">Copy</button>`) : U.download(`${APP.brand.name.toLowerCase()}-data-${today()}.json`, JSON.stringify(S.exportAll(), null, 2));
  ACT.deleteAcct = () => modal(`<h2>Delete everything?</h2><p>This permanently erases your account, logs, journals and conversations from this device${DB.enabled ? ' and our servers' : ''}. Consider exporting first.</p><form data-form="delAcct" class="stack">${fld('Type DELETE to confirm', '<input name="c" autocomplete="off">')}<button class="btn danger full">Delete permanently</button></form>`);
  FORMS.delAcct = d => { if (d.c !== 'DELETE') return toast('Type DELETE to confirm'); S.wipe(); close(); App.go('#/welcome'); toast('All data deleted'); };
})();

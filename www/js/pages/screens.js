// ===== V2 screens matching the ELEVN visual reference =====
(function () {
  const { esc, ic, hdr, card, stat, ring, bar, empty, toast, modal, today, addDays, fmt, badge } = U;
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning,' : h < 18 ? 'Good afternoon,' : 'Good evening,'; };
  const chk = (ok, t) => `<li class="${ok ? 'ok' : ''}"><span class="ck">${ok ? ic('check', 14) : ''}</span>${esc(t)}</li>`;
  const pct = (a, b) => b ? Math.round((a - b) / b * 100) : null;
  const ageLbl = a => (AGE.find(x => x[0] === a) || [])[1] || '';

  // ---------- Welcome ----------
  PAGES.welcome = () => `<div class="splash2"><div class="hero-img" style="background-image:url(assets/img/hero.jpg)"></div><i class="streak s1"></i><i class="streak s2"></i><i class="streak s3"></i>
    <div class="splash2-mid"><span class="wm xl">${esc(APP.brand.name)}</span><p class="tagline">TRAIN. IMPROVE. PERFORM.</p></div>
    <div class="splash2-bot"><a class="btn full big" href="#/register">Get Started ${ic('next', 18)}</a><a class="signin" href="#/login">Sign In</a>
    <p class="fine">${APP.demoMode ? 'Demo mode — data stays on this device · ' : ''}<button class="linkbtn" data-act="privacyInfo">Privacy</button></p></div></div>`;

  // ---------- Home ----------
  PAGES.home = () => {
    const p = S.get('profile', {}), rd = C.readiness(), ci = C.checkin(), f = C.dayFood(today()), nt = C.nutTargets(today()), rec = C.recommend(3), d = rec[0]?.d;
    const [ws] = C.week(), thisW = C.loadBetween(ws, today()), lastW = C.loadBetween(addDays(ws, -7), addDays(ws, -7 + ((U.parse(today()) - U.parse(ws)) / 864e5))), ch = pct(thisW, lastW);
    const days = []; for (let i = 9; i >= 0; i--) { const dd = addDays(today(), -i); days.push({ v: C.loadBetween(dd, dd), l: U.parse(dd).toLocaleDateString('en-GB', { weekday: 'narrow' }) }); }
    const nutOk = f.items.length >= 2 || (nt.kcal && f.kcal >= nt.kcal * .5);
    const st = C.stats(), [s0, s1] = C.week(), wk = C.inRange(S.list('sessions'), s0, s1);
    return `<section class="home-hero"><div class="hero-img right" style="background-image:url(assets/img/hero.jpg)"></div>
      <div class="row sb"><span class="wm">${esc(APP.brand.name)}</span><span class="row"><a class="pill-btn" href="#/feed">${ic('play', 14)} For You</a><a class="icon-btn ghost" href="#/notifications" aria-label="Notifications">${ic('bell')}<i class="dot"></i></a></span></div>
      <p class="greet">${greet()}</p><h1 class="name">${esc(p.name || 'Player')} <span class="acc">↗</span></h1><p class="muted">${esc(C.daily(MOTIVATION))}</p></section>
    ${card(ci ? `<div class="ready2"><div class="glow">${ring(rd.score / 100, rd.score, '/100', rd.col)}</div><ul class="checks">${chk(+ci.sleepH >= 8, 'Sleep 8h+')}${chk(nutOk, 'Nutrition on track')}${chk(rd.score >= 75 && !rd.pain, rd.pain ? 'Get pain checked' : 'Ready to train')}</ul></div><p class="note">${esc(rd.label)} — a self-reported guide, not a medical score.</p>`
      : `<div class="ready2"><div class="glow dim">${ring(0, '–', '/100')}</div><div><p class="small">Check in to see today's readiness.</p><a class="btn sm" href="#/recovery/checkin">Check in · 30 s</a></div></div>`, { title: 'Readiness', cls: 'accent' })}
    ${(() => { const ins = insights(); return ins.length ? card(ins.map(([i, t]) => `<div class="hl">${ic(i)}<span>${esc(t)}</span></div>`).join(''), { title: 'Insights for you' }) : ''; })()}
    <div class="sec-h"><h3>Today's plan</h3><a class="link" href="#/training">View all ${ic('next', 14)}</a></div>
    ${d ? `<a class="plan-card" href="#/drill/${d.id}"><div class="plan-img" style="background-image:url(assets/img/cones.jpg)"></div><div class="plan-b"><b>${esc(d.name)}</b><small>${ic('clock', 14)} ${d.dur} min · ${['', 'Low', 'Medium', 'High'][d.int]} intensity</small><span class="btn sm" data-act="goLive" data-id="${d.id}">Start ${ic('next', 14)}</span></div></a>` : ''}
    ${rec.slice(1).map(r => drillRow(r.d, r.why)).join('') ? card(rec.slice(1).map(r => drillRow(r.d, r.why)).join('')) : ''}
    ${card(`<div class="prog2"><div class="minibars">${(() => { const mx = Math.max(...days.map(x => x.v), 1); return days.map((x, i) => `<span><i style="height:${Math.max(6, x.v / mx * 100)}%;opacity:${.35 + i * .065}"></i><small>${x.l}</small></span>`).join(''); })()}</div><div class="prog-n"><b>${ch == null ? '–' : (ch >= 0 ? '+' : '') + ch + '%'}</b><small>vs last week</small></div></div><p class="note">Training load (minutes × effort).</p>`, { title: 'Your progress' })}
    <div class="grid4">${stat('Sessions', wk.length, '', `aim ${C.freqN(p.freq)} this week`)}${stat('Minutes', wk.reduce((a, s) => a + (+s.minutes || 0), 0), '', 'this week')}${stat('Goals', st.goals, '', 'all logged')}${stat('Assists', st.assists, '', 'all logged')}</div>
    ${S.get('team') ? teamCard() : card(`<a class="row-item" href="#/team/link"><span class="ri-ic">${ic('shield')}</span><span class="ri-b"><b>Link your team</b><small>Paste your FA Full-Time page for position, form and fixtures</small></span>${ic('next', 16)}</a>`)}
    ${card(`<a class="row-item" href="#/nutrition"><span class="ri-ic">${ic('drop')}</span><span class="ri-b"><b>${f.water} / ${nt.water} ml water</b><small>${nt.type === 'match' ? 'Match day: familiar carb-rich meal 3–4 h before' : nt.type === 'training' ? 'Training day: carb-based meal 2–4 h before' : 'Rest day: regular meals with protein'}</small></span>${ic('next', 16)}</a><a class="row-item" href="#/mindset"><span class="ri-ic">${ic('brain')}</span><span class="ri-b"><b>Weekly challenge</b><small>${esc(C.weeklyChallenge())}</small></span>${ic('next', 16)}</a>`, { title: 'Reminders' })}`;
  };
  ACT.goLive = (el, e) => { e.stopPropagation(); App.go('#/drill/' + el.dataset.id + '/live'); };

  // ---------- Profile header ----------
  const oldProfile = PAGES.profile;
  PAGES.profile = (parts, q) => {
    if (parts[0]) return oldProfile(parts, q);
    const p = S.get('profile', {}), st = C.stats(), init = (p.name || '?').replace(/\s+/g, '').slice(0, 3).toUpperCase();
    const b = C.bucket(S.list('ratings'), 'week', x => +x.value), vals = b.values.map(v => v == null ? null : Math.round(v * 10)), lastV = vals.filter(v => v != null).pop();
    const ms = S.list('matches'), mAgo = addDays(today(), -30), recent = ms.filter(m => m.date >= mAgo), sum = (a, k) => a.reduce((s, m) => s + (+m[k] || 0), 0);
    const all = Object.keys(SKILLS).flatMap(c => Object.entries(C.latestRatings(c)).map(([s, l]) => ({ s, v: +l[l.length - 1].value }))).sort((a, b) => b.v - a.v).slice(0, 3);
    const tile = (l, v, d) => `<div class="stat"><span class="stat-l">${l}</span><span class="stat-v">${v}</span><span class="delta">${d ? ic('up', 12) + '+' + d : '&nbsp;'}</span></div>`;
    const old = oldProfile(parts, q), di = old.indexOf('<dl class="dl">'), rest = old.slice(old.lastIndexOf('<section', di));
    return `<header class="hdr"><div class="hdr-t"><h1>Profile</h1></div><a class="icon-btn ghost" href="#/settings" aria-label="Settings">${ic('cog')}</a></header>
    <section class="prof2"><div class="ptile">${esc(init)}</div><div><h2>${esc(p.name || 'Player')}</h2><p class="muted">${posName(p.pos1)} · ${esc(ageLbl(p.ageGroup))}</p></div></section>
    <nav class="tabs"><a class="on" href="#/profile">Overview</a><a href="#/progress">Stats</a><a href="#/mindset">Goals</a><a href="#/progress/timeline">Achievements</a></nav>
    ${card(U.line([{ name: 'Self-rating', v: vals }], b.labels, { min: 0, max: 100, dp: 0, emptyText: 'Rate your skills to see your trend.' }), { title: 'Performance trend', right: lastV != null ? `<span class="badge solid">${lastV}</span>` : '<small class="muted">Last 8 weeks</small>' })}
    <div class="grid3">${tile('Goals', st.goals, sum(recent, 'goals'))}${tile('Assists', st.assists, sum(recent, 'assists'))}${tile('Matches', st.matches, recent.length)}</div>
    ${card(all.length ? `<div class="strengths">${all.map((x, i) => `<div>${ic(['flame', 'target', 'brain'][i], 26)}<span>${esc(x.s)}</span></div>`).join('')}</div>` : empty('Rate your skills to reveal your strengths.', 'Rate skills', '#/progress/technical', 'target'), { title: 'Key strengths' })}
    <div class="row"><a class="btn grow" href="#/card">${ic('trophy', 16)} Player card</a><a class="btn ghost grow" href="#/profile/edit">Full profile ${ic('next', 16)}</a></div>
    ${rest}`;
  };

  // ---------- Onboarding complete ----------
  const oldOb = PAGES.onboarding;
  PAGES.onboarding = (parts, q) => {
    if (parts[0] !== 'done') return oldOb(parts, q);
    const p = S.get('profile', {}), rec = C.recommend(3);
    return `<div class="splash2 done"><div class="hero-img" style="background-image:url(assets/img/wide.jpg)"></div><i class="streak s1"></i><i class="streak s3"></i>
      <div class="splash2-mid"><span class="wm">${esc(APP.brand.name)}</span><h1 class="mega">BIGGER<br>STRONGER<br><span class="acc">FASTER</span></h1><p class="muted">You're set, ${esc(p.name)}. Your plan is built around ${esc(posName(p.pos1).toLowerCase())} work and your goals.</p></div>
      <div class="splash2-bot">${card(rec.map(r => drillRow(r.d, r.why)).join(''), { title: 'Start with' })}<a class="btn full big" href="#/home">Continue ${ic('next', 18)}</a><button class="linkbtn signin" data-act="loadSample">Explore with sample data</button></div></div>`;
  };

  // ---------- Live training session ----------
  const oldDrill = PAGES.drill;
  PAGES.drill = (parts, q) => {
    const r = oldDrill(parts, q);
    if (parts[1] !== 'live') { if (r && r.html) r.html = r.html.replace('<div class="row"><button class="btn grow" data-act="logSession"', `<a class="btn full big" href="#/drill/${parts[0]}/live">${ic('play', 16)} Start live session</a><div class="row"><button class="btn ghost grow" data-act="logSession"`); return r; }
    const d = DRILLS.find(x => x.id === parts[0]); if (!d) return r;
    const sets = parseInt(d.sets, 10) || 3, L = S.mem.live = (S.mem.live && S.mem.live.id === d.id) ? S.mem.live : { id: d.id, acc: 0, from: Date.now(), running: true, set: 1, sets };
    return { html: `<header class="hdr"><a class="icon-btn" href="#/drill/${d.id}" aria-label="Back">${ic('back')}</a><div class="hdr-t"><b class="hdr-s">Training</b></div><button class="pill-btn" data-act="liveEnd">End session</button></header>
      <span class="badge solid">Live</span><h1 class="live-t">${esc(d.name)}</h1><p class="muted">${esc(d.focus.slice(0, 2).join(' & '))}</p>
      <section class="card anim live"><canvas id="pitch" aria-label="Animated drill"></canvas><div class="anim-cap"><span id="anim-step" class="badge acc"></span><p id="anim-label" aria-live="polite"></p></div></section>
      <section class="card live-ctl"><div><b id="lv-time">0:00</b><small>Time</small></div><button class="big-play" data-act="liveToggle" aria-label="Pause or resume">${ic(L.running ? 'pause' : 'play', 30)}</button><div class="r"><b id="lv-set">${L.set}/${L.sets}</b><small>Sets</small></div></section>
      <button class="btn ghost full" data-act="liveSet">${ic('check', 16)} Set complete</button>
      <section class="card tip"><span class="ri-ic">${ic('user')}</span><div><b>Coach tip</b><p id="lv-tip">${esc(d.points[0])}</p></div></section>
      <div class="bar thick"><i id="lv-bar" style="width:${(L.set - 1) / L.sets * 100}%"></i></div><p class="note">Rest between sets: ${esc(d.rest)}</p>`,
      mount: () => {
        const lbl = document.getElementById('anim-label'), stp = document.getElementById('anim-step');
        window.CUR_ANIM = new DrillAnim(document.getElementById('pitch'), d, s => { lbl.textContent = s.label; stp.textContent = `${s.i + 1}/${s.n}`; if (!s.playing && s.t >= s.total) setTimeout(() => window.CUR_ANIM && CUR_ANIM.replay(), 900); });
        CUR_ANIM.play(); if (!S.mem.liveWhistled) { SFX.play('countdown'); S.mem.liveWhistled = d.id; }
        let k = 0; const tick = () => { const ms = L.acc + (L.running ? Date.now() - L.from : 0), s = Math.floor(ms / 1000), el = document.getElementById('lv-time'); if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (++k % 20 === 0) { const t = document.getElementById('lv-tip'); if (t) t.textContent = d.points[(k / 20) % d.points.length]; } };
        tick(); window.CLEANUP = (() => { const iv = setInterval(tick, 1000); return () => clearInterval(iv); })();
      } };
  };
  const liveMs = L => L.acc + (L.running ? Date.now() - L.from : 0);
  ACT.liveToggle = () => { const L = S.mem.live; if (!L) return; if (L.running) { L.acc = liveMs(L); L.running = false; CUR_ANIM && CUR_ANIM.pause(); } else { L.from = Date.now(); L.running = true; CUR_ANIM && CUR_ANIM.play(); } document.querySelector('.big-play').innerHTML = ic(L.running ? 'pause' : 'play', 30); };
  ACT.liveSet = () => { const L = S.mem.live; if (!L) return; if (L.set >= L.sets) return ACT.liveEnd(); L.set++; SFX.play('timer'); document.getElementById('lv-set').textContent = `${L.set}/${L.sets}`; document.getElementById('lv-bar').style.width = (L.set - 1) / L.sets * 100 + '%'; toast(`Set ${L.set - 1} done — rest, then go again`); };
  ACT.liveEnd = () => { const L = S.mem.live; if (!L) return; const mins = Math.max(1, Math.round(liveMs(L) / 60000)); L.acc = liveMs(L); L.running = false; CUR_ANIM && CUR_ANIM.pause(); const b = document.createElement('button'); b.dataset.drill = L.id; ACT.logSession(b); setTimeout(() => { const m = document.querySelector('#modal input[name=minutes]'); if (m) m.value = mins; }, 0); delete S.mem.live; delete S.mem.liveWhistled; };

  // ---------- Recovery & nutrition headline blocks (used by wellbeing.js) ----------
  window.recoveryHero = () => {
    const rd = C.readiness(), ci = C.checkin(), done = (S.get('recChecks', {}))[today()] || {};
    const sl = ci ? `${Math.floor(ci.sleepH)}h ${Math.round((ci.sleepH % 1) * 60)}m` : '–';
    return `<section class="rec-hero"><div class="glow big">${ring(rd ? rd.score / 100 : 0, rd ? rd.score + '%' : '–', 'Recovery score', rd ? rd.col : undefined)}</div><p class="acc-l" style="color:${rd ? rd.col : 'var(--tx2)'}">${rd ? esc(rd.label) : 'Check in to see your score'}</p></section>
    <div class="grid3">${[['moon', 'Sleep', sl], ['flame', 'Soreness', ci ? ci.soreness + '/5' : '–'], ['heart', 'Wellbeing', ci ? ['', 'Low', 'Low', 'OK', 'Good', 'Great'][ci.wellbeing] : '–']].map(([i, l, v]) => `<div class="stat ctr">${ic(i, 20)}<span class="stat-l">${l}</span><span class="stat-v sm">${v}</span></div>`).join('')}</div>
    ${card(`<ul class="checks tap">${[['hydrate', 'Hydrate'], ['refuel', 'Refuel'], ['mobility', 'Mobility work'], ['sleep', 'Wind down for sleep']].map(([k, t]) => `<li class="${done[k] ? 'ok' : ''}" data-act="recCheck" data-k="${k}"><span class="ck">${done[k] ? ic('check', 14) : ''}</span>${t}</li>`).join('')}</ul><div class="row end"><a class="pill-btn" href="#/recovery/history">View details ${ic('next', 14)}</a></div>`, { title: 'Recovery checklist' })}`;
  };
  ACT.recCheck = el => { const all = S.get('recChecks', {}), d = all[today()] = all[today()] || {}; d[el.dataset.k] = !d[el.dataset.k]; S.set('recChecks', all); App.render(); };
  window.nutritionHero = (d, t, f) => {
    const parts = [[f.kcal, t.kcal], [f.p, t.protein], [f.c, t.carbs], [f.water, t.water]].filter(([, b]) => b).map(([a, b]) => Math.min(1, a / b)), score = parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100) : 0;
    const plan = MEALPLANS[t.type === 'match' ? 'match' : t.type === 'training' ? 'pre' : 'recovery'];
    return `${card(`<div class="nut2"><div class="glow">${ring(score / 100, score + '%', 'On track')}</div><ul class="nut-l"><li>${ic('flame', 16)}<span>Calories<b>${Math.round(f.kcal).toLocaleString()}${t.kcal ? ' / ' + t.kcal.toLocaleString() : ''}</b></span></li><li>${ic('target', 16)}<span>Protein<b>${Math.round(f.p)}${t.protein ? ' / ' + t.protein : ''}g</b></span></li><li>${ic('drop', 16)}<span>Water<b>${(f.water / 1000).toFixed(1)} / ${(t.water / 1000).toFixed(1)}L</b></span></li></ul></div>`)}
    <div class="sec-h"><h3>Meal plan</h3><a class="link" href="#/nutrition/plans">View all ${ic('next', 14)}</a></div>
    <a class="plan-card" href="#/nutrition/plans/${t.type === 'match' ? 'match' : t.type === 'training' ? 'pre' : 'recovery'}"><div class="plan-img food">${ic('fork', 34)}</div><div class="plan-b"><b>${esc(plan.t)}</b><small>${esc(plan.when)}</small></div></a>
    <div class="sec-h"><h3>Quick add</h3></div><div class="qa">${[['breakfast', 'Breakfast', 'clock'], ['lunch', 'Lunch', 'fork'], ['snacks', 'Snack', 'cone'], ['dinner', 'Dinner', 'moon']].map(([m, l, i]) => `<a href="#/nutrition/search?meal=${m}&d=${d}">${ic(i, 22)}<span>${l}</span></a>`).join('')}</div>`;
  };
})();

// ===== Analytics: load, readiness, levels, achievements, recommendations, sample data =====
(function () {
  const { today, addDays, parse, iso, fmt } = U, C = {};
  C.weekStart = (d = today()) => { const dt = parse(d); dt.setDate(dt.getDate() - (dt.getDay() + 6) % 7); return iso(dt); };
  C.week = () => { const f = C.weekStart(); return [f, addDays(f, 6)]; };
  C.inRange = (items, a, b) => items.filter(x => x.date >= a && x.date <= b);
  C.loadItems = () => [...S.list('sessions').map(s => ({ date: s.date, load: (+s.minutes || 0) * (+s.rpe || 5), min: +s.minutes || 0 })), ...S.list('matches').map(m => ({ date: m.date, load: (+m.minutes || 0) * (+m.rpe || 7), min: +m.minutes || 0 }))];
  C.loadBetween = (a, b) => C.inRange(C.loadItems(), a, b).reduce((s, x) => s + x.load, 0);
  C.acwr = () => { const t = today(), a = C.loadBetween(addDays(t, -6), t), c = C.loadBetween(addDays(t, -27), t) / 4; return c > 0 ? a / c : null; };
  C.checkin = (d = today()) => S.list('checkins').find(c => c.date === d);
  C.painConcern = () => {
    const ci = S.list('checkins').sort((a, b) => b.date.localeCompare(a.date)), t = ci[0];
    if (!t || !t.pain || t.pain === 'no') return null;
    if (+t.painLevel >= 6 || U.arr(t.painFlags).length) return 'You reported significant pain or a warning sign. Please stop training through it and get it checked by a doctor, physio or NHS 111.';
    const recent = ci.filter(c => c.date >= addDays(today(), -6) && c.pain && c.pain !== 'no');
    if (recent.length >= 3) return 'You\'ve reported discomfort on several days this week. Persistent pain should be assessed by a physio, GP or club medical staff.';
    return null;
  };
  C.readiness = (ci = C.checkin()) => {
    if (!ci) return null;
    const sh = Math.max(0, Math.min(1, ((+ci.sleepH || 0) - 5) / 3)), q = ((+ci.sleepQ || 3) - 1) / 4, so = (5 - (+ci.soreness || 3)) / 4, fa = (5 - (+ci.fatigue || 3)) / 4, wb = ((+ci.wellbeing || 3) - 1) / 4;
    const r = C.acwr(), lf = r == null ? .8 : r > 1.5 ? .2 : r < .8 ? .9 : 1;
    const score = Math.round(100 * (sh * .2 + q * .15 + so * .2 + fa * .2 + wb * .15 + lf * .1));
    const pain = C.painConcern();
    let band = score >= 75 ? ['Feeling ready', 'Train as planned. Keep quality high.', 'var(--acc)'] : score >= 55 ? ['Train smart', 'Consider a moderate session and extra recovery.', 'var(--warn)'] : ['Prioritise recovery', 'A lighter day or rest may help you bounce back.', 'var(--bad)'];
    if (pain) band = ['Get it checked', pain, 'var(--bad)'];
    return { score, label: band[0], text: band[1], col: band[2], pain, acwr: r };
  };
  C.streak = () => {
    const days = new Set([...['sessions', 'checkins', 'journal', 'matches', 'food'].flatMap(k => S.list(k).map(x => x.date))]);
    let d = days.has(today()) ? today() : addDays(today(), -1), n = 0; while (days.has(d)) { n++; d = addDays(d, -1); } return n;
  };
  C.pbs = () => {
    const out = [];
    TESTS.forEach(t => { const l = S.list('tests').filter(x => x.test === t.id).sort((a, b) => a.date.localeCompare(b.date)); let best = null; l.forEach((x, i) => { if (best != null && (t.lower ? +x.value < best : +x.value > best)) out.push({ test: t, value: x.value, date: x.date, prev: best }); if (best == null || (t.lower ? +x.value < best : +x.value > best)) best = +x.value; }); });
    return out.sort((a, b) => b.date.localeCompare(a.date));
  };
  C.stats = () => {
    const ms = S.list('matches'), ses = S.list('sessions');
    return { sessions: ses.length, matches: ms.length, goals: ms.reduce((a, m) => a + (+m.goals || 0), 0), assists: ms.reduce((a, m) => a + (+m.assists || 0), 0), checkins: S.list('checkins').length, journal: S.list('journal').length, weekly: S.list('journal').filter(j => j.type === 'weekly').length, pbs: C.pbs().length, streak: C.streak(), uniqueDrills: new Set(ses.flatMap(s => s.drills || [])).size, tests: S.list('tests').length };
  };
  C.ACH = [['first-session', 'First session', 'Logged your first training session', s => s.sessions >= 1], ['ten-sessions', 'Ten sessions', '10 training sessions logged', s => s.sessions >= 10], ['fifty', 'Half century', '50 sessions logged', s => s.sessions >= 50], ['first-match', 'Match day', 'Logged your first match', s => s.matches >= 1], ['first-goal', 'Off the mark', 'Scored in a logged match', s => s.goals >= 1], ['checkin7', 'Self-aware', '7 recovery check-ins', s => s.checkins >= 7], ['pb', 'Personal best', 'Beat a previous test result', s => s.pbs >= 1], ['reflect', 'Reflective', 'Completed a weekly reflection', s => s.weekly >= 1], ['journal5', 'Journal habit', '5 journal entries', s => s.journal >= 5], ['streak7', 'Consistent week', 'Logged something 7 days in a row', s => s.streak >= 7], ['drills10', 'Explorer', 'Tried 10 different drills', s => s.uniqueDrills >= 10]];
  C.achievements = () => {
    const s = C.stats(), got = S.get('ach', {}); let ch = false;
    const list = C.ACH.map(([id, name, desc, f]) => { const ok = f(s); if (ok && !got[id]) { got[id] = today(); ch = true; } return { id, name, desc, ok, date: got[id] }; });
    if (ch) S.set('ach', got); return list;
  };
  C.LEVELS = [[0, 'Starter'], [50, 'Building'], [150, 'Committed'], [300, 'Consistent'], [500, 'Dedicated'], [800, 'Driven'], [1200, 'Elite habits']];
  C.level = () => {
    const s = C.stats(), xp = s.sessions * 10 + s.matches * 15 + s.checkins * 3 + s.journal * 5 + s.tests * 5;
    let i = C.LEVELS.findIndex(l => xp < l[0]); if (i < 0) i = C.LEVELS.length; const cur = C.LEVELS[i - 1], nxt = C.LEVELS[i];
    return { n: i, name: cur[1], xp, next: nxt ? nxt[0] : null, pct: nxt ? (xp - cur[0]) / (nxt[0] - cur[0]) : 1 };
  };
  C.tier = p => ({ recreational: 1, grassroots: 1, school: 1, academy: 2, 'semi-pro': 2, pro: 3 }[p.level] || 1) + (+p.experience >= 6 ? 1 : 0);
  C.recommend = (n = 3, opts = {}) => {
    const p = S.get('profile', {}), done = S.list('sessions').flatMap(s => (s.drills || []).map(id => ({ id, date: s.date }))), rd = C.readiness(), eq = p.equipment && p.equipment.length ? p.equipment : ['ball'];
    return DRILLS.filter(d => !opts.pos || d.pos.includes(opts.pos) || d.pos.includes('all')).map(d => {
      let sc = 0; const why = [];
      if (d.pos.includes(p.pos1)) { sc += 4; why.push('your position'); } else if (d.pos.includes(p.pos2)) { sc += 2; why.push('your second position'); } else if (d.pos.includes('all')) sc += 1.5;
      if (d.goals.some(g => U.arr(p.goals).includes(g))) { sc += 2; why.push('your goals'); }
      const t = Math.min(3, C.tier(p)); if (d.diff === t) { sc += 1; why.push('your level'); } else if (Math.abs(d.diff - t) > 1) sc -= 1.5;
      const miss = d.eq.filter(e => !eq.includes(e) && !(e === 'partner' && eq.includes('wall'))); sc -= miss.length * 1.2; if (!miss.length) why.push('your equipment');
      const last = done.filter(x => x.id === d.id).map(x => x.date).sort().pop(); if (!last) sc += .5; else if (last >= addDays(today(), -2)) { sc -= 2; }
      if (rd && rd.score < 55 && d.int === 3) { sc -= 2; } if (rd && rd.score < 55 && d.int === 1) { sc += 1; why.push('lower intensity today'); }
      return { d, sc, why, miss };
    }).sort((a, b) => b.sc - a.sc).slice(0, n);
  };
  C.freqN = f => ({ '1-2': 2, '3-4': 4, '5+': 5 }[f] || 3);
  C.bucket = (items, period, val, agg = 'avg') => {
    const N = { week: 8, month: 6, year: 3 }[period], key = d => period === 'week' ? C.weekStart(d) : period === 'month' ? d.slice(0, 7) : d.slice(0, 4);
    const keys = []; let d = today();
    for (let i = 0; i < N; i++) { const k = key(d); if (!keys.includes(k)) keys.unshift(k); d = period === 'week' ? addDays(C.weekStart(d), -1) : period === 'month' ? iso(new Date(parse(d).getFullYear(), parse(d).getMonth() - 1, 15)) : (+d.slice(0, 4) - 1) + '-06-15'; }
    const labels = keys.map(k => period === 'week' ? fmt(k) : period === 'month' ? parse(k + '-01').toLocaleDateString('en-GB', { month: 'short' }) : k);
    const values = keys.map(k => { const v = items.filter(x => key(x.date) === k).map(val).filter(x => x != null && !isNaN(x)); if (!v.length) return agg === 'sum' ? 0 : null; const s = v.reduce((a, b) => a + +b, 0); return agg === 'sum' ? s : +(s / v.length).toFixed(1); });
    return { labels, values };
  };
  C.latestRatings = cat => { const r = S.list('ratings').filter(x => x.cat === cat).sort((a, b) => a.date.localeCompare(b.date)); const o = {}; r.forEach(x => { o[x.skill] = o[x.skill] || []; o[x.skill].push(x); }); return o; };
  C.nutTargets = date => {
    const p = S.get('profile', {}), t = S.get('nutTargets', {}), w = +p.weight || null;
    const match = S.list('matches').some(m => m.date === date), train = S.list('sessions').some(s => s.date === date);
    const type = t.dayType?.[date] || (match ? 'match' : train ? 'training' : 'rest');
    const cpk = { rest: 4, training: 6, match: 7 }[type];
    const fibre = { u13: 20, '13-15': 25, '16-17': 30, '18+': 30 }[p.ageGroup] || 25;
    return { type, kcal: +t.kcal || null, carbs: +t.carbs || (w ? Math.round(w * cpk) : null), protein: +t.protein || (w ? Math.round(w * 1.6) : null), fat: +t.fat || null, fibre: +t.fibre || fibre, water: +t.water || 2000, auto: !!w };
  };
  C.dayFood = date => { const f = S.list('food').filter(x => x.date === date), s = k => f.reduce((a, x) => a + (+x[k] || 0), 0); return { items: f, kcal: s('kcal'), p: s('p'), c: s('c'), f: s('f'), fib: s('fib'), water: S.list('water').filter(w => w.date === date).reduce((a, w) => a + +w.ml, 0) }; };
  C.daily = arr => arr[Math.floor(parse(today()) / 864e5) % arr.length];
  C.weeklyChallenge = () => CHALLENGES[Math.floor(parse(C.weekStart()) / 6048e5) % CHALLENGES.length];

  // ---- Sample data (clearly flagged sample:true and removable) ----
  C.loadSample = () => {
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, t = today(), p = S.get('profile', {}), opp = ['Rovers', 'Athletic', 'United', 'Town', 'Wanderers', 'City'];
    const ids = C.recommend(6).map(r => r.d.id);
    for (let i = 42; i >= 1; i--) {
      const d = addDays(t, -i), dow = i % 7;
      if ([1, 3, 5].includes(dow)) S.add('sessions', { date: d, minutes: 50 + Math.round(rnd() * 30), rpe: 5 + Math.round(rnd() * 2), type: 'Team training', drills: [ids[i % ids.length], ids[(i + 1) % ids.length]], notes: '', sample: true });
      if (dow === 6) S.add('matches', { date: d, opponent: opp[i % opp.length], position: p.pos1 || 'cm', minutes: 60 + Math.round(rnd() * 30), goals: rnd() > .7 ? 1 : 0, assists: rnd() > .7 ? 1 : 0, shots: Math.round(rnd() * 4), passes: 20 + Math.round(rnd() * 25), tackles: Math.round(rnd() * 5), interceptions: Math.round(rnd() * 4), rating: 6 + Math.round(rnd() * 2), rpe: 7, notes: 'Sample match', sample: true });
      if (i <= 14) S.add('checkins', { date: d, sleepH: 7 + Math.round(rnd() * 4) / 2, sleepQ: 3 + Math.round(rnd()), soreness: 2 + Math.round(rnd() * 2), fatigue: 2 + Math.round(rnd() * 2), wellbeing: 3 + Math.round(rnd()), hydration: 3 + Math.round(rnd()), pain: 'no', sample: true });
      if (i % 14 === 0) {
        Object.entries(SKILLS).forEach(([cat, sk]) => sk.forEach(s => S.add('ratings', { date: d, cat, skill: s, value: Math.min(10, 5 + Math.round(rnd() * 2) + (42 - i) / 14 * .5 | 0), sample: true })));
        S.add('tests', { date: d, test: 'sprint10', value: +(1.98 - (42 - i) / 14 * .03 + rnd() * .02).toFixed(2), sample: true });
        S.add('tests', { date: d, test: 'cmj', value: Math.round(34 + (42 - i) / 14 + rnd() * 2), sample: true });
        S.add('tests', { date: d, test: 'juggle', value: Math.round(40 + (42 - i) * 1.5 + rnd() * 10), sample: true });
      }
    }
    [['breakfast', 4, 1], ['breakfast', 0, 1], ['lunch', 12, 1], ['lunch', 5, 1]].forEach(([meal, fi, m]) => { const f = FOODS[fi], g = f.portion * m; S.add('food', { date: t, meal, name: f.name, foodId: f.id, grams: g, kcal: Math.round(f.kcal * g / 100), p: +(f.p * g / 100).toFixed(1), c: +(f.c * g / 100).toFixed(1), f: +(f.f * g / 100).toFixed(1), fib: +(f.fib * g / 100).toFixed(1), src: f.src, sample: true }); });
    S.add('water', { date: t, ml: 750, sample: true });
    S.add('targets', { metric: 'sprint10', target: 1.85, by: addDays(t, 60), sample: true });
    S.add('goals', { text: 'Use my weaker foot in every session', progress: 40, sample: true, date: addDays(t, -10) });
    S.add('journal', { date: addDays(t, -3), type: 'confidence', mood: 4, text: 'Sample entry: felt sharper in possession after working on scanning.', sample: true });
  };
  window.C = C;
})();

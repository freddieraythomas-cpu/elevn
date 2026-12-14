// ===== Progression: overview, categories, tests, targets, timeline, matches =====
(function () {
  const { esc, ic, hdr, card, stat, bar, empty, toast, modal, close, today, fmt, fld, opt, seg, badge } = U;
  const CATS = [['physical', 'Physical'], ['technical', 'Technical'], ['tactical', 'Tactical'], ['mental', 'Mental']];
  const period = () => S.mem.period || 'month';
  ACT.period = el => { S.mem.period = el.dataset.v; App.render(); };
  ACT.rg = el => { S.mem.rg = el.dataset.v; App.render(); };
  const subnav = cur => `<nav class="tabs">${[['', 'Overview'], ...CATS, ['matches', 'Matches'], ['team', 'My team'], ['targets', 'Targets'], ['timeline', 'Timeline']].map(([k, l]) => `<a href="#/${k === 'matches' || k === 'team' ? k : 'progress' + (k ? '/' + k : '')}" class="${cur === k ? 'on' : ''}">${l}</a>`).join('')}</nav>`;
  window.progressSubnav = subnav;

  PAGES.progress = parts => {
    const v = parts[0];
    if (CATS.some(c => c[0] === v)) return category(v);
    if (v === 'targets') return targets();
    if (v === 'timeline') return timeline();
    const axes = CATS.map(([c, l]) => { const r = C.latestRatings(c), vals = Object.values(r).map(x => +x[x.length - 1].value); return { l, v: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0 }; });
    const all = Object.entries(SKILLS).flatMap(([c]) => Object.entries(C.latestRatings(c)).map(([s, l]) => ({ s, v: +l[l.length - 1].value }))).sort((a, b) => b.v - a.v);
    const b = C.bucket(S.list('ratings'), period(), x => +x.value), pbs = C.pbs();
    const ld = C.bucket(C.loadItems(), period(), x => x.min, 'sum');
    const rg = S.mem.rg || '12', wN = +rg, wk = []; for (let i = wN - 1; i >= 0; i--) { const s = U.addDays(C.weekStart(), -7 * i); wk.push({ l: 'W' + (wN - i), v: C.loadBetween(s, U.addDays(s, 6)) }); }
    const half = Math.floor(wN / 2), a1 = wk.slice(0, half).reduce((a, x) => a + x.v, 0), a2 = wk.slice(half).reduce((a, x) => a + x.v, 0), chg = a1 ? Math.round((a2 - a1) / a1 * 100) : null;
    return `${hdr('Progress', { kicker: 'Development' })}${subnav('')}
    ${card(`${seg([['4', '4W'], ['12', '12W'], ['52', '1Y']], rg, 'rg')}<p class="muted small">Total load</p><p class="big-n">${chg == null ? '–' : (chg >= 0 ? '+' : '') + chg + '%'}</p>${U.line([{ name: 'Load', v: wk.map(x => x.v) }], wk.map(x => x.l), { min: 0, dp: 0, h: 150 })}<p class="note">Change between the first and second half of the period. Load = minutes × effort.</p>`, { cls: 'accent' })}
    <div class="grid3">${stat('Sessions', S.list('sessions').filter(s => s.date >= U.addDays(U.today(), -7 * wN)).length, '', `last ${rg === '52' ? 'year' : rg + ' weeks'}`)}${stat('Minutes', C.loadItems().filter(x => x.date >= U.addDays(U.today(), -7 * wN)).reduce((a, x) => a + x.min, 0))}${stat('PBs', pbs.filter(x => x.date >= U.addDays(U.today(), -7 * wN)).length, '', 'measured')}</div>
    <div class="cols">${card(U.radar(axes) + '<p class="note">Self-ratings (1–10) — your own view of your game, not a measured score.</p>', { title: 'Your profile shape' })}
    ${card(all.length ? `<div class="two"><div><h4 class="ok">Strengths</h4>${all.slice(0, 3).map(x => `<div class="pill">${esc(x.s)} <b>${x.v}</b></div>`).join('')}</div><div><h4 class="warn">Work-ons</h4>${all.slice(-3).reverse().map(x => `<div class="pill">${esc(x.s)} <b>${x.v}</b></div>`).join('')}</div></div><p class="note">Based on your latest self-ratings.</p>` : empty('Rate your skills to see strengths and work-ons.', 'Rate skills', '#/progress/technical', 'target'), { title: 'Strengths & work-ons' })}
    ${card(seg([['week', 'Weekly'], ['month', 'Monthly'], ['year', 'Yearly']], period(), 'period') + U.line([{ name: 'Avg self-rating', v: b.values }], b.labels, { min: 0, max: 10 }), { title: 'Self-rating trend' })}
    ${card(U.bars(ld.values, ld.labels) + '<p class="note">Minutes of training and matches logged.</p>', { title: 'Training volume' })}
    ${card(pbs.length ? pbs.slice(0, 4).map(x => `<div class="hl">${ic('flame')}<span><b>${esc(x.test.name)}: ${x.value}${esc(x.test.unit)}</b><small>was ${x.prev}${esc(x.test.unit)} · ${fmt(x.date)} · measured</small></span></div>`).join('') : empty('Record objective tests (e.g. 10 m sprint) to track personal bests.', 'Record a test', '#/progress/physical', 'flame'), { title: 'Personal bests' })}
    </div>`;
  };

  function category(cat) {
    const label = CATS.find(c => c[0] === cat)[1], r = C.latestRatings(cat), tests = TESTS.filter(t => t.cat === cat);
    const b = C.bucket(S.list('ratings').filter(x => x.cat === cat), period(), x => +x.value);
    const selT = S.mem.selTest && tests.some(t => t.id === S.mem.selTest) ? S.mem.selTest : tests[0]?.id;
    let testHtml = '';
    if (tests.length) {
      const t = TESTS.find(x => x.id === selT), l = S.list('tests').filter(x => x.test === selT).sort((a, b) => a.date.localeCompare(b.date)), best = l.length ? (t.lower ? Math.min(...l.map(x => +x.value)) : Math.max(...l.map(x => +x.value))) : null;
      testHtml = card(`<select data-on="selTest">${opt(tests.map(x => [x.id, x.name]), selT)}</select>
        ${l.length ? `<div class="grid3">${stat('First', l[0].value, t.unit, fmt(l[0].date))}${stat('Latest', l[l.length - 1].value, t.unit, fmt(l[l.length - 1].date))}${stat('Best', best, t.unit, t.lower ? 'lower is better' : 'higher is better')}</div>${U.line([{ name: t.name, v: l.map(x => +x.value) }], l.map(x => fmt(x.date)), { dp: 2 })}` : empty('No results recorded for this test yet.')}
        <form data-form="addTest" class="row wrap"><input type="hidden" name="test" value="${selT}"><input name="value" type="number" step="any" required placeholder="Result (${esc(t.unit)})" inputmode="decimal"><input name="date" type="date" value="${today()}" max="${today()}"><button class="btn sm">${ic('plus', 16)} Add</button></form>
        ${l.length ? `<details><summary>Edit results</summary>${l.slice().reverse().map(x => `<div class="li"><span>${fmt(x.date)} — ${x.value}${esc(t.unit)}${x.sample ? ' ' + badge('sample') : ''}</span><button class="icon-btn sm" data-act="delItem" data-k="tests" data-id="${x.id}" aria-label="Delete">${ic('trash', 16)}</button></div>`).join('')}</details>` : ''}
        <p class="note">Measured test results. Test under similar conditions (surface, warm-up, timing method) to compare fairly.</p>`, { title: 'Objective tests' });
    }
    return `${hdr(label + ' development', { back: '#/progress', kicker: 'Progress' })}${subnav(cat)}<div class="cols">
    ${card(`<form data-form="rate" data-cat="${cat}" class="stack">${SKILLS[cat].map(s => { const h = r[s] || [], last = h[h.length - 1], prev = h[h.length - 2]; return `<div>${U.slider('s_' + s, s, 1, 10, last ? last.value : 5, 1, ['Needs work', 'Strong'])}${last ? `<small class="muted">Last: ${last.value} (${fmt(last.date)})${prev ? ` · previous ${prev.value} → ${last.value - prev.value >= 0 ? '+' : ''}${last.value - prev.value}` : ''}</small>` : ''}</div>`; }).join('')}<button class="btn full">Save today's self-ratings</button></form><p class="note">Self-rating: how you see your ability today. Try to rate honestly and consistently — it's a reflection tool, not a measurement.</p>`, { title: 'Rate yourself' })}
    ${card(seg([['week', 'Weekly'], ['month', 'Monthly'], ['year', 'Yearly']], period(), 'period') + U.line([{ name: label, v: b.values }], b.labels, { min: 0, max: 10 }), { title: 'Self-rating over time' })}
    ${testHtml}</div>`;
  }
  ON.selTest = el => { S.mem.selTest = el.value; App.render(); };
  FORMS.rate = (d, f) => { const cat = f.dataset.cat; SKILLS[cat].forEach(s => S.add('ratings', { date: today(), cat, skill: s, value: +d['s_' + s] })); toast('Self-ratings saved'); App.render(); };
  FORMS.addTest = d => { if (d.value === '' || isNaN(+d.value)) return toast('Enter a number'); const before = C.pbs().length; S.add('tests', { date: d.date || today(), test: d.test, value: +d.value }); toast(C.pbs().length > before ? 'New personal best!' : 'Result saved'); App.render(); };
  ACT.delItem = el => U.ask('Delete this entry?', () => { S.del(el.dataset.k, el.dataset.id); toast('Deleted'); App.render(); });

  function targets() {
    const l = S.list('targets');
    return `${hdr('Personal targets', { back: '#/progress' })}${subnav('targets')}
    ${card(l.length ? l.map(t => targetRow(t) + `<div class="row end"><button class="linkbtn" data-act="delItem" data-k="targets" data-id="${t.id}">Remove</button></div>`).join('') : empty('No targets yet.'), { title: 'Active targets' })}
    ${card(`<form data-form="addTarget" class="stack">${fld('Test', `<select name="metric">${opt(TESTS.map(t => [t.id, t.name + ' (' + t.unit + ')']))}</select>`)}${fld('Target value', '<input name="target" type="number" step="any" required inputmode="decimal">')}${fld('Target date', `<input name="by" type="date" min="${today()}">`)}<button class="btn full">Add target</button></form><p class="note">Targets work best when they're specific and realistic. Aim for steady improvement — not overnight jumps.</p>`, { title: 'New target' })}`;
  }
  FORMS.addTarget = d => { S.add('targets', { metric: d.metric, target: +d.target, by: d.by }); toast('Target added'); App.render(); };

  function timeline() {
    const ach = C.achievements(), ev = [
      ...S.list('matches').map(m => ({ d: m.date, i: 'ball', t: `Match vs ${m.opponent || '—'}`, s: `${m.goals || 0}G ${m.assists || 0}A · rating ${m.rating || '—'}` })),
      ...C.pbs().map(p => ({ d: p.date, i: 'flame', t: `PB: ${p.test.name}`, s: `${p.value}${p.test.unit}` })),
      ...ach.filter(a => a.ok && a.date).map(a => ({ d: a.date, i: 'trophy', t: a.name, s: a.desc })),
      ...S.list('journal').filter(j => j.type === 'weekly').map(j => ({ d: j.date, i: 'book', t: 'Weekly reflection', s: (j.learned || '').slice(0, 60) }))
    ].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 40);
    return `${hdr('Timeline & achievements', { back: '#/progress' })}${subnav('timeline')}
    ${card(`<div class="ach">${ach.map(a => `<div class="ach-i ${a.ok ? 'ok' : ''}">${ic('trophy', 22)}<b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`).join('')}</div>`, { title: `Achievements (${ach.filter(a => a.ok).length}/${ach.length})` })}
    ${card(ev.length ? `<ol class="tl">${ev.map(e => `<li>${ic(e.i, 16)}<div><b>${esc(e.t)}</b><small>${fmt(e.d, { day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(e.s)}</small></div></li>`).join('')}</ol>` : empty('Your development timeline fills up as you log matches, tests and reflections.'), { title: 'Development timeline' })}`;
  }

  // ---------- Matches ----------
  PAGES.matches = parts => {
    if (parts[0] === 'new' || parts[0] === 'edit') return matchForm(parts[1]);
    if (parts[0]) return matchView(parts[0]);
    const ms = S.list('matches').sort((a, b) => b.date.localeCompare(a.date)), last = ms.slice(0, 10).reverse();
    return `${hdr('Matches', { kicker: 'Progress', right: `<a class="btn sm" href="#/matches/new">${ic('plus', 16)} Log</a>` })}${subnav('matches')}
    <div class="cols">${ms.length ? card(U.line([{ name: 'Match rating', v: last.map(m => m.rating ? +m.rating : null) }, { name: 'Goals + assists', v: last.map(m => (+m.goals || 0) + (+m.assists || 0)), c: 'var(--info)' }], last.map(m => fmt(m.date)), { min: 0, dp: 0 }) + '<p class="note">Match rating is your own rating out of 10.</p>', { title: 'Recent form' }) : ''}
    ${card(ms.length ? ms.map(m => `<a class="row-item" href="#/matches/${m.id}"><span class="ri-ic">${ic('ball')}</span><span class="ri-b"><b>vs ${esc(m.opponent || 'Unknown')}</b><small>${fmt(m.date)} · ${posName(m.position)} · ${m.minutes || 0}' · ${m.position === 'gk' ? `${m.saves || 0} saves` : `${m.goals || 0}G ${m.assists || 0}A`}${m.sample ? ' · sample' : ''}</small></span><b class="mr">${m.rating || '–'}</b></a>`).join('') : empty('No matches logged yet.', 'Log a match', '#/matches/new', 'ball'), { title: 'Match history' })}</div>`;
  };
  function matchForm(id) {
    const m = id ? S.find('matches', id) || {} : { date: today(), position: S.get('profile', {}).pos1 }, gk = (S.mem.mpos || m.position) === 'gk';
    const n = (k, l) => fld(l, `<input name="${k}" type="number" min="0" inputmode="numeric" value="${esc(m[k] ?? '')}">`);
    return `${hdr(id ? 'Edit match' : 'Log match', { back: '#/matches' })}<form data-form="match" data-id="${id || ''}" class="stack card">
      <div class="two">${fld('Opponent', `<input name="opponent" required value="${esc(m.opponent || '')}">`)}${fld('Date', `<input name="date" type="date" max="${today()}" value="${esc(m.date)}">`)}</div>
      <div class="two">${fld('Position played', `<select name="position" data-on="mpos">${opt(POSITIONS.map(p => [p.id, p.name]), S.mem.mpos || m.position)}</select>`)}${n('minutes', 'Minutes played')}</div>
      <p class="small muted">Only fill in what's relevant to you — every stat is optional.</p>
      <div class="grid3">${gk ? n('saves', 'Saves') + n('conceded', 'Goals conceded') + n('passes', 'Successful passes') : n('goals', 'Goals') + n('assists', 'Assists') + n('shots', 'Shots') + n('passes', 'Successful passes') + n('tackles', 'Tackles') + n('interceptions', 'Interceptions')}</div>
      ${U.slider('rating', 'Your match rating', 1, 10, m.rating || 6, 1, ['Tough day', 'Excellent'])}${U.slider('rpe', 'How hard was it? (effort 1–10)', 1, 10, m.rpe || 7, 1, ['Easy', 'Max'])}
      ${fld('Match notes', `<textarea name="notes" rows="2">${esc(m.notes || '')}</textarea>`)}
      <h3>Post-match reflection</h3>${fld('What went well?', `<textarea name="well" rows="2">${esc(m.well || '')}</textarea>`)}${fld('What could have gone better?', `<textarea name="better" rows="2">${esc(m.better || '')}</textarea>`)}${fld('One thing to work on', `<input name="workon" value="${esc(m.workon || '')}">`)}
      <button class="btn full">Save match</button></form>`;
  }
  ON.mpos = el => { S.mem.mpos = el.value; const f = el.form, keep = U.formData(f); App.render(); const nf = document.querySelector('form[data-form=match]'); Object.entries(keep).forEach(([k, v]) => { if (nf.elements[k] && k !== 'position') nf.elements[k].value = v; }); };
  FORMS.match = (d, f) => { const id = f.dataset.id; delete S.mem.mpos; if (id) S.upd('matches', id, d); else S.add('matches', d); toast('Match saved'); App.go('#/matches'); };
  function matchView(id) {
    const m = S.find('matches', id); if (!m) return empty('Match not found', 'Back to matches', '#/matches');
    const rows = [['minutes', 'Minutes'], ['goals', 'Goals'], ['assists', 'Assists'], ['shots', 'Shots'], ['passes', 'Successful passes'], ['tackles', 'Tackles'], ['interceptions', 'Interceptions'], ['saves', 'Saves'], ['conceded', 'Conceded']].filter(([k]) => m[k] !== undefined && m[k] !== '');
    return `${hdr('vs ' + (m.opponent || 'Unknown'), { back: '#/matches', kicker: fmt(m.date, { day: 'numeric', month: 'long', year: 'numeric' }) })}
    <div class="grid3">${stat('Rating', m.rating || '–', '/10', 'self-rated')}${stat('Position', POSITIONS.find(p => p.id === m.position)?.short || '–')}${stat('Effort', m.rpe || '–', '/10')}</div>
    ${card(`<dl class="dl">${rows.map(([k, l]) => `<dt>${l}</dt><dd>${esc(m[k])}</dd>`).join('')}</dl>`, { title: 'Stats' })}
    ${card(`${m.notes ? `<p>${esc(m.notes)}</p>` : ''}<dl class="dl col"><dt>What went well</dt><dd>${esc(m.well || '—')}</dd><dt>Could have gone better</dt><dd>${esc(m.better || '—')}</dd><dt>Work on</dt><dd>${esc(m.workon || '—')}</dd></dl>`, { title: 'Reflection' })}
    <div class="row"><a class="btn ghost grow" href="#/matches/edit/${m.id}">${ic('pen', 16)} Edit</a><button class="btn danger grow" data-act="delMatch" data-id="${m.id}">${ic('trash', 16)} Delete</button></div>`;
  }
  ACT.delMatch = el => U.ask('Delete this match?', () => { S.del('matches', el.dataset.id); App.go('#/matches'); });
})();

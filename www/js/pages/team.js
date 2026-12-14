// ===== My team: link a FA Full-Time team page and turn it into team analytics =====
(function () {
  const { esc, ic, hdr, card, stat, empty, toast, today, addDays, fmt, fld, opt, badge } = U;
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const isUs = (name, t) => { const a = norm(name), b = norm(t); return !!a && !!b && (a === b || a.includes(b) || b.includes(a)); };

  // Analytics from parsed results (pure function — easy to test)
  window.teamStats = t => {
    const res = (t.results || []).filter(r => isUs(r.home, t.name) || isUs(r.away, t.name)).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const m = res.map(r => { const home = isUs(r.home, t.name), gf = home ? r.hs : r.as, ga = home ? r.as : r.hs; return { ...r, home, gf, ga, opp: home ? r.away : r.home, out: gf > ga ? 'W' : gf < ga ? 'L' : 'D' }; });
    const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), split = h => { const x = m.filter(r => r.home === h); return { p: x.length, w: x.filter(r => r.out === 'W').length, d: x.filter(r => r.out === 'D').length, l: x.filter(r => r.out === 'L').length, gf: sum(x, r => r.gf), ga: sum(x, r => r.ga) }; };
    let pts = 0; const cum = m.map(r => (pts += r.out === 'W' ? 3 : r.out === 'D' ? 1 : 0));
    const row = (t.table || []).find(r => isUs(r.team, t.name));
    const fx = (t.fixtures || []).filter(f => (isUs(f.home, t.name) || isUs(f.away, t.name)) && (!f.date || f.date >= today())).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
    const next = fx[0] && { ...fx[0], home: isUs(fx[0].home, t.name), opp: isUs(fx[0].home, t.name) ? fx[0].away : fx[0].home };
    const oppRow = next && (t.table || []).find(r => isUs(r.team, next.opp));
    const oppForm = next ? (t.results || []).filter(r => isUs(r.home, next.opp) || isUs(r.away, next.opp)).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5).map(r => { const h = isUs(r.home, next.opp), gf = h ? r.hs : r.as, ga = h ? r.as : r.hs; return gf > ga ? 'W' : gf < ga ? 'L' : 'D'; }) : [];
    const best = m.slice().sort((a, b) => (b.gf - b.ga) - (a.gf - a.ga))[0];
    return { m, row, cum, fx, next, oppRow, oppForm, best, n: m.length, w: m.filter(r => r.out === 'W').length, d: m.filter(r => r.out === 'D').length, l: m.filter(r => r.out === 'L').length, gf: sum(m, r => r.gf), ga: sum(m, r => r.ga), cs: m.filter(r => r.ga === 0).length, fts: m.filter(r => r.gf === 0).length, homeS: split(true), awayS: split(false), form: m.slice(-5).map(r => r.out) };
  };
  const formChips = f => f.length ? `<span class="form">${f.map(x => `<i class="f-${x}">${x}</i>`).join('')}</span>` : '<span class="muted small">—</span>';
  const pg = (a, b) => b ? (a / b).toFixed(2) : '–';

  PAGES.team = parts => {
    const t = S.get('team');
    if (!t || parts[0] === 'link') return linkPage(t);
    if (parts[0] === 'pick') return pickPage(t);
    const s = teamStats(t), age = t.fetchedAt ? Math.round((Date.now() - new Date(t.fetchedAt)) / 36e5) : null;
    const lbl = s.m.slice(-10).map(r => fmt(r.date) || '?'), last10 = s.m.slice(-10);
    return `${hdr(t.name, { kicker: 'My team', right: `<button class="icon-btn" data-act="teamRefresh" aria-label="Refresh">${ic('replay')}</button>` })}${progressSubnav('team')}
    ${t.sample ? `<div class="alert info">${ic('warn')}<span>Sample team — not real FA Full-Time data. ${APP.fulltimeEndpoint ? '' : 'Connect the Full-Time function to use your real team (see README).'}</span></div>` : ''}
    <div class="grid4">${stat('League position', s.row?.pos ?? '–', s.row?.pos ? ' of ' + t.table.length : '')}${stat('Points', s.row?.pts ?? s.cum[s.cum.length - 1] ?? 0, '', `${pg(s.row?.pts ?? s.cum[s.cum.length - 1] ?? 0, s.row?.p ?? s.n)} per game`)}${stat('Record', `${s.w}-${s.d}-${s.l}`, '', 'W-D-L')}${stat('Goal difference', (s.gf - s.ga > 0 ? '+' : '') + (s.gf - s.ga), '', `${s.gf} scored · ${s.ga} conceded`)}</div>
    <div class="cols">
    ${card(s.next ? `<div class="nx"><b>${s.next.home ? 'Home' : 'Away'} vs ${esc(s.next.opp)}</b><small class="muted">${s.next.date ? fmt(s.next.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'Date TBC'}</small></div><dl class="dl"><dt>Their position</dt><dd>${s.oppRow ? s.oppRow.pos + ' (' + s.oppRow.pts + ' pts)' : '—'}</dd><dt>Their form</dt><dd>${formChips(s.oppForm.slice().reverse())}</dd></dl>` : empty('No upcoming fixtures found on the linked page.'), { title: 'Next match' })}
    ${card(`<div class="row sb"><span>Last 5</span>${formChips(s.form)}</div><dl class="dl" style="margin-top:12px"><dt>Goals per game</dt><dd>${pg(s.gf, s.n)} for · ${pg(s.ga, s.n)} against</dd><dt>Clean sheets</dt><dd>${s.cs} of ${s.n}</dd><dt>Failed to score</dt><dd>${s.fts} of ${s.n}</dd>${s.best ? `<dt>Biggest win</dt><dd>${s.best.gf}-${s.best.ga} vs ${esc(s.best.opp)}</dd>` : ''}</dl>`, { title: 'Form' })}
    ${card(U.line([{ name: 'Points', v: s.cum.slice(-10) }], lbl, { min: 0, dp: 0, emptyText: 'No results for your team on the linked page yet.' }), { title: 'Points over the last 10 games' })}
    ${card(U.bars(last10.map(r => r.gf + .15), lbl, { colorFn: (v, i) => ({ W: 'var(--acc)', D: 'var(--tx3)', L: 'var(--bad)' })[last10[i].out] }) + `<p class="note">Bar height = goals scored. Colour = result (lime win, grey draw, red loss).</p>`, { title: 'Results' })}
    ${card(`<table class="tbl"><tr><th></th><th>P</th><th>W</th><th>D</th><th>L</th><th>For</th><th>Ag</th></tr>${[['Home', s.homeS], ['Away', s.awayS]].map(([l, x]) => `<tr><td>${l}</td><td>${x.p}</td><td>${x.w}</td><td>${x.d}</td><td>${x.l}</td><td>${x.gf}</td><td>${x.ga}</td></tr>`).join('')}</table>`, { title: 'Home vs away' })}
    ${t.table?.length ? card(`<table class="tbl lt"><tr><th>#</th><th class="tl">Team</th><th>P</th><th>GD</th><th>Pts</th></tr>${t.table.map(r => `<tr class="${isUs(r.team, t.name) ? 'us' : ''}"><td>${r.pos ?? ''}</td><td class="tl">${esc(r.team)}</td><td>${r.p ?? ''}</td><td>${r.gd ?? ((r.gf != null && r.ga != null) ? r.gf - r.ga : '')}</td><td><b>${r.pts ?? ''}</b></td></tr>`).join('')}</table>`, { title: 'League table' }) : ''}
    ${card(s.m.length ? s.m.slice().reverse().map(r => `<div class="li"><span><b>${r.home ? 'H' : 'A'} vs ${esc(r.opp)}</b><br><small class="muted">${fmt(r.date) || ''}</small></span><span class="res r-${r.out}">${r.gf}–${r.ga}</span></div>`).join('') : empty('No results yet.'), { title: 'Results' })}
    </div>
    <p class="fine">${t.sample ? 'Sample data' : `Data read from FA Full-Time${age != null ? ` · updated ${age < 1 ? 'under an hour' : age + 'h'} ago` : ''}`} · Team-level data only, no player names. <button class="linkbtn" data-act="teamUnlink">Unlink team</button> · <a class="linkbtn" href="#/team/link">Change link</a></p>`;
  };

  function linkPage(t) {
    return `${hdr('Link your team', { back: t ? '#/team' : '#/progress', kicker: 'My team' })}${progressSubnav('team')}
    ${card(`<ol class="steps"><li>Open <b>fulltime.thefa.com</b> and find your league.</li><li>Open your <b>team's page</b> (fixtures &amp; results) and copy the link.</li><li>Optionally copy the <b>league table</b> link too.</li><li>Paste them below. No login needed.</li></ol>`, { title: 'How it works' })}
    <form data-form="teamLink" class="stack card">${fld('Team page link', `<input name="u1" type="url" required placeholder="https://fulltime.thefa.com/displayTeam.html?…" value="${esc(t?.urls?.[0] || '')}" inputmode="url">`)}${fld('League table link (optional)', `<input name="u2" type="url" placeholder="https://fulltime.thefa.com/table.html?…" value="${esc(t?.urls?.[1] || '')}" inputmode="url">`)}
    <button class="btn full">Link team</button></form>
    ${APP.fulltimeEndpoint ? '' : `<div class="alert warn">${ic('warn')}<span>The Full-Time reader isn't connected in this build, so linking will show a sample team. Deploy the <b>fulltime</b> function and add its URL to config (see README).</span></div><button class="btn ghost full" data-act="teamSample">Preview with a sample team</button>`}
    <p class="note">We only read the pages you paste, at most every 3 hours, and only team results, fixtures and tables — never player names.</p>`;
  }
  FORMS.teamLink = async (d, f) => {
    const urls = [d.u1, d.u2].map(x => (x || '').trim()).filter(Boolean);
    if (!urls.every(u => /^https:\/\/fulltime\.thefa\.com\//i.test(u))) return toast('Links must start with https://fulltime.thefa.com/');
    if (!APP.fulltimeEndpoint) return ACT.teamSample();
    const btn = f.querySelector('button.btn'); btn.disabled = true; btn.textContent = 'Reading Full-Time…';
    try {
      const data = await fetchFT(urls);
      S.set('team', { ...data, urls, name: S.get('team')?.name || '', fetchedAt: data.fetchedAt });
      App.go('#/team/pick');
    } catch (e) { toast(e.message); btn.disabled = false; btn.textContent = 'Link team'; }
  };
  async function fetchFT(urls) {
    const r = await fetch(APP.fulltimeEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(APP.supabase.anonKey ? { apikey: APP.supabase.anonKey, Authorization: 'Bearer ' + APP.supabase.anonKey } : {}) }, body: JSON.stringify({ urls }) }).catch(() => { throw new Error('No connection — showing your last saved data'); });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Couldn\'t read Full-Time right now');
    return j;
  }
  function pickPage(t) {
    const names = [...new Set([...(t.table || []).map(r => r.team), ...(t.results || []).flatMap(r => [r.home, r.away]), ...(t.fixtures || []).flatMap(r => [r.home, r.away])])].filter(Boolean).sort();
    const counts = Object.fromEntries(names.map(n => [n, (t.results || []).concat(t.fixtures || []).filter(r => r.home === n || r.away === n).length]));
    const guess = names.slice().sort((a, b) => counts[b] - counts[a])[0];
    return `${hdr('Which team is yours?', { back: '#/team/link' })}<form data-form="teamPick" class="stack card">${fld('Your team', `<select name="name">${opt(names, t.name || guess)}</select>`, `Found ${t.table?.length || 0} table rows, ${t.results?.length || 0} results and ${t.fixtures?.length || 0} fixtures.`)}<button class="btn full">Use this team</button></form>`;
  }
  FORMS.teamPick = d => { S.set('team', { ...S.get('team'), name: d.name }); toast('Team linked'); App.go('#/team'); };
  ACT.teamRefresh = async () => {
    const t = S.get('team'); if (t.sample || !APP.fulltimeEndpoint) return toast('Sample data can\'t be refreshed');
    toast('Refreshing…'); try { const d = await fetchFT(t.urls); S.set('team', { ...t, ...d, name: t.name }); toast('Updated from Full-Time'); App.render(); } catch (e) { toast(e.message); }
  };
  ACT.teamUnlink = () => U.ask('Unlink your team? Saved team data on this device will be removed.', () => { S.set('team', null); App.go('#/team/link'); }, 'Unlink');
  ACT.teamSample = () => {
    const T = ['Riverside Rovers', 'Northgate Athletic', 'Millbrook Town', 'Eastfield United', 'Kingsway Colts', 'Oakwood FC', 'Harbour Wanderers', 'Ashby Juniors'];
    let seed = 3; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, res = [], fx = [];
    for (let w = 9; w >= 1; w--) for (let i = 0; i < 4; i++) { const a = T[(i + w) % 8], b = T[(7 - i + w * 3) % 8]; if (a === b) continue; res.push({ date: addDays(today(), -7 * w), home: a, away: b, hs: Math.floor(rnd() * 4), as: Math.floor(rnd() * 3) }); }
    T.forEach((n, i) => { if (i % 2 === 0) fx.push({ date: addDays(today(), 6), home: n, away: T[i + 1] }); });
    const table = T.map(n => { const m = res.filter(r => r.home === n || r.away === n); let w = 0, d = 0, l = 0, gf = 0, ga = 0; m.forEach(r => { const h = r.home === n, f = h ? r.hs : r.as, a = h ? r.as : r.hs; gf += f; ga += a; f > a ? w++ : f < a ? l++ : d++; }); return { team: n, p: m.length, w, d, l, gf, ga, gd: gf - ga, pts: w * 3 + d }; }).sort((a, b) => b.pts - a.pts || b.gd - a.gd).map((r, i) => ({ pos: i + 1, ...r }));
    S.set('team', { name: 'Riverside Rovers', sample: true, urls: [], table, results: res, fixtures: fx, fetchedAt: new Date().toISOString() });
    App.go('#/team');
  };
  window.teamCard = () => { const t = S.get('team'); if (!t) return ''; const s = teamStats(t); return card(`<a class="row-item" href="#/team"><span class="ri-ic">${ic('shield')}</span><span class="ri-b"><b>${esc(t.name)}${t.sample ? ' (sample)' : ''}</b><small>${s.row ? `${s.row.pos}${['th', 'st', 'nd', 'rd'][(s.row.pos % 100 > 10 && s.row.pos % 100 < 14) ? 0 : (s.row.pos % 10 < 4 ? s.row.pos % 10 : 0)]} · ${s.row.pts} pts · ` : ''}${s.next ? `Next: ${s.next.home ? 'H' : 'A'} vs ${esc(s.next.opp)}` : 'No upcoming fixture'}</small></span>${formChips(s.form)}</a>`, { title: 'My team' }); };
})();

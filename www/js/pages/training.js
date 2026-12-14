// ===== Training Centre: home, positions, library, drill + animation, session builder, logging =====
(function () {
  const { esc, ic, hdr, card, stat, empty, toast, modal, close, today, fmt, fld, opt, badge } = U;
  const tabs = cur => `<nav class="tabs">${[['feed', 'For You ▶'], ['', 'Recommended'], ['positions', 'Positions'], ['library', 'Library'], ['builder', 'Session builder'], ['history', 'History']].map(([k, l]) => `<a href="#/${k === 'feed' ? 'feed' : 'training' + (k ? '/' + k : '')}" class="${cur === k ? 'on' : ''}">${l}</a>`).join('')}</nav>`;
  const diff = d => ['', 'Beginner', 'Intermediate', 'Advanced'][d];

  PAGES.training = (parts, q) => {
    const v = parts[0];
    if (v === 'positions') return positions(parts[1]);
    if (v === 'library') return library(q);
    if (v === 'builder') return builder();
    if (v === 'history') return history();
    const p = S.get('profile', {}), rec = C.recommend(4), [ws, we] = C.week(), wk = C.inRange(S.list('sessions'), ws, we), rd = C.readiness(), pos = POSITIONS.find(x => x.id === p.pos1);
    return `${hdr('Training', { kicker: 'Training Centre', right: `<button class="btn sm" data-act="logSession">${ic('plus', 16)} Log</button>` })}${tabs('')}
    <div class="grid3">${stat('This week', wk.length, '', `of ${C.freqN(p.freq)} planned`)}${stat('Minutes', wk.reduce((a, s) => a + (+s.minutes || 0), 0))}${stat('Load', Math.round(C.loadBetween(ws, we)), '', 'minutes × effort')}</div>
    ${rd && rd.score < 55 ? `<div class="alert warn">${ic('warn')}<span>Your readiness is low today — recommendations favour lower-intensity work.</span></div>` : ''}
    <div class="cols">${card(rec.map(r => drillRow(r.d, r.why)).join(''), { title: 'Recommended for you', right: '<a class="link" href="#/training/library">All drills</a>' })}
    ${card(`<p class="small muted">Key areas for ${esc(pos?.name || 'your position')}</p><div class="chips ro">${(pos?.focus || []).map(f => `<span class="chip">${esc(f)}</span>`).join('')}</div><a class="btn ghost sm" href="#/training/positions/${p.pos1}">Position programme</a>`, { title: 'Your position' })}</div>`;
  };

  function positions(id) {
    if (id) {
      const pos = POSITIONS.find(x => x.id === id); if (!pos) return empty('Unknown position');
      const ds = DRILLS.filter(d => d.pos.includes(id)), gen = DRILLS.filter(d => d.pos.includes('all'));
      return `${hdr(pos.name, { back: '#/training/positions', kicker: 'Position programme' })}
      ${card(pos.focus.map(f => { const n = ds.filter(d => d.focus.includes(f)); return `<div class="li"><span>${esc(f)}</span><small class="muted">${n.length ? n.length + ' drill' + (n.length > 1 ? 's' : '') : 'Coming soon'}</small></div>`; }).join(''), { title: 'Focus areas' })}
      ${card(ds.map(d => drillRow(d)).join('') || empty('No drills yet'), { title: 'Position drills' })}${card(gen.map(d => drillRow(d)).join(''), { title: 'For every position' })}`;
    }
    return `${hdr('Choose a position', { back: '#/training' })}${tabs('positions')}<div class="pos-grid">${POSITIONS.map(p => `<a class="pos-card" href="#/training/positions/${p.id}"><b>${p.short}</b><span>${esc(p.name)}</span><small>${DRILLS.filter(d => d.pos.includes(p.id)).length} drills</small></a>`).join('')}</div>`;
  }

  function library(q) {
    const f = S.mem.lib = S.mem.lib || { q: '', pos: q.pos || '', cat: '', diff: '', dur: '' }, cats = [...new Set(DRILLS.map(d => d.cat))];
    return `${hdr('Drill library', { back: '#/training' })}${tabs('library')}
    <div class="search">${ic('search')}<input type="search" placeholder="Search drills, skills…" value="${esc(f.q)}" data-on="lib" data-k="q"></div>
    <div class="filters"><select data-on="lib" data-k="pos"><option value="">All positions</option>${opt(POSITIONS.map(p => [p.id, p.name]), f.pos)}</select><select data-on="lib" data-k="cat"><option value="">All categories</option>${opt(cats, f.cat)}</select><select data-on="lib" data-k="diff"><option value="">Any level</option>${opt([['1', 'Beginner'], ['2', 'Intermediate'], ['3', 'Advanced']], f.diff)}</select><select data-on="lib" data-k="dur"><option value="">Any length</option>${opt([['10', '≤ 10 min'], ['15', '≤ 15 min'], ['20', '≤ 20 min']], f.dur)}</select></div>
    <div id="lib-list">${libList()}</div>`;
  }
  function libList() {
    const f = S.mem.lib, qq = f.q.toLowerCase();
    const l = DRILLS.filter(d => (!qq || (d.name + d.focus.join(' ') + d.obj + d.cat).toLowerCase().includes(qq)) && (!f.pos || d.pos.includes(f.pos) || d.pos.includes('all')) && (!f.cat || d.cat === f.cat) && (!f.diff || d.diff === +f.diff) && (!f.dur || d.dur <= +f.dur));
    return card(l.length ? l.map(d => drillRow(d)).join('') : empty('No drills match those filters.'), { title: `${l.length} drill${l.length === 1 ? '' : 's'}` });
  }
  ON.lib = el => { S.mem.lib[el.dataset.k] = el.value; document.getElementById('lib-list').innerHTML = libList(); };

  // ---------- Drill page with animation ----------
  PAGES.drill = parts => {
    const d = DRILLS.find(x => x.id === parts[0]); if (!d) return empty('Drill not found', 'Back to library', '#/training/library');
    const simple = U.arr(S.get('profile', {}).support).includes('simple'), plan = S.get('plan', { drills: [] }), inPlan = plan.drills.includes(d.id);
    const refs = d.refs.map(r => { const x = window.ref(r); return x ? `<li><a href="${x.url}" target="_blank" rel="noopener">${esc(x.title)}</a> — ${esc(x.authors)} (${x.year}). <span class="muted">${esc(x.q)}</span></li>` : `<li>${esc(r)}</li>`; }).join('');
    const legend = Object.entries({ you: 'You', mate: 'Teammate', opp: 'Opponent', gk: 'Goalkeeper', srv: 'Server' }).filter(([k]) => d.anim.ents.some(e => e[1] === k)).map(([k, l]) => `<span><i style="background:${ANIM_COLORS[k]}"></i>${l}</span>`).join('') + (d.anim.cones ? '<span><i class="cone-i"></i>Cone</span>' : '') + (d.anim.ball0 ? '<span><i style="background:#fff"></i>Ball</span>' : '');
    return { html: `${hdr(d.name, { back: '#/training/library', kicker: d.cat })}
    <div class="chips ro">${d.pos.map(p => `<span class="chip">${p === 'all' ? 'All positions' : posName(p)}</span>`).join('')}<span class="chip">${diff(d.diff)}</span><span class="chip">${ic('clock', 14)} ${d.dur} min</span></div>
    <section class="card anim"><canvas id="pitch" aria-label="Animated drill diagram"></canvas>
      <div class="anim-cap"><span id="anim-step" class="badge acc">1/${d.anim.steps.length}</span><p id="anim-label" aria-live="polite"></p></div>
      <input type="range" id="anim-tl" min="0" max="1000" value="0" aria-label="Animation timeline">
      <div class="anim-ctl"><button class="icon-btn" data-act="anim" data-op="prev" aria-label="Previous step">${ic('skipb')}</button><button class="icon-btn play" id="anim-play" data-act="anim" data-op="toggle" aria-label="Play">${ic('play')}</button><button class="icon-btn" data-act="anim" data-op="next" aria-label="Next step">${ic('skipf')}</button><button class="icon-btn" data-act="anim" data-op="replay" aria-label="Replay">${ic('replay')}</button>
      <div class="seg sm">${[[1, '1×'], [.5, '½×'], [.25, '¼×']].map(([v, l]) => `<button data-act="anim" data-op="speed" data-v="${v}" class="${v === 1 ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="lg">${legend}</div></section>
    <div class="row"><button class="btn grow" data-act="logSession" data-drill="${d.id}">${ic('check', 16)} Log as done</button><button class="btn ghost grow" data-act="togglePlan" data-id="${d.id}">${inPlan ? 'In session ✓' : '+ Add to session'}</button></div>
    ${card(`<p>${esc(d.obj)}</p><dl class="dl"><dt>Equipment</dt><dd>${esc(d.eq.map(e => (EQUIP.find(x => x[0] === e) || [e, e])[1]).join(', '))}</dd><dt>Sets & reps</dt><dd>${esc(d.sets)}</dd><dt>Rest</dt><dd>${esc(d.rest)}</dd><dt>Focus</dt><dd>${esc(d.focus.join(', '))}</dd></dl>`, { title: 'Objective' })}
    ${card(`<p class="small">${esc(d.setup)}</p><ol class="steps">${(simple ? d.steps.slice(0, 3) : d.steps).map(s => `<li>${esc(s)}</li>`).join('')}</ol>`, { title: 'Setup & steps' })}
    <div class="cols">${card(`<ul class="ticks">${d.points.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`, { title: 'Coaching points' })}${card(`<ul class="crosses">${d.mistakes.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`, { title: 'Common mistakes' })}</div>
    ${card(`<dl class="dl col"><dt>Make it harder</dt><dd>${esc(d.prog)}</dd><dt>Make it easier</dt><dd>${esc(d.easier)}</dd></dl>`, { title: 'Progressions' })}
    ${card(`<ul class="refs">${refs}</ul>`, { title: 'References' })}`,
      mount: () => {
        const cv = document.getElementById('pitch'), lbl = document.getElementById('anim-label'), stp = document.getElementById('anim-step'), tl = document.getElementById('anim-tl'), pb = document.getElementById('anim-play');
        window.CUR_ANIM = new DrillAnim(cv, d, s => { lbl.textContent = s.label; stp.textContent = `${s.i + 1}/${s.n}`; tl.value = Math.round(s.t / s.total * 1000); pb.innerHTML = ic(s.playing ? 'pause' : 'play'); pb.setAttribute('aria-label', s.playing ? 'Pause' : 'Play'); });
      } };
  };
  ACT.anim = el => { const a = window.CUR_ANIM; if (!a) return; const op = el.dataset.op; if (op === 'speed') { a.speed = +el.dataset.v; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); } else a[op](); };
  ON.animTl = el => { const a = window.CUR_ANIM; if (a) { a.pause(); a.seek(el.value / 1000 * a.total); } };
  ACT.togglePlan = el => { const p = S.get('plan', { drills: [] }), id = el.dataset.id; p.drills = p.drills.includes(id) ? p.drills.filter(x => x !== id) : [...p.drills, id]; S.set('plan', p); toast(p.drills.includes(id) ? 'Added to session builder' : 'Removed from session'); App.render(); };

  // ---------- Session builder ----------
  function builder() {
    const p = S.get('plan', { drills: [] }), ds = p.drills.map(id => DRILLS.find(d => d.id === id)).filter(Boolean), tot = ds.reduce((a, d) => a + d.dur, 0) + (ds.length ? 15 : 0), chunks = U.arr(S.get('profile', {}).support).includes('chunks');
    return `${hdr('Session builder', { back: '#/training' })}${tabs('builder')}
    ${card(ds.length ? `<div class="li"><span><b>Warm-up</b> · structured, e.g. FIFA 11+</span><small>15 min</small></div>${ds.map((d, i) => `<div class="li"><span><a href="#/drill/${d.id}"><b>${esc(d.name)}</b></a><br><small class="muted">${d.dur} min · ${esc(d.sets)}</small></span><span class="row"><button class="icon-btn sm" data-act="planMove" data-i="${i}" data-dir="-1" aria-label="Move up">${ic('up', 16)}</button><button class="icon-btn sm" data-act="planMove" data-i="${i}" data-dir="1" aria-label="Move down">${ic('down', 16)}</button><button class="icon-btn sm" data-act="togglePlan" data-id="${d.id}" aria-label="Remove">${ic('x', 16)}</button></span></div>`).join('')}
      <div class="row sb tot"><b>Total</b><b>${tot} min</b></div>${tot > 90 ? '<p class="alert warn">That\'s a long session — consider splitting it or reducing sets.</p>' : ''}${chunks ? '<p class="note">Tip: take a 2-minute break between each drill.</p>' : ''}
      <button class="btn full" data-act="logSession" data-plan="1">${ic('check', 16)} Log this session</button><button class="btn ghost full" data-act="autoPlan">Rebuild from recommendations</button>`
      : empty('Add drills from the library, or build one automatically from your recommendations.') + '<button class="btn full" data-act="autoPlan">Build my session</button>', { title: 'Your session' })}`;
  }
  ACT.planMove = el => { const p = S.get('plan', { drills: [] }), i = +el.dataset.i, j = i + +el.dataset.dir; if (j < 0 || j >= p.drills.length) return; [p.drills[i], p.drills[j]] = [p.drills[j], p.drills[i]]; S.set('plan', p); App.render(); };
  ACT.autoPlan = () => { S.set('plan', { drills: C.recommend(3).map(r => r.d.id) }); toast('Session built from your recommendations'); App.render(); };

  // ---------- Logging ----------
  ACT.logSession = el => {
    const drills = el.dataset.plan ? S.get('plan', { drills: [] }).drills : el.dataset.drill ? [el.dataset.drill] : [], mins = drills.reduce((a, id) => a + (DRILLS.find(d => d.id === id)?.dur || 0), 0) + (el.dataset.plan ? 15 : 0);
    modal(`<h2>Log training</h2><form data-form="session" class="stack"><input type="hidden" name="drills" value="${drills.join(',')}">
    ${fld('Type', `<select name="type">${opt(['Individual training', 'Team training', 'Gym / strength', 'Recovery session'])}</select>`)}<div class="two">${fld('Date', `<input name="date" type="date" value="${today()}" max="${today()}">`)}${fld('Minutes', `<input name="minutes" type="number" min="1" max="300" required value="${mins || 60}" inputmode="numeric">`)}</div>
    ${U.slider('rpe', 'How hard was it? (effort 1–10)', 1, 10, 6, 1, ['Very easy', 'Maximal'])}${fld('Notes (optional)', '<textarea name="notes" rows="2"></textarea>')}<button class="btn full">Save session</button></form>`);
  };
  FORMS.session = d => { S.add('sessions', { date: d.date, type: d.type, minutes: +d.minutes, rpe: +d.rpe, drills: d.drills ? d.drills.split(',') : [], notes: d.notes }); close(); toast('Session logged'); App.render(); };
  function history() {
    const l = S.list('sessions').sort((a, b) => b.date.localeCompare(a.date));
    return `${hdr('Training history', { back: '#/training' })}${tabs('history')}${card(l.length ? l.slice(0, 60).map(s => `<div class="li"><span><b>${esc(s.type || 'Training')}</b> · ${fmt(s.date)}${s.sample ? ' ' + badge('sample') : ''}<br><small class="muted">${s.minutes} min · effort ${s.rpe}/10${(s.drills || []).length ? ' · ' + esc(s.drills.map(id => DRILLS.find(d => d.id === id)?.name).filter(Boolean).join(', ')) : ''}</small></span><button class="icon-btn sm" data-act="delItem" data-k="sessions" data-id="${s.id}" aria-label="Delete">${ic('trash', 16)}</button></div>`).join('') : empty('No sessions logged yet.'), { title: `${l.length} sessions` })}`;
  }
})();

// ===== Nutrition and Recovery =====
(function () {
  const { esc, ic, hdr, card, stat, ring, bar, empty, toast, modal, close, today, addDays, fmt, fld, opt, badge } = U;
  const MEALS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snacks', 'Snacks']];
  const ntabs = cur => `<nav class="tabs">${[['', 'Today'], ['diary', 'Food diary'], ['search', 'Add food'], ['plans', 'Meal planning'], ['targets', 'Targets']].map(([k, l]) => `<a href="#/nutrition${k ? '/' + k : ''}" class="${cur === k ? 'on' : ''}">${l}</a>`).join('')}</nav>`;
  const day = q => q.d || S.mem.nday || today();
  const dayNav = (d, base) => `<div class="daynav"><a class="icon-btn" href="${base}?d=${addDays(d, -1)}" aria-label="Previous day">${ic('back')}</a><b>${d === today() ? 'Today' : fmt(d, { weekday: 'short', day: 'numeric', month: 'short' })}</b>${d < today() ? `<a class="icon-btn" href="${base}?d=${addDays(d, 1)}" aria-label="Next day">${ic('next')}</a>` : '<span class="icon-btn"></span>'}</div>`;
  const r1 = v => Math.round(v * 10) / 10;

  PAGES.nutrition = (parts, q) => {
    const v = parts[0], d = day(q); S.mem.nday = d;
    if (v === 'diary') return diary(d);
    if (v === 'search') return search(q, d);
    if (v === 'custom') return custom(q, d);
    if (v === 'plans') return plans(parts[1]);
    if (v === 'targets') return targets();
    const t = C.nutTargets(d), f = C.dayFood(d), p = S.get('profile', {}), minor = p.ageGroup && p.ageGroup !== '18+';
    const R = (val, tgt, lbl, unit, col) => ring(tgt ? val / tgt : 0, Math.round(val), lbl + (tgt ? ` / ${tgt}${unit}` : ` ${unit}`), col);
    return `${hdr('Nutrition', { kicker: 'Fuel' })}${ntabs('')}${dayNav(d, '#/nutrition')}
    ${nutritionHero(d, t, f)}
    ${card(`<div class="rings">${R(f.kcal, t.kcal, 'kcal', '', 'var(--acc)')}${R(f.c, t.carbs, 'carbs', 'g', 'var(--info)')}${R(f.p, t.protein, 'protein', 'g', '#B794F6')}${R(f.f, t.fat, 'fat', 'g', 'var(--warn)')}${R(f.fib, t.fibre, 'fibre', 'g', '#5EEAD4')}</div>
      <div class="water"><span>${ic('drop')} <b>${f.water}</b> / ${t.water} ml</span>${bar(f.water / t.water, 'var(--info)')}<div class="row">${[150, 250, 500].map(ml => `<button class="btn ghost sm" data-act="water" data-ml="${ml}" data-d="${d}">+${ml} ml</button>`).join('')}</div></div>
      <p class="note">${t.type[0].toUpperCase() + t.type.slice(1)} day guidance. ${t.auto ? 'Carb and protein guides use your body weight and today\'s training.' : 'Add your weight in Profile for carb and protein guides, or set your own targets.'} ${t.kcal ? '' : 'No calorie target set — calories are tracked only.'} Individual needs vary.</p>`, { title: 'Macros & hydration' })}
    ${minor ? `<div class="alert info">${ic('heart')}<span>For growing players the priority is eating enough, regularly — fuel for training, growth and recovery. Speak to a GP or registered dietitian before changing how much you eat.</span></div>` : ''}
    ${card(MEALS.map(([m, l]) => { const items = f.items.filter(x => x.meal === m), k = items.reduce((a, x) => a + x.kcal, 0); return `<a class="row-item" href="#/nutrition/search?meal=${m}&d=${d}"><span class="ri-ic">${ic('fork')}</span><span class="ri-b"><b>${l}</b><small>${items.length ? esc(items.map(x => x.name).join(', ')) : 'Nothing logged'}</small></span><b class="mr">${k ? k + ' kcal' : ic('plus', 18)}</b></a>`; }).join(''), { title: 'Meals', right: '<a class="link" href="#/nutrition/diary">Edit</a>' })}`;
  };
  ACT.water = el => { S.add('water', { date: el.dataset.d, ml: +el.dataset.ml }); toast(`+${el.dataset.ml} ml logged`); App.render(); };

  function diary(d) {
    const f = C.dayFood(d);
    return `${hdr('Food diary', { back: '#/nutrition' })}${ntabs('diary')}${dayNav(d, '#/nutrition/diary')}
    ${MEALS.map(([m, l]) => { const items = f.items.filter(x => x.meal === m); return card(items.length ? items.map(x => `<div class="li"><span><b>${esc(x.name)}</b>${x.sample ? ' ' + badge('sample') : ''}<br><small class="muted">${x.grams} g · ${x.kcal} kcal · P ${x.p} · C ${x.c} · F ${x.f} · ${esc(x.src || '')}</small></span><span class="row"><button class="icon-btn sm" data-act="editFood" data-id="${x.id}" aria-label="Edit portion">${ic('pen', 16)}</button><button class="icon-btn sm" data-act="delItem" data-k="food" data-id="${x.id}" aria-label="Delete">${ic('trash', 16)}</button></span></div>`).join('') : `<p class="small muted">Nothing logged.</p>`, { title: l, right: `<a class="link" href="#/nutrition/search?meal=${m}&d=${d}">+ Add</a>` }); }).join('')}
    ${card(`<div class="grid3">${stat('Calories', f.kcal, 'kcal')}${stat('Protein', r1(f.p), 'g')}${stat('Carbs', r1(f.c), 'g')}${stat('Fat', r1(f.f), 'g')}${stat('Fibre', r1(f.fib), 'g')}${stat('Water', f.water, 'ml')}</div>`, { title: 'Day total' })}`;
  }
  const calc = (food, g) => ({ name: food.name, foodId: food.id, grams: g, kcal: Math.round(food.kcal * g / 100), p: r1(food.p * g / 100), c: r1(food.c * g / 100), f: r1(food.f * g / 100), fib: r1((food.fib || 0) * g / 100), src: food.src, per100: { kcal: food.kcal, p: food.p, c: food.c, f: food.f, fib: food.fib || 0 } });
  ACT.editFood = el => { const x = S.find('food', el.dataset.id); modal(`<h2>${esc(x.name)}</h2><form data-form="editFood" data-id="${x.id}" class="stack">${fld('Portion (g)', `<input name="grams" type="number" min="1" value="${x.grams}" inputmode="decimal">`)}${fld('Meal', `<select name="meal">${opt(MEALS, x.meal)}</select>`)}<button class="btn full">Save</button></form>`); };
  FORMS.editFood = (d, f) => { const x = S.find('food', f.dataset.id), per = x.per100 || { kcal: x.kcal / x.grams * 100, p: x.p / x.grams * 100, c: x.c / x.grams * 100, f: x.f / x.grams * 100, fib: x.fib / x.grams * 100 }; S.upd('food', x.id, { meal: d.meal, ...calc({ ...per, name: x.name, id: x.foodId, src: x.src }, +d.grams), per100: per }); close(); toast('Updated'); App.render(); };

  function search(q, d) {
    const meal = q.meal || 'snacks', term = (S.mem.fq || '').toLowerCase(), mine = S.list('customFoods');
    return `${hdr('Add food', { back: '#/nutrition', kicker: MEALS.find(m => m[0] === meal)?.[1] })}${ntabs('search')}
    <div class="search">${ic('search')}<input type="search" placeholder="Search foods…" value="${esc(S.mem.fq || '')}" data-on="fq" data-meal="${meal}" data-d="${d}" autofocus></div>
    <div id="food-res">${foodResults(term, meal, d)}</div>
    <div class="row"><a class="btn ghost grow" href="#/nutrition/custom?meal=${meal}&d=${d}">${ic('plus', 16)} Custom food</a><button class="btn ghost grow" data-act="offSearch" data-meal="${meal}" data-d="${d}">Search Open Food Facts</button></div>
    <div id="off-res"></div><p class="note">Built-in values are approximate per 100 g from USDA FoodData Central; brands vary — check labels. Open Food Facts is a free, crowd-sourced database (needs internet).</p>`;
  }
  function foodResults(term, meal, d) {
    const all = [...S.list('customFoods').map(f => ({ ...f, src: 'Your entry' })), ...FOODS], l = all.filter(f => !term || f.name.toLowerCase().includes(term)).slice(0, 30);
    return card(l.length ? l.map(f => foodRow(f, meal, d)).join('') : empty('No matching foods — add a custom food or search online.'), { title: term ? 'Results' : 'Common foods' });
  }
  const foodRow = (f, meal, d) => `<button class="row-item" data-act="pickFood" data-f='${esc(JSON.stringify(f))}' data-meal="${meal}" data-d="${d}"><span class="ri-b"><b>${esc(f.name)}</b><small>${Math.round(f.kcal)} kcal · P ${r1(f.p)} · C ${r1(f.c)} · F ${r1(f.f)} per 100 g · ${esc(f.src)}</small></span>${ic('plus', 18)}</button>`;
  ON.fq = el => { S.mem.fq = el.value; document.getElementById('food-res').innerHTML = foodResults(el.value.toLowerCase(), el.dataset.meal, el.dataset.d); };
  ACT.pickFood = el => {
    const f = JSON.parse(el.dataset.f);
    modal(`<h2>${esc(f.name)}</h2><p class="small muted">${esc(f.src)}${f.unit ? ` · typical ${f.unit} ≈ ${f.portion} g` : ''}</p><form data-form="addFood" class="stack"><input type="hidden" name="f" value='${esc(JSON.stringify(f))}'>
    ${fld('Portion (grams)', `<input name="grams" type="number" min="1" max="3000" required value="${f.portion || 100}" inputmode="decimal">`)}${fld('Meal', `<select name="meal">${opt(MEALS, el.dataset.meal)}</select>`)}<input type="hidden" name="d" value="${el.dataset.d}"><button class="btn full">Add to diary</button></form>`);
  };
  FORMS.addFood = d => { const f = JSON.parse(d.f); S.add('food', { date: d.d, meal: d.meal, ...calc(f, +d.grams) }); close(); toast('Added to ' + d.meal); App.go('#/nutrition?d=' + d.d); };
  ACT.offSearch = async el => {
    const box = document.getElementById('off-res'), term = S.mem.fq; if (!term) return toast('Type a food name first');
    box.innerHTML = `<div class="loading">Searching Open Food Facts…</div>`;
    try {
      const r = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(term)}&search_simple=1&action=process&json=1&page_size=15&fields=product_name,brands,nutriments`);
      if (!r.ok) throw new Error(r.status); const j = await r.json();
      const l = (j.products || []).filter(p => p.product_name && p.nutriments && p.nutriments['energy-kcal_100g'] != null).map((p, i) => ({ id: 'off' + i, name: p.product_name + (p.brands ? ' (' + p.brands.split(',')[0] + ')' : ''), kcal: +p.nutriments['energy-kcal_100g'] || 0, p: +p.nutriments.proteins_100g || 0, c: +p.nutriments.carbohydrates_100g || 0, f: +p.nutriments.fat_100g || 0, fib: +p.nutriments.fiber_100g || 0, portion: 100, src: 'Open Food Facts' }));
      box.innerHTML = card(l.length ? l.map(f => foodRow(f, el.dataset.meal, el.dataset.d)).join('') : empty('No products with nutrition data found.'), { title: 'Open Food Facts results' });
    } catch (e) { box.innerHTML = `<div class="alert warn">${ic('warn')}<span>Couldn't reach Open Food Facts — check your connection. Built-in foods and custom foods still work offline.</span></div>`; }
  };
  function custom(q, d) {
    return `${hdr('Custom food', { back: '#/nutrition/search?meal=' + (q.meal || 'snacks') })}<form data-form="customFood" class="stack card"><input type="hidden" name="meal" value="${esc(q.meal || 'snacks')}"><input type="hidden" name="d" value="${esc(d)}">
    ${fld('Food name', '<input name="name" required maxlength="60">')}<p class="small muted">Enter values per 100 g from the packaging label.</p>
    <div class="grid3">${[['kcal', 'Calories (kcal)'], ['p', 'Protein (g)'], ['c', 'Carbs (g)'], ['f', 'Fat (g)'], ['fib', 'Fibre (g)'], ['portion', 'Usual portion (g)']].map(([k, l]) => fld(l, `<input name="${k}" type="number" min="0" step="any" ${k === 'kcal' ? 'required' : ''} inputmode="decimal">`)).join('')}</div>
    <label class="check"><input type="checkbox" name="add" checked><span>Also add a portion to today's diary</span></label><button class="btn full">Save food</button></form>`;
  }
  FORMS.customFood = d => { const f = S.add('customFoods', { name: d.name, kcal: +d.kcal || 0, p: +d.p || 0, c: +d.c || 0, f: +d.f || 0, fib: +d.fib || 0, portion: +d.portion || 100, src: 'Your entry' }); if (d.add) S.add('food', { date: d.d, meal: d.meal, ...calc(f, f.portion) }); toast('Custom food saved'); App.go('#/nutrition?d=' + d.d); };

  function plans(k = 'pre') {
    const m = MEALPLANS[k] || MEALPLANS.pre, p = S.get('profile', {});
    return `${hdr('Meal planning', { back: '#/nutrition' })}${ntabs('plans')}<nav class="tabs sub">${Object.entries(MEALPLANS).map(([id, x]) => `<a href="#/nutrition/plans/${id}" class="${id === k ? 'on' : ''}">${esc(x.t)}</a>`).join('')}</nav>
    ${card(`<p class="badge">${ic('clock', 14)} ${esc(m.when)}</p><p>${esc(m.note)}</p><ul class="ticks">${m.ideas.map(i => `<li>${esc(i)}</li>`).join('')}</ul>${p.ageGroup && p.ageGroup !== '18+' ? '<p class="note">For younger players: these are ideas, not rules. Eat enough to feel energised and grow — portion sizes should match your appetite and activity.</p>' : ''}<p class="refs small">Based on: ${m.r.map(id => { const r = ref(id); return `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.authors.split(',')[0])} (${r.year})</a>`; }).join(', ')}</p>`, { title: m.t })}`;
  }
  function targets() {
    const t = S.get('nutTargets', {}), auto = C.nutTargets(today()), p = S.get('profile', {}), minor = p.ageGroup && p.ageGroup !== '18+';
    const f = (k, l, unit, ph) => fld(`${l} (${unit})`, `<input name="${k}" type="number" min="0" inputmode="numeric" value="${esc(t[k] || '')}" placeholder="${ph ?? 'Not set'}">`);
    return `${hdr('Nutrition targets', { back: '#/nutrition' })}${ntabs('targets')}
    <form data-form="nutTargets" class="stack card">${f('kcal', 'Calories', 'kcal', 'Not set — tracked only')}${f('carbs', 'Carbohydrate', 'g', auto.carbs ? 'Auto: ' + auto.carbs : 'Add weight for auto')}${f('protein', 'Protein', 'g', auto.protein ? 'Auto: ' + auto.protein : 'Add weight for auto')}${f('fat', 'Fat', 'g')}${f('fibre', 'Fibre', 'g', 'Auto: ' + auto.fibre)}${f('water', 'Fluid', 'ml', 'Default: 2000')}
    <button class="btn full">Save targets</button></form>
    ${card(`<ul class="plain small"><li>Leave a field empty to use the automatic guide. Everyone's needs differ.</li><li>Auto carbohydrate: about 4 g/kg on rest days, 6 g/kg on training days and 7 g/kg on match days — within ranges in sports nutrition position statements.</li><li>Auto protein: about 1.6 g/kg spread across meals.</li><li>Fibre and fluid defaults follow UK public health guidance; drink more when training.</li>${minor ? '<li><b>Under 18:</b> we never suggest calorie deficits. Growing players need to fuel growth as well as training.</li>' : '<li>Avoid big calorie deficits — they can harm health and performance. A registered dietitian can set personal targets.</li>'}</ul>`, { title: 'How targets work' })}`;
  }
  FORMS.nutTargets = d => {
    const p = S.get('profile', {}), minor = p.ageGroup && p.ageGroup !== '18+';
    if (d.kcal && +d.kcal < (minor ? 2000 : 1800) && !d._ok) return U.ask(`${d.kcal} kcal is low for an active footballer${minor ? ', especially a growing one' : ''}. Under-fuelling can harm health and performance. Save anyway?`, () => FORMS.nutTargets({ ...d, _ok: 1 }), 'Save anyway');
    delete d._ok; S.set('nutTargets', { ...S.get('nutTargets', {}), ...Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v === '' ? null : +v])) }); toast('Targets saved'); App.render();
  };

  // ---------- Recovery ----------
  const rtabs = cur => `<nav class="tabs">${[['', 'Dashboard'], ['checkin', 'Check-in'], ['history', 'History'], ['learn', 'Learn']].map(([k, l]) => `<a href="#/recovery${k ? '/' + k : ''}" class="${cur === k ? 'on' : ''}">${l}</a>`).join('')}</nav>`;
  PAGES.recovery = parts => {
    const v = parts[0];
    if (v === 'checkin') return checkin(parts[1]);
    if (v === 'history') return rhistory();
    if (v === 'learn') return learn();
    const rd = C.readiness(), ci = S.list('checkins').sort((a, b) => a.date.localeCompare(b.date)).filter(c => c.date >= addDays(today(), -13)), labels = ci.map(c => fmt(c.date)), acwr = C.acwr(), pain = C.painConcern();
    const wk = []; for (let i = 5; i >= 0; i--) { const s = addDays(C.weekStart(), -7 * i); wk.push({ l: fmt(s), v: C.loadBetween(s, addDays(s, 6)) }); }
    const restDays = 7 - new Set(C.inRange([...S.list('sessions'), ...S.list('matches')], addDays(today(), -6), today()).map(x => x.date)).size;
    const sugg = []; if (rd && rd.score < 55) sugg.push('Consider a rest or light recovery day today.'); if (acwr && acwr > 1.5) sugg.push('Your load this week is much higher than your recent average — build up gradually.'); if (restDays < 1) sugg.push('You haven\'t had a full rest day this week. Plan one in.'); if (!sugg.length) sugg.push('Load and recovery look balanced. Keep sleeping well and fuelling properly.');
    return `${hdr('Recovery', { kicker: 'Recover', right: `<a class="btn sm" href="#/recovery/checkin">${ic('plus', 16)} Check in</a>` })}${rtabs('')}
    ${pain ? `<div class="alert bad">${ic('warn')}<span>${esc(pain)} This app can't diagnose injuries.</span></div>` : ''}
    ${recoveryHero()}${rd ? `<p class="note ctr">${esc(rd.text)} Recovery score is a self-reported guide, not a medically validated measurement.</p>` : ''}
    <div class="cols">
    ${card(`<ul class="ticks">${sugg.map(s => `<li>${esc(s)}</li>`).join('')}</ul><div class="grid3">${stat('Rest days', restDays, '', 'last 7 days')}${stat('Load ratio', acwr ? acwr.toFixed(2) : '–', '', 'this week vs 4-wk avg')}${stat('Check-ins', ci.length, '', 'last 14 days')}</div><p class="note">Load = minutes × effort (session RPE). Big jumps above ~1.5 are a sign to build up more gradually; the exact thresholds are debated in research.</p>`, { title: 'Load & suggestions' })}
    ${card(U.line([{ name: 'Sleep (h)', v: ci.map(c => +c.sleepH) }], labels, { min: 4, max: 11 }), { title: 'Sleep trend' })}
    ${card(U.line([{ name: 'Fatigue', v: ci.map(c => +c.fatigue), c: 'var(--warn)' }, { name: 'Soreness', v: ci.map(c => +c.soreness), c: 'var(--bad)' }], labels, { min: 1, max: 5, dp: 0 }) + '<p class="note">1 = none, 5 = very high.</p>', { title: 'Fatigue & soreness' })}
    ${card(U.bars(wk.map(w => w.v), wk.map(w => w.l)), { title: 'Weekly training load' })}</div>`;
  };
  function checkin(id) {
    const c = (id && S.find('checkins', id)) || C.checkin() || { sleepH: 8, sleepQ: 3, soreness: 2, fatigue: 2, wellbeing: 4, hydration: 3, pain: 'no' };
    return `${hdr('Daily check-in', { back: '#/recovery', kicker: 'Takes under a minute' })}<form data-form="checkin" data-id="${c.id || ''}" class="stack card">
    ${U.slider('sleepH', 'Hours slept', 3, 12, c.sleepH, .5, ['3', '12'])}${U.slider('sleepQ', 'Sleep quality', 1, 5, c.sleepQ, 1, ['Poor', 'Great'])}${U.slider('fatigue', 'Fatigue', 1, 5, c.fatigue, 1, ['Fresh', 'Exhausted'])}${U.slider('soreness', 'Muscle soreness', 1, 5, c.soreness, 1, ['None', 'Very sore'])}${U.slider('wellbeing', 'General wellbeing', 1, 5, c.wellbeing, 1, ['Low', 'Great'])}${U.slider('hydration', 'Hydration yesterday', 1, 5, c.hydration, 1, ['Poor', 'Great'])}
    <div class="fld"><span>Any pain or discomfort?</span>${U.chips('pain', [['no', 'No'], ['mild', 'Mild'], ['yes', 'Yes']], [c.pain || 'no'], 'radio')}</div>
    <details ${c.pain && c.pain !== 'no' ? 'open' : ''}><summary>Pain details (optional)</summary>${fld('Where?', `<input name="painArea" value="${esc(c.painArea || '')}" placeholder="e.g. left hamstring">`)}${U.slider('painLevel', 'Pain level', 0, 10, c.painLevel || 0, 1, ['None', 'Worst'])}${U.chips('painFlags', [['swelling', 'Swelling'], ['weight', 'Can\'t put weight on it'], ['worse', 'Getting worse'], ['head', 'Head knock']], U.arr(c.painFlags))}</details>
    <button class="btn full">Save check-in</button></form>`;
  }
  FORMS.checkin = (d, f) => {
    const o = { date: today(), sleepH: +d.sleepH, sleepQ: +d.sleepQ, fatigue: +d.fatigue, soreness: +d.soreness, wellbeing: +d.wellbeing, hydration: +d.hydration, pain: d.pain, painArea: d.painArea, painLevel: +d.painLevel || 0, painFlags: U.arr(d.painFlags) };
    const id = f.dataset.id; if (id) S.upd('checkins', id, { ...o, date: S.find('checkins', id).date }); else S.add('checkins', o);
    const pc = C.painConcern();
    if (pc || o.painFlags.includes('head')) modal(`<h2>${ic('warn')} Please get this checked</h2><p>${esc(pc || '')}</p>${o.painFlags.includes('head') ? '<p><b>After a head knock:</b> stop playing. If you have headache, dizziness, confusion, vomiting or vision problems, call 999 or go to A&amp;E. Don\'t return to play until cleared by a medical professional.</p>' : ''}<ul class="plain small"><li>Urgent or severe: 999 / A&amp;E</li><li>Not sure: NHS 111</li><li>Ongoing: GP, physio or club medical staff</li></ul><p class="note">${esc(APP.brand.name)} cannot diagnose injuries or medical conditions.</p><button class="btn full" data-act="closeModal">I understand</button>`);
    toast('Check-in saved'); App.go('#/recovery');
  };
  function rhistory() {
    const l = S.list('checkins').sort((a, b) => b.date.localeCompare(a.date));
    return `${hdr('Recovery history', { back: '#/recovery' })}${rtabs('history')}${card(l.length ? l.map(c => { const r = C.readiness(c); return `<div class="li"><span><b>${fmt(c.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b> <span style="color:${r.col}">${r.score}</span>${c.sample ? ' ' + badge('sample') : ''}<br><small class="muted">Sleep ${c.sleepH}h (${c.sleepQ}/5) · fatigue ${c.fatigue}/5 · soreness ${c.soreness}/5${c.pain && c.pain !== 'no' ? ' · pain: ' + esc(c.painArea || c.pain) : ''}</small></span><span class="row"><a class="icon-btn sm" href="#/recovery/checkin/${c.id}" aria-label="Edit">${ic('pen', 16)}</a><button class="icon-btn sm" data-act="delItem" data-k="checkins" data-id="${c.id}" aria-label="Delete">${ic('trash', 16)}</button></span></div>`; }).join('') : empty('No check-ins yet.', 'Check in', '#/recovery/checkin', 'moon'), { title: `${l.length} check-ins` })}`;
  }
  function learn() {
    return `${hdr('Recovery education', { back: '#/recovery' })}${rtabs('learn')}<div class="cols">${EDU.map(e => card(`<p>${esc(e.b)}</p><p class="refs small">Sources: ${e.r.map(id => { const r = ref(id); return `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.authors.split(',')[0])}${r.year < 2024 ? ' (' + r.year + ')' : ''}</a> <span class="muted">${esc(r.q)}</span>`; }).join('; ')}</p>`, { title: e.t })).join('')}</div>`;
  }
})();

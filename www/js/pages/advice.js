// ===== Advice centre, research library, mindset & journals =====
(function () {
  const { esc, ic, hdr, card, stat, bar, empty, toast, modal, close, today, addDays, fmt, fld, opt, badge } = U;
  const atabs = cur => `<nav class="tabs">${[['advice', 'Ask'], ['advice/library', 'Research'], ['mindset', 'Mindset'], ['mindset/journal', 'Journal']].map(([k, l]) => `<a href="#/${k}" class="${cur === k ? 'on' : ''}">${l}</a>`).join('')}</nav>`;
  const EX = ['I get anxious before games', 'I have lost confidence', 'My coach constantly criticises me', 'I struggle to concentrate during matches', 'I\'m autistic and find communication in football hard', 'I was released by a club', 'I can\'t let go of mistakes', 'I\'m struggling to balance football and school', 'I feel like I\'m not improving', 'I struggle with pressure from teammates'];
  const memOn = () => !!S.get('settings', {}).aiMemory;
  const convos = () => memOn() ? S.list('chats') : (S.mem.chats = S.mem.chats || []);
  const saveConvo = c => { if (memOn()) { const l = S.list('chats'), i = l.findIndex(x => x.id === c.id); if (i > -1) l[i] = c; else l.push(c); S.set('chats', l); } else { const l = convos(), i = l.findIndex(x => x.id === c.id); if (i > -1) l[i] = c; else l.push(c); } };
  const short = a => { const n = a.split(', ').length; return /et al/.test(a) || n > 4 ? a.split(',')[0] + ' et al.' : n > 2 ? a.split(',')[0] + ' & ' + a.split(', ')[2].split(',')[0] : a.split(',')[0]; };
  window.shortAuthors = short;

  PAGES.advice = parts => {
    if (parts[0] === 'chat') return chat(parts[1]);
    if (parts[0] === 'library') return library();
    const l = convos().slice().sort((a, b) => b.updated - a.updated);
    return `${hdr('Advice', { kicker: 'Private support' })}${atabs('advice')}
    <section class="card hero"><div class="hero-in"><h2>What's on your mind?</h2><p class="small muted">Describe it in your own words. You'll get practical ideas and the research behind them. Nothing you write here is shared.</p>
      <form data-form="newChat" class="chatbox"><textarea name="m" rows="2" required placeholder="e.g. I get really nervous before big games…"></textarea><button class="icon-btn play" aria-label="Send">${ic('send')}</button></form></div></section>
    ${card(`<div class="chips">${EX.map(e => `<button class="chip btnchip" data-act="exChat" data-m="${esc(e)}">${esc(e)}</button>`).join('')}</div>`, { title: 'Common topics' })}
    ${l.length ? card(l.map(c => `<a class="row-item" href="#/advice/chat/${c.id}"><span class="ri-ic">${ic('chat')}</span><span class="ri-b"><b>${esc(c.title)}</b><small>${new Date(c.updated).toLocaleDateString('en-GB')} · ${c.msgs.length} messages${memOn() ? '' : ' · this session only'}</small></span>${ic('next', 16)}</a>`).join(''), { title: 'Your conversations' }) : ''}
    <div class="alert info">${ic('shield')}<span>${memOn() ? 'Conversations are saved on this device. ' : 'Conversations are not saved after you close the app. '}<a href="#/privacy">Change</a>. This is not a substitute for a doctor, psychologist or qualified coach. In an emergency call 999; Childline 0800 1111; Samaritans 116 123.</span></div>
    <p class="fine">${APP.adviceEndpoint ? 'Live mode: responses are generated securely on the server from retrieved documents.' : 'Offline research engine: matches your message to an approved research library and curated guidance. No AI model or internet needed.'}</p>`;
  };
  const start = async text => { const c = { id: U.uid(), title: text.slice(0, 48) + (text.length > 48 ? '…' : ''), msgs: [], topics: [], used: {}, updated: Date.now() }; saveConvo(c); App.go('#/advice/chat/' + c.id); await send(c.id, text); };
  FORMS.newChat = d => start(d.m.trim());
  ACT.exChat = el => start(el.dataset.m);
  async function send(id, text) {
    const c = convos().find(x => x.id === id); if (!c || !text) return;
    c.msgs.push({ role: 'user', text, at: Date.now() }); S.mem.typing = true; saveConvo(c); App.render();
    const r = await AI.respond(text, c);
    c.msgs.push({ role: 'ai', html: r.html, docs: r.docs.map(d => d.id), safety: r.safety, live: r.live, at: Date.now() });
    if (r.topics.length) c.topics = r.topics; if (r.used) c.used = r.used; c.updated = Date.now(); S.mem.typing = false; saveConvo(c);
    if (App.cur().includes(id)) App.render();
  }
  FORMS.chatMsg = (d, f) => send(f.dataset.id, d.m.trim());
  function chat(id) {
    const c = convos().find(x => x.id === id); if (!c) return `${hdr('Conversation', { back: '#/advice' })}${empty('This conversation isn\'t available. If memory is off, chats clear when the app closes.', 'Start a new one', '#/advice', 'chat')}`;
    const fu = c.topics.length ? ['Tell me more', 'What else could help?', 'Why does that work?'] : [];
    return { html: `${hdr(c.title, { back: '#/advice', kicker: 'Advice', right: `<button class="icon-btn" data-act="delChat" data-id="${c.id}" aria-label="Delete conversation">${ic('trash')}</button>` })}
    <div class="chat">${c.msgs.map(m => m.role === 'user' ? `<div class="msg me">${esc(m.text)}</div>` : `<div class="msg ai ${m.safety ? 'safety' : ''}">${m.html}${m.docs && m.docs.length ? `<details class="srcs"><summary>${ic('book', 16)} ${m.docs.length} source${m.docs.length > 1 ? 's' : ''}</summary>${m.docs.map(srcCard).join('')}</details>` : ''}</div>`).join('')}
    ${S.mem.typing ? '<div class="msg ai typing"><i></i><i></i><i></i></div>' : ''}</div>
    ${fu.length ? `<div class="chips">${fu.map(t => `<button class="chip btnchip" data-act="fuChat" data-id="${c.id}" data-m="${t}">${t}</button>`).join('')}</div>` : ''}
    <form data-form="chatMsg" data-id="${c.id}" class="chatbox sticky"><textarea name="m" rows="1" required placeholder="Reply or ask a follow-up…"></textarea><button class="icon-btn play" aria-label="Send">${ic('send')}</button></form>`,
      mount: () => { const ch = document.querySelector('.chat'); if (ch && ch.lastElementChild) ch.lastElementChild.scrollIntoView({ block: 'end' }); } };
  }
  ACT.fuChat = el => send(el.dataset.id, el.dataset.m);
  ACT.delChat = el => U.ask('Delete this conversation?', () => { if (memOn()) S.set('chats', S.list('chats').filter(x => x.id !== el.dataset.id)); else S.mem.chats = convos().filter(x => x.id !== el.dataset.id); App.go('#/advice'); });
  const srcCard = id => { const r = ref(id); return r ? `<div class="src"><a href="${r.url}" target="_blank" rel="noopener"><b>${esc(r.title)}</b></a><small>${esc(r.authors)} · ${r.year} · ${esc(r.venue)}</small><div class="row wrap">${badge(r.q, 'acc')}</div><p class="small">${esc(r.finding)}</p></div>` : ''; };
  window.srcCard = srcCard;
  function library() {
    const t = S.mem.rtag || '', tags = [...new Set(RESEARCH.flatMap(r => r.tags))].sort(), l = RESEARCH.filter(r => !t || r.tags.includes(t));
    return `${hdr('Research library', { back: '#/advice' })}${atabs('advice/library')}
    <p class="small muted">The approved sources the advice engine retrieves from. Evidence type is shown for each — a single small study is weaker evidence than a meta-analysis or consensus statement. Links open a Google Scholar search for the exact title.</p>
    <div class="filters"><select data-on="rtag"><option value="">All topics</option>${opt(tags, t)}</select></div>${card(l.map(r => srcCard(r.id)).join(''), { title: `${l.length} sources` })}`;
  }
  ON.rtag = el => { S.mem.rtag = el.value; App.render(); };

  // ---------- Mindset ----------
  PAGES.mindset = parts => {
    const v = parts[0];
    if (v === 'journal') return journal();
    if (['weekly', 'prematch', 'postmatch', 'confidence'].includes(v)) return entryForm(v);
    const goals = S.list('goals').filter(g => !g.done), j = S.list('journal'), mh = j.filter(x => x.mood).sort((a, b) => a.date.localeCompare(b.date)).slice(-12), ch = C.weeklyChallenge(), wk = C.weekStart(), chDone = (S.get('chDone', {}))[wk], weeklyDone = j.some(x => x.type === 'weekly' && x.date >= wk);
    return `${hdr('Mindset', { kicker: 'Mental performance' })}${atabs('mindset')}
    <section class="card hero"><div class="hero-in"><small class="muted">Today's thought</small><p class="hero-q">${esc(C.daily(MOTIVATION))}</p></div></section>
    <div class="grid3">${stat('Streak', C.streak(), 'days', 'logging anything')}${stat('Journal', j.length, '', 'entries')}${stat('Goals', goals.length, '', 'active')}</div>
    <div class="cols">${card(`<p><b>${esc(ch)}</b></p>${chDone ? `<span class="badge acc">${ic('check', 14)} Done</span>` : '<button class="btn ghost sm" data-act="chDone">Mark complete</button>'}`, { title: 'Weekly challenge' })}
    ${card([['../breathe', 'drop', 'Pre-match breathing', '1-minute guided routine to settle nerves'], ['confidence', 'heart', 'Confidence journal', 'Record what went well and how you felt'], ['prematch', 'target', 'Pre-match preparation', 'Plan your focus and routine'], ['postmatch', 'ball', 'Post-match reflection', 'Learn from the game, then let it go'], ['weekly', 'book', 'Weekly reflection', weeklyDone ? 'Done this week ✓' : 'Four questions, five minutes']].map(([k, i, t, s]) => `<a class="row-item" href="#/${k.startsWith('../') ? k.slice(3) : 'mindset/' + k}"><span class="ri-ic">${ic(i)}</span><span class="ri-b"><b>${t}</b><small>${s}</small></span>${ic('next', 16)}</a>`).join(''), { title: 'Reflect' })}
    ${card(`${goals.length ? goals.map(g => `<div class="tg"><div class="row sb"><b>${esc(g.text)}</b><span class="row"><button class="icon-btn sm" data-act="goalStep" data-id="${g.id}" data-v="-10" aria-label="Decrease progress">−</button><button class="icon-btn sm" data-act="goalStep" data-id="${g.id}" data-v="10" aria-label="Increase progress">+</button></span></div>${bar(g.progress / 100)}<small class="muted">${g.progress}%${g.progress >= 100 ? ' · <button class="linkbtn" data-act="goalDone" data-id="' + g.id + '">Mark achieved</button>' : ''}</small></div>`).join('') : '<p class="small muted">No active goals.</p>'}
      <form data-form="addGoal" class="row"><input name="text" required placeholder="New goal, e.g. talk more on the pitch" maxlength="80"><button class="btn sm">${ic('plus', 16)}</button></form><p class="note">Specific, realistic goals with regular check-ins work best.</p>`, { title: 'Personal goals' })}
    ${card(U.line([{ name: 'Mood', v: mh.map(x => +x.mood) }], mh.map(x => fmt(x.date)), { min: 1, max: 5, dp: 0, emptyText: 'Journal entries with a mood rating build your motivation history.' }), { title: 'Motivation history' })}
    ${card(`<div class="ach">${S.list('goals').filter(g => g.done).slice(-6).map(g => `<div class="ach-i ok">${ic('trophy', 20)}<b>${esc(g.text)}</b><small>Achieved ${fmt(g.doneDate)}</small></div>`).join('') || '<p class="small muted">Achieved goals appear here as milestones.</p>'}</div>`, { title: 'Milestones' })}</div>`;
  };
  ACT.chDone = () => { const d = S.get('chDone', {}); d[C.weekStart()] = true; S.set('chDone', d); toast('Challenge complete — nice work'); App.render(); };
  FORMS.addGoal = d => { S.add('goals', { text: d.text, progress: 0, date: today() }); App.render(); };
  ACT.goalStep = el => { const g = S.find('goals', el.dataset.id); S.upd('goals', g.id, { progress: Math.max(0, Math.min(100, g.progress + +el.dataset.v)) }); App.render(); };
  ACT.goalDone = el => { S.upd('goals', el.dataset.id, { done: true, doneDate: today() }); toast('Goal achieved'); App.render(); };

  const FORMDEF = {
    confidence: ['Confidence journal', [['well', 'What did I do well today?'], ['felt', 'How did I feel, and why?'], ['next', 'What will I take into next time?']]],
    prematch: ['Pre-match preparation', [['focus', 'My 2–3 focus points (things I control)'], ['routine', 'My pre-match routine'], ['reset', 'My reset cue after a mistake'], ['nerves', 'If I feel nervous, I will…']]],
    postmatch: ['Post-match reflection', [['well', 'What went well?'], ['better', 'What could have gone better?'], ['learned', 'What did I learn?'], ['letgo', 'What am I letting go of?']]],
    weekly: ['Weekly reflection', [['well', 'What went well?'], ['better', 'What could have gone better?'], ['learned', 'What did you learn?'], ['improve', 'What will you improve next week?']]]
  };
  function entryForm(type) {
    const [t, q] = FORMDEF[type];
    return `${hdr(t, { back: '#/mindset' })}<form data-form="journal" data-type="${type}" class="stack card">${q.map(([k, l]) => fld(l, `<textarea name="${k}" rows="2"></textarea>`)).join('')}${U.slider('mood', 'Motivation / mood right now', 1, 5, 3, 1, ['Low', 'High'])}<p class="note">${ic('lock', 14)} Private. Only you can see journal entries.</p><button class="btn full">Save entry</button></form>`;
  }
  FORMS.journal = (d, f) => { if (!Object.entries(d).some(([k, v]) => k !== 'mood' && String(v).trim())) return toast('Write at least one answer'); S.add('journal', { date: today(), type: f.dataset.type, ...d, mood: +d.mood }); toast('Saved to your journal'); App.go('#/mindset/journal'); };
  function journal() {
    const l = S.list('journal').sort((a, b) => b.created - a.created);
    return `${hdr('Journal', { back: '#/mindset' })}${atabs('mindset/journal')}<div class="row wrap">${Object.entries(FORMDEF).map(([k, [t]]) => `<a class="btn ghost sm" href="#/mindset/${k}">${ic('plus', 14)} ${t}</a>`).join('')}</div>
    ${card(l.length ? l.map(e => { const [t, q] = FORMDEF[e.type] || [e.type === 'breathing' ? 'Breathing routine' : 'Entry', []]; return `<details class="jr"><summary><b>${esc(t)}</b> · ${fmt(e.date)}${e.mood ? ` · mood ${e.mood}/5` : ''}${e.sample ? ' ' + badge('sample') : ''}</summary>${(q.length ? q : [['text', '']]).filter(([k]) => e[k]).map(([k, l]) => `<p>${l ? `<small class="muted">${esc(l)}</small><br>` : ''}${esc(e[k])}</p>`).join('')}<button class="linkbtn" data-act="delItem" data-k="journal" data-id="${e.id}">Delete</button></details>`; }).join('') : empty('Your private journal is empty.'), { title: `${l.length} entries` })}`;
  }
})();

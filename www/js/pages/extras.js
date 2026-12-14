// ===== Extras: shareable player card, guided breathing, smart insights =====
(function () {
  const { esc, ic, hdr, card, toast, today, addDays } = U;

  // ---------- Player card (self-rated) ----------
  const ATTR = [['PAC', ['Sprint speed', 'Acceleration']], ['SHO', ['Shooting']], ['PAS', ['Passing', 'Crossing']], ['DRI', ['Dribbling', 'Ball control', 'First touch']], ['TAC', ['Positioning', 'Decision-making', 'Awareness', 'Movement', 'Game understanding']], ['PHY', ['Strength', 'Endurance', 'Jumping', 'Agility']]];
  window.cardAttrs = () => {
    const latest = {}; Object.keys(SKILLS).forEach(c => Object.entries(C.latestRatings(c)).forEach(([s, l]) => latest[s] = +l[l.length - 1].value));
    const at = ATTR.map(([k, sk]) => { const v = sk.map(s => latest[s]).filter(x => x != null); return [k, v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) : null]; });
    const have = at.filter(a => a[1] != null).map(a => a[1]);
    return { at, ovr: have.length ? Math.round(have.reduce((a, b) => a + b, 0) / have.length) : null };
  };
  PAGES.card = () => {
    const { ovr } = cardAttrs();
    return { html: `${hdr('Player card', { back: '#/profile', kicker: 'Share' })}
      ${ovr == null ? `<div class="alert info">${ic('target')}<span>Rate your skills first — your card is built from your self-ratings. <a href="#/progress/physical">Rate now</a></span></div>` : ''}
      <div class="pcard-wrap"><canvas id="pcard" width="1080" height="1440" aria-label="Your player card"></canvas><img id="pcard-img" alt="Your player card" hidden></div><p class="note ctr" id="pcard-tip" hidden>Press and hold the card to save or share it.</p>
      <div class="row"><button class="btn grow" data-act="cardShare">${ic('send', 16)} Share</button><button class="btn ghost grow" data-act="cardSave">${ic('download', 16)} Save image</button></div>
      <p class="note ctr">Ratings are your own self-ratings (×10), not measured scores. Only your first name and position appear on the card.</p>`, mount: drawCard };
  };
  function drawCard() {
    const cv = document.getElementById('pcard'); if (!cv) return; const x = cv.getContext('2d'), W = 1080, H = 1440, p = S.get('profile', {}), { at, ovr } = cardAttrs();
    const img = new Image(); img.onload = () => paint(img); img.onerror = () => paint(null); img.src = 'assets/img/hero.jpg';
    function paint(bg) {
      x.clearRect(0, 0, W, H); x.save(); x.beginPath(); x.roundRect(20, 20, W - 40, H - 40, 70); x.clip();
      x.fillStyle = '#060708'; x.fillRect(0, 0, W, H);
      if (bg) { x.globalAlpha = .85; const s = Math.max(W / bg.width, H / bg.height); x.drawImage(bg, (W - bg.width * s) / 2, -bg.height * s * .72 + 640, bg.width * s, bg.height * s); x.globalAlpha = 1; }
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(6,7,8,.15)'); g.addColorStop(.45, 'rgba(6,7,8,.35)'); g.addColorStop(.62, 'rgba(6,7,8,.92)'); g.addColorStop(1, '#060708'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#C6FF00'; x.lineWidth = 6; x.shadowColor = '#C6FF00'; x.shadowBlur = 30; x.beginPath(); x.moveTo(-50, 520); x.lineTo(700, -60); x.stroke(); x.globalAlpha = .5; x.beginPath(); x.moveTo(500, 1500); x.lineTo(1200, 900); x.stroke(); x.globalAlpha = 1; x.shadowBlur = 0;
      const F = (w, s, it = true) => `${it ? 'italic ' : ''}${w} ${s}px "Barlow Condensed", Inter, sans-serif`;
      x.fillStyle = '#C6FF00'; x.shadowColor = 'rgba(198,255,0,.6)'; x.shadowBlur = 40; x.font = F(900, 250); x.fillText(ovr ?? '–', 90, 290); x.shadowBlur = 0;
      x.fillStyle = '#fff'; x.font = F(800, 96); x.fillText((POSITIONS.find(q => q.id === p.pos1) || {}).short || '', 100, 400);
      x.font = F(900, 70); x.textAlign = 'right'; x.fillText(APP.brand.name, W - 90, 150); x.textAlign = 'left';
      x.font = F(900, 150); x.fillStyle = '#fff'; x.fillText((p.name || 'PLAYER').toUpperCase().slice(0, 12), 90, 900);
      x.fillStyle = '#C6FF00'; x.fillRect(90, 935, 900, 4);
      at.forEach(([k, v], i) => { const cx = 90 + (i % 3) * 310, cy = 1060 + Math.floor(i / 3) * 150; x.fillStyle = '#fff'; x.font = F(900, 110); x.fillText(v ?? '–', cx, cy); x.fillStyle = '#A7AEB7'; x.font = F(700, 52, false); x.fillText(k, cx + 150, cy - 10); });
      x.fillStyle = '#6A727C'; x.font = '500 30px Inter, sans-serif'; x.fillText('SELF-RATED · ' + new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).toUpperCase(), 90, 1360);
      x.restore(); x.strokeStyle = 'rgba(198,255,0,.7)'; x.lineWidth = 5; x.beginPath(); x.roundRect(22, 22, W - 44, H - 44, 68); x.stroke();
      if (window.HOSTED) { try { const im = document.getElementById('pcard-img'); im.src = cv.toDataURL('image/png'); im.hidden = false; cv.hidden = true; document.getElementById('pcard-tip').hidden = false; document.querySelector('[data-act=cardShare]').closest('.row').hidden = true; } catch (e) { } }
    }
  }
  const cardBlob = () => new Promise(r => document.getElementById('pcard').toBlob(r, 'image/png'));
  ACT.cardSave = async () => { const b = await cardBlob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${APP.brand.name.toLowerCase()}-player-card.png`; a.click(); toast('Card saved'); };
  ACT.cardShare = async () => { try { const f = new File([await cardBlob()], 'player-card.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'My player card' }); SFX.play('success'); } else ACT.cardSave(); } catch (e) { if (e.name !== 'AbortError') ACT.cardSave(); } };

  // ---------- Guided breathing (pre-match) ----------
  PAGES.breathe = () => ({ html: `${hdr('Pre-match breathing', { back: '#/mindset', kicker: 'Mindset' })}
    <div class="breathe"><div class="b-orb" id="orb"><span id="b-txt">Tap start</span></div><p class="big-n" id="b-cnt">1:00</p><p class="muted small ctr">Breathe in for 4, out for 6. Longer out-breaths can help settle pre-match nerves.</p></div>
    <button class="btn full big" data-act="breatheGo" id="b-go">${ic('play', 18)} Start</button>`, mount: () => { window.CLEANUP = () => { clearInterval(window._bt); window._bt = null; }; } });
  ACT.breatheGo = () => {
    if (window._bt) { clearInterval(window._bt); window._bt = null; App.render(); return; }
    const orb = document.getElementById('orb'), txt = document.getElementById('b-txt'), cnt = document.getElementById('b-cnt'), btn = document.getElementById('b-go'); let t = 0;
    btn.innerHTML = ic('pause', 18) + ' Stop';
    const step = () => {
      const c = t % 10; if (c === 0) { orb.className = 'b-orb in'; txt.textContent = 'Breathe in'; SFX.play('breatheIn'); } if (c === 4) { orb.className = 'b-orb out'; txt.textContent = 'Breathe out'; SFX.play('breatheOut'); }
      const left = 60 - t; cnt.textContent = `0:${String(Math.max(0, left)).padStart(2, '0')}`;
      if (left <= 0) { clearInterval(window._bt); window._bt = null; txt.textContent = 'Well done'; orb.className = 'b-orb'; btn.innerHTML = ic('replay', 18) + ' Again'; S.add('journal', { date: today(), type: 'breathing', text: '1-minute breathing routine' }); toast('Breathing routine done'); }
      t++;
    };
    step(); window._bt = setInterval(step, 1000);
  };

  // ---------- Smart insights (plain-language observations from the player's own data) ----------
  window.insights = () => {
    const out = [], t = today(), ci = S.list('checkins').filter(c => c.date > addDays(t, -7)), p = S.get('profile', {});
    if (ci.length >= 3) { const sl = ci.reduce((a, c) => a + +c.sleepH, 0) / ci.length; out.push(sl < (p.ageGroup === '18+' ? 7 : 8) ? ['moon', `Your sleep averaged ${sl.toFixed(1)} h this week — a little more could help recovery.`] : ['moon', `Sleep is on point: ${sl.toFixed(1)} h average this week.`]); }
    const r = C.acwr(); if (r && r > 1.5) out.push(['warn', 'Your training load jumped well above your recent average — build up gradually this week.']); else if (r && r < .7) out.push(['progress', 'Lighter week than usual. Fine for recovery — ramp back up gradually.']);
    const pb = C.pbs()[0]; if (pb && pb.date > addDays(t, -14)) out.push(['flame', `New PB in the ${pb.test.name.toLowerCase()} (${pb.value}${pb.test.unit}). Keep testing under the same conditions.`]);
    const st = C.streak(); if (st >= 3) out.push(['flame', `${st}-day streak. Consistency is what builds players.`]);
    const tm = S.get('team'); if (tm) { const s = teamStats(tm); if (s.next && s.next.date) { const days = Math.round((U.parse(s.next.date) - U.parse(t)) / 864e5); if (days >= 0 && days <= 3) out.push(['ball', `${days === 0 ? 'Match day' : days === 1 ? 'Match tomorrow' : 'Match in ' + days + ' days'} vs ${s.next.opp}. ${days <= 1 ? 'Keep today light and fuel well.' : 'Plan your hardest session early this week.'}`]); } }
    const ms = S.list('matches').slice(-3); if (ms.length === 3 && ms.every(m => +m.rating <= 5)) out.push(['heart', 'A few tough games in a row. Try the post-match reflection — and remember form comes back.']);
    const sk = Object.keys(SKILLS).flatMap(c => Object.entries(C.latestRatings(c)).map(([s, l]) => ({ s, v: +l[l.length - 1].value }))).sort((a, b) => a.v - b.v)[0];
    if (sk) { const d = DRILLS.find(x => x.focus.some(f => f.toLowerCase().includes(sk.s.toLowerCase().split(' ')[0]))); if (d) out.push(['target', `Your lowest self-rating is ${sk.s.toLowerCase()}. Try "${d.name}" this week.`]); }
    return out.slice(0, 3);
  };
})();

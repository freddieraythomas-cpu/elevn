// ===== Reusable 2D drill animation engine (Canvas) =====
// A drill animation is pure data: { view:[x0,y0,x1,y1], ents:[[id,team,x,y,label]], ball0:id|[x,y]|null,
//   cones:[[x,y]], mannequins:[[x,y]], steps:[{d:sec, l:'caption', mv:{id:[x,y]}, b:{to:id|[x,y], k:'pass'|'shot'|'cross'}, own:id, reset:id, scan:id}] }
// Pitch units: width 0–100 (touchline to touchline, 68 m), goal line at y=0, halfway at y≈77.
(function () {
  const COL = { you: '#C6FF00', mate: '#F2F4F6', opp: '#13243B', gk: '#4CC3FF', srv: '#9AA3AD' };
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const OFF = [1.3, -1.3];

  function Anim(canvas, drill, onUpdate) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.a = drill.anim; this.onUpdate = onUpdate || (() => { });
    this.speed = 1; this.t = 0; this.playing = false; this.build(); this.resize();
    this._rs = () => { this.resize(); this.draw(); }; window.addEventListener('resize', this._rs); this.draw(); this.emit();
  }
  const P = Anim.prototype;
  P.build = function () {
    const a = this.a; let pos = {}; a.ents.forEach(e => pos[e[0]] = [e[2], e[3]]);
    const bp = id => [pos[id][0] + OFF[0], pos[id][1] + OFF[1]];
    let holder = typeof a.ball0 === 'string' ? a.ball0 : null;
    let ball = holder ? bp(holder) : (Array.isArray(a.ball0) ? a.ball0 : null);
    this.frames = []; let t = 0;
    for (const s of a.steps) {
      if (s.reset) { holder = s.reset; ball = bp(holder); }
      const start = { ...pos }, end = { ...pos }; Object.entries(s.mv || {}).forEach(([id, p]) => end[id] = p);
      let b1 = ball, kind = null, nextHolder = holder;
      if (s.b) { kind = s.b.k || 'pass'; if (typeof s.b.to === 'string') { b1 = [end[s.b.to][0] + OFF[0], end[s.b.to][1] + OFF[1]]; nextHolder = s.b.to; } else { b1 = s.b.to; nextHolder = null; } }
      else if (holder) { kind = 'dribble'; }
      if (s.own) nextHolder = s.own;
      const d = s.d || 1.2;
      this.frames.push({ t0: t, d, start, end, b0: ball, b1, kind, holder: s.b ? null : holder, label: s.l, scan: s.scan });
      t += d; pos = end; holder = nextHolder;
      ball = s.b ? b1 : (holder && ball ? [end[holder][0] + OFF[0], end[holder][1] + OFF[1]] : ball);
    }
    this.total = t;
  };
  P.resize = function () {
    const v = this.a.view || [-4, -5, 104, 72], asp = (v[2] - v[0]) / (v[3] - v[1]), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.c.clientWidth || 340; this.c.width = w * dpr; this.c.height = (w / asp) * dpr; this.c.style.height = (w / asp) + 'px';
    this.v = v; this.k = this.c.width / (v[2] - v[0]); this.dpr = dpr;
  };
  P.m = function (p) { return [(p[0] - this.v[0]) * this.k, (p[1] - this.v[1]) * this.k]; };
  P.frameAt = function (t) { let i = this.frames.findIndex(f => t < f.t0 + f.d); if (i < 0) i = this.frames.length - 1; return i; };
  P.stateAt = function (t) {
    const i = this.frameAt(t), f = this.frames[i], lt = Math.max(0, Math.min(1, (t - f.t0) / f.d)), e = ease(lt), pos = {};
    Object.keys(f.end).forEach(id => pos[id] = lerp(f.start[id], f.end[id], e));
    let ball = null;
    if (f.kind === 'dribble' && f.holder) ball = [pos[f.holder][0] + OFF[0], pos[f.holder][1] + OFF[1]];
    else if (f.b0) ball = lerp(f.b0, f.b1 || f.b0, f.kind === 'shot' || f.kind === 'cross' ? Math.min(1, lt * 1.15) : e);
    return { i, f, lt, pos, ball };
  };
  P.pitch = function () {
    const x = this.ctx, W = this.c.width, H = this.c.height, m = p => this.m(p), k = this.k;
    const gr = x.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.max(W, H) * .75); gr.addColorStop(0, '#2F8A2C'); gr.addColorStop(.6, '#1C5E1E'); gr.addColorStop(1, '#0A2A0D'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    for (let y = -10, j = 0; y < 90; y += 7, j++) if (j % 2) { const a = m([-10, y]), b = m([110, y + 7]); x.fillStyle = 'rgba(255,255,255,.045)'; x.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.4 * this.dpr;
    const R = (x0, y0, w, h) => { const a = m([x0, y0]); x.strokeRect(a[0], a[1], w * k, h * k); };
    R(0, 0, 100, 77); R(20.4, 0, 59.2, 24.3); R(36.5, 0, 27, 8);
    const sp = m([50, 16.2]); x.beginPath(); x.arc(sp[0], sp[1], 1.5 * this.dpr, 0, 7); x.fillStyle = 'rgba(225,240,230,.35)'; x.fill();
    x.beginPath(); x.arc(sp[0], sp[1], 13.4 * k, .65, Math.PI - .65); x.stroke();
    const cc = m([50, 77]); x.beginPath(); x.arc(cc[0], cc[1], 13.4 * k, Math.PI, 2 * Math.PI); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2 * this.dpr; R(44.6, -2.4, 10.8, 2.4);
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = this.dpr; for (let i = 45.8; i < 55.4; i += 1.2) { const a = m([i, -2.4]), b = m([i, 0]); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  };
  P.arrow = function (p0, p1, col, dash, w, head = true) {
    const x = this.ctx, a = this.m(p0), b = this.m(p1), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 4) return;
    x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w * this.dpr; x.setLineDash(dash ? [6 * this.dpr, 5 * this.dpr] : []);
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.setLineDash([]);
    if (head) { const ang = Math.atan2(dy, dx), s = 7 * this.dpr; x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(b[0] - s * Math.cos(ang - .45), b[1] - s * Math.sin(ang - .45)); x.lineTo(b[0] - s * Math.cos(ang + .45), b[1] - s * Math.sin(ang + .45)); x.closePath(); x.fill(); }
    x.restore();
  };
  P.draw = function () {
    const x = this.ctx, a = this.a, st = this.stateAt(this.t), r = Math.max(9 * this.dpr, this.c.width * .027);
    this.pitch();
    (a.cones || []).forEach(p => { const q = this.m(p), s = r * .45; x.fillStyle = '#FFB020'; x.beginPath(); x.moveTo(q[0], q[1] - s); x.lineTo(q[0] + s * .8, q[1] + s * .6); x.lineTo(q[0] - s * .8, q[1] + s * .6); x.closePath(); x.fill(); });
    (a.mannequins || []).forEach(p => { const q = this.m(p); x.fillStyle = 'rgba(255,90,95,.45)'; x.strokeStyle = '#FF5A5F'; x.lineWidth = this.dpr; x.beginPath(); x.roundRect ? x.roundRect(q[0] - r * .45, q[1] - r * .9, r * .9, r * 1.8, 3) : x.rect(q[0] - r * .45, q[1] - r * .9, r * .9, r * 1.8); x.fill(); x.stroke(); });
    // faint trace of completed steps, then current step's planned movement
    this.frames.forEach((f, i) => {
      if (i > st.i) return; const cur = i === st.i, al = cur ? .55 : .14;
      Object.keys(f.end).forEach(id => { if (f.start[id][0] !== f.end[id][0] || f.start[id][1] !== f.end[id][1]) { const team = a.ents.find(e => e[0] === id)[1]; this.arrow(f.start[id], f.end[id], hexA(COL[team], al), true, 1.6, cur); } });
      if (f.kind && f.kind !== 'dribble' && f.b0 && f.b1) this.arrow(f.b0, f.b1, f.kind === 'shot' ? hexA('#C6FF00', cur ? .9 : .2) : `rgba(255,255,255,${cur ? .7 : .16})`, false, f.kind === 'shot' ? 2.6 : 1.8, cur);
    });
    if (st.f.scan) { const p = this.m(st.pos[st.f.scan]), ang = -Math.PI / 2 + Math.sin(this.t * 7) * 1.4; x.fillStyle = 'rgba(198,255,0,.16)'; x.beginPath(); x.moveTo(p[0], p[1]); x.arc(p[0], p[1], r * 3.4, ang - .45, ang + .45); x.closePath(); x.fill(); }
    a.ents.forEach(e => {
      const p = this.m(st.pos[e[0]]), col = COL[e[1]];
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(p[0] + 1.5 * this.dpr, p[1] + 2 * this.dpr, r, 0, 7); x.fill();
      if (e[1] === 'you') { x.save(); x.shadowColor = '#C6FF00'; x.shadowBlur = r * 1.6; x.strokeStyle = 'rgba(198,255,0,.55)'; x.lineWidth = 2 * this.dpr; x.beginPath(); x.arc(p[0], p[1], r * 1.45, 0, 7); x.stroke(); x.restore(); }
      x.fillStyle = col; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); if (e[1] === 'opp') { x.strokeStyle = '#4CC3FF'; x.lineWidth = 1.6 * this.dpr; x.stroke(); }
      x.fillStyle = e[1] === 'opp' ? '#fff' : '#0B0C0E'; x.font = `700 ${r * .82}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e[4] || e[0], p[0], p[1] + r * .05);
    });
    if (st.ball) { const b = this.m(st.ball); x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 1.5 * this.dpr; x.beginPath(); x.arc(b[0], b[1], r * .42, 0, 7); x.fill(); x.stroke(); }
  };
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  P.emit = function () { const i = this.frameAt(this.t); this.onUpdate({ t: this.t, total: this.total, i, n: this.frames.length, label: this.frames[i].label, playing: this.playing }); };
  P.loop = function (ts) {
    if (!this.playing) return; const dt = this.last ? (ts - this.last) / 1000 : 0; this.last = ts;
    this.t = Math.min(this.total, this.t + dt * this.speed); this.draw(); this.emit();
    if (this.t >= this.total) { this.playing = false; this.emit(); return; }
    this.raf = requestAnimationFrame(s => this.loop(s));
  };
  P.play = function () { if (this.t >= this.total) this.t = 0; this.playing = true; this.last = 0; cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(s => this.loop(s)); this.emit(); };
  P.pause = function () { this.playing = false; cancelAnimationFrame(this.raf); this.emit(); };
  P.toggle = function () { this.playing ? this.pause() : this.play(); };
  P.seek = function (t) { this.t = Math.max(0, Math.min(this.total, t)); this.draw(); this.emit(); };
  P.replay = function () { this.t = 0; this.play(); };
  P.next = function () { this.pause(); const f = this.frames[this.frameAt(this.t)]; let e = f.t0 + f.d; if (Math.abs(e - this.t) < .01) { const n = this.frames[this.frameAt(e + .001)]; e = n.t0 + n.d; } this.seek(e - .0001); };
  P.prev = function () { this.pause(); const i = this.frameAt(this.t), f = this.frames[i]; this.seek(this.t - f.t0 < .05 && i > 0 ? this.frames[i - 1].t0 : f.t0); };
  P.destroy = function () { this.pause(); window.removeEventListener('resize', this._rs); };
  window.DrillAnim = Anim; window.ANIM_COLORS = COL;
})();

// ===== Sound effects & haptics =====
// Real recorded/produced sounds from SFX Kit by Wyzowl (CC0 1.0 — free for any use). See assets/sfx/CREDITS.txt.
// Played through Web Audio for zero-latency taps; falls back to <audio> if decoding isn't available.
(function () {
  const SRC = {
    tap: 'assets/sfx/tap.mp3', nav: 'assets/sfx/nav.mp3', toggle: 'assets/sfx/toggle.mp3', success: 'assets/sfx/success.mp3', pb: 'assets/sfx/pb.mp3', confetti: 'assets/sfx/confetti.mp3',
    error: 'assets/sfx/error.mp3', swipe: 'assets/sfx/swipe.mp3', countdown: 'assets/sfx/countdown.mp3', timer: 'assets/sfx/timer.mp3', breatheIn: 'assets/sfx/breatheIn.mp3', breatheOut: 'assets/sfx/breatheOut.mp3',
    save: 'assets/sfx/save.mp3', kick: 'assets/sfx/kick.mp3'
  };
  const VOL = { tap: .5, nav: .55, toggle: .6, success: .55, pb: .65, confetti: .35, error: .5, swipe: .45, countdown: .5, timer: .55, breatheIn: .5, breatheOut: .5, save: .6, kick: .6 };
  const COMBO = { pb: ['pb', 'confetti'] };
  let ctx = null, master = null; const buf = {}, loading = {};
  const on = k => (S.get('settings', {}) || {})[k] !== false;
  const ac = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination); preload(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  const load = n => loading[n] || (loading[n] = location.protocol === 'file:' ? Promise.resolve(null) : fetch(SRC[n]).then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).then(b => (buf[n] = b)).catch(() => null));
  const preload = () => Object.keys(SRC).forEach(load);
  const fallback = n => { try { const a = new Audio(SRC[n]); a.volume = VOL[n] || .5; a.play().catch(() => { }); } catch (e) { } };
  const playOne = n => {
    if (!SRC[n]) return; const c = ac(); if (!c) return fallback(n);
    const go = b => { if (!b) return fallback(n); const s = c.createBufferSource(), g = c.createGain(); g.gain.value = VOL[n] || .5; s.buffer = b; s.connect(g); g.connect(master); s.start(); };
    buf[n] ? go(buf[n]) : load(n).then(go);
  };
  const HAPTIC = { tap: 8, nav: 6, toggle: 10, success: [12, 40, 18], save: 12, pb: [20, 50, 20, 50, 40], error: [30, 30, 30], countdown: 25, timer: [20, 60, 20], kick: 15 };
  window.SFX = {
    play(name) {
      try { if (on('sound')) (COMBO[name] || [name]).forEach(playOne); } catch (e) { }
      try { if (on('haptics') && HAPTIC[name]) { const H = window.Capacitor?.Plugins?.Haptics; if (H) H.impact({ style: name === 'pb' || name === 'error' ? 'HEAVY' : 'LIGHT' }); else if (navigator.vibrate) navigator.vibrate(HAPTIC[name]); } } catch (e) { }
    }
  };
  // Taps on any control; toasts choose a sound from what they say
  document.addEventListener('pointerdown', e => { const t = e.target.closest('button, a, .chipx, .switch, [data-act]'); if (!t) return; SFX.play(t.closest('.bnav, .side, .tabs, .feed-top') ? 'nav' : t.closest('.switch, .chipx') ? 'toggle' : 'tap'); }, { passive: true });
  const toast0 = U.toast;
  U.toast = m => { toast0(m); const s = String(m).toLowerCase(); SFX.play(/personal best|achieved|challenge complete/.test(s) ? 'pb' : /couldn|could not|not recognised|enter |type |must|no connection|doesn't look|first/.test(s) ? 'error' : /saved|added|logged|linked|updated|done|deleted|removed|complete/.test(s) ? 'success' : null); };
})();

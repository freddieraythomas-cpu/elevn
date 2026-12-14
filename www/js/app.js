// ===== App shell: router, navigation, global event delegation, notifications, boot =====
window.ACT = window.ACT || {}; window.FORMS = window.FORMS || {}; window.PAGES = window.PAGES || {}; window.ON = window.ON || {};
(function () {
  const NAV = [['home', 'Home', 'home'], ['progress', 'Progress', 'progress'], ['training', 'Training', 'cone'], ['nutrition', 'Nutrition', 'fork'], ['recovery', 'Recovery', 'moon'], ['advice', 'Advice', 'chat'], ['profile', 'Profile', 'user']];
  const SECTION = { matches: 'progress', team: 'progress', feed: 'training', card: 'profile', breathe: 'advice', drill: 'training', mindset: 'advice', settings: 'profile', privacy: 'profile', notifications: 'profile' };
  const OPEN = ['welcome', 'register', 'login'];
  let lastPath = '';
  const App = window.App = {};
  // Embedded hosts (sandboxed frames) may not keep '#/route' hashes: App.go remembers the route itself as a fallback
  App.cur = () => (location.hash.startsWith('#/') ? location.hash : App._h) || '#/home';
  App.go = h => { App._h = h; try { location.hash = h; } catch (e) { } if (location.hash !== h) { U.close(); App.render(); } };
  window.HOSTED = window.self !== window.top && !window.Capacitor;
  App.render = function () {
    if (window.CUR_ANIM) { CUR_ANIM.destroy(); window.CUR_ANIM = null; }
    if (window.CLEANUP) { CLEANUP(); window.CLEANUP = null; }
    const raw = App.cur().replace(/^#\/?/, '') || 'home', [path, qs] = raw.split('?'), parts = path.split('/'), q = Object.fromEntries(new URLSearchParams(qs || ''));
    const acct = S.get('account'), sess = S.get('session'), prof = S.get('profile');
    let name = parts[0];
    if (!acct || !sess) { if (!OPEN.includes(name)) name = 'welcome'; }
    else if (acct.ageBand === 'u13' && !acct.parentConsent) name = 'consent';
    else if (!prof?.onboarded) { if (name !== 'onboarding') { name = 'onboarding'; parts.length = 1; } }
    else if (OPEN.includes(name) || name === 'consent') name = 'home';
    const pg = PAGES[name] || PAGES.home, args = name === parts[0] ? parts.slice(1) : [];
    document.body.classList.toggle('no-nav', OPEN.includes(name) || name === 'onboarding' || name === 'consent');
    let r; try { r = pg(args, q); } catch (e) { console.error(e); r = `<div class="empty">${U.ic('warn', 28)}<p>Something went wrong loading this screen.</p><a class="btn sm" href="#/home">Go home</a></div>`; }
    const view = document.getElementById('view');
    view.innerHTML = (S.persistent || document.body.classList.contains('no-nav') === false ? '' : `<div class="alert warn">${U.ic('warn')}<span>This preview can't save to your device, so data resets when it closes. The installed app and the browser version save normally.</span></div>`) + (typeof r === 'string' ? r : r.html);
    if (r && r.mount) r.mount();
    const sec = SECTION[name] || name;
    document.querySelectorAll('[data-nav]').forEach(a => { a.classList.toggle('on', a.dataset.nav === sec); a.setAttribute('aria-current', a.dataset.nav === sec ? 'page' : 'false'); });
    if (path !== lastPath) { window.scrollTo(0, 0); view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); }
    lastPath = path;
    document.title = APP.brand.name;
  };
  const navHtml = cls => NAV.map(([k, l, i]) => `<a href="#/${k}" data-nav="${k}" class="${cls}">${U.ic(i, 22)}<span>${l}</span></a>`).join('');

  // ---- Global event delegation: every interactive element maps to a registered handler ----
  document.addEventListener('click', e => {
    if (e.target.id === 'modal') return U.close();
    const ln = e.target.closest('a[href^="#"]'); const inner = e.target.closest('[data-act]'); if (ln && !e.defaultPrevented && !(inner && ln.contains(inner) && inner !== ln)) { e.preventDefault(); const h = ln.getAttribute('href'); if (App.cur() === h) App.render(); else App.go(h); return; }
    const sb = e.target.closest('button'), sf = sb && sb.form;
    if (sf && sf.dataset.form && (sb.getAttribute('type') || 'submit') === 'submit' && !sb.dataset.act) { e.preventDefault(); if (!sf.reportValidity()) return; const h = FORMS[sf.dataset.form]; if (h) h(U.formData(sf), sf); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    const f = ACT[a.dataset.act]; if (f) { e.preventDefault(); f(a, e); } else console.warn('No handler for', a.dataset.act);
  });
  ACT.closeModal = () => U.close();
  ACT.askYes = () => { const f = U._ask; U.close(); if (f) f(); };
  document.addEventListener('submit', e => { const f = e.target; if (!f.dataset.form) return; e.preventDefault(); const h = FORMS[f.dataset.form]; if (h) h(U.formData(f), f); });
  const onInput = e => {
    const el = e.target;
    if (el.hasAttribute('data-out')) el.closest('.sl').querySelector('output').textContent = el.value;
    if (el.id === 'anim-tl') return ON.animTl && ON.animTl(el);
    const on = el.dataset.on; if (on && ON[on] && (e.type === 'input' ? el.tagName !== 'SELECT' : true)) ON[on](el, e);
  };
  document.addEventListener('input', onInput); document.addEventListener('change', e => { if (e.target.tagName === 'SELECT') onInput(e); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') U.close(); if (e.key === 'Enter' && !e.shiftKey && e.target.matches('.chatbox textarea')) { e.preventDefault(); const b = e.target.form.querySelector('button:not([type=button])'); if (b) b.click(); } });
  window.addEventListener('hashchange', () => { U.close(); App.render(); });
  window.addEventListener('online', () => U.toast('Back online')); window.addEventListener('offline', () => U.toast('You\'re offline — your data is still saved on this device'));

  // ---- Notifications (Capacitor Local Notifications on Android, Web Notifications in browser) ----
  const MSG = { training: 'Time for today\'s training session.', checkin: 'Quick recovery check-in? It takes under a minute.', hydration: 'Hydration check — have a drink.', goals: 'Take a moment to update your goals.', weekly: 'Weekly reflection: four questions, five minutes.', schedule: 'Check your training plan for this week.' };
  const timers = [];
  window.Notif = {
    schedule() {
      timers.forEach(clearTimeout); timers.length = 0;
      const s = S.get('settings'); if (!s || !S.get('session')) return; const n = s.notif || {}, [q0, q1] = s.quiet || ['21:30', '07:30'];
      const quiet = t => q0 > q1 ? (t >= q0 || t < q1) : (t >= q0 && t < q1);
      const LN = window.Capacitor?.Plugins?.LocalNotifications;
      const items = Object.entries(n).filter(([k, v]) => v.on && !quiet(v.time)).map(([k, v], i) => ({ k, v, i }));
      if (LN) {
        LN.requestPermissions().catch(() => { });
        LN.cancel({ notifications: Object.keys(MSG).map((k, i) => ({ id: 100 + i })) }).catch(() => { });
        LN.schedule({ notifications: items.map(({ k, v }) => { const [h, m] = v.time.split(':').map(Number); return { id: 100 + Object.keys(MSG).indexOf(k), title: APP.brand.name, body: MSG[k], schedule: { on: k === 'weekly' ? { weekday: 1, hour: h, minute: m } : { hour: h, minute: m }, allowWhileIdle: true } }; }) }).catch(e => console.warn(e));
        return;
      }
      const now = new Date(), sent = S.get('notifSent', {});
      items.forEach(({ k, v }) => {
        if (k === 'weekly' && now.getDay() !== 0) return;
        const [h, m] = v.time.split(':').map(Number), at = new Date(); at.setHours(h, m, 0, 0); const ms = at - now, key = k + U.today();
        if (ms > 0 && ms < 864e5 && !sent[key]) timers.push(setTimeout(() => { const st = S.get('notifSent', {}); if (st[key]) return; st[key] = 1; S.set('notifSent', st); if ('Notification' in window && Notification.permission === 'granted') new Notification(APP.brand.name, { body: MSG[k], icon: 'assets/icon.svg' }); else U.toast(MSG[k]); }, ms));
      });
    }
  };

  // ---- Boot ----
  function boot() {
    document.getElementById('side').innerHTML = `<div class="side-brand">${U.wordmark()}</div>${navHtml('side-a')}<div class="side-foot">${APP.demoMode ? '<span class="badge">Demo mode</span>' : ''}</div>`;
    document.getElementById('bnav').innerHTML = navHtml('bn-a');
    document.getElementById('splash-logo').innerHTML = `<span class="wm xl">${U.esc(APP.brand.name)}</span><p class="tagline">TRAIN. IMPROVE. PERFORM.</p>`;
    document.documentElement.style.setProperty('--acc', APP.brand.accent);
    applyA11y(); App.render(); Notif.schedule();
    const SB = window.Capacitor?.Plugins?.StatusBar; if (SB) { SB.setBackgroundColor({ color: '#0B0C0E' }).catch(() => { }); SB.setStyle({ style: 'DARK' }).catch(() => { }); }
    const AppP = window.Capacitor?.Plugins?.App; if (AppP) AppP.addListener('backButton', () => { if (!document.getElementById('modal').hidden) U.close(); else if (App.cur() !== '#/home') history.back(); else AppP.exitApp(); });
    setTimeout(() => document.getElementById('splash').classList.add('out'), 700);
    setTimeout(() => document.getElementById('splash').remove(), 1200);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => { });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();

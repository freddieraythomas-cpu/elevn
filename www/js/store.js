// ===== Data layer: localStorage today, Supabase-ready via S.sync hook =====
(function () {
  const P = APP.storagePrefix;
  let LS = null; try { const k = P + '__t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); LS = localStorage; } catch (e) { }
  const MEMS = {}; // used when device storage is blocked (e.g. sandboxed previews)
  const store = LS || { getItem: k => k in MEMS ? MEMS[k] : null, setItem: (k, v) => { MEMS[k] = String(v); }, removeItem: k => { delete MEMS[k]; }, keys: () => Object.keys(MEMS) };
  const keys = () => LS ? Object.keys(localStorage) : store.keys();
  const S = {
    persistent: !!LS,
    mem: {}, // session-only memory (never persisted)
    get(k, d) { try { const v = store.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { store.setItem(P + k, JSON.stringify(v)); return true; } catch (e) { U.toast('Could not save — device storage unavailable'); return false; } },
    list(k) { return S.get(k, []); },
    add(k, o) { const l = S.list(k); o.id = o.id || U.uid(); o.created = o.created || Date.now(); l.push(o); S.set(k, l); S.sync('upsert', k, o); return o; },
    upd(k, id, p) { const l = S.list(k); const i = l.findIndex(x => x.id === id); if (i > -1) { l[i] = { ...l[i], ...p }; S.set(k, l); S.sync('upsert', k, l[i]); } },
    del(k, id) { S.set(k, S.list(k).filter(x => x.id !== id)); S.sync('delete', k, { id }); },
    find(k, id) { return S.list(k).find(x => x.id === id); },
    COLLECTIONS: ['sessions', 'matches', 'tests', 'ratings', 'targets', 'food', 'water', 'checkins', 'journal', 'goals', 'chats', 'customFoods', 'myClips'],
    exportAll() {
      const a = S.get('account', {});
      const o = { exported: new Date().toISOString(), app: APP.brand.name, account: { email: a.email, ageBand: a.ageBand, created: a.created, parentConsent: a.parentConsent }, profile: S.get('profile'), team: S.get('team'), settings: S.get('settings'), nutritionTargets: S.get('nutTargets') };
      S.COLLECTIONS.forEach(k => o[k] = S.list(k)); return o;
    },
    wipe() { keys().filter(k => k.startsWith(P)).forEach(k => store.removeItem(k)); S.mem = {}; },
    clearSample() { S.COLLECTIONS.forEach(k => S.set(k, S.list(k).filter(x => !x.sample))); },
    hasSample() { return S.COLLECTIONS.some(k => S.list(k).some(x => x.sample)); },
    // Backend hook. When a real backend is configured (see js/db.js) writes are mirrored there.
    sync(op, k, o) { if (window.DB && DB.enabled) DB.push(op, k, o); }
  };
  window.S = S;
})();

// ===== Supabase adapter (inactive until configured) =====
(function () {
  const cfg = APP.supabase;
  const TABLE = { sessions: 'training_sessions', matches: 'match_records', tests: 'progress_records', ratings: 'progress_records', targets: 'goals', goals: 'goals', food: 'nutrition_entries', water: 'nutrition_entries', checkins: 'recovery_entries', journal: 'journals', chats: 'ai_conversations', customFoods: 'nutrition_entries' };
  window.DB = {
    enabled: !!(cfg.url && cfg.anonKey && window.supabase),
    status() { return this.enabled ? 'Connected to Supabase' : 'Not connected — demo mode (data on this device only)'; },
    async push(op, k, o) {
      try {
        const c = this.client || (this.client = window.supabase.createClient(cfg.url, cfg.anonKey));
        const { data: { user } } = await c.auth.getUser(); if (!user) return;
        const t = TABLE[k]; if (!t) return;
        if (op === 'delete') await c.from(t).delete().eq('client_id', o.id);
        else await c.from(t).upsert({ client_id: o.id, user_id: user.id, kind: k, payload: o }, { onConflict: 'client_id' });
      } catch (e) { console.warn('Sync failed — kept locally', e); }
    }
  };
})();

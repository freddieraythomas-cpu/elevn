// ===== UI kit: helpers, icons, components, charts =====
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [a, b, c] = String(s).split('-').map(Number); return new Date(a, (b || 1) - 1, c || 1); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const fmt = (s, o = { day: 'numeric', month: 'short' }) => s ? parse(s).toLocaleDateString('en-GB', o) : '';
  const arr = x => x == null ? [] : [].concat(x);
  const I = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H10v6H4a1 1 0 0 1-1-1z"/>',
    progress: '<path d="M4 20V11M10 20V5M16 20v-8M21 20H3"/>',
    cone: '<path d="M10 3h4l4.5 15h-13zM7.6 11h8.8M3 21h18"/>',
    fork: '<path d="M7 3v7a3 3 0 0 0 3 3v8M13 3v7a3 3 0 0 1-3 3M10 3v6M17.5 3c-2 2-2.5 6-.5 9v9"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    back: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>', skipf: '<path d="M5 5l9 7-9 7zM17 5v14"/>', skipb: '<path d="M19 5l-9 7 9 7zM7 5v14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1 1.5 2 2 2 0-2 0-4 1-7z"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9 18h6"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 2.9-1.5 4.7h-5L8 10.4zM12 3v4.5M16 10.4l4.3-1.4M14.5 15.1l2.7 3.8M9.5 15.1l-2.7 3.8M8 10.4L3.7 9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
    warn: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>', heart: '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;
  const logo = (s = 36) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l18 10v22L24 45 6 35V13z" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round"/><path d="M14 33l5-18h5l-5 18zM25 33l5-18h5l-5 18z" fill="var(--acc)"/></svg>`;
  const wordmark = () => `<span class="wm">${esc(APP.brand.name)}</span>`;
  const pitchSvg = () => `<svg viewBox="0 0 100 70" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width=".25"><rect x="2" y="2" width="96" height="66"/><path d="M50 2v66"/><circle cx="50" cy="35" r="9"/><rect x="2" y="17" width="15" height="36"/><rect x="83" y="17" width="15" height="36"/><rect x="2" y="27" width="5" height="16"/><rect x="93" y="27" width="5" height="16"/></svg>`;
  const hdr = (title, o = {}) => `<header class="hdr">${o.back ? `<a class="icon-btn" href="${o.back}" aria-label="Back">${ic('back')}</a>` : ''}<div class="hdr-t">${o.kicker ? `<small>${esc(o.kicker)}</small>` : ''}<h1>${esc(title)}</h1></div>${o.right || ''}</header>`;
  const card = (body, o = {}) => `<section class="card ${o.cls || ''}">${o.title ? `<div class="card-h"><h3>${esc(o.title)}</h3>${o.right || ''}</div>` : ''}${body}</section>`;
  const stat = (label, val, unit = '', sub = '') => `<div class="stat"><span class="stat-l">${esc(label)}</span><span class="stat-v">${val}<em>${unit}</em></span>${sub ? `<span class="stat-s">${sub}</span>` : ''}</div>`;
  const ring = (pct, center, label, col = 'var(--acc)') => { const r = 26, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0)); return `<div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" stroke="var(--line)" stroke-width="6" fill="none"/><circle cx="32" cy="32" r="${r}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 32 32)"/></svg><b>${center}</b><span>${esc(label)}</span></div>`; };
  const bar = (pct, col) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, (pct || 0) * 100))}%;${col ? 'background:' + col : ''}"></i></div>`;
  const empty = (t, cta, href, icn = 'ball') => `<div class="empty">${ic(icn, 28)}<p>${esc(t)}</p>${cta ? `<a class="btn sm" href="${href}">${esc(cta)}</a>` : ''}</div>`;
  const badge = (t, k = '') => `<span class="badge ${k}">${esc(t)}</span>`;
  const opt = (a, val) => a.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(val ?? '') ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
  const chips = (name, a, vals = [], type = 'checkbox') => `<div class="chips">${a.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<label class="chipx"><input type="${type}" name="${name}" value="${esc(v)}"${arr(vals).includes(v) ? ' checked' : ''}><span>${esc(l)}</span></label>`; }).join('')}</div>`;
  const fld = (label, input, hint = '') => `<label class="fld"><span>${esc(label)}</span>${input}${hint ? `<small>${hint}</small>` : ''}</label>`;
  const slider = (name, label, min, max, val, step = 1, ends = ['', '']) => `<label class="sl"><span class="sl-h"><span>${esc(label)}</span><output>${val}</output></span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${val}" data-out><span class="sl-e"><small>${esc(ends[0])}</small><small>${esc(ends[1])}</small></span></label>`;
  const seg = (items, cur, act) => `<div class="seg">${items.map(([v, l]) => `<button type="button" data-act="${act}" data-v="${v}" class="${v === cur ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
  const toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2600); };
  const modal = html => { const m = document.getElementById('modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><button class="icon-btn sheet-x" data-act="closeModal" aria-label="Close">${ic('x')}</button>${html}</div>`; m.hidden = false; };
  const ask = (msg, fn, yes = 'Delete') => { U._ask = fn; modal(`<h2>Are you sure?</h2><p>${esc(msg)}</p><div class="row" style="margin-top:16px"><button class="btn ghost grow" data-act="closeModal">Cancel</button><button class="btn danger grow" data-act="askYes">${esc(yes)}</button></div>`); };
  const close = () => { const m = document.getElementById('modal'); m.hidden = true; m.innerHTML = ''; };
  const formData = f => { const o = {}; for (const [k, v] of new FormData(f)) { if (k in o) o[k] = [].concat(o[k], v); else o[k] = v; } return o; };
  const hash = async s => { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'weak' + h; } };
  const download = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };

  // ---- Charts (SVG, no dependencies) ----
  function line(series, labels, o = {}) {
    const W = 320, H = o.h || 140, pl = 30, pr = 8, pt = 10, pb = 22;
    const all = series.flatMap(s => s.v).filter(v => v != null && !isNaN(v));
    if (!all.length) return empty(o.emptyText || 'No data for this period yet', null, null, 'progress');
    let mn = o.min ?? Math.min(...all), mx = o.max ?? Math.max(...all); if (mn === mx) { mn -= 1; mx += 1; }
    const n = labels.length, X = i => pl + (n < 2 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (n - 1)), Y = v => pt + (1 - (v - mn) / (mx - mn)) * (H - pt - pb);
    let g = '';
    for (let k = 0; k <= 3; k++) { const v = mn + (mx - mn) * k / 3, y = Y(v); g += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" class="gl"/><text x="${pl - 5}" y="${y + 3}" class="ax" text-anchor="end">${+v.toFixed(o.dp ?? 1)}</text>`; }
    const step = Math.ceil(n / 6); labels.forEach((l, i) => { if (i % step === 0 || i === n - 1) g += `<text x="${X(i)}" y="${H - 6}" class="ax" text-anchor="middle">${esc(l)}</text>`; });
    series.forEach((s, si) => {
      const col = s.c || (si ? 'var(--tx2)' : 'var(--acc)'), P = [], pts = [];
      s.v.forEach((v, i) => { if (v == null || isNaN(v)) return; P.push([X(i), Y(v)]); pts.push(`<circle cx="${X(i)}" cy="${Y(v)}" r="${si ? 2.4 : 3.2}" fill="${si ? col : 'var(--bg)'}" stroke="${col}" stroke-width="2"><title>${esc(labels[i])}: ${v}</title></circle>`); });
      let d = P.length ? `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}` : '';
      for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2; d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
      const gid = 'g' + Math.random().toString(36).slice(2, 7);
      if (si === 0 && P.length > 1) g += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".32"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${P[P.length - 1][0]},${H - pb}L${P[0][0]},${H - pb}Z" fill="url(#${gid})"/>`;
      g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${si ? 2 : 2.6}" stroke-linecap="round" class="${si ? '' : 'glowline'}" ${s.dash ? 'stroke-dasharray="4 4"' : ''}/>${pts.join('')}`;
    });
    const lg = series.length > 1 ? `<div class="lg">${series.map((s, i) => `<span><i style="background:${s.c || (i ? 'var(--tx2)' : 'var(--acc)')}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>${lg}`;
  }
  function bars(vals, labels, o = {}) {
    const W = 320, H = o.h || 130, pb = 20, pt = 8, mx = Math.max(...vals, o.max || 0, 1), n = vals.length, bw = (W - 10) / n;
    if (!vals.some(v => v > 0)) return empty(o.emptyText || 'Nothing logged yet', null, null, 'progress');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="bgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C6FF00"/><stop offset="1" stop-color="#5E7A00"/></linearGradient></defs>${vals.map((v, i) => { const h = (H - pb - pt) * v / mx, x = 5 + i * bw + bw * .18; return `<rect x="${x}" y="${H - pb - h}" width="${bw * .64}" height="${Math.max(h, v ? 2 : 0)}" rx="4" fill="${o.colorFn ? o.colorFn(v, i) : (i === n - 1 ? 'url(#bgr)' : 'rgba(198,255,0,.28)')}"><title>${esc(labels[i])}: ${Math.round(v)}</title></rect><text x="${x + bw * .32}" y="${H - 6}" class="ax" text-anchor="middle">${esc(labels[i])}</text>`; }).join('')}</svg>`;
  }
  function radar(axes, max = 10) {
    if (!axes.length || axes.every(a => !a.v)) return empty('Rate yourself to see your profile shape', 'Rate skills', '#/progress/physical', 'target');
    const cx = 120, cy = 105, R = 78, n = axes.length, pt = (i, r) => [cx + r * Math.sin(2 * Math.PI * i / n), cy - r * Math.cos(2 * Math.PI * i / n)];
    let g = ''; [.25, .5, .75, 1].forEach(f => g += `<polygon points="${axes.map((_, i) => pt(i, R * f).join(',')).join(' ')}" fill="none" class="gl"/>`);
    axes.forEach((a, i) => { const [x, y] = pt(i, R + 16); g += `<line x1="${cx}" y1="${cy}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" class="gl"/><text x="${x}" y="${y + 3}" class="ax" text-anchor="middle">${esc(a.l)}</text>`; });
    g += `<polygon points="${axes.map((a, i) => pt(i, R * (a.v || 0) / max).join(',')).join(' ')}" fill="var(--acc)" fill-opacity=".16" stroke="var(--acc)" stroke-width="2"/>`;
    return `<svg class="chart radar" viewBox="0 0 240 210">${g}</svg>`;
  }
  window.U = { esc, uid, iso, parse, today, addDays, fmt, arr, ic, logo, wordmark, pitchSvg, hdr, card, stat, ring, bar, empty, badge, opt, chips, fld, slider, seg, toast, modal, close, ask, formData, hash, download, line, bars, radar };
})();

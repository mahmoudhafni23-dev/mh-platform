import { DICT } from './i18n.js';
export const S = { lang: localStorage.getItem('mh-lang') || 'ar', theme: localStorage.getItem('mh-theme') || 'dark', user: null, cfg: null };
export const t = (k, v) => { let s = (DICT[S.lang] && DICT[S.lang][k]) ?? DICT.en[k] ?? k; if (v) for (const x in v) s = s.replaceAll('{' + x + '}', v[x]); return s; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const L = (o, f) => (S.lang === 'ar' ? (o[f + '_ar'] || o[f + '_en']) : (o[f + '_en'] || o[f + '_ar'])) || '';
export const num = n => new Intl.NumberFormat(S.lang === 'ar' ? 'ar-EG' : 'en-US').format(n ?? 0);
export const fdate = d => d ? new Intl.DateTimeFormat(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(d)) : '';
export const fsize = b => !b ? '' : '\u2066' + (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB') + '\u2069';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>', gold: '<path d="M12 3 4 9l8 12 8-12z"/><path d="M4 9h16M9 9l3 12 3-12"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>', news: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  check: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  whatsapp: '<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>', logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>', heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>'
};
export const ic = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
let toastT;
export function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2600); }
export const STATIC = () => !!window.MH_STATIC;
export const asset = p => (window.MH_STATIC ? '' : '/') + p;
export const fileUrl = (s, dl) => window.MH_STATIC ? s.file : `/api/standards/${s.id}/${dl ? 'download' : 'file'}`;
export async function api(url, opt = {}) {
  if (window.MH_STATIC) return window.MH_STATIC(url, opt);
  const o = { method: opt.method || 'GET', headers: { 'X-MH': '1' }, credentials: 'same-origin' };
  if (opt.json !== undefined) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(opt.json); }
  if (opt.form) o.body = opt.form;
  const r = await fetch(url, o);
  let d = null; try { d = await r.json(); } catch { }
  if (!r.ok) { const e = new Error((d && d.error) || 'server'); e.status = r.status; throw e; }
  return d;
}
export const errMsg = e => { const k = 'err.' + (e.message || 'server'); const m = t(k); return m === k ? t('err.server') : m; };
export function stars(avg, n, extra = '') {
  const a = Math.round(avg || 0);
  return `<span class="stars" title="${avg || 0}">${[1, 2, 3, 4, 5].map(i => ic('star', i <= a ? 'on' : 'off')).join('')}</span>${n ? `<small>(${num(n)})</small>` : ''}${extra}`;
}
export function applyIdentity() {
  const id = S.cfg.identity, c = id.colors, r = document.documentElement.style;
  r.setProperty('--gold', c.gold); r.setProperty('--gold-l', c.goldLight); r.setProperty('--gold-d', c.goldDark);
  const css = document.getElementById('idcss') || Object.assign(document.createElement('style'), { id: 'idcss' });
  css.textContent = `[data-theme=dark]{--bg:${c.bg};--bg2:${c.bg2};--card:${c.bg2};--tx:${c.text};--tx2:${c.text2}}[data-theme=light]{--bg:${c.lightBg};--tx:${c.darkText}}`;
  document.head.appendChild(css);
  const logo = logoUrl(); $('#favicon').href = logo; $('#favicon').type = id.logo ? '' : 'image/svg+xml';
  document.title = L(id, 'name');
}
export const logoUrl = () => S.cfg.identity.logo ? asset('media/' + S.cfg.identity.logo + '?v=4') : asset('logo.svg');
export function setLang(l) { S.lang = l; localStorage.setItem('mh-lang', l); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; }
export function setTheme(th) { S.theme = th; localStorage.setItem('mh-theme', th); document.documentElement.dataset.theme = th; document.querySelector('meta[name=theme-color]').content = th === 'dark' ? '#111111' : th === 'light' ? '#F5F2E9' : '#E6D08A'; }
export function share(title, url) {
  return `<div class="pop-share"><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}">${ic('whatsapp')} WhatsApp</a>
  <a class="btn sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}">Telegram</a>
  <button class="btn sm" data-copy="${esc(url)}">${ic('link')} ${t('copy_link')}</button></div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); toast(t('copied')); } catch { prompt(t('copy_link'), b.dataset.copy); }
});

// Static edition: count this device's downloads (localStorage only)
document.addEventListener('click', e => {
  const a = e.target && e.target.closest ? e.target.closest('a[data-dl]') : null;
  if (!a) return;
  try { const d = JSON.parse(localStorage.getItem('mh_dls') || '{}'); d.n = (d.n || 0) + 1; localStorage.setItem('mh_dls', JSON.stringify(d)); } catch (_) {}
  if (window.goatcounter && window.goatcounter.count) { try { window.goatcounter.count({ path: 'download', event: true, title: 'PDF download' }); } catch (_) {} }
});

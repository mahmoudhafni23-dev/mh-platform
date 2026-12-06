import { S, t, esc, L, $, $$, ic, api, applyIdentity, logoUrl, asset, setLang, setTheme, toast } from './core.js';
import * as P from './public.js';
import { admin } from './admin.js';

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__bip = e; const b = document.getElementById('instgo'); if (b) b.style.display = ''; });
async function boot() {
  setLang(S.lang); setTheme(S.theme);
  const [cfg, me, st] = await Promise.all([api('/api/config'), api('/api/me'), api('/api/setup/status')]);
  S.cfg = cfg; S.user = me.user && window.MH_STATIC ? { ...me.user, name: t('st_local_user') } : me.user; S.needsSetup = st.needsSetup;
  applyIdentity();
  if (!sessionStorage.getItem('mh-v')) { sessionStorage.setItem('mh-v', '1'); api('/api/track/visit', { method: 'POST', json: {} }).catch(() => { }); }
  render();
  greeting();
}
// Elegant greeting once per session (new tab/visit) ("لا تنسونا من صالح الدعاء")
function greeting() {
  try { if (sessionStorage.getItem('mh-greet-v2')) return; } catch (_) { return; }
  const ov = document.createElement('div');
  ov.className = 'greet';
  ov.innerHTML = `<div class="greet-card" role="dialog" aria-label="${esc(t('greet_dua'))}">
    <div class="greet-logo"><img src="${asset('media/logo-full.jpg?v=3')}" alt=""></div>
    <p class="greet-bism">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</p>
    <hr class="greet-hr">
    <p class="greet-dua">اللَّهُمَّ انْفَعْنَا بِمَا عَلَّمْتَنَا<br>وَعَلِّمْنَا مَا يَنْفَعُنَا<br>وَزِدْنَا عِلْمًا وَعَمَلًا وَتَوْفِيقًا</p>
    <p class="greet-had">« مَن سلَك طريقًا يلتمِس فيه علمًا، سهَّل اللهُ له طريقًا إلى الجنّة »</p>
    <button class="greet-go" type="button">ابدأ الاستفادة — حفظكم الله <img class="greet-ic" src="media/emoji-1f932.svg" alt="" width="28" height="28" decoding="async"></button>
  </div>`;
  let done = false;
  try { sessionStorage.setItem('mh-greet-v2', '1'); } catch (_) { }
  const close = () => { if (done) return; done = true; ov.classList.remove('show'); setTimeout(() => ov.remove(), 450); };
  ov.querySelector('.greet-go').onclick = close;
  ov.onclick = e => { if (e.target === ov) close(); };
  document.body.appendChild(ov);
  setTimeout(() => ov.classList.add('show'), 800);
}
function shell() {
  const id = S.cfg.identity, r = (location.hash.slice(1) || '/').split('?')[0].split('/')[1] || '';
  const nav = [['', 'home'], ['library', 'library'], ['videos', 'videos'], ['tools', 'tools'], ['news', 'news'], ['about', 'about_h_short']];
  const themes = [['light', 'sun'], ['dark', 'moon'], ['gold', 'gold']];
  return `<header class="hdr"><div class="wrap">
  <a class="brand" href="#/"><img src="${logoUrl()}" alt="${esc(id.short)}"><span>${esc(L(id, 'name'))}<small>${esc(S.lang === 'ar' ? id.name_en : id.name_ar)}</small></span></a>
  <nav class="nav" id="nav" aria-label="main">${nav.map(([h, k]) => `<a href="#/${h}" class="${r === h ? 'on' : ''}">${t(k)}</a>`).join('')}</nav><span class="sp"></span>
  <div class="tools-r">
   <div class="menu"><button class="btn sm" id="thb" aria-haspopup="true" aria-label="${t('theme')}">${ic(themes.find(x => x[0] === S.theme)[1])}<span class="hide-m">${t('theme_' + S.theme)}</span></button>
    <div class="pop" id="thp">${themes.map(([k, i]) => `<button data-theme="${k}" class="${S.theme === k ? 'on' : ''}">${ic(i)} ${t('theme_' + k)}</button>`).join('')}</div></div>
   <button class="btn pri sm" id="gd" aria-label="${S.lang === 'ar' ? 'كيف تستخدم المنصة' : 'How to use the platform'}" title="${S.lang === 'ar' ? 'كيف تستخدم المنصة' : 'How to use the platform'}"><span aria-hidden="true" style="font-weight:800">?</span><span class="hide-m">${S.lang === 'ar' ? 'كيف تستخدم المنصة' : 'How to use'}</span></button>
   <button class="btn sm" id="lg" aria-label="language">${ic('globe')}<span class="hide-m">${S.lang === 'ar' ? 'EN' : 'عربي'}</span></button>
   ${S.user ? `<div class="menu"><button class="btn sm" id="umb" aria-haspopup="true">${ic('user')}<span class="hide-m">${esc(S.user.local ? t('st_local_user') : S.user.name.split(' ')[0])}</span></button><div class="pop" id="ump"><a href="#/account">${ic('heart')} ${t('my_account')}</a>${S.user.role === 'admin' ? `<a href="#/admin">${ic('chart')} ${t('admin')}</a>` : ''}${S.user.local ? '' : `<button id="lo">${ic('logout')} ${t('logout')}</button>`}</div></div>` : `<a class="btn pri sm" href="#/login">${t('login')}</a>`}
   <button class="btn sm burger" id="bg" aria-label="menu">${ic('menu')}</button></div></div></header>
  <main id="view"></main>${footer()}`;
}
function footer() {
  const id = S.cfg.identity;
  return `<footer class="foot"><div class="wrap"><div><div style="display:flex;gap:10px;align-items:center;color:#fff;font-weight:800"><img src="${logoUrl()}" width="40" height="40" style="border-radius:10px" alt="">${esc(L(id, 'name'))}</div><p style="font-size:.9rem">${esc(L(id, 'official'))}</p></div>
  <div><h4>${t('links')}</h4><a href="#/library">${t('library')}</a><a href="#/videos">${t('videos')}</a><a href="#/tools">${t('tools')}</a><a href="#/news">${t('news')}</a><a href="#/about">${t('about_h_short')}</a></div>
  <div><h4>${t('contact')}</h4>${id.email ? `<a href="mailto:${esc(id.email)}">${esc(id.email)}</a>` : ''}${id.whatsapp ? `<a target="_blank" rel="noopener" href="https://wa.me/${esc(id.whatsapp.replace(/\D/g, ''))}">WhatsApp</a>` : ''}
   ${[['linkedin', 'LinkedIn'], ['facebook', 'Facebook'], ['youtube', 'YouTube'], ['telegram', 'Telegram']].filter(x => id[x[0]]).map(x => `<a target="_blank" rel="noopener" href="${esc(id[x[0]])}">${x[1]}</a>`).join('')}
   ${!id.email && !id.whatsapp && !id.linkedin && !id.facebook && !id.youtube && !id.telegram ? `<span style="color:#9a9684;font-size:.85rem">${t('contact_unset')}</span>` : ''}</div>
  <div class="fine">${esc(L(id, 'disclaimer'))}<br>© ${new Date().getFullYear()} ${esc(L(id, 'name'))}</div></div></footer>`;
}
async function route() {
  const v = $('#view'); if (!v) return;
  const [path, qs] = (location.hash.slice(1) || '/').split('?'); const q = new URLSearchParams(qs || '');
  const p = path.split('/').filter(Boolean);
  window.scrollTo(0, 0);
  try {
    if (S.needsSetup && p[0] !== 'setup') { location.hash = '#/setup'; return; }
    switch (p[0]) {
      case undefined: return await P.home(v);
      case 'library': return await P.library(v, q);
      case 'videos': return p[1] === 'nrmca' ? await P.videosSeries(v) : await P.videos(v);
      case 'standard': return p[2] === 'view' ? await P.viewer(v, +p[1]) : await P.standard(v, +p[1]);
      case 'tools': return p[1] ? await P.tool(v, p[1]) : await P.tools(v);
      case 'news': return await P.news(v);
      case 'about': return await P.about(v);
      case 'login': case 'register': case 'setup': return await P.authView(v, p[0], q);
      case 'account': return await P.account(v);
      case 'admin': if (window.MH_STATIC) { location.hash = '#/'; return; } return await admin(v, p[1]);
      default: v.innerHTML = `<div class="wrap sec"><div class="empty"><b>404</b><a class="btn" href="#/">${t('home')}</a></div></div>`;
    }
  } catch (e) { console.error(e); v.innerHTML = `<div class="wrap sec"><div class="msg err">${esc(t('err.server'))}</div></div>`; }
}
function render() {
  $('#app').innerHTML = shell(); wire(); route();
}
function guide() {
  const ov = document.createElement('div'); ov.className = 'gd-ov';
  const ttl = S.lang === 'ar' ? 'كيف تستخدم المنصة' : 'How to use the platform';
  ov.innerHTML = `<div class="gd-card" role="dialog" aria-label="${ttl}"><button class="gd-x" aria-label="close">✕</button><h3>${ttl}</h3><video controls autoplay playsinline preload="metadata" src="media/guide.mp4" poster="media/guide-poster.jpg"></video>${S.lang !== 'ar' ? '<p class="gd-n">The narration is in Arabic.</p>' : ''}</div>`;
  const close = () => { const v = ov.querySelector('video'); try { v.pause(); } catch (_) { } ov.remove(); };
  ov.onclick = e => { if (e.target === ov) close(); };
  ov.querySelector('.gd-x').onclick = close;
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  document.body.appendChild(ov);
}
function wire() {
  const gd = $('#gd'); if (gd) gd.onclick = guide;
  const close = () => $$('.pop.open').forEach(p => p.classList.remove('open'));
  $('#thb').onclick = e => { e.stopPropagation(); const o = $('#thp').classList.contains('open'); close(); if (!o) $('#thp').classList.add('open'); };
  $$('#thp [data-theme]').forEach(b => b.onclick = () => { setTheme(b.dataset.theme); render(); });
  $('#lg').onclick = () => { setLang(S.lang === 'ar' ? 'en' : 'ar'); applyIdentity(); render(); };
  const um = $('#umb'); if (um) um.onclick = e => { e.stopPropagation(); const o = $('#ump').classList.contains('open'); close(); if (!o) $('#ump').classList.add('open'); };
  const lo = $('#lo'); if (lo) lo.onclick = async () => { await api('/api/auth/logout', { method: 'POST', json: {} }); S.user = null; S.favs = []; location.hash = '#/'; render(); };
  $('#bg').onclick = () => $('#nav').classList.toggle('open');
  $('#nav').onclick = () => $('#nav').classList.remove('open');
}
document.addEventListener('click', () => $$('.pop.open').forEach(p => p.classList.remove('open')));
// favorites (delegated)
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-fav]'); if (!b) return;
  e.preventDefault();
  if (!S.user) { toast(t('login_first')); location.hash = '#/login?next=' + encodeURIComponent(location.hash); return; }
  const id = +b.dataset.fav, on = b.getAttribute('aria-pressed') === 'true';
  try {
    await api(`/api/standards/${id}/fav`, { method: on ? 'DELETE' : 'POST', json: on ? undefined : {} });
    S.favs = on ? (S.favs || []).filter(x => x !== id) : [...(S.favs || []), id];
    $$(`[data-fav="${id}"]`).forEach(x => { x.setAttribute('aria-pressed', String(!on)); x.classList.toggle('on', !on); const sp = $('span', x); if (sp) sp.textContent = t(on ? 'add_fav' : 'in_fav'); });
    toast(t(on ? 'removed_fav' : 'added_fav'));
  } catch (er) { toast(t('err.server')); }
});
// videos: click a card to swap its thumbnail for the YouTube player (lite embed)
document.addEventListener('click', e => {
  const c = e.target.closest('.vcard'); if (!c) return;
  if (e.target.closest('a')) return;
  const th = c.querySelector('.vthumb'); if (!th || th.querySelector('iframe')) return;
  th.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${c.dataset.vid}?autoplay=1&rel=0" title="${c.dataset.title || 'video'}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
});
window.addEventListener('hashchange', route);
window.addEventListener('mh-refresh', async () => { const [c, me] = await Promise.all([api('/api/config'), api('/api/me')]); S.cfg = c; S.user = me.user && window.MH_STATIC ? { ...me.user, name: t('st_local_user') } : me.user; const st = await api('/api/setup/status'); S.needsSetup = st.needsSetup; render(); });
window.addEventListener('mh-identity', () => { applyIdentity(); const v = $('#view'); const h = $('header.hdr'); const keep = v.innerHTML; render(); });
boot();

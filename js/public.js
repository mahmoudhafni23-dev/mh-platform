import { S, t, esc, L, num, fdate, fsize, $, $$, ic, api, toast, errMsg, stars, logoUrl, share, asset, fileUrl } from './core.js';
import { CHANNEL_URL, VIDEOS_FULL } from './videos-data.js';
const ST = () => !!window.MH_STATIC;
const wnum = n => new Intl.NumberFormat('en-US').format(n ?? 0);
const PAL = ['#C9A64B', '#E0C477', '#80672F', '#8d8a7e', '#b5543c', '#4f8a8b', '#6b7fb8', '#9b6bb0'];
const cat = (kind, key) => { const c = S.cfg.categories.find(c => c.kind === kind && c.key === key); return c ? L(c, 'name') : key; };
const cats = kind => S.cfg.categories.filter(c => c.kind === kind);
const orgName = k => { const c = S.cfg.categories.find(c => c.kind === 'org' && c.key === k); return c ? (k === 'OTHER' || S.lang === 'ar' && c.name_ar !== c.name_en ? L(c, 'name') : c.name_en) : k; };
export const stdTitle = s => L(s, 'title') || s.code;
export const stdDesc = s => L(s, 'desc');
export function stdCard(s, favs = []) {
  const fav = favs.includes(s.id);
  return `<article class="card std">
  <button class="fav ${fav ? 'on' : ''}" data-fav="${s.id}" aria-label="${t('favorite')}" aria-pressed="${fav}">${ic('star')}</button>
  <div><span class="code">${esc(s.code)}</span></div>
  <div><span class="badge gold">${esc(orgName(s.org))}</span> <span class="badge">${esc(cat('topic', s.topic))}</span></div>
  <h3><a href="#/standard/${s.id}">${esc(stdTitle(s))}</a></h3>
  ${stdDesc(s) ? `<p>${esc(stdDesc(s))}</p>` : ''}
  <div class="meta">${s.pages ? `<span>${ic('file')} ${num(s.pages)} ${t('pages')}</span>` : ''}<span>${fdate(s.created)}</span>${s.rating_n ? stars(s.rating, s.rating_n) : ''}</div>
  <div class="acts"><a class="btn pri sm" href="#/standard/${s.id}">${ic('eye')} ${t('details')}</a>
  ${s.has_file ? `<a class="btn sm" href="${fileUrl(s, true)}" ${ST() ? `download="${esc(s.code)}.pdf" data-dl="${s.id}"` : ''}>${ic('download')} ${t('download')}</a>` : `<span class="btn sm" aria-disabled="true" style="opacity:.5">${t('no_file')}</span>`}</div>
  </article>`;
}
function donut(rows, nameOf) {
  const tot = rows.reduce((a, r) => a + r.n, 0); if (!tot) return `<div class="empty">${t('no_data')}</div>`;
  let off = 0; const R = 54, C = 2 * Math.PI * R;
  const segs = rows.map((r, i) => { const len = r.n / tot * C; const s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${PAL[i % PAL.length]}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`; off += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 140 140" role="img" aria-label="chart">${segs}<text x="70" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">${num(tot)}</text></svg>
  <ul class="legend">${rows.map((r, i) => `<li><i style="background:${PAL[i % PAL.length]}"></i>${esc(nameOf(r.k))}<b>${num(r.n)}</b></li>`).join('')}</ul></div>`;
}
function bars(rows, nameOf) {
  const mx = Math.max(1, ...rows.map(r => r.n)); if (!rows.length) return `<div class="empty">${t('no_data')}</div>`;
  return `<div class="bars">${rows.map(r => `<div class="row"><span>${esc(nameOf(r.k))}</span><div class="bar"><i style="width:${r.n / mx * 100}%"></i></div><b>${num(r.n)}</b></div>`).join('')}</div>`;
}
const emptyLib = () => `<div class="empty"><b>${t('lib_empty')}</b>${t('lib_empty_d')}${S.user?.role === 'admin' ? `<p><a class="btn pri" href="#/admin/standards">${ic('plus')} ${t('add_standard')}</a></p>` : ''}</div>`;

export async function home(el) {
  const { stats, top, latest, tools, news, identity: id } = S.cfg;
  const most = top[0];
  const vstats = (() => {
    const day = new Date().toISOString().slice(0, 10);
    const get = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (_) { return {}; } };
    const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
    let v = get('mh_visits');
    if (v.d !== day) v = { d: day, n: 0 };
    if (!sessionStorage.getItem('mh_v_' + day)) { v.n = (v.n || 0) + 1; set('mh_visits', v); try { sessionStorage.setItem('mh_v_' + day, '1'); } catch (_) {} }
    const fresh = stats.updated ? (Date.now() - new Date(stats.updated).getTime()) < 7 * 864e5 : false;
    return { visits: v.n || 0, downloads: get('mh_dls').n || 0, fresh };
  })();
  // Global counters: the same-origin snapshot (data/gc-stats.json) applies as soon as it arrives,
  // then live GoatCounter totals override it if reachable (4s timeout) and higher. TOTAL includes
  // event hits too, so subtract the download event count before using it as the visits total.
  // The static chain is independent so a blocked/hung analytics domain never holds the fallback.
  const gcSeen = { '.s-visits': -1, '.s-dls': -1 };
  const gcApply = (sel, subKey, n) => {
    const card = el.querySelector(sel);
    if (card && n > gcSeen[sel]) { gcSeen[sel] = n; card.querySelector('.sval').textContent = wnum(n); card.querySelector('.ssub').textContent = t(subKey); }
  };
  fetch('data/gc-stats.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(st => {
    if (st) { if (st.visits != null) gcApply('.s-visits', 'stat_visits_g', +st.visits); if (st.downloads != null) gcApply('.s-dls', 'stat_downloads_g', +st.downloads); }
  }).catch(() => {});
  const gcLive = (sel, url, subKey) => {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
    fetch(url, { signal: ctl.signal }).then(r => r.ok ? r.json() : null).then(j => {
      if (j && j.count != null) gcApply(sel, subKey, +j.count);
    }).catch(() => {}).finally(() => clearTimeout(to));
  };
  const gcTotal = 'https://mahmoudhefni.goatcounter.com/counter/TOTAL.json';
  const gcDownloads = 'https://mahmoudhefni.goatcounter.com/counter/download.json';
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
  Promise.all([
    fetch(gcTotal, { signal: ctl.signal }).then(r => r.ok ? r.json() : null),
    fetch(gcDownloads, { signal: ctl.signal }).then(r => r.ok ? r.json() : null)
  ]).then(([total, downloads]) => {
    if (total && total.count != null && downloads && downloads.count != null) gcApply('.s-visits', 'stat_visits_g', +total.count - +downloads.count);
  }).catch(() => {}).finally(() => clearTimeout(to));
  gcLive('.s-dls', gcDownloads, 'stat_downloads_g');
  el.innerHTML = `
  <section class="hero">${id.cover ? `<div class="cover" style="background-image:url(${asset('media/' + esc(id.cover))})"></div>` : ''}
   <div class="wrap"><div>
    <h1>${esc(L(id, 'tagline'))}</h1><p>${esc(L(id, 'desc'))}</p>
    <div class="cta"><a class="btn pri" href="#/library">${ic('search')} ${t('cta_standards')}</a><a class="btn" href="#/tools">${ic('tool')} ${t('cta_tools')}</a></div>
    <form class="hsearch" id="hs"><input type="search" placeholder="${t('search_ph')}" aria-label="${t('search')}"><button class="btn pri">${ic('search')}</button></form>
   </div><div class="hero-card"><img class="mark" src="${logoUrl()}" alt="${esc(id.short)}"><h3>${esc(L(id, 'name'))}</h3><p>${esc(L(id, 'official'))}</p></div></div>
  </section>
  ${(() => { try { if (localStorage.getItem('mh-inst-hide')) return ''; } catch (_) { } return `<section class="sec" style="padding-top:0"><div class="wrap"><div class="card inst">
   <span class="inst-ico">📱</span>
   <div class="inst-tx"><b>${t('inst_h')}</b><small>${t('inst_ios')}</small><small>${t('inst_and')}</small></div>
   <button class="btn pri sm" id="instgo" style="display:none">${t('inst_btn')}</button>
   <button class="btn sm" id="instx">${t('inst_no')}</button></div></div></section>`; })()}
  <section class="sec"><div class="wrap"><div class="sgrid">
   <div class="scard s-visits" style="--sc:#3b82f6"><div class="slbl">${t('stat_visits')}<span class="sico">👥</span></div><div class="sval">${wnum(vstats.visits)}</div><div class="ssub">${t('stat_visits_d')}</div></div>
   <div class="scard s-dls" style="--sc:#22c55e"><div class="slbl">${t('stat_downloads')}<span class="sico">⬇️</span></div><div class="sval">${wnum(vstats.downloads)}</div><div class="ssub">${t('stat_downloads_d')}</div></div>
   <div class="scard" style="--sc:#8b5cf6"><div class="slbl">${t('stat_files')}<span class="sico">📄</span></div><div class="sval">${wnum(stats.pdfs != null ? stats.pdfs : stats.standards)}</div><div class="ssub">${t('stat_files_d')}</div></div>
   <div class="scard" style="--sc:#f97316"><div class="slbl">${t('stat_update')}<span class="sico">🔄</span></div><div class="sval sval-sm">${vstats.fresh ? `<i class="dot ok"></i>` : ''}${stats.updated ? fdate(stats.updated) : '—'}</div><div class="ssub">${t('stat_update_d')}</div></div>
  </div></div></section>
  <section class="sec"><div class="wrap"><div class="grid g4">
   <div class="card kpi"><b>${wnum(stats.standards)}</b><span>${t('kpi_standards')}</span></div>
   ${ST() ? `<div class="card kpi"><b>${wnum(stats.pdfs)}</b><span>${t('kpi_pdfs')}</span></div>
   <div class="card kpi"><b>${wnum(stats.topics)}</b><span>${t('kpi_topics')}</span></div>
   <div class="card kpi"><b style="font-size:1.25rem;line-height:2.2rem">${stats.updated ? fdate(stats.updated) : '—'}</b><span>${t('kpi_updated')}</span></div>` : `<div class="card kpi"><b>${wnum(stats.downloads)}</b><span>${t('kpi_downloads')}</span></div>
   <div class="card kpi"><b>${wnum(stats.visits)}</b><span>${t('kpi_visits')}</span></div>
   <div class="card kpi"><b style="font-size:1.25rem;line-height:2.2rem">${most && (most.downloads || most.views) ? `<a href="#/standard/${most.id}">${esc(most.code)}</a>` : '—'}</b><span>${t('kpi_top')}</span></div>`}
  </div></div></section>
  <section class="sec"><div class="wrap"><h2>${t('charts')}</h2><div class="grid g2">
   <div class="card"><h3 style="margin-top:0">${t('by_topic')}</h3>${donut(stats.byTopic, k => cat('topic', k))}</div>
   <div class="card"><h3 style="margin-top:0">${t('by_org')}</h3>${bars(stats.byOrg, orgName)}</div></div></div></section>
  <section class="sec"><div class="wrap"><h2>${t('important')}<a class="more" href="#/library?sort=importance">${t('view_all')}</a></h2>
   ${top.length ? `<div class="card scrollx"><table class="tbl"><thead><tr><th>${t('code')}</th><th>${t('title')}</th><th>${t('topic')}</th>${ST() ? '' : `<th>${t('rating')}</th><th>${t('downloads')}</th>`}</tr></thead><tbody>
   ${top.map(s => `<tr><td><span class="code">${esc(s.code)}</span></td><td><a href="#/standard/${s.id}">${esc(stdTitle(s))}</a></td><td>${esc(cat('topic', s.topic))}</td>${ST() ? '' : `<td>${s.rating_n ? stars(s.rating, s.rating_n) : '—'}</td><td>${num(s.downloads)}</td>`}</tr>`).join('')}</tbody></table></div>` : emptyLib()}</div></section>
  <section class="sec"><div class="wrap"><h2>${t('latest')}<a class="more" href="#/library?sort=newest">${t('view_all')}</a></h2>
   ${latest.length ? `<div class="grid g3" id="latestGrid"></div>` : emptyLib()}</div></section>
  <section class="sec"><div class="wrap"><h2>${t('services')}<a class="more" href="#/tools">${t('view_all')}</a></h2>
   <div class="grid g3">${tools.slice(0, 6).map(toolCard).join('')}</div></div></section>
  <section class="sec"><div class="wrap"><h2>${t('videos')}</h2>
   <div class="grid g3"><article class="card pcard"><div class="pban"><img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/KixMB4rjXIo/hqdefault.jpg" alt=""><div class="badge gold">${VIDEOS_FULL.length} ${t('videos_unit')}</div></div>
   <div class="pbody"><h3>${t('videos')}</h3><p>${esc(t('videos_d'))}</p>
   <a class="plink" href="#/videos">${t('videos_enter')}<span class="parr">←</span></a></div></article></div></div></section>
  ${news.length ? `<section class="sec"><div class="wrap"><h2>${t('news')}<a class="more" href="#/news">${t('view_all')}</a></h2><div class="grid g3">${news.slice(0, 3).map(n => `<article class="card"><small>${fdate(n.created)}</small><h3 style="margin:.3rem 0">${esc(L(n, 'title'))}</h3><p style="color:var(--tx2);margin:0">${esc(L(n, 'body').slice(0, 160))}</p></article>`).join('')}</div></div></section>` : ''}
  <section class="sec"><div class="wrap"><div class="card" style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">
   ${id.avatar ? `<img class="avatar" src="${asset('media/' + esc(id.avatar))}" alt="">` : `<img class="avatar" src="${logoUrl()}" alt="">`}
   <div style="flex:1;min-width:240px"><h2 style="margin:0 0 6px">${t('about_h')}</h2><p style="margin:0 0 12px;color:var(--tx2)">${esc(L(id, 'bio') || L(id, 'official'))}</p><a class="btn" href="#/about">${t('read_more')}</a></div></div></div></section>`;
  if (latest.length) $('#latestGrid', el).innerHTML = latest.map(s => stdCard(s, S.favs || [])).join('');
  $('#hs', el).addEventListener('submit', e => { e.preventDefault(); location.hash = '#/library?q=' + encodeURIComponent($('input', e.target).value); });
  const ix = $('#instx', el); if (ix) ix.onclick = () => { try { localStorage.setItem('mh-inst-hide', '1'); } catch (_) { } ix.closest('.inst').parentElement.parentElement.remove(); };
  const ig = $('#instgo', el); if (ig) { if (window.__bip) ig.style.display = ''; ig.onclick = async () => { if (window.__bip) { window.__bip.prompt(); try { await window.__bip.userChoice; } catch (_) { } window.__bip = null; ig.style.display = 'none'; } } };
}
const vfmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const vcard = v => `<article class="card vcard" data-vid="${v.id}" data-title="${esc(v.t)}">
 <div class="vthumb"><img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><span class="vplay" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span><span class="vdur">${vfmt(v.d)}</span></div>
 <div class="vbody"><span class="badge gold">${esc(v.badge)}</span><h3 dir="auto">${esc(v.t)}</h3>
 <a class="vyoutube" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${t('watch_yt')}</a></div></article>`;
export async function videos(el) {
  el.innerHTML = `<div class="wrap sec">
  <div class="vhead"><h1 style="margin:0">${t('videos')}</h1><a class="btn sm" href="${CHANNEL_URL}" target="_blank" rel="noopener">YouTube @Geo_MH23</a></div>
  <p style="color:var(--tx2);margin-top:8px">${t('videos_d')}</p>
  <a class="card srcard" href="#/videos/nrmca">
   <div class="vthumb"><img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${VIDEOS_FULL[0].id}/hqdefault.jpg" alt=""></div>
   <div class="srbody"><span class="badge gold">${VIDEOS_FULL.length} ${t('videos_unit')}</span><h2>NRMCA</h2><p>${t('series_nrmca_d')}</p>
   <span class="sropen">${t('open_series')} ←</span></div></a>
  <p class="vnote">${t('videos_note')}</p></div>`;
}
export async function videosSeries(el) {
  el.innerHTML = `<div class="wrap sec">
  <div class="vhead"><div><a class="sropen" href="#/videos">← ${t('back_series')}</a><h1 style="margin:6px 0 0">NRMCA <small style="color:var(--tx2);font-weight:400;font-size:1rem">${t('videos_full')} (${VIDEOS_FULL.length})</small></h1></div>
  <a class="btn sm" href="${CHANNEL_URL}" target="_blank" rel="noopener">YouTube @Geo_MH23</a></div>
  <p style="color:var(--tx2);margin-top:8px">${t('series_nrmca_d')}</p>
  <div class="vgrid" style="margin-top:16px">${VIDEOS_FULL.map(vcard).join('')}</div>
  <p class="vnote">${t('videos_note')}</p></div>`;
}
export const toolCard = tl => {
  const badge = `<div class="badge ${tl.status === 'ready' ? 'gold' : tl.status === 'preview' ? 'prev' : ''}">${t('tool_' + tl.status)}</div>`;
  const open = tl.status === 'ready' || tl.status === 'preview';
  if (tl.banner) return `<article class="card pcard"><div class="pban"><img src="${asset('media/' + esc(tl.banner))}" alt="">${badge}</div>
  <div class="pbody"><h3>${esc(L(tl, 'title'))}</h3><p>${esc(L(tl, 'desc'))}</p>
  ${open ? `<a class="plink" href="#/tools/${esc(tl.slug)}">${esc(L(tl, 'btn') || t('open_tool'))}<span class="parr">←</span></a>` : ''}</div></article>`;
  return `<article class="card">${badge}<h3 style="margin:.5rem 0">${esc(L(tl, 'title'))}</h3><p style="color:var(--tx2);margin:0 0 12px;font-size:.9rem">${esc(L(tl, 'desc'))}</p>
 ${open ? `<a class="btn pri sm" href="#/tools/${esc(tl.slug)}">${esc(L(tl, 'btn') || t('open_tool'))}</a>` : ''}</article>`;
};

export async function library(el, q) {
  const st = { q: q.get('q') || '', org: q.get('org') || '', topic: q.get('topic') || '', sort: q.get('sort') || 'newest', page: 1 };
  el.innerHTML = `<div class="wrap sec"><h1 style="margin-top:0">${t('library')}</h1>
  <div class="toolbar"><div class="field"><input id="q" class="in" type="search" value="${esc(st.q)}" placeholder="${t('search_ph')}" aria-label="${t('search')}">${ic('search')}</div>
  <select id="sort" class="in" style="max-width:220px" aria-label="${t('sort')}">${['newest', 'downloads', 'importance', 'code'].filter(k => !(ST() && k === 'downloads')).map(k => `<option value="${k}" ${st.sort === k ? 'selected' : ''}>${t('sort_' + k)}</option>`).join('')}</select></div>
  <div class="chips scroll" id="orgs"></div><div class="chips scroll" id="topics" style="margin-top:8px"></div>
  <p id="cnt" style="color:var(--tx2);margin:14px 0 8px"></p><div class="grid g3" id="res"></div><div style="text-align:center;margin-top:16px" id="more"></div></div>`;
  const chips = () => {
    $('#orgs', el).innerHTML = `<button class="chip ${!st.org ? 'on' : ''}" data-o="">${t('all')}</button>` + cats('org').map(c => `<button class="chip ${st.org === c.key ? 'on' : ''}" data-o="${esc(c.key)}">${esc(orgName(c.key))}</button>`).join('');
    $('#topics', el).innerHTML = `<button class="chip ${!st.topic ? 'on' : ''}" data-t="">${t('all_topics')}</button>` + cats('topic').map(c => `<button class="chip ${st.topic === c.key ? 'on' : ''}" data-t="${esc(c.key)}">${esc(L(c, 'name'))}</button>`).join('');
  };
  let seq = 0, favs = [];
  const sync = () => { const p = new URLSearchParams(); for (const k of ['q', 'org', 'topic']) if (st[k]) p.set(k, st[k]); if (st.sort !== 'newest') p.set('sort', st.sort); history.replaceState(null, '', '#/library' + (p.toString() ? '?' + p : '')); };
  async function load(append) {
    const my = ++seq; if (!append) $('#res', el).innerHTML = '<div class="skeleton"></div>'.repeat(3);
    const p = new URLSearchParams({ q: st.q, org: st.org, topic: st.topic, sort: st.sort, page: st.page });
    const d = await api('/api/standards?' + p); if (my !== seq) return;
    favs = d.favs; S.favs = d.favs;
    $('#cnt', el).textContent = t('showing', { n: num(d.total) });
    const html = d.rows.map(s => stdCard(s, favs)).join('');
    if (append) $('#res', el).insertAdjacentHTML('beforeend', html); else $('#res', el).innerHTML = html;
    if (!append) { if (!d.rows.length) $('#res', el).outerHTML = `<div id="res">${d.total === 0 && !st.q && !st.org && !st.topic ? emptyLib() : `<div class="empty"><b>${t('no_results')}</b>${t('no_results_d')}</div>`}</div>`; }
    $('#more', el).innerHTML = d.page * d.per < d.total ? `<button class="btn" id="mb">${t('load_more')}</button>` : '';
    const mb = $('#mb', el); if (mb) mb.onclick = () => { st.page++; load(true); };
  }
  chips(); load();
  let tm; $('#q', el).addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => { st.q = e.target.value; st.page = 1; sync(); load(); }, 250); });
  $('#sort', el).addEventListener('change', e => { st.sort = e.target.value; st.page = 1; sync(); load(); });
  el.addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; if ('o' in c.dataset) st.org = c.dataset.o; else st.topic = c.dataset.t; st.page = 1; chips(); sync(); load(); });
}


const biRe = /[A-Za-z0-9µ°²³⁴](?:[A-Za-z0-9µ°²³⁴.,%±×÷≤≥<>=\/\-+·:*'’()\[\]]| (?=[A-Za-z0-9µ°²³⁴±×÷≤≥<>=\/+*(]))*/g;
const bi = (x) => esc(String(x)).replace(biRe, m => { let tail = ''; while (m.length > 1 && (/[.,:;]$/.test(m) || (m.endsWith(')') && (m.match(/\(/g) || []).length < (m.match(/\)/g) || []).length))) { tail = m.slice(-1) + tail; m = m.slice(0, -1); } return `<span dir="ltr">${m}</span>${tail}`; });
const tbl = (x) => `<div class="xtw"><table class="xt"><thead><tr>${x.head.map(h => `<th>${bi(h)}</th>`).join('')}</tr></thead><tbody>${x.rows.map(r => `<tr>${r.map(c => `<td>${bi(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const explainHtml = (s) => !s.explain || !s.explain.length ? '' : `<div class="card explain" style="margin-top:14px"><h2 style="margin-top:0">${t('explain_h')}</h2>${S.lang === 'en' ? `<p class="xnote">${t('explain_en_note')}</p>` : ''}${s.explain.map(b => `<section class="xs"><h3>${bi(b.h)}</h3>${(b.p || []).map(p => `<p>${bi(p)}</p>`).join('')}${b.items ? `<ul>${b.items.map(i => `<li>${bi(i)}</li>`).join('')}</ul>` : ''}${b.formula ? `<div class="xf" dir="ltr">${b.formula.map(f => `<div>${esc(f)}</div>`).join('')}</div>` : ''}${b.table ? tbl(b.table) : ''}${b.note ? `<p class="xnote">${bi(b.note)}</p>` : ''}</section>`).join('')}${s.source_ar ? `<p class="xnote"><b>${t('source_l')}:</b> ${bi(s.source_ar)}</p>` : ''}<p class="xnote">${t('explain_note')}</p></div>`;

export async function standard(el, id) {
  let d; try { d = await api('/api/standards/' + id); } catch { el.innerHTML = `<div class="wrap sec"><div class="empty"><b>${t('err.not-found')}</b><a class="btn" href="#/library">${t('library')}</a></div></div>`; return; }
  const s = d.standard; api('/api/standards/' + id + '/view', { method: 'POST', json: {} }).catch(() => { });
  const url = location.origin + location.pathname + '#/standard/' + s.id;
  el.innerHTML = `<div class="wrap"><div class="crumb"><a href="#/">${t('home')}</a> / <a href="#/library">${t('library')}</a> / <span class="code">${esc(s.code)}</span></div>
  <div class="detail"><div>
   <div class="card"><span class="code">${esc(s.code)}</span> <span class="badge gold">${esc(orgName(s.org))}</span> <span class="badge">${esc(cat('topic', s.topic))}</span>
   <h1>${esc(stdTitle(s))}</h1>
   ${stdDesc(s) ? `<p style="color:var(--tx2)">${esc(stdDesc(s))}</p>` : ''}
   ${s.edition ? `<p style="margin:6px 0"><b>${t('edition_l')}:</b> <span dir="auto">${esc(s.edition)}</span></p>` : ''}
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
    ${s.official_url ? `<a class="btn ${s.has_file ? '' : 'pri'}" target="_blank" rel="noopener" href="${esc(s.official_url)}">${t('official_page')} ↗</a>` : ''}
    ${s.has_file ? `<a class="btn pri" href="#/standard/${s.id}/view">${ic('eye')} ${t('view_file')}</a><a class="btn" href="${fileUrl(s, true)}" ${ST() ? `download="${esc(s.code)}.pdf" data-dl="${s.id}"` : ''}>${ic('download')} ${t('download_pdf')}</a>` : `<span class="msg" style="margin:0">${t('no_file_ref')}</span>`}
    <button class="btn" data-fav="${s.id}" aria-pressed="${d.fav}" id="favbtn">${ic('star')} <span>${d.fav ? t('in_fav') : t('add_fav')}</span></button></div>
   <div style="margin-top:14px"><b>${t('share')}</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">${share(s.code + ' ' + stdTitle(s), url)}</div></div></div>
   ${explainHtml(s)}
   <div class="card" style="margin-top:14px"><h3 style="margin-top:0">${t('rate_importance')}</h3>
    <div class="stars input" id="rate">${[1, 2, 3, 4, 5].map(i => `<button data-r="${i}" aria-label="${i}">${ic('star', i <= d.mine ? 'on' : 'off')}</button>`).join('')}</div>
    <small id="ravg" style="color:var(--tx2)">${ST() ? t('st_rating_note') : s.rating_n ? t('avg_rating', { a: s.rating, n: num(s.rating_n) }) : t('no_ratings')}</small></div>
   <div class="card" style="margin-top:14px"><h3 style="margin-top:0">${t('comments')}</h3>
    ${d.comments.length ? d.comments.map(c => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${esc(c.name)}</b> <small style="color:var(--tx2)">${fdate(c.created)}</small><div>${esc(c.body)}</div></div>`).join('') : `<p style="color:var(--tx2)">${t('no_comments')}</p>`}
    ${ST() ? `<p style="color:var(--tx2)">${t('st_no_comments')}</p>` : S.user ? `<form id="cf" class="form" style="margin-top:12px"><textarea class="in" rows="3" maxlength="1000" required placeholder="${t('write_comment')}"></textarea><button class="btn pri" style="justify-self:start">${t('send')}</button></form>` : `<p><a href="#/login">${t('login_to_comment')}</a></p>`}</div>
  </div><aside><div class="card"><h3 style="margin-top:0">${t('file_info')}</h3><dl class="dl">
   <dt>${t('code')}</dt><dd dir="ltr" style="text-align:start">${esc(s.code)}</dd><dt>${t('org')}</dt><dd>${esc(orgName(s.org))}</dd><dt>${t('topic')}</dt><dd>${esc(cat('topic', s.topic))}</dd>
   ${s.pages ? `<dt>${t('pages')}</dt><dd>${num(s.pages)}</dd>` : ''}${s.file_size ? `<dt>${t('size')}</dt><dd>${fsize(s.file_size)}</dd>` : ''}
   <dt>${t('added')}</dt><dd>${fdate(s.created)}</dd><dt>${t('updated')}</dt><dd>${fdate(s.updated)}</dd>${ST() ? '' : `<dt>${t('downloads')}</dt><dd>${num(s.downloads)}</dd><dt>${t('views')}</dt><dd>${num(s.views)}</dd>`}</dl>
   ${s.source_note ? `<p style="font-size:.82rem;color:var(--tx2)">${esc(s.source_note)}</p>` : ''}</div></aside></div>
  ${d.related.length ? `<section class="sec"><h2>${t('related')}</h2><div class="grid g3">${d.related.map(r => stdCard(r, S.favs || [])).join('')}</div></section>` : ''}</div>`;
  $('#rate', el).addEventListener('click', async e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    if (!S.user) { toast(t('login_first')); return; }
    try { const r = await api(`/api/standards/${id}/rate`, { method: 'POST', json: { stars: +b.dataset.r } });
      $$('#rate svg', el).forEach((sv, i) => { sv.classList.toggle('on', i < r.mine); sv.classList.toggle('off', i >= r.mine); });
      if (!ST()) $('#ravg', el).textContent = t('avg_rating', { a: r.rating, n: num(r.rating_n) }); toast(t('saved')); } catch (er) { toast(errMsg(er)); }
  });
  const cf = $('#cf', el); if (cf) cf.addEventListener('submit', async e => { e.preventDefault(); const ta = $('textarea', cf);
    try { await api(`/api/standards/${id}/comments`, { method: 'POST', json: { body: ta.value } }); ta.value = ''; toast(t('comment_pending')); } catch (er) { toast(errMsg(er)); } });
}
export async function viewer(el, id) {
  const d = await api('/api/standards/' + id).catch(() => null);
  if (!d || !d.standard.has_file) { location.hash = '#/standard/' + id; return; }
  const s = d.standard;
  el.innerHTML = `<div class="wrap"><div class="crumb"><a href="#/library">${t('library')}</a> / <a href="#/standard/${id}">${esc(s.code)}</a></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center"><h2 style="margin:0;font-size:1.1rem;flex:1">${esc(s.code)} ${esc(stdTitle(s))}</h2>
  <a class="btn sm" target="_blank" rel="noopener" href="${fileUrl(s)}">${t('open_new_tab')}</a><a class="btn pri sm" href="${fileUrl(s, true)}" ${ST() ? `download="${esc(s.code)}.pdf" data-dl="${id}"` : ''}>${ic('download')} ${t('download_pdf')}</a></div>
  <iframe class="viewer" title="${esc(s.code)}" src="${fileUrl(s)}"></iframe>
  <p style="color:var(--tx2);font-size:.85rem">${t('viewer_hint')}</p></div>`;
}
export async function tools(el) {
  el.innerHTML = `<div class="wrap sec"><h1 style="margin-top:0">${t('tools')}</h1><p style="color:var(--tx2)">${t('tools_d')}</p><div class="grid g3">${S.cfg.tools.map(toolCard).join('')}</div></div>`;
}
export async function tool(el, slug) {
  const tl = S.cfg.tools.find(x => x.slug === slug);
  if (!tl || (tl.status !== 'ready' && tl.status !== 'preview')) { location.hash = '#/tools'; return; }
  el.innerHTML = `<div class="wrap"><div class="crumb"><a href="#/tools">${t('tools')}</a> / ${esc(L(tl, 'title'))}</div>
  <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><h2 style="margin:0;flex:1">${esc(L(tl, 'title'))}</h2><a class="btn sm" target="_blank" rel="noopener" href="${esc(tl.url)}">${t('open_new_tab')}</a></div>
  <iframe class="viewer" style="height:82vh;background:#111" title="${esc(L(tl, 'title'))}" src="${esc(tl.url)}"></iframe></div>`;
}
export async function news(el) {
  const list = await api('/api/news');
  el.innerHTML = `<div class="wrap sec"><h1 style="margin-top:0">${t('news')}</h1>${list.length ? list.map(n => `<article class="card" style="margin-bottom:12px"><small style="color:var(--tx2)">${fdate(n.created)}</small><h3 style="margin:.3rem 0">${esc(L(n, 'title'))}</h3><div style="white-space:pre-wrap">${esc(L(n, 'body'))}</div></article>`).join('') : `<div class="empty"><b>${t('no_news')}</b></div>`}</div>`;
}
export async function about(el) {
  const id = S.cfg.identity;
  const li = a => a.length ? `<ul class="tl">${a.map(x => `<li><b>${esc(x.title)}</b>${x.detail ? `<small>${esc(x.detail)}</small>` : ''}</li>`).join('')}</ul>` : `<p style="color:var(--tx2)">${t('not_provided')}</p>`;
  const links = [['linkedin', 'LinkedIn', id.linkedin], ['facebook', 'Facebook', id.facebook], ['youtube', 'YouTube', id.youtube], ['telegram', 'Telegram', id.telegram]].filter(l => l[2]);
  el.innerHTML = `<div class="wrap sec"><h1 style="margin-top:0">${t('about_h')}</h1>
  <div class="card" style="display:flex;gap:22px;flex-wrap:wrap;align-items:center"><img class="avatar" src="${id.avatar ? asset('media/' + esc(id.avatar)) : logoUrl()}" alt="">
   <div style="flex:1;min-width:240px"><h2 style="margin:0">${esc(L(id, 'owner'))}</h2>${L(id, 'specialty') ? `<div class="badge gold">${esc(L(id, 'specialty'))}</div>` : ''}
   <p>${esc(L(id, 'bio')) || `<span style="color:var(--tx2)">${t('not_provided')}</span>`}</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap">${id.email ? `<a class="btn sm" href="mailto:${esc(id.email)}">${ic('mail')} ${esc(id.email)}</a>` : ''}${id.whatsapp ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${esc(id.whatsapp.replace(/\D/g, ''))}">${ic('whatsapp')} WhatsApp</a>` : ''}
   ${links.map(l => `<a class="btn sm" target="_blank" rel="noopener" href="${esc(l[2])}">${l[1]}</a>`).join('')}</div></div></div>
  <div class="grid g2" style="margin-top:14px"><div><h3>${t('experience')}</h3>${li(id.experience)}</div><div><h3>${t('certs')}</h3>${li(id.certifications)}</div></div>
  <div class="card" style="margin-top:14px"><h3 style="margin-top:0">${esc(L(id, 'name'))}</h3><p style="margin:0">${esc(L(id, 'official'))}</p></div></div>`;
}
export async function authView(el, mode, q) {
  if (ST()) { location.hash = '#/'; return; }
  const setup = mode === 'setup', reg = mode === 'register';
  el.innerHTML = `<div class="authbox card"><h2 style="margin-top:0">${t(setup ? 'setup_h' : reg ? 'register' : 'login')}</h2>${setup ? `<p style="color:var(--tx2)">${t('setup_d')}</p>` : ''}
  <form id="af" class="form">${setup ? `<div><label class="l">${t('setup_code')}</label><input class="in" name="code" required autocomplete="off" dir="ltr"></div>` : ''}
  ${reg || setup ? `<div><label class="l">${t('name')}</label><input class="in" name="name" required maxlength="80" autocomplete="name"></div>` : ''}
  <div><label class="l">${t('email')}</label><input class="in" type="email" name="email" required autocomplete="email" dir="ltr"></div>
  <div><label class="l">${t('password')}</label><input class="in" type="password" name="password" required minlength="${setup ? 10 : reg ? 8 : 1}" autocomplete="${reg || setup ? 'new-password' : 'current-password'}" dir="ltr">${reg || setup ? `<small style="color:var(--tx2)">${t(setup ? 'pw_hint10' : 'pw_hint8')}</small>` : ''}</div>
  <div id="am"></div><button class="btn pri">${t(setup ? 'setup_h' : reg ? 'register' : 'login')}</button></form>
  ${setup ? '' : `<p style="margin-bottom:0">${reg ? `<a href="#/login">${t('have_account')}</a>` : `<a href="#/register">${t('no_account')}</a>`}</p>`}</div>`;
  $('#af', el).addEventListener('submit', async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try {
      const d = await api(setup ? '/api/setup' : reg ? '/api/auth/register' : '/api/auth/login', { method: 'POST', json: f });
      const me = await api('/api/me'); S.user = me.user; if (setup) S.needsSetup = false; const back = q.get('next') || (setup ? '#/admin' : '#/account');
      location.hash = back; window.dispatchEvent(new Event('mh-refresh'));
    } catch (er) { $('#am', el).innerHTML = `<div class="msg err">${esc(errMsg(er))}</div>`; }
  });
}
export async function account(el) {
  if (!S.user) { location.hash = '#/login?next=' + encodeURIComponent('#/account'); return; }
  const d = await api('/api/me/library'); S.favs = d.favs.map(s => s.id);
  const sect = (h, rows, empty) => `<section class="sec" style="padding:14px 0"><h2>${h}</h2>${rows.length ? `<div class="grid g3">${rows.map(s => stdCard(s, S.favs)).join('')}</div>` : `<div class="empty">${empty}</div>`}</section>`;
  el.innerHTML = `<div class="wrap sec"><h1 style="margin:0">${t('my_account')}</h1>${ST() ? `<div class="msg">${t('st_local_note')}</div>` : `<p style="color:var(--tx2)">${esc(S.user.name)} · ${esc(S.user.email)}</p>`}
  ${sect(t('favorites'), d.favs, t('no_favs'))}${sect(t('recent'), d.recent, t('no_recent'))}${sect(t('most_used'), d.most, t('no_recent'))}
  <section class="sec" style="padding:14px 0"><h2>${t('search_history')}</h2>${d.searches.length ? `<div class="chips">${d.searches.map(s => `<a class="chip" href="#/library?q=${encodeURIComponent(s.q)}">${esc(s.q)}</a>`).join('')}</div><p><button class="btn sm danger" id="cs">${t('clear_history')}</button></p>` : `<div class="empty">${t('no_searches')}</div>`}</section>
  <section class="sec" style="padding:14px 0"><h2>${t('backup_h')}</h2><div class="msg">${t('backup_note')}</div>
  <p><button class="btn sm" id="bkx">${t('backup_export')}</button> <button class="btn sm sec" id="bkr">${t('backup_restore')}</button><input type="file" id="bkf" accept="application/json,.json" hidden></p></section></div>`;
  const cs = $('#cs', el); if (cs) cs.onclick = async () => { await api('/api/me/searches', { method: 'DELETE' }); account(el); };
  const BK_PRE = ['mh-', 'mh.', 'mh_', 'cc-'];
  const bkCollect = () => { const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (BK_PRE.some(p => k.startsWith(p))) d[k] = localStorage.getItem(k); } return d; };
  const bkx = $('#bkx', el); if (bkx) bkx.onclick = () => {
    const data = bkCollect();
    const payload = { app: 'mh-platform', kind: 'local-backup', version: 1, exported_at: new Date().toISOString(), data };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' }));
    a.download = 'mh-platform-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast(t('backup_done', { n: Object.keys(data).length }));
  };
  const bkr = $('#bkr', el), bkf = $('#bkf', el);
  if (bkr && bkf) {
    bkr.onclick = () => bkf.click();
    bkf.onchange = async () => {
      const f = bkf.files[0]; bkf.value = ''; if (!f) return;
      let o; try { o = JSON.parse(await f.text()); } catch { return toast(t('backup_invalid')); }
      if (!o || o.app !== 'mh-platform' || o.kind !== 'local-backup' || o.version !== 1 || !o.data || typeof o.data !== 'object') return toast(t('backup_invalid'));
      const keys = Object.keys(o.data).filter(k => typeof o.data[k] === 'string' && BK_PRE.some(p => k.startsWith(p)));
      if (!keys.length) return toast(t('backup_invalid'));
      if (!confirm(t('backup_confirm', { n: keys.length }))) return;
      for (const k of keys) { try { localStorage.setItem(k, o.data[k]); } catch { } }
      toast(t('backup_restored', { n: keys.length })); account(el);
    };
  }
}

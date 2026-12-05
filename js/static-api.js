// Static edition: emulates the read-only parts of the server API from data/library.json,
// and keeps favorites / history / ratings in this browser's localStorage. No network writes.
const LS = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('mh-st-' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('mh-st-' + k, JSON.stringify(v)); } catch { } }
};
const normAr = s => String(s || '').toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ').trim();
const codeNorm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, '');
let LIB = null;
async function lib() {
  if (LIB) return LIB;
  const r = await fetch('data/library.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('server');
  const d = await r.json();
  d.standards = (d.standards || []).filter(s => s.published !== false && s.published !== 0).map(s => ({
    ...s, has_file: !!s.file, views: 0, downloads: 0, rating: null, rating_n: 0,
    _search: normAr([s.code, s.title_ar, s.title_en, s.desc_ar, s.desc_en, s.keywords, s.org, s.topic].join(' ')), _code: codeNorm(s.code)
  }));
  const rel = u => u && !/^(https?:|\/\/|data:)/.test(u) ? u.replace(/^\//, '') : u;
  (d.tools = d.tools || []).forEach(t => { t.url = rel(t.url); });
  d.identity = { colors: {}, experience: [], certifications: [], ...(d.identity || {}) };
  LIB = d; return d;
}
const strip = s => { const { _search, _code, ...r } = s; return r; };
const favs = () => LS.get('fav', []);
const rates = () => LS.get('rate', {});
const strip2 = s => ({ ...strip(s), rating: null, rating_n: 0 });
function log(id, kind) { const e = LS.get('events', []); e.push({ id, kind, ts: new Date().toISOString() }); LS.set('events', e.slice(-400)); }
const SORTS = {
  newest: (a, b) => String(b.created).localeCompare(String(a.created)) || b.id - a.id,
  importance: (a, b) => (b.importance || 0) - (a.importance || 0) || b.id - a.id,
  code: (a, b) => a.code.localeCompare(b.code, 'en', { sensitivity: 'base' })
};
const err = (m, status = 404) => { const e = new Error(m); e.status = status; return e; };
const ts = (a, k) => a.map(x => x[k]).filter(Boolean).sort().pop() || '';

window.MH_STATIC = async function (url, opt = {}) {
  const [path, qs] = url.split('?'); const q = new URLSearchParams(qs || ''); const m = (opt.method || 'GET').toUpperCase();
  const d = await lib();
  if (path === '/api/me') return { user: { id: 0, email: '', name: '', role: 'user', local: true } };
  if (path === '/api/setup/status') return { needsSetup: false };
  if (path === '/api/track/visit') return { ok: true };
  if (path === '/api/config') {
    const st = d.standards;
    const count = k => Object.entries(st.reduce((a, s) => (a[s[k]] = (a[s[k]] || 0) + 1, a), {})).map(([key, n]) => ({ k: key, n }));
    const top = [...st].sort((a, b) => (b.importance || 0) - (a.importance || 0) || String(b.created).localeCompare(String(a.created))).slice(0, 8).map(strip2);
    const latest = [...st].sort(SORTS.newest).slice(0, 6).map(strip2);
    return {
      identity: d.identity, categories: d.categories || [], tools: d.tools, news: (d.news || []).filter(n => n.published !== false).slice(0, 5),
      stats: { standards: st.length, pdfs: st.filter(s => s.file).length, topics: new Set(st.map(s => s.topic)).size, updated: d.updated || ts(st, 'updated'), byTopic: count('topic'), byOrg: count('org'), downloads: 0, views: 0, visits: 0 },
      top, latest
    };
  }
  if (path === '/api/news') return (d.news || []).filter(n => n.published !== false);
  if (path === '/api/standards' && m === 'GET') {
    const page = Math.max(1, +q.get('page') || 1), per = Math.min(60, +q.get('per') || 24);
    let rows = d.standards;
    const org = q.get('org'), topic = q.get('topic'), text = (q.get('q') || '').trim();
    if (org) rows = rows.filter(s => s.org === org);
    if (topic) rows = rows.filter(s => s.topic === topic);
    if (text) {
      for (const tm of normAr(text).split(' ').filter(Boolean).slice(0, 8)) rows = rows.filter(s => s._search.includes(tm) || s._code.includes(codeNorm(tm)));
      const h = LS.get('search', []).filter(x => x.q !== text); h.unshift({ q: text.slice(0, 120), ts: new Date().toISOString() }); LS.set('search', h.slice(0, 30));
    }
    rows = [...rows].sort(SORTS[q.get('sort')] || SORTS.newest);
    return { total: rows.length, page, per, rows: rows.slice((page - 1) * per, page * per).map(strip2), favs: favs() };
  }
  let mm = path.match(/^\/api\/standards\/(\d+)(?:\/(\w+))?$/);
  if (mm) {
    const id = +mm[1], s = d.standards.find(x => x.id === id), act = mm[2];
    if (!s) throw err('not-found');
    if (!act && m === 'GET') {
      const related = d.standards.filter(x => x.id !== id && (x.topic === s.topic || x.org === s.org)).sort((a, b) => (b.topic === s.topic) - (a.topic === s.topic)).slice(0, 4).map(strip2);
      return { standard: strip2(s), related, fav: favs().includes(id), mine: rates()[id] || 0, comments: [] };
    }
    if (act === 'view') { log(id, 'open'); return { ok: true }; }
    if (act === 'fav') { const f = favs().filter(x => x !== id); if (m === 'POST') f.unshift(id); LS.set('fav', f); return { fav: m === 'POST' }; }
    if (act === 'rate') { const st = Math.round(+opt.json?.stars); if (!(st >= 1 && st <= 5)) throw err('invalid', 400); const r = rates(); r[id] = st; LS.set('rate', r); return { rating: st, rating_n: 1, mine: st }; }
    throw err('not-found');
  }
  if (path === '/api/me/library') {
    const byId = id => d.standards.find(s => s.id === id), ev = LS.get('events', []);
    const uniq = a => [...new Set(a)];
    const list = ids => ids.map(byId).filter(Boolean).map(strip2);
    const recent = list(uniq([...ev].reverse().map(e => e.id))).slice(0, 20);
    const cnt = ev.reduce((a, e) => (a[e.id] = (a[e.id] || 0) + 1, a), {});
    const most = list(Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a])).slice(0, 10);
    return { favs: list(favs()), recent, most, searches: LS.get('search', []).slice(0, 20) };
  }
  if (path === '/api/me/searches' && m === 'DELETE') { LS.set('search', []); return { ok: true }; }
  if (path === '/api/me/history' && m === 'DELETE') { LS.set('events', []); return { ok: true }; }
  throw err('not-found');
};
document.addEventListener('click', e => { const a = e.target.closest('[data-dl]'); if (a) { log(+a.dataset.dl, 'download'); try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: '/download', event: true }); } catch (_) {} } });

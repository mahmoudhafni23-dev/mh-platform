import { S, t, esc, L, num, fdate, fsize, $, $$, ic, api, toast, errMsg, logoUrl } from './core.js';
const TABS = ['dashboard', 'standards', 'categories', 'comments', 'users', 'news', 'tools', 'identity'];
const msg = (el, e) => { const m = $('.amsg', el); if (m) m.innerHTML = e ? `<div class="msg err">${esc(errMsg(e))}</div>` : ''; };
export async function admin(el, tab) {
  if (!S.user || S.user.role !== 'admin') { el.innerHTML = `<div class="wrap sec"><div class="empty"><b>${t('err.forbidden')}</b><a class="btn" href="#/login?next=%23%2Fadmin">${t('login')}</a></div></div>`; return; }
  tab = TABS.includes(tab) ? tab : 'dashboard';
  el.innerHTML = `<div class="wrap sec"><h1 style="margin:0">${t('admin')}</h1><nav class="tabs">${TABS.map(x => `<a href="#/admin/${x}" class="${x === tab ? 'on' : ''}">${t('a_' + x)}</a>`).join('')}</nav><div id="ab"></div></div>`;
  await TAB[tab]($('#ab', el));
}
const TAB = {
  async dashboard(el) {
    const d = await api('/api/admin/stats');
    const mx = Math.max(1, ...d.days.map(x => x.n)); const W = 600, H = 110;
    const pts = d.days.map((x, i) => `${d.days.length > 1 ? i / (d.days.length - 1) * W : W / 2},${H - x.n / mx * (H - 10) - 5}`).join(' ');
    el.innerHTML = `<div class="grid g4">${[['kpi_standards', d.standards], ['kpi_downloads', d.downloads], ['kpi_visits', d.visits], ['views', d.views], ['a_users', d.users], ['pending_comments', d.pendingComments]].map(([k, v]) => `<div class="card kpi"><b>${num(v)}</b><span>${t(k)}</span></div>`).join('')}</div>
    <div class="card" style="margin-top:14px"><h3 style="margin-top:0">${t('visits_30')}</h3>${d.days.length ? `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline fill="none" stroke="var(--gold)" stroke-width="3" points="${pts}"/></svg><small style="color:var(--tx2)">${esc(d.days[0].day)} → ${esc(d.days[d.days.length - 1].day)}</small>` : `<div class="empty">${t('no_data')}</div>`}</div>
    <div class="card scrollx" style="margin-top:14px"><h3 style="margin-top:0">${t('top_files')}</h3>${d.topDl.length ? `<table class="tbl"><thead><tr><th>${t('code')}</th><th>${t('title')}</th><th>${t('downloads')}</th><th>${t('views')}</th></tr></thead><tbody>${d.topDl.map(s => `<tr><td><span class="code">${esc(s.code)}</span></td><td>${esc(L(s, 'title'))}</td><td>${num(s.downloads)}</td><td>${num(s.views)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">${t('no_data')}</div>`}</div>`;
  },
  async standards(el) {
    const rows = await api('/api/admin/standards');
    el.innerHTML = `<div style="display:flex;gap:8px;margin-bottom:12px"><button class="btn pri" id="new">${ic('plus')} ${t('add_standard')}</button><span class="sp"></span></div><div id="form"></div>
    <div class="card scrollx">${rows.length ? `<table class="tbl"><thead><tr><th>${t('code')}</th><th>${t('title')}</th><th>${t('org')}</th><th>${t('file')}</th><th>${t('downloads')}</th><th></th></tr></thead><tbody>${rows.map(s => `<tr><td><span class="code">${esc(s.code)}</span></td><td>${esc(L(s, 'title'))} ${s.published ? '' : `<span class="badge">${t('hidden')}</span>`}</td><td>${esc(s.org)}</td><td>${s.has_file ? `${ic('check')} ${fsize(s.file_size)}` : '—'}</td><td>${num(s.downloads)}</td>
    <td style="white-space:nowrap"><button class="btn sm" data-e="${s.id}">${ic('edit')}</button> <button class="btn sm danger" data-d="${s.id}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table>` : `<div class="empty"><b>${t('lib_empty')}</b>${t('lib_empty_d')}</div>`}</div>`;
    const cats = S.cfg.categories;
    async function form(id) {
      const s = id ? await api('/api/admin/standards/' + id) : { published: 1, importance: 0, org: cats.find(c => c.kind === 'org').key, topic: cats.find(c => c.kind === 'topic').key };
      const opt = (kind, v) => cats.filter(c => c.kind === kind).map(c => `<option value="${esc(c.key)}" ${c.key === v ? 'selected' : ''}>${esc(L(c, 'name'))}</option>`).join('');
      $('#form', el).innerHTML = `<form class="card form" id="sf" style="margin-bottom:14px"><h3 style="margin:0">${t(id ? 'edit_standard' : 'add_standard')}</h3>
      <div class="two"><div><label class="l">${t('code')} *</label><input class="in" name="code" required dir="ltr" value="${esc(s.code || '')}" placeholder="ASTM C94"></div><div><label class="l">${t('pages')}</label><input class="in" type="number" min="1" name="pages" value="${s.pages || ''}"></div></div>
      <div class="two"><div><label class="l">${t('title_ar')}</label><input class="in" name="title_ar" value="${esc(s.title_ar || '')}"></div><div><label class="l">${t('title_en')}</label><input class="in" name="title_en" dir="ltr" value="${esc(s.title_en || '')}"></div></div>
      <div class="two"><div><label class="l">${t('org')}</label><select class="in" name="org">${opt('org', s.org)}</select></div><div><label class="l">${t('topic')}</label><select class="in" name="topic">${opt('topic', s.topic)}</select></div></div>
      <div class="two"><div><label class="l">${t('desc_ar')}</label><textarea class="in" rows="3" name="desc_ar">${esc(s.desc_ar || '')}</textarea></div><div><label class="l">${t('desc_en')}</label><textarea class="in" rows="3" name="desc_en" dir="ltr">${esc(s.desc_en || '')}</textarea></div></div>
      <div class="two"><div><label class="l">${t('keywords')}</label><input class="in" name="keywords" value="${esc(s.keywords || '')}"></div><div><label class="l">${t('importance')} (0-5)</label><input class="in" type="number" min="0" max="5" name="importance" value="${s.importance || 0}"></div></div>
      <div><label class="l">${t('source_note')}</label><input class="in" name="source_note" value="${esc(s.source_note || '')}" placeholder="${t('source_ph')}"></div>
      <div><label class="l">${t('pdf_file')} ${id && s.file ? `(${esc(s.file_name || '')}, ${t('replace_hint')})` : ''}</label><input class="in" type="file" name="file" accept="application/pdf,.pdf"></div>
      ${id && s.file ? `<label><input type="checkbox" name="remove_file" value="1"> ${t('remove_file')}</label>` : ''}
      <label><input type="checkbox" name="published" value="1" ${s.published ? 'checked' : ''}> ${t('published')}</label>
      <div class="amsg"></div><div style="display:flex;gap:8px"><button class="btn pri">${t('save')}</button><button type="button" class="btn" id="cx">${t('cancel')}</button></div></form>`;
      $('#cx', el).onclick = () => $('#form', el).innerHTML = '';
      $('#sf', el).addEventListener('submit', async e => {
        e.preventDefault(); const fd = new FormData(e.target); if (!fd.get('published')) fd.set('published', '0'); if (!fd.get('file')?.size) fd.delete('file');
        try { await api(id ? '/api/admin/standards/' + id : '/api/admin/standards', { method: id ? 'PUT' : 'POST', form: fd }); toast(t('saved')); await refreshCfg(); TAB.standards(el); } catch (er) { msg(el, er); }
      });
      $('#sf', el).scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    $('#new', el).onclick = () => form();
    el.onclick = async e => {
      const b = e.target.closest('[data-e],[data-d]'); if (!b) return;
      if (b.dataset.e) return form(+b.dataset.e);
      if (confirm(t('confirm_delete'))) { await api('/api/admin/standards/' + b.dataset.d, { method: 'DELETE' }); await refreshCfg(); TAB.standards(el); }
    };
  },
  async categories(el) {
    const rows = await api('/api/admin/categories');
    const block = k => `<div class="card scrollx"><h3 style="margin-top:0">${t('cat_' + k)}</h3><table class="tbl"><tbody>${rows.filter(r => r.kind === k).map(r => `<tr><td dir="ltr"><span class="code">${esc(r.key)}</span></td><td><input class="in" data-n="ar" data-id="${r.id}" value="${esc(r.name_ar)}"></td><td><input class="in" data-n="en" data-id="${r.id}" dir="ltr" value="${esc(r.name_en)}"></td><td style="white-space:nowrap"><button class="btn sm" data-s="${r.id}">${t('save')}</button> <button class="btn sm danger" data-x="${r.id}" ${r.used ? 'disabled title="' + t('err.in-use') + '"' : ''}>${ic('trash')}</button></td></tr>`).join('')}</tbody></table>
    <form class="form two" data-k="${k}" style="margin-top:12px;grid-template-columns:1fr 1fr 1fr auto;align-items:end"><input class="in" name="key" required pattern="[A-Za-z0-9_-]{1,30}" placeholder="key" dir="ltr"><input class="in" name="name_ar" required placeholder="${t('title_ar')}"><input class="in" name="name_en" required placeholder="${t('title_en')}" dir="ltr"><button class="btn pri">${ic('plus')}</button></form></div>`;
    el.innerHTML = `<div class="amsg"></div><div class="grid g2">${block('org')}${block('topic')}</div>`;
    el.onclick = async e => {
      const s = e.target.closest('[data-s]'), x = e.target.closest('[data-x]');
      try {
        if (s) { const id = s.dataset.s; await api('/api/admin/categories/' + id, { method: 'PUT', json: { name_ar: $(`[data-n=ar][data-id="${id}"]`, el).value, name_en: $(`[data-n=en][data-id="${id}"]`, el).value } }); toast(t('saved')); await refreshCfg(); }
        if (x && confirm(t('confirm_delete'))) { await api('/api/admin/categories/' + x.dataset.x, { method: 'DELETE' }); await refreshCfg(); TAB.categories(el); }
      } catch (er) { msg(el, er); }
    };
    el.onsubmit = async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); try { await api('/api/admin/categories', { method: 'POST', json: { ...f, kind: e.target.dataset.k } }); await refreshCfg(); TAB.categories(el); } catch (er) { msg(el, er); } };
  },
  async comments(el) {
    const rows = await api('/api/admin/comments');
    el.innerHTML = rows.length ? `<div class="card scrollx"><table class="tbl"><tbody>${rows.map(c => `<tr><td><span class="code">${esc(c.code)}</span></td><td><b>${esc(c.name)}</b><br><small>${esc(c.email)} · ${fdate(c.created)}</small></td><td style="max-width:380px">${esc(c.body)}</td><td>${c.approved ? `<span class="badge gold">${t('approved')}</span>` : `<span class="badge">${t('pending')}</span>`}</td><td style="white-space:nowrap">${c.approved ? `<button class="btn sm" data-a="0" data-id="${c.id}">${t('hide')}</button>` : `<button class="btn pri sm" data-a="1" data-id="${c.id}">${t('approve')}</button>`} <button class="btn sm danger" data-x="${c.id}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${t('no_comments')}</div>`;
    el.onclick = async e => { const b = e.target.closest('[data-id],[data-x]'); if (!b) return;
      if (b.dataset.x) { if (!confirm(t('confirm_delete'))) return; await api('/api/admin/comments/' + b.dataset.x, { method: 'DELETE' }); } else await api('/api/admin/comments/' + b.dataset.id, { method: 'PATCH', json: { approved: b.dataset.a === '1' } });
      TAB.comments(el); };
  },
  async users(el) {
    const rows = await api('/api/admin/users');
    el.innerHTML = `<div class="card scrollx"><table class="tbl"><thead><tr><th>${t('name')}</th><th>${t('email')}</th><th>${t('role')}</th><th>${t('added')}</th><th></th></tr></thead><tbody>${rows.map(u => `<tr><td>${esc(u.name)}</td><td dir="ltr">${esc(u.email)}</td><td>${u.role === 'admin' ? `<span class="badge gold">admin</span>` : 'user'} ${u.banned ? `<span class="badge">${t('banned')}</span>` : ''}</td><td>${fdate(u.created)}</td><td style="white-space:nowrap">${u.id === S.user.id ? '' : `<button class="btn sm" data-r="${u.id}" data-v="${u.role === 'admin' ? 'user' : 'admin'}">${t(u.role === 'admin' ? 'make_user' : 'make_admin')}</button> <button class="btn sm" data-b="${u.id}" data-v="${u.banned ? 0 : 1}">${t(u.banned ? 'unban' : 'ban')}</button> <button class="btn sm danger" data-x="${u.id}">${ic('trash')}</button>`}</td></tr>`).join('')}</tbody></table></div>`;
    el.onclick = async e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.r) await api('/api/admin/users/' + b.dataset.r, { method: 'PATCH', json: { role: b.dataset.v } });
      else if (b.dataset.b) await api('/api/admin/users/' + b.dataset.b, { method: 'PATCH', json: { banned: b.dataset.v === '1' } });
      else if (b.dataset.x) { if (!confirm(t('confirm_delete'))) return; await api('/api/admin/users/' + b.dataset.x, { method: 'DELETE' }); }
      TAB.users(el); };
  },
  async news(el) {
    const rows = await api('/api/admin/news');
    el.innerHTML = `<form class="card form" id="nf"><h3 style="margin:0">${t('add_news')}</h3><div class="two"><input class="in" name="title_ar" placeholder="${t('title_ar')}"><input class="in" name="title_en" dir="ltr" placeholder="${t('title_en')}"></div><div class="two"><textarea class="in" rows="3" name="body_ar" placeholder="${t('desc_ar')}"></textarea><textarea class="in" rows="3" name="body_en" dir="ltr" placeholder="${t('desc_en')}"></textarea></div><div class="amsg"></div><button class="btn pri" style="justify-self:start">${t('publish')}</button></form>
    <div style="margin-top:14px">${rows.map(n => `<div class="card" style="margin-bottom:8px;display:flex;gap:10px;align-items:center"><div style="flex:1"><small>${fdate(n.created)}</small><div><b>${esc(L(n, 'title'))}</b></div></div><button class="btn sm danger" data-x="${n.id}">${ic('trash')}</button></div>`).join('') || `<div class="empty">${t('no_news')}</div>`}</div>`;
    $('#nf', el).onsubmit = async e => { e.preventDefault(); try { await api('/api/admin/news', { method: 'POST', json: Object.fromEntries(new FormData(e.target)) }); await refreshCfg(); TAB.news(el); } catch (er) { msg(el, er); } };
    el.onclick = async e => { const b = e.target.closest('[data-x]'); if (b && confirm(t('confirm_delete'))) { await api('/api/admin/news/' + b.dataset.x, { method: 'DELETE' }); await refreshCfg(); TAB.news(el); } };
  },
  async tools(el) {
    const rows = S.cfg.tools;
    el.innerHTML = `<div class="card scrollx"><table class="tbl"><tbody>${rows.map(r => `<tr data-id="${r.id}"><td><span class="code">${esc(r.slug)}</span></td><td><input class="in" data-f="title_ar" value="${esc(r.title_ar)}"></td><td><input class="in" dir="ltr" data-f="title_en" value="${esc(r.title_en)}"></td><td><input class="in" dir="ltr" data-f="url" value="${esc(r.url)}" placeholder="/tools/... or https://"></td><td><input type="hidden" data-f="desc_ar" value="${esc(r.desc_ar)}"><input type="hidden" data-f="desc_en" value="${esc(r.desc_en)}"><button class="btn sm" data-s>${t('save')}</button> <button class="btn sm danger" data-x>${ic('trash')}</button></td></tr>`).join('')}</tbody></table>
    <p style="color:var(--tx2);font-size:.85rem">${t('tools_admin_hint')}</p>
    <form id="tf" class="form two" style="grid-template-columns:1fr 1fr 1fr 1fr auto;align-items:end"><input class="in" name="slug" required pattern="[a-z0-9-]{1,40}" placeholder="slug" dir="ltr"><input class="in" name="title_ar" required placeholder="${t('title_ar')}"><input class="in" name="title_en" required dir="ltr" placeholder="${t('title_en')}"><input class="in" name="url" dir="ltr" placeholder="url"><button class="btn pri">${ic('plus')}</button></form><div class="amsg"></div></div>`;
    el.onclick = async e => { const tr = e.target.closest('tr'); const b = e.target.closest('button'); if (!tr || !b) return;
      try { if (b.dataset.s !== undefined) { const j = {}; $$('[data-f]', tr).forEach(i => j[i.dataset.f] = i.value); await api('/api/admin/tools/' + tr.dataset.id, { method: 'PUT', json: j }); toast(t('saved')); await refreshCfg(); }
        else if (b.dataset.x !== undefined && confirm(t('confirm_delete'))) { await api('/api/admin/tools/' + tr.dataset.id, { method: 'DELETE' }); await refreshCfg(); TAB.tools(el); } } catch (er) { msg(el, er); } };
    $('#tf', el).onsubmit = async e => { e.preventDefault(); try { await api('/api/admin/tools', { method: 'POST', json: Object.fromEntries(new FormData(e.target)) }); await refreshCfg(); TAB.tools(el); } catch (er) { msg(el, er); } };
  },
  async identity(el) {
    const id = S.cfg.identity;
    const f = (k, lbl, dir) => `<div><label class="l">${t(lbl || 'f_' + k)}</label><input class="in" name="${k}" value="${esc(id[k] || '')}" ${dir ? 'dir="ltr"' : ''}></div>`;
    const ta = (k, rows = 3) => `<div><label class="l">${t('f_' + k)}</label><textarea class="in" rows="${rows}" name="${k}">${esc(id[k] || '')}</textarea></div>`;
    const img = (slot) => `<div class="imgslot"><img src="${id[slot] ? '/media/' + esc(id[slot]) : logoUrl()}" alt=""><div style="flex:1"><b>${t('img_' + slot)}</b><br><input type="file" accept="image/png,image/jpeg,image/webp" data-img="${slot}"></div>${id[slot] ? `<button class="btn sm danger" data-rm="${slot}">${ic('trash')}</button>` : ''}</div>`;
    const list = k => `<div><label class="l">${t('f_' + k)} (${t('list_hint')})</label><textarea class="in" rows="4" name="${k}">${esc((id[k] || []).map(x => x.title + (x.detail ? ' | ' + x.detail : '')).join('\n'))}</textarea></div>`;
    el.innerHTML = `<div class="grid g3" style="margin-bottom:14px">${img('logo')}${img('avatar')}${img('cover')}</div><div class="amsg"></div>
    <form id="idf" class="card form"><div class="two">${f('name_ar')}${f('name_en', 0, 1)}</div><div class="two">${f('owner_ar')}${f('owner_en', 0, 1)}</div><div class="two">${f('short')}${f('specialty_ar')}</div>${f('specialty_en', 0, 1)}
    <div class="two">${f('tagline_ar')}${f('tagline_en', 0, 1)}</div><div class="two">${ta('desc_ar')}${ta('desc_en')}</div><div class="two">${ta('bio_ar')}${ta('bio_en')}</div>
    <div class="two">${list('experience')}${list('certifications')}</div>
    <div class="two">${f('email', 0, 1)}${f('whatsapp', 0, 1)}</div><div class="two">${f('linkedin', 0, 1)}${f('facebook', 0, 1)}</div><div class="two">${f('youtube', 0, 1)}${f('telegram', 0, 1)}</div>
    <div class="two">${ta('disclaimer_ar', 2)}${ta('disclaimer_en', 2)}</div>
    <h3 style="margin:0">${t('colors')}</h3><div class="grid g4">${Object.entries(id.colors).map(([k, v]) => `<div><label class="l">${k}</label><input type="color" name="c_${k}" value="${v}" style="width:100%;height:40px;border:1px solid var(--line);border-radius:8px;background:none"></div>`).join('')}</div>
    <button class="btn pri" style="justify-self:start">${t('save')}</button></form>`;
    const parse = s => s.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [a, ...b] = l.split('|'); return { title: a.trim(), detail: b.join('|').trim() }; });
    $('#idf', el).onsubmit = async e => { e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); const colors = {};
      for (const k in fd) if (k.startsWith('c_')) { colors[k.slice(2)] = fd[k]; delete fd[k]; }
      fd.colors = colors; fd.experience = parse(fd.experience || ''); fd.certifications = parse(fd.certifications || '');
      try { const r = await api('/api/admin/identity', { method: 'PUT', json: fd }); S.cfg.identity = r.identity; window.dispatchEvent(new Event('mh-identity')); toast(t('saved')); } catch (er) { msg(el, er); } };
    el.onchange = async e => { const i = e.target.closest('[data-img]'); if (!i || !i.files[0]) return; const fd = new FormData(); fd.append('file', i.files[0]);
      try { const r = await api('/api/admin/identity/image/' + i.dataset.img, { method: 'POST', form: fd }); S.cfg.identity = r.identity; window.dispatchEvent(new Event('mh-identity')); TAB.identity(el); } catch (er) { msg(el, er); } };
    el.onclick = async e => { const b = e.target.closest('[data-rm]'); if (!b) return; const r = await api('/api/admin/identity/image/' + b.dataset.rm, { method: 'DELETE' }); S.cfg.identity = r.identity; window.dispatchEvent(new Event('mh-identity')); TAB.identity(el); };
  }
};
async function refreshCfg() { S.cfg = await api('/api/config'); }

/* MH Platform service worker: offline app shell + runtime cache.
   Shell assets are precached; data JSON is network-first so library
   updates appear as soon as they are published; everything else
   same-origin is cache-first with background fill. */
const VER = 'mh-shell-v202612081545';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css',
  'js/core.js', 'js/i18n.js', 'js/main.js', 'js/public.js', 'js/static-api.js', 'js/admin.js', 'js/videos-data.js',
  'data/library.json',
  'logo.svg', 'favicon-48.png', 'apple-touch-icon.png',
  'media/logo.jpg', 'media/logo-full.jpg', 'media/avatar.jpg', 'media/cover.jpg',
  'media/icon-192.png', 'media/emoji-1f932.svg', 'media/icon-512.png', 'media/icon-512-maskable.png',
  'fonts/amiri-arabic-400-normal.woff2', 'fonts/cairo-arabic-400-normal.woff2', 'fonts/cairo-arabic-600-normal.woff2',
  'fonts/cairo-arabic-700-normal.woff2', 'fonts/cairo-arabic-800-normal.woff2',
  'fonts/cairo-latin-400-normal.woff2', 'fonts/cairo-latin-700-normal.woff2',
  'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-600-normal.woff2', 'fonts/inter-latin-700-normal.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => Promise.all(SHELL.map(u => fetch(new Request(u, {cache:'reload'})).then(r => { if(!r.ok) throw new Error(u); return c.put(u, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.indexOf('/media/guide') !== -1) return; // video: let the browser stream with range requests
  // Library data and hosted PDFs: fresh copy wins, cache is the offline fallback.
  // (PDFs were cache-first before v3, which pinned stale copies on clients.)
  if (u.pathname.indexOf('/data/') !== -1 || u.pathname.indexOf('/pdfs/') !== -1) {
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request)));
    return;
  }
  // App code (html/js/css) and navigations: network first so a new release is never masked by an old copy.
  if (e.request.mode === 'navigate' || /\.(js|css|html)$/.test(u.pathname) || u.pathname.endsWith('/')) {
    e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  // Everything else same-origin: cache first, fill from network.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    if (hit) return hit;
    return fetch(e.request).then(r => {
      if (r.ok && (u.pathname.startsWith(location.pathname.replace(/[^/]*$/, '')))) {
        const cp = r.clone(); caches.open(VER).then(c => c.put(e.request, cp));
      }
      return r;
    });
  }));
});

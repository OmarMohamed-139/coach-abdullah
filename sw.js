/* Service worker: lets the installed app open without a connection.
   Always asks the network first, so people get new versions of the site at once;
   the saved copy is only used when there is no connection. Only the site's own
   files are saved: never anything from the database. */
const CACHE = 'coach-abdullah-v2';
const FILES = ['index.html', 'login.html', 'join.html', 'coach.html', 'trainee.html', 'manifest.webmanifest',
  'css/base.css', 'css/landing.css', 'css/dashboard.css',
  'js/i18n.js', 'js/app.js', 'js/config.js', 'js/store.js', 'js/ui.js', 'js/login.js', 'js/form.js', 'js/coach.js', 'js/trainee.js', 'js/pdf.js', 'js/pdf-photo.js', 'js/qr.js', 'js/vendor/qrcode.js', 'js/landing.js', 'js/vendor/supabase.js',
  'assets/coach.jpg', 'assets/montserrat.woff2', 'assets/outfit.woff2', 'assets/alexandria.woff2', 'assets/favicon.svg', 'assets/icon-192.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('coach-abdullah-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;   // database, photos, video: untouched
  const page = r.mode === 'navigate';
  e.respondWith(fetch(page ? r : new Request(r, { cache: 'no-cache' })).then(res => {
    if (res.ok && res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(u.href.split(/[?#]/)[0], copy))); }
    return res;
  }).catch(async err => {
    const hit = await caches.match(u.href.split(/[?#]/)[0]) || (page && await caches.match(u.pathname.endsWith('/') ? 'index.html' : 'login.html'));
    if (hit) return hit; throw err;
  }));
});

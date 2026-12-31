/* Service worker: lets the installed app open without a connection.
   Always asks the network first, so people get new versions of the site at once;
   the saved copy is only used when there is no connection. Only the site's own
   files are saved: never anything from the database. */
const CACHE = 'coach-abdullah-v32';
const FILES = ['index.html', 'login.html', 'join.html', 'coach.html', 'trainee.html', 'exercises.html', 'credits.html', 'privacy.html', 'calories.html', 'manifest.webmanifest',
  'css/base.css', 'css/landing.css', 'css/dashboard.css', 'css/moves.css',
  'js/i18n.js', 'js/app.js', 'js/config.js', 'js/store.js', 'js/ui.js', 'js/login.js', 'js/form.js', 'js/coach.js', 'js/trainee.js', 'js/pdf.js', 'js/pdf-photo.js', 'js/qr.js', 'js/push.js', 'js/energy.js', 'js/health.js', 'js/calories.js', 'js/calc.js', 'js/backup.js', 'js/subs.js', 'js/progress.js', 'js/rest.js', 'js/chat.js', 'js/body.js', 'js/moves-data.js', 'js/moves-more.js', 'js/picker.js', 'js/splits.js', 'js/moves.js', 'js/lifts.js', 'js/vendor/qrcode.js', 'js/landing.js', 'js/vendor/supabase.js',
  'assets/coach.jpg', 'assets/montserrat.woff2', 'assets/outfit.woff2', 'assets/alexandria.woff2', 'assets/fit.svg', 'assets/body.bin', 'assets/gym.webp', 'assets/cover.webp', 'assets/mark.svg', 'assets/fit-192.png', 'assets/open-192.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('coach-abdullah-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* On a very slow connection the saved copy opens instead of a blank screen. A page opened
   from the saved copy also takes its other files from it, so versions never mix. */
const saved = new Set(), late = ms => new Promise((_, no) => setTimeout(no, ms, new Error('slow')));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !u.href.startsWith(self.registration.scope) || u.pathname.includes('/assets/walk/')) return;   // database, photos, video: untouched
  const page = r.mode === 'navigate';
  let stored; const key = u.href.split(/[?#]/)[0], net = fetch(page ? r : new Request(r, { cache: 'no-cache' })).then(res => {
    if (res.ok && res.status === 200) { const copy = res.clone(); stored = caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  });
  e.waitUntil(net.then(() => stored).catch(() => {}));
  e.respondWith((async () => {
    if (!page && saved.has(e.clientId)) { const hit = await caches.match(key); if (hit) return hit; }
    const have = page && await caches.match(key);
    return have ? Promise.race([net, late(4000)]) : net;
  })().catch(async err => {
    if (page) saved.add(e.resultingClientId);
    const hit = await caches.match(key) || (page && await caches.match(u.pathname.endsWith('/') ? 'index.html' : 'login.html'));
    if (hit) return hit; throw err;
  }));
});

/* ---------- notifications (what to send is decided in supabase/functions/push) ---------- */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'كابتن عبدالله', { body: d.body || '', tag: d.tag, renotify: !!d.tag, lang: d.lang || 'ar', dir: d.lang === 'en' ? 'ltr' : 'rtl', icon: 'assets/fit-192.png', 'assets/open-192.png', badge: 'assets/badge.png', data: { url: d.url || 'login.html' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || 'login.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async all => {
    const open = all.find(c => c.url.split('#')[0] === url.split('#')[0]);   // already open: bring it to the front
    if (open) { try { await open.focus(); await open.navigate(url); return; } catch {} }
    return self.clients.openWindow(url);
  }));
});

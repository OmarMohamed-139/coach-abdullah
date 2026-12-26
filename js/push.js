/* =====================================================================
   NOTIFICATIONS (coach.html, trainee.html). Each person allows them once on
   each phone; the browser does not let a site turn them on by itself.
   What is sent, and when, is in supabase/migrations/003 and functions/push.
   ===================================================================== */
const PUSH_OK = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && /^https?:$/.test(location.protocol);
const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let pushKey = '';   // the site's public key; empty until the database side is ready
let pushOn = PUSH_OK && Notification.permission === 'granted';

/* the card under the header; hidden once notifications work, or for a week after "Not now" */
function pushCard() {
  if (!pushKey) return '';
  const iphone = !PUSH_OK && APPLE && /^https?:$/.test(location.protocol);
  let later = 0; try { later = +localStorage.getItem('coach-abdullah-push-later') || 0; } catch {}
  if (pushOn || (!PUSH_OK && !iphone) || Date.now() < later || location.hash.startsWith('#view')) return '';
  const blocked = PUSH_OK && Notification.permission === 'denied', coach = session.role === 'coach';
  return `<section class="alerts"><div><b>${_('شغّل الإشعارات')}</b><p>${iphone ? _('على iPhone نزّل التطبيق الأول، وافتحه من الأيقونة، وشغّل الإشعارات من هنا.') : blocked ? _('الإشعارات مقفولة للموقع ده. افتحها من إعدادات المتصفح، وبعدها حدّث الصفحة.')
    : coach ? _('هنبلغك لما متدرب يسجل أو يبعت تقرير.') : _('هنبلغك لما الكابتن يرد عليك أو برنامجك يجهز أو يتعدل.')}</p></div>
    <div class="acts">${iphone ? `<button class="b p install" type="button" data-install>${_('نزّل التطبيق')}</button>` : blocked ? '' : `<button class="b p" type="button" data-a="pushon">${_('شغّلها')}</button>`}<button class="b" type="button" data-a="pushlater">${_('مش دلوقتي')}</button></div></section>`;
}

/* give this phone's address to the database, for the person signed in now */
async function pushSave() {
  const reg = await navigator.serviceWorker.ready, key = pushKey;
  let sub = await reg.pushManager.getSubscription();
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (sub && b64(sub.options.applicationServerKey) !== key) { await sub.unsubscribe(); sub = null; }
  sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) });
  const { error: e } = await sb.rpc('save_device', { p_endpoint: sub.endpoint, p_key: b64(sub.getKey('p256dh')), p_auth: b64(sub.getKey('auth')), p_lang: EN ? 'en' : 'ar' });
  if (e) throw e; return reg;
}
/* on every visit: keep the address fresh, quietly */
async function pushSync() {
  pushKey = (await sb.rpc('push_key')).data || ''; if (!pushKey) return;
  if (!pushOn) { if (!app.querySelector('.alerts')) app.querySelector('.bar')?.insertAdjacentHTML('afterend', pushCard()); return; }
  pushSave().catch(e => { console.warn(e); pushOn = false; if (!typing() && !app.querySelector('dialog[open]')) again(); });
}
/* signing out: this phone stops getting that person's notifications */
async function pushStop() {
  if (!PUSH_OK || Notification.permission !== 'granted') return;
  const reg = await navigator.serviceWorker.getRegistration(), sub = await reg?.pushManager.getSubscription(); if (!sub) return;
  await Promise.allSettled([sb.rpc('drop_device', { p_endpoint: sub.endpoint }), sub.unsubscribe()]);
}
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a=pushon],[data-a=pushlater]'); if (!b) return;
  if (b.dataset.a === 'pushlater') { try { localStorage.setItem('coach-abdullah-push-later', Date.now() + 7 * 864e5); } catch {} return b.closest('.alerts').remove(); }
  working(b, async () => {
    if (await Notification.requestPermission() !== 'granted') return again();
    try {
      const reg = await pushSave(); pushOn = true; again();
      reg.showNotification(_('الإشعارات اشتغلت'), { body: _('ده شكل الإشعار اللي هيوصلك.'), icon: 'assets/icon-192.png', lang: EN ? 'en' : 'ar', dir: EN ? 'ltr' : 'rtl', tag: 'welcome' });
    } catch (e) { console.warn(e); toastMsg(_('الإشعارات مشتغلتش. جرب تاني.')); }
  });
});

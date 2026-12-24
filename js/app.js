/* =====================================================================
   INSTALLING THE SITE AS AN APP (Chrome, Edge, Samsung Internet, iPhone).
   Any element with class "install" and data-install shows only when the
   browser can install the app, and hides once it is installed.
   ===================================================================== */
(() => {
  if (window.PREVIEW || !/^https?:$/.test(location.protocol)) return;   // not in previews, nor when opened from a folder
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));

  const inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const show = v => document.documentElement.classList.toggle('can-install', v);
  let ask = null;
  if (inApp) return;
  if (apple) show(true);                                                 // iPhone has no install prompt: explain the steps
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show(true); });
  addEventListener('appinstalled', () => { ask = null; show(false); });

  function steps() {
    const d = document.createElement('dialog'); d.className = 'install-help';
    d.innerHTML = `<h2>${_('نزّل التطبيق على الموبايل')}</h2><ol><li>${_('دوس زرار المشاركة في المتصفح.')}</li><li>${_('اختار "إضافة إلى الشاشة الرئيسية".')}</li><li>${_('دوس "إضافة".')}</li></ol><button type="button">${_('تمام')}</button>`;
    d.querySelector('button').onclick = () => d.close(); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); };
    document.body.append(d); d.showModal();
  }
  document.addEventListener('click', async e => {
    if (!e.target.closest('[data-install]')) return; e.preventDefault();
    if (!ask) return apple ? steps() : show(false);
    const p = ask; ask = null; p.prompt();                               // a prompt can be used only once
    await p.userChoice; show(false);                                     // Chrome offers it again on a later visit
  });
})();

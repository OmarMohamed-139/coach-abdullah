/* =====================================================================
   Runs in <head> on every page: installing the site as an app. Any element with class "install" and data-install opens it.
   ===================================================================== */
(() => {
  if (window.PREVIEW || !/^https?:$/.test(location.protocol)) return;   // not in previews, nor when opened from a folder
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) return;   // already the app
  document.documentElement.classList.add('can-install');

  const ua = navigator.userAgent, android = /Android/.test(ua), apple = /iP(hone|ad|od)/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
  /* Facebook, Instagram, WhatsApp and others open links in a browser of their own, which cannot install anything */
  const inside = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|musical_ly|BytedanceWebview|TikTok|Line\/|; wv\)/i.test(ua) || (apple && !/Safari/.test(ua));
  let ask = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { ask = null; document.documentElement.classList.remove('can-install'); help(_('التطبيق نزل'), _('هتلاقي أيقونته على شاشة الموبايل أو وسط التطبيقات. افتحه منها.')); });

  function help(title, note, steps = [], more = '') {
    document.querySelector('.install-help')?.close();
    const d = document.createElement('dialog'); d.className = 'install-help';
    d.innerHTML = `<h2>${title}</h2>${note ? `<p>${note}</p>` : ''}${steps.length ? `<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}<div class="acts">${more}<button type="button" data-shut ${more ? '' : 'class="p"'}>${_('تمام')}</button></div>`;
    d.onclose = () => d.remove(); d.onclick = async e => {
      if (e.target === d || e.target.closest('[data-shut]')) return d.close();
      const c = e.target.closest('[data-copy]'); if (!c) return;
      try { await navigator.clipboard.writeText(location.href.split('#')[0]); c.textContent = _('اللينك اتنسخ'); } catch { prompt(_('انسخ اللينك'), location.href.split('#')[0]); }
    };
    document.body.append(d); d.showModal();
  }
  function steps() {
    const title = _('نزّل التطبيق'), copy = `<button type="button" class="p" data-copy>${_('انسخ اللينك')}</button>`;
    if (inside) return help(title, _('الصفحة مفتوحة جوه تطبيق تاني، والتنزيل محتاج المتصفح نفسه.'),
      android ? [] : [_('دوس على النقط أو زرار المشاركة واختار "افتح في Safari".'), _('من هناك دوس "نزّل التطبيق" تاني.')],
      android ? `<a class="p" href="intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end">${_('افتح في Chrome')}</a><button type="button" data-copy>${_('انسخ اللينك')}</button>` : copy);
    if (apple) return help(title, '', [_('دوس زرار المشاركة في المتصفح (مربع وسهم لفوق).'), _('انزل واختار "إضافة إلى الشاشة الرئيسية".'), _('دوس "إضافة"، وافتح التطبيق من أيقونته.')]);
    if (android) return help(title, _('لو نزلته قبل كده، هتلاقيه وسط تطبيقات الموبايل.'), [_('دوس على التلات نقط ⋮ في المتصفح.'), _('اختار "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".'), _('دوس "تثبيت".')],
      /Chrome\//.test(ua) ? '' : `<a class="p" href="intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end">${_('افتح في Chrome')}</a>`);
    help(title, _('لو نزلته قبل كده، هتلاقيه وسط برامج الجهاز.'), [_('افتح الموقع في Chrome أو Edge.'), _('دوس على علامة التثبيت في آخر شريط العنوان.'), _('على الموبايل: افتح نفس اللينك ودوس "نزّل التطبيق".')], copy);
  }
  document.addEventListener('click', async e => {
    if (!e.target.closest('[data-install]')) return; e.preventDefault();
    if (!ask) return steps();
    const p = ask; ask = null;                                           // a prompt can be used only once; after that the steps are shown
    try { await p.prompt(); } catch { steps(); }
  });
})();

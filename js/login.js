/* login.html: one sign-in form for everyone; the account decides which dashboard
   opens. login.html#login/setup creates the coach's account once. */
function login(mode) {
  if (mode === 'forgot') return forgot();
  const first = mode === 'setup';
  document.title = _('تسجيل الدخول | كابتن عبدالله');
  app.innerHTML = split(_('كابتن عبدالله صلاح بهيج'), `<div class="box"><h1>${first ? _('تفعيل حساب الكابتن') : _('تسجيل الدخول')}</h1>
    <p class="muted" style="margin:6px 0 26px">${first ? _('الكود بيشتغل مرة واحدة بس. اختار كلمة سر قوية، لأن الحساب ده بيشوف بيانات كل المتدربين.') : _('ادخل برقمك، وهتفتحلك لوحتك على طول.')}</p>
    <form data-f="login" data-setup="${first ? 1 : ''}" class="stack" style="padding:0;margin:0" novalidate>
      ${first ? `<label class="f"><span>${_('كود التفعيل')}</span><input class="in num" name="code" autocomplete="off" autocapitalize="characters" dir="ltr"></label>` : ''}
      <label class="f"><span>${_('رقم الموبايل')}</span><input class="in num" name="phone" inputmode="tel" autocomplete="username" dir="ltr"></label>
      <label class="f"><span>${_('كلمة السر')}</span><span class="pw"><input class="in num" dir="ltr" name="pin" type="password" autocomplete="${first ? 'new-password' : 'current-password'}">${eye}</span></label>
      <div class="err" role="alert"></div>
      <div><button class="b p">${first ? _('فعّل الحساب') : _('دخول')}</button></div>
    </form>
    <div style="margin-top:14px"><button class="b install" type="button" data-install>${_('نزّل التطبيق')}</button></div>
    <p style="margin-top:26px" class="muted">${first ? `<a class="b t" href="#login">${_('الحساب متفعل قبل كده')}</a>` : `${_('لسه معندكش حساب؟')} <a class="b t" href="join.html">${_('املا استمارة الاشتراك')}</a><br>${_('نسيت كلمة السر؟')} <a class="b t" href="#login/forgot">${_('اطلب واحدة جديدة')}</a><br>${_('إنت الكابتن وأول مرة تدخل؟')} <a class="b t" href="#login/setup">${_('فعّل حسابك')}</a>`}</p></div>`);
}
pages.login = login;
/* asks the coach for a new password. He sends it to the registered number, so asking for someone else's gets nothing */
function forgot(sent) {
  document.title = _('نسيت كلمة السر | كابتن عبدالله');
  app.innerHTML = split(_('كابتن عبدالله صلاح بهيج'), `<div class="box"><h1>${sent ? _('طلبك وصل') : _('نسيت كلمة السر؟')}</h1><p class="muted" style="margin:6px 0 26px">${sent ? _('لو الرقم ده متسجل عندنا، الكابتن هيبعتلك كلمة سر جديدة على واتساب على نفس الرقم.') : _('اكتب رقمك المسجل، والكابتن هيبعتلك كلمة سر جديدة عليه على واتساب.')}</p>
    ${sent ? '' : `<form data-f="forgot" class="stack" style="padding:0;margin:0" novalidate><label class="f"><span>${_('رقم الموبايل')}</span><input class="in num" name="phone" inputmode="tel" autocomplete="username" dir="ltr"></label><div class="err" role="alert"></div><div><button class="b p">${_('ابعت الطلب')}</button></div></form>`}
    <p style="margin-top:26px"><a class="b t" style="padding:0" href="#login">${_('ارجع لتسجيل الدخول')}</a></p></div>`);
}
app.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = ev.target, err = f.querySelector('.err'), first = !!f.dataset.setup;
  if (f.dataset.f === 'forgot') { const p = phoneKey(f.elements.phone.value); err.textContent = ''; if (!/^\d{8,15}$/.test(p)) { err.textContent = WHY.bad_phone; return f.elements.phone.focus(); }
    return working(f.querySelector('button.p'), () => account('forgot', { phone: p }).then(() => forgot(true), e => { console.warn(e); err.textContent = why(e); })); }
  const phone = phoneKey(f.elements.phone.value), password = latin(f.elements.pin.value);
  err.textContent = '';
  if (!/^\d{8,15}$/.test(phone)) { err.textContent = WHY.bad_phone; return f.elements.phone.focus(); }
  if (first && password.length < 8) { err.textContent = _('كلمة سر الكابتن لازم تكون 8 حروف وأرقام على الأقل.'); return f.elements.pin.focus(); }
  if (!password) { err.textContent = _('اكتب كلمة السر.'); return f.elements.pin.focus(); }
  await working(f.querySelector('button.p'), async () => {
    try {
      if (first) await account('setup_coach', { code: f.elements.code.value, phone, password });
      await signIn(phone, password); go(ses.get().role === 'coach' ? '#coach' : '#me');
    } catch (e) { console.warn(e); err.textContent = why(e); }
  });
});

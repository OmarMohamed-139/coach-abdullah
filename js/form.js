/* The trainee form. Used in join.html (new trainee), coach.html (add / edit)
   and trainee.html (edit my details). */
function form(t, mode, plan) {
  const v = k => esc(t?.[k]);
  const title = { join: 'استمارة الاشتراك', add: 'إضافة متدرب', edit: 'تعديل البيانات' }[mode];
  document.title = _(title) + ' | ' + _('كابتن عبدالله');
  const radios = (name, opts, cur) => `<div class="opts">${opts.map(([val, l]) => `<label><input type="radio" name="${name}" value="${esc(val)}" ${String(cur) === String(val) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>`;
  const yn = k => t ? (t[k] ? 'y' : 'n') : '';
  const health = (k, ask, ph, open) => `<fieldset><legend>${ask}</legend>${radios(k + 'Yn', [['n', _('لأ')], ['y', _('أيوه')]], yn(k))}
    <div class="reveal ${open || yn(k) === 'y' ? 'on' : ''}" data-r="${k}Yn" ${open ? 'data-open' : ''}><textarea class="in" maxlength="2000" name="${k}" aria-label="${_('التفاصيل')}" placeholder="${ph}">${v(k)}</textarea></div></fieldset>`;
  app.innerHTML = split(_('كابتن عبدالله هيظبط البرنامج عليك'), `<form data-f="info" data-mode="${mode}" data-id="${t?.id || ''}" novalidate>
    <h1>${_(title)}</h1><p class="muted" style="margin:6px 0 26px">${mode === 'join' ? _('الإجابات دي بتوصل لكابتن عبدالله، وهو بيراجعها ويقبل طلبك قبل ما تبدأ.') : _('الإجابات دي بتظهر لكابتن عبدالله عشان يحدد التمارين والأكل المناسبين.')}</p>
    <div class="stack" style="gap:22px">
      <label class="f"><span>${_('الاسم')}</span><input class="in" name="name" autocomplete="name" value="${v('name')}"></label>
      <div class="g3">
        <label class="f"><span>${_('السن')}</span><input class="in" name="age" inputmode="numeric" value="${v('age')}"></label>
        <label class="f"><span>${_('الوزن (كجم)')}</span><input class="in" name="weight" inputmode="decimal" value="${v('weight')}"></label>
        <label class="f"><span>${_('الطول (سم)')}</span><input class="in" name="height" inputmode="numeric" value="${v('height')}"></label>
      </div>
      <fieldset><legend>${_('هدفك')}</legend>${radios('goal', GOALS.map(g => [g, _(g)]), t?.goal)}</fieldset>
      <fieldset><legend>${_('تقدر تنزل كام يوم في الأسبوع؟')}</legend>${radios('want', [1, 2, 3, 4, 5, 6, 7].map(n => [n, n]), t?.want)}</fieldset>
      ${health('injuries', _('عندك إصابات أو كان عندك قبل كده؟'), _('مكان الإصابة، ومن إمتى، ولسه بتوجعك ولا لأ'))}
      ${health('illness', _('عندك أمراض أو كان عندك قبل كده؟'), _('اكتب الأمراض اللي عندك هنا، ولو بتاخد علاج أو عندك حساسية'), true)}
      <fieldset><legend>${_('الاشتراك')}</legend>${radios('plan', Object.keys(PLANS).filter(k => k === t?.plan || !OLD_PLANS.includes(k)).map(k => [k, planName(k)]), t?.plan || plan)}</fieldset>
      <div class="g2">
        <label class="f"><span>${_('رقم الموبايل')}</span><input class="in num" name="phone" inputmode="tel" autocomplete="tel" dir="ltr" value="${v('phone')}" ${mode === 'edit' && ses.get().role !== 'coach' ? 'readonly' : ''}>${mode === 'edit' && ses.get().role !== 'coach' ? `<small class="muted">${_('لتغيير الرقم كلم الكابتن.')}</small>` : ''}</label>
        <label class="f"><span>${mode === 'edit' ? _('كلمة سر جديدة (اختياري)') : _('كلمة سر للدخول')}</span><span class="pw"><input class="in num" dir="ltr" name="pin" type="password" autocomplete="new-password" placeholder="${_('6 حروف أو أرقام على الأقل')}">${eye}</span></label>
      </div>
    </div>
    <div class="err" role="alert"></div>
    <div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap"><button class="b p">${{ join: _('ابعت الاستمارة'), add: _('ضيف المتدرب'), edit: _('احفظ التعديل') }[mode]}</button>
    <a class="b" href="${mode === 'join' ? 'login.html' : mode === 'add' ? '#trainees' : ses.get().role === 'coach' ? '#trainees/' + t.id : '#me'}">${mode === 'join' ? _('عندي حساب') : _('رجوع')}</a></div>
    ${mode === 'join' ? `<p class="muted" style="margin-top:18px">${_('بياناتك الصحية بتوصل للكابتن عشان برنامجك بس.')} <a class="b t" style="padding:0" href="privacy.html">${_('سياسة الخصوصية')}</a></p>` : ''}</form>`);
}
/* numbers typed in the calorie calculator (calories.html) are filled in here, on the same phone */
const join = plan => { form(null, 'join', plan);
  try { const c = JSON.parse(sessionStorage.getItem('coach-abdullah-calc') || '{}'), f = app.querySelector('form'); ['age', 'weight', 'height'].forEach(k => { if (+c[k]) f.elements[k].value = c[k]; }); const g = [...f.elements.goal].find(x => x.value === c.goal); if (g) g.checked = true; } catch {} };
const add = () => form(null, 'add');
const edit = id => form(find(ses.get().role === 'coach' ? id : ses.get().id), 'edit');

async function submitInfo(f) {
  const d = Object.fromEntries(new FormData(f)), mode = f.dataset.mode, old = find(f.dataset.id);
  const fail = (m, n) => { f.querySelector('.err').textContent = m; f.elements[n]?.focus?.(); if (f.elements[n] instanceof RadioNodeList) f.elements[n][0].focus(); };
  const num = (k, a, b) => { const x = parseFloat(digits(d[k])); return x >= a && x <= b ? String(x) : null; };
  const age = num('age', 5, 100), weight = num('weight', 20, 350), height = num('height', 90, 250);
  if (!d.name.trim()) return fail(_('اكتب الاسم.'), 'name');
  if (!age) return fail(_('اكتب السن بالأرقام، من 5 إلى 100.'), 'age');
  if (!weight) return fail(_('اكتب الوزن بالكيلو، زي 80.'), 'weight');
  if (!height) return fail(_('اكتب الطول بالسنتيمتر، زي 175.'), 'height');
  if (!d.goal) return fail(_('اختار هدفك.'), 'goal');
  if (!d.want) return fail(_('اختار عدد الأيام في الأسبوع.'), 'want');
  if (!d.injuriesYn) return fail(_('جاوب على سؤال الإصابات.'), 'injuriesYn');
  if (d.injuriesYn === 'y' && !d.injuries.trim()) return fail(_('اكتب تفاصيل الإصابة.'), 'injuries');
  if (!d.illnessYn) return fail(_('جاوب على سؤال الأمراض.'), 'illnessYn');
  if (d.illnessYn === 'y' && !d.illness.trim()) return fail(_('اكتب تفاصيل المرض.'), 'illness');
  const phone = phoneKey(d.phone), password = latin(d.pin);
  if (!/^\d{8,15}$/.test(phone)) return fail(WHY.bad_phone, 'phone');
  if ((mode !== 'edit' || password) && password.length < 6) return fail(_('كلمة السر لازم تكون 6 حروف أو أرقام على الأقل.'), 'pin');
  const rec = { name: d.name.trim().slice(0, 80), age: Math.round(+age), weight: +weight, height: +height, goal: d.goal, want: +d.want, plan: d.plan || old?.plan || '',
    injuries: d.injuriesYn === 'y' ? d.injuries.trim() : '', illness: d.illnessYn === 'y' ? d.illness.trim() : '' };
  f.querySelector('.err').textContent = '';
  await working(f.querySelector('button.p'), async () => {
    try {
      if (mode === 'join') { await account('join', { ...rec, phone, password }); await signIn(phone, password); return go('#me'); }
      if (mode === 'add') { const { id } = await account('add', { ...rec, phone, password }); await accept(id).catch(console.warn); await load(); return go('#trainees/' + id); }
      if (ses.get().role === 'coach') { if (password || phone !== old.phone) { await account('credentials', { id: old.id, phone, password }); old.phone = phone; } await saveInfo(old.id, rec); return go('#trainees/' + old.id); }
      await saveInfo(old.id, rec);
      if (password) { const { error } = await sb.auth.updateUser({ password }); if (error && error.code !== 'same_password') return fail(_('البيانات اتحفظت، لكن كلمة السر متغيرتش. جرب كلمة تانية.'), 'pin'); }
      go('#me');
    } catch (e) { console.warn(e); fail(why(e), e.code === 'phone_taken' ? 'phone' : e.code === 'bad_password' ? 'pin' : ''); }
  });
}

pages[{ join: 'join', coach: 'add', me: 'edit' }[HOME]] = { join, coach: add, me: edit }[HOME];
if (HOME === 'coach') pages.edit = edit;

app.addEventListener('change', ev => {
  const el = ev.target; if (el.type !== 'radio') return;
  const r = app.querySelector(`[data-r="${el.name}"]`); if (!r) return;
  if ('open' in r.dataset) { if (el.value === 'n') r.firstElementChild.value = ''; } else r.classList.toggle('on', el.value === 'y');
  if (el.value === 'y') r.firstElementChild.focus();
});
/* writing an illness answers the question with yes */
app.addEventListener('input', ev => { const r = ev.target.closest?.('[data-open]'); if (r && ev.target.value.trim()) app.querySelector(`[name="${r.dataset.r}"][value=y]`).checked = true; });
app.addEventListener('submit', ev => { if (ev.target.dataset.f === 'info') { ev.preventDefault(); submitInfo(ev.target); } });

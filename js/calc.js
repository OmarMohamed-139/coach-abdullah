/* =====================================================================
   CALORIE CALCULATOR for everybody (calories.html). No account; what is typed
   stays on this phone. The numbers come from js/energy.js.
   ===================================================================== */
const app = document.getElementById('app'), KEEP = 'coach-abdullah-calc';
const digits = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,]/g, '.');
let was = {}; try { was = JSON.parse(sessionStorage.getItem(KEEP)) || {}; } catch {}
const LIMITS = { age: [5, 100], weight: [20, 350], height: [90, 250], waist: [30, 250] };
{ const pick = (name, list, cur) => `<div class="opts">${list.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''}><span>${_(l)}</span></label>`).join('')}</div>`;
  const box = (k, l, mode) => `<label class="f"><span>${l}</span><input class="in" name="${k}" inputmode="${mode}" autocomplete="off" maxlength="6" value="${was[k] || ''}"></label>`;
  document.title = _('حاسبة السعرات | كابتن عبدالله');
  app.innerHTML = `<main class="wrap"><h1>${_('احسب سعراتك')}</h1><p class="muted" style="font-size:18px;margin-top:6px">${_('اكتب بياناتك، والرقم بيتحسب على طول.')}</p><div class="calcg">
    <form class="panel stack" data-f="calc" style="gap:20px" novalidate><fieldset><legend>${_('النوع')}</legend>${pick('sex', [['m', 'ذكر'], ['f', 'أنثى']], was.sex)}</fieldset>
      <div class="g4">${box('age', _('السن'), 'numeric')}${box('weight', _('الوزن (كجم)'), 'decimal')}${box('height', _('الطول (سم)'), 'decimal')}${box('waist', _('الوسط (سم)'), 'decimal')}</div><p class="muted" style="margin-top:-14px">${_('الوسط اختياري. قيسه بعد ما تطلع نفسك، في النص بين آخر ضلع وعضمة الحوض، فوق السرة بشوية.')}</p>
      <fieldset><legend>${_('الحركة في الأسبوع')}</legend>${pick('activity', ACTIVITY, was.activity)}</fieldset><fieldset><legend>${_('هدفك')}</legend>${pick('goal', Object.keys(AIM).map(k => [k, k]), was.goal || 'تخسيس')}</fieldset>
      <fieldset><legend>${_('عندك حاجة من دول؟')}</legend><div class="opts">${Object.entries(HAS).map(([k, l]) => `<label><input type="checkbox" name="has" value="${k}"><span>${_(l)}</span></label>`).join('')}</div><p class="muted" style="margin-top:8px">${_('اختياري، ومش بيتحفظ في أي مكان.')}</p></fieldset></form>
    <div class="calcs" aria-live="polite"><div class="health"></div><section class="panel calcr"></section></div></div>
    <p class="muted calcn">${_('الأرقام تقريبية، بمعادلة Mifflin-St Jeor، ومش بديل عن دكتور أو أخصائي تغذية. لو عندك مرض، أو حامل، أو بترضعي، أو عندك أو كان عندك اضطراب في الأكل، اسأل دكتور الأول.')}</p>${sourceList()}</main>`; }
function show() {
  const f = app.querySelector('form'), t = { sex: f.sex.value, activity: +f.activity.value, goal: f.goal.value }, bad = [], out = app.querySelector('.calcr');
  for (const k in LIMITS) { const s = digits(f.elements[k].value).trim(), n = parseFloat(s); if (!s) continue; if (n >= LIMITS[k][0] && n <= LIMITS[k][1]) t[k] = n; else bad.push(k); }
  try { sessionStorage.setItem(KEEP, JSON.stringify(t)); } catch {}
  t.has = [...f.querySelectorAll('[name=has]:checked')].map(x => x.value);
  const notes = hasNotes(t.has) + (bad.length ? '' : healthBox(t)), hp = app.querySelector('.calcs .health'); if (hp.innerHTML !== notes) hp.innerHTML = notes;
  const say = x => { out.innerHTML = `<h2>${_('سعراتك في اليوم')}</h2><p class="muted" style="margin-top:8px">${x}</p>`; }, names = { age: _('السن'), weight: _('الوزن'), height: _('الطول'), waist: _('الوسط') };
  if (bad.length) return say(_('راجع: {0}.', bad.map(k => names[k]).join(EN ? ', ' : '، ')));
  if (t.age < 18) return say(_('الحاسبة دي لـ18 سنة وأكبر. سعرات الأصغر من كده يحددها دكتور أو أخصائي تغذية.'));
  if (t.has.includes('baby')) return say(_('الحاسبة دي مش معمولة للحمل والرضاعة. الدكتور يحددلك الأكل المناسب.'));
  const need = [!t.sex && _('النوع'), ...['age', 'weight', 'height'].map(k => !t[k] && names[k]), !t.activity && _('الحركة')].filter(Boolean);
  if (need.length) return say(_('فاضل: {0}.', need.join(EN ? ', ' : '، ')));
  if (t.weight / (t.height / 100) ** 2 < 17) return say(_('الوزن أقل من الطبيعي بكتير، فالسعرات المناسبة لازم يحددها دكتور أو أخصائي تغذية، مش حاسبة.'));
  const c = calories(t);
  out.innerHTML = `<h2>${c.thin ? _('للثبات على وزنك') : _('سعراتك لهدف {0}', _(t.goal))}</h2><p class="kc">${c.aim.toLocaleString('en')} <small>${_('سعرة')}</small></p>${t.has.includes('kidney') ? '' : macroBox(macros(t, c.aim))}
    <dl${c.thin ? ' hidden' : ''}><div><dt>${_('للثبات على وزنك')}</dt><dd>${kcalTxt(c.keep)}</dd></div></dl>
    ${c.thin ? `<p class="warn">${_('الوزن أقل من الطبيعي للطول ده، فالحاسبة مش بتقترح تقليل الأكل.')}</p>` : ''}
    <a class="b p" href="join.html">${_('خلي الكابتن يعملك النظام')}</a>`;
}
app.addEventListener('input', show); app.addEventListener('submit', e => e.preventDefault()); show();

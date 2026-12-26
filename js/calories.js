/* =====================================================================
   DAILY CALORIES (coach.html, trainee.html). Mifflin-St Jeor formula:
   10 x weight + 6.25 x height - 5 x age, then +5 (men) or -161 (women),
   times the activity level. Adults only: the formula was made for them.
   ===================================================================== */
const ACTIVITY = [[1.2, 'قليلة: قاعد أغلب اليوم'], [1.375, 'خفيفة: تمرين 1-3 أيام'], [1.55, 'متوسطة: تمرين 3-5 أيام'], [1.725, 'عالية: تمرين 6-7 أيام']];
const AIM = { 'تخسيس': .85, 'بناء عضل': 1.1, 'زيادة وزن': 1.15, 'لياقة عامة': 1 };
function calories(t) {
  if (+t.age < 18) return { young: true };
  if (!t.sex || !+t.activity) return null;
  const ten = x => Math.round(x / 10) * 10, rest = 10 * t.weight + 6.25 * t.height - 5 * t.age + (t.sex === 'm' ? 5 : -161), keep = rest * t.activity;
  const thin = t.weight / (t.height / 100) ** 2 < 18.5;                       // already underweight: never suggest eating less
  const k = AIM[t.goal] ?? 1, aim = k < 1 ? (thin ? keep : Math.min(keep, Math.max(keep * k, rest, t.sex === 'm' ? 1500 : 1200))) : keep * k;
  return { keep: ten(keep), aim: ten(aim), thin: thin && k < 1 };
}
const kcalTxt = n => _('{0} سعرة', n);
function calCard(t) {
  const c = calories(t), coach = session.role === 'coach', target = t.program.kcal;
  const num = (l, n, main) => `<div class="${main ? 'main' : ''}"><dt>${l}</dt><dd>${kcalTxt(n)}</dd></div>`;
  const pick = (name, list, cur) => `<div class="opts">${list.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" data-cal="${name}" ${String(cur) === String(v) ? 'checked' : ''}><span>${_(l)}</span></label>`).join('')}</div>`;
  return `<h2>${_('السعرات في اليوم')}</h2>${c?.young ? `<p class="muted">${_('الحاسبة دي لـ18 سنة وأكبر. سعرات الأصغر من كده يحددها دكتور أو أخصائي تغذية.')}</p>` : `
    <div class="stack" style="gap:16px;margin-top:14px"><fieldset><legend>${_('النوع')}</legend>${pick('sex', [['m', 'ذكر'], ['f', 'أنثى']], t.sex)}</fieldset>
      <fieldset><legend>${_('الحركة في الأسبوع')}</legend>${pick('activity', ACTIVITY, +t.activity)}</fieldset></div>
    ${c || target ? `<dl class="cal">${target ? num(coach ? _('هدف المتدرب') : _('هدفك من الكابتن'), target, true) : ''}${c ? num(_('للثبات على الوزن'), c.keep) + (target && !coach ? '' : num(_('مقترح لهدف {0}', _(esc(t.goal))), c.aim, !target)) : ''}</dl>` : `<p class="muted">${_('اختار النوع والحركة، والرقم هيظهر هنا.')}</p>`}
    ${c?.thin ? `<p class="warn">${_('الوزن أقل من الطبيعي للطول ده، فالحاسبة مش بتقترح تقليل الأكل.')}</p>` : ''}
    ${coach && t.illness ? `<p class="warn">${_('فيه أمراض مسجلة، فالرقم محتاج رأي دكتور.')}</p>` : ''}
    ${coach ? `<form data-f="kcal" novalidate><label class="f"><span>${_('هدف السعرات اللي يظهر للمتدرب')}</span><input class="in" name="kcal" inputmode="numeric" value="${target || ''}" placeholder="${c ? c.aim : ''}"></label><button class="b p">${_('احفظ')}</button>${c && c.aim >= 1200 && target !== c.aim ? `<button class="b" type="button" data-calfill="${c.aim}">${_('استخدم {0}', c.aim)}</button>` : ''}</form>` : ''}
    <div class="err" role="alert"></div>
    <p class="muted">${_('محسوب على وزن {0} كجم. الرقم تقريبي، واللي عنده مرض أو حامل أو بترضّع يسأل دكتور الأول.', esc(t.weight))}</p>`}`;
}
const calWho = () => find(session.role === 'coach' ? lastId : session.id);
const drawCal = (t, focus) => { const s = document.getElementById('cal'); if (!s) return; s.innerHTML = calCard(t); if (focus) s.querySelector(focus)?.focus(); };
const calFail = e => { console.warn(e); const x = document.querySelector('#cal .err'); if (x) x.textContent = why(e); };
function calSave(t, value, b) {
  const old = t.program.kcal; t.program.kcal = value;
  return working(b, () => write(() => sb.from('programs').upsert({ trainee_id: t.id, kcal: value })).then(() => { drawCal(t); toastMsg(value ? _('اتحفظ وظهر للمتدرب') : _('اتشال الهدف.')); }, e => { t.program.kcal = old; calFail(e); }));
}
app.addEventListener('change', ev => {
  const k = ev.target.dataset.cal; if (!k) return;
  const t = calWho(), v = k === 'activity' ? +ev.target.value : ev.target.value, old = t[k]; t[k] = v; drawCal(t, `[name=${k}]:checked`);
  saveInfo(t.id, { [k]: v }).catch(e => { t[k] = old; drawCal(t); calFail(e); });
});
app.addEventListener('click', ev => { const b = ev.target.closest('[data-calfill]'); if (b) calSave(calWho(), +b.dataset.calfill, b); });
app.addEventListener('submit', ev => {
  const f = ev.target; if (f.dataset.f !== 'kcal') return; ev.preventDefault();
  const s = digits(f.kcal.value).trim(), n = Math.round(+s);
  if (s && !(n >= 1200 && n <= 8000)) { document.querySelector('#cal .err').textContent = _('اكتب رقم من 1200 إلى 8000. أقل من 1200 لازم يكون تحت إشراف دكتور.'); return f.kcal.focus(); }
  calSave(calWho(), s ? n : null, f.querySelector('button.p'));
});

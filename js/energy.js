/* =====================================================================
   CALORIES, the numbers only (coach.html, trainee.html, calories.html).
   Mifflin-St Jeor formula: 10 x weight + 6.25 x height - 5 x age, then +5 (men)
   or -161 (women), times the activity level. Adults only: it was made for them.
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
/* protein, carbs and fat in grams. Protein goes by body weight, but not above the weight of a BMI of 27,
   so a heavy person is not told to eat more than he needs; fat is 28% and carbs are the rest. */
const PROTEIN = { 'تخسيس': 2, 'بناء عضل': 1.8, 'زيادة وزن': 1.6, 'لياقة عامة': 1.4 };
function macros(t, kcal) {
  const five = x => Math.round(x / 5) * 5, p = five(Math.min(Math.min(+t.weight, 27 * (t.height / 100) ** 2) * (PROTEIN[t.goal] ?? 1.6), kcal * .35 / 4)), f = five(kcal * .28 / 9);
  return { p, f, c: five((kcal - p * 4 - f * 9) / 4) };
}
const macroBox = m => { const all = m.p * 4 + m.c * 4 + m.f * 9, one = (k, l, n, per) => `<div class="${k}"><i style="height:${Math.round(n * per / all * 100)}%"></i><b>${n}<small>${_(' جم')}</small></b><span>${l}</span></div>`;
  return `<div class="macros">${one('mp', _('بروتين'), m.p, 4)}${one('mc', _('كربوهيدرات'), m.c, 4)}${one('mf', _('دهون'), m.f, 9)}</div>`; };

/* =====================================================================
   HEALTH NOTES (calories.html, coach.html, trainee.html): is the weight below or above
   the healthy range, is the waist high, and what needs a doctor first. Adults only.
   It never names an illness; it says what the number means and who to ask.
   Where the numbers come from:
   - BMI 18.5 / 25 / 30, and below 17: World Health Organization
   - 23 and 27.5 for Middle Eastern and African family backgrounds, waist to height
     0.5 / 0.6 (used below a BMI of 35), and the notes on muscle and age 65: NICE NG246
   - protein in kidney disease: KDIGO 2024 · symptoms before exercise: ACSM · pace of weight loss: CDC
   ===================================================================== */
const SOURCES = [['منظمة الصحة العالمية: مؤشر كتلة الجسم', 'https://apps.who.int/nutrition/landscape/help.aspx?helpid=392'], ['NICE NG246: الوزن والوسط', 'https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity'],
  ['ACSM: قبل ما تبدأ تمرين', 'https://acsm.org/docs/default-source/files-for-resource-library/cpi-who-needs-a-stress-test-before-exercising-brochure.pdf'], ['ADA: السكر والتمرين', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6908414/table/T4'], ['KDIGO 2024: البروتين والكلى', 'https://scholars.houstonmethodist.org/en/publications/dietary-protein-intake-recommendations-for-patients-with-non-dial/'], ['CDC: سرعة نزول الوزن', 'https://www.cdc.gov/healthyweight/losing_weight/']];
const hasKidney = t => /كلى|كلوي|kidney|renal/i.test(t.illness || '') || !!t.has?.includes('kidney');
/* { bmi, kind: low | ok | high, title, notes: [[strong?, text]] }; null when it does not apply */
function healthOf(t) {
  if (!(+t.weight && +t.height) || (t.age && +t.age < 18) || t.has?.includes('baby')) return null;
  const m = (t.height / 100) ** 2, bmi = Math.round(t.weight / m * 10) / 10, r = +t.waist ? t.waist / t.height : 0, n = [], half = x => Math.round(x * 2) / 2, range = _('الوزن الطبيعي للطول ده من {0} لـ{1} كجم تقريبًا.', half(18.5 * m), half(24.9 * m));
  let kind, title;
  if (bmi < 18.5) {
    kind = 'low'; title = bmi < 17 ? _('الوزن أقل من الطبيعي بكتير') : _('الوزن أقل من الطبيعي'); n.push([0, range]);
    n.push(bmi < 17 ? [1, _('الأهم تكشف عند دكتور قبل ما تبدأ أي تمرين أو نظام أكل.')] : [0, _('الهدف المناسب زيادة هادية بأكل كفاية وتمرين مقاومة، مش تخسيس.')]);
    n.push([0, _('لو الوزن نزل من غير قصد، أو فيه تعب مستمر، أو الأكل بقى موضوع مقلق، كلم دكتور. ده بيتعالج.')]);
  } else if (bmi < 25) {
    kind = 'ok'; title = _('الوزن في المعدل الطبيعي'); n.push([0, range]);
    if (bmi < 22 && t.goal === 'تخسيس' && r < .5) n.push([1, _('الوزن طبيعي ومش محتاج ينزل. لو الهدف شكل أحسن، ثبّت السعرات واشتغل على العضل.')]);
    if (bmi >= 23) n.push([0, _('خد بالك: لأصول الشرق الأوسط وأفريقيا، NICE بتعتبر الزيادة من مؤشر 23، لأن خطر السكر والقلب بيبدأ بدري شوية.')]);
  } else {
    kind = 'high'; title = bmi < 30 ? _('الوزن أعلى من الطبيعي') : bmi < 40 ? _('الوزن في معدل السمنة') : _('الوزن في معدل السمنة الشديدة'); n.push([0, range]);
    if (bmi >= 27.5 && bmi < 30) n.push([0, _('لأصول الشرق الأوسط وأفريقيا، NICE بتحسب السمنة من مؤشر 27.5.')]);
    if (bmi >= 30) n.push([bmi >= 40 ? 1 : 0, bmi >= 40 ? _('ابدأ مع دكتور، وبعده التمرين والأكل.') : _('يستاهل تقيس الضغط والسكر والدهون عند دكتور، خصوصًا قبل تمرين شديد.')]);
    n.push([0, _('مش لازم توصل للوزن المثالي. نزول 5% بس، يعني حوالي {0} كجم، ممكن يحسن الضغط والسكر.', half(t.weight * .05))]);
    if (t.goal === 'زيادة وزن') n.push([1, _('الهدف المختار زيادة وزن، والوزن أصلًا أعلى من الطبيعي. راجع الهدف مع الكابتن أو دكتور.')]);
  }
  if (r && bmi < 35) {
    const lim = Math.floor(t.height / 2);
    if (r >= .6) n.push([1, _('الوسط عالي بالنسبة للطول، وده مرتبط بخطر أكبر للسكر والضغط والقلب. اكشف وقيسهم. الأحسن يكون أقل من {0} سم.', lim)]);
    else if (r >= .5) n.push([0, _('الوسط أعلى من نص الطول.') + ' ' + _('ده مرتبط بخطر أعلى للسكر والضغط والقلب. الأحسن يكون أقل من {0} سم.', lim)]);
    if (r >= .5 && kind === 'ok') { kind = 'mid'; title = _('الوزن طبيعي، لكن الوسط أعلى من اللازم'); }
  }
  if (bmi >= 25 && !(r >= .5)) n.push([0, _('لو عضلاتك كبيرة، المؤشر ممكن يظلمك. قياس الوسط أدق.')]);
  if (+t.age >= 65) n.push([0, _('من سن 65 المؤشر ده بيتقرأ بحذر، واسأل دكتور.')]);
  return { bmi, kind, title, notes: n };
}
/* the box: a title, the scale with a mark on it, and the notes */
function healthBox(t) {
  const h = healthOf(t); if (!h) return ''; const at = Math.max(1, Math.min(99, (h.bmi - 15) / 25 * 100));
  return `<div class="hb ${h.kind}"><h3>${h.title}</h3><p class="hbn">${_('مؤشر كتلة الجسم')}: <b>${h.bmi}</b></p><div class="hbs" aria-hidden="true"><i style="--at:${at}%"></i></div><div class="hbt" aria-hidden="true"><span style="--at:14%">18.5</span><span style="--at:40%">25</span><span style="--at:60%">30</span></div>
    <ul>${h.notes.map(([s, x]) => `<li>${s ? `<strong>${x}</strong>` : x}</li>`).join('')}</ul></div>`;
}
/* problems the person ticks himself */
const HAS = { heart: 'مرض قلب أو ضغط عالي', sugar: 'سكر', kidney: 'مرض في الكلى', baby: 'حامل أو بترضعي', signs: 'وجع صدر أو دوخة أو إغماء مع المجهود' };
function hasNotes(has) {
  const x = { signs: [1, _('متبدأش تمرين قبل ما تكشف عند دكتور. ولو وجع الصدر أو ضيق النفس موجود دلوقتي، اتصل بالإسعاف: 123 في مصر.')], heart: [1, _('خد موافقة دكتورك قبل ما تبدأ أو تزود شدة التمرين.')],
    sugar: [1, _('لو بتاخد إنسولين أو حبوب بتنزل السكر، التمرين وتقليل الأكل ممكن ينزلوه زيادة عن اللزوم. اتفق مع دكتورك على الجرعة، وقيس قبل التمرين.')],
    kidney: [1, _('البروتين العالي ممكن يضرك. الكمية يحددها دكتور الكلى، عشان كده مش بنكتبها هنا.')], baby: [1, _('الحمل والرضاعة ليهم احتياج مختلف، والحاسبة دي مش معمولة ليهم. الأكل والتمرين يتحددوا مع الدكتور.')] };
  const l = ['signs', 'heart', 'sugar', 'kidney', 'baby'].filter(k => has.includes(k)); return l.length ? `<div class="hb stop"><h3>${_('اسأل دكتور الأول')}</h3><ul>${l.map(k => `<li><strong>${x[k][1]}</strong></li>`).join('')}</ul></div>` : '';
}
const sourceList = () => `<details class="src"><summary>${_('الأرقام دي جاية منين؟')}</summary><ul>${SOURCES.map(([l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${_(l)}</a></li>`).join('')}</ul></details>`;

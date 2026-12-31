/* =====================================================================
   READY-MADE SPLITS: #plans in the coach's page, and the "ready-made
   split" button in a trainee's program. The coach gives one to a trainee
   on the weekdays he picks, then changes it freely for that person.
   To add or change one, edit the lines below:
   # id | Arabic name | English name | for whom (Arabic) | for whom (English)
   ## day title (Arabic) | day title (English)          (add  x2  to repeat the days written so far)
   exercise name as in the library | sets | reps
   ===================================================================== */
const SPLITS = `
# ppl6 | Push Pull Legs (6 أيام) | Push Pull Legs (6 days) | مستوى متوسط ومتقدم. كل عضلة مرتين في الأسبوع. | Intermediate and advanced. Every muscle twice a week.
## Push: صدر وكتف وتراي | Push: chest, shoulders, triceps
Barbell Bench Press | 4 | 8
Incline Dumbbell Press | 3 | 10
Machine Shoulder Press | 3 | 10
Cable Lateral Raise | 3 | 15
Rope Pushdown | 3 | 12
## Pull: ضهر وباي | Pull: back, biceps
Wide-Grip Lat Pulldown | 4 | 10
Bent-Over Barbell Row | 4 | 8
Seated Cable Row | 3 | 12
Face Pull | 3 | 15
Barbell Curl | 3 | 10
Dumbbell Hammer Curl | 3 | 12
## Legs: رجل وسمانة | Legs: legs, calves
Barbell Back Squat | 4 | 8
Romanian Deadlift | 3 | 10
Leg Press | 3 | 12
Lying Leg Curl | 3 | 12
Standing Calf Raise Machine | 4 | 15
x2
# ppl3 | Push Pull Legs (3 أيام) | Push Pull Legs (3 days) | مناسب للي ينزل 3 أيام بس. | For people who train three days a week.
## Push: صدر وكتف وتراي | Push: chest, shoulders, triceps
Barbell Bench Press | 4 | 8
Incline Dumbbell Press | 3 | 10
Pec Deck (Butterfly) | 3 | 12
Dumbbell Shoulder Press | 3 | 10
Lateral Raise | 3 | 15
Bar Pushdown | 3 | 12
## Pull: ضهر وباي | Pull: back, biceps
Wide-Grip Lat Pulldown | 4 | 10
Seated Cable Row | 4 | 10
One-Arm Dumbbell Row | 3 | 10
Reverse Pec Deck | 3 | 15
Dumbbell Curl | 3 | 12
Dumbbell Hammer Curl | 3 | 12
## Legs: رجل وبطن | Legs: legs, abs
Barbell Back Squat | 4 | 8
Leg Press | 3 | 12
Romanian Deadlift | 3 | 10
Seated Leg Curl | 3 | 12
Standing Calf Raise Machine | 4 | 15
Plank | 3 | 40
# arnold | Arnold Split (6 أيام) | Arnold Split (6 days) | متقدم، حجم تمرين عالي. صدر مع ضهر، وكتف مع دراع. | Advanced, high volume. Chest with back, shoulders with arms.
## صدر وضهر | Chest and back
Barbell Bench Press | 4 | 8
Incline Barbell Press | 4 | 10
Dumbbell Pullover | 3 | 12
Wide-Grip Pull-Up | 4 | 8
Bent-Over Barbell Row | 4 | 10
Barbell Deadlift | 3 | 6
## كتف ودراع | Shoulders and arms
Arnold Press | 4 | 10
Lateral Raise | 4 | 12
Bent-Over Rear Delt Raise | 3 | 15
Barbell Curl | 4 | 10
Concentration Curl | 3 | 12
Close-Grip Bench Press | 4 | 10
Overhead Dumbbell Extension | 3 | 12
## رجل وبطن | Legs and abs
Barbell Back Squat | 4 | 10
Barbell Lunge | 3 | 10
Lying Leg Curl | 4 | 12
Standing Calf Raise Machine | 5 | 15
Hanging Leg Raise | 3 | 12
x2
# ul4 | Upper Lower (4 أيام) | Upper Lower (4 days) | لكل المستويات. توازن بين القوة والحجم والراحة. | All levels. A balance of strength, size and rest.
## علوي أ | Upper A
Barbell Bench Press | 4 | 6
Bent-Over Barbell Row | 4 | 8
Dumbbell Shoulder Press | 3 | 10
Wide-Grip Lat Pulldown | 3 | 10
Barbell Curl | 3 | 10
Rope Pushdown | 3 | 12
## سفلي أ | Lower A
Barbell Back Squat | 4 | 6
Romanian Deadlift | 3 | 8
Leg Press | 3 | 12
Lying Leg Curl | 3 | 12
Standing Calf Raise Machine | 4 | 12
## علوي ب | Upper B
Incline Dumbbell Press | 4 | 10
Seated Cable Row | 4 | 10
Cable Lateral Raise | 3 | 15
Cable Crossover | 3 | 12
Incline Dumbbell Curl | 3 | 12
Overhead Dumbbell Extension | 3 | 12
## سفلي ب | Lower B
Barbell Deadlift | 3 | 5
Bulgarian Split Squat | 3 | 10
Leg Extension | 3 | 15
Seated Leg Curl | 3 | 15
Seated Calf Raise Machine | 4 | 15
Plank | 3 | 45
# full3 | Full Body (3 أيام) | Full Body (3 days) | مبتدئ، أو اللي وقته قليل. الجسم كله في كل مرة. | Beginners, or little time. The whole body each session.
## فول بادي أ | Full body A
Barbell Back Squat | 3 | 8
Barbell Bench Press | 3 | 8
Seated Cable Row | 3 | 10
Lateral Raise | 3 | 12
Plank | 3 | 30
## فول بادي ب | Full body B
Romanian Deadlift | 3 | 8
Dumbbell Shoulder Press | 3 | 10
Wide-Grip Lat Pulldown | 3 | 10
Dumbbell Lunge | 3 | 10
Dumbbell Curl | 3 | 12
## فول بادي ج | Full body C
Leg Press | 3 | 12
Incline Dumbbell Press | 3 | 10
One-Arm Dumbbell Row | 3 | 10
Lying Leg Curl | 3 | 12
Rope Pushdown | 3 | 12
Crunch | 3 | 15
# begin3 | مبتدئ على الأجهزة (3 أيام) | Beginner on Machines (3 days) | أول شهرين في الجيم. أجهزة ثابتة وسهلة التعلم. | The first two months in a gym. Stable machines, easy to learn.
## أجهزة أ | Machines A
Machine Chest Press | 3 | 12
Wide-Grip Lat Pulldown | 3 | 12
Leg Press | 3 | 12
Machine Shoulder Press | 2 | 12
Treadmill Walk | 1 | 15
## أجهزة ب | Machines B
Machine Row | 3 | 12
Pec Deck (Butterfly) | 3 | 12
Leg Extension | 3 | 12
Lying Leg Curl | 3 | 12
Stationary Bike | 1 | 15
## أجهزة ج | Machines C
Incline Machine Press | 3 | 12
Seated Cable Row | 3 | 12
Hip Abduction Machine | 3 | 15
Standing Calf Raise Machine | 3 | 15
Machine Crunch | 3 | 12
Elliptical | 1 | 15
# bro5 | Bro Split: عضلة كل يوم (5 أيام) | Bro Split (5 days) | متوسط ومتقدم. تركيز على عضلة واحدة في اليوم. | Intermediate and advanced. One main muscle a day.
## صدر | Chest
Barbell Bench Press | 4 | 8
Incline Dumbbell Press | 4 | 10
Decline Chest Press Machine | 3 | 12
Cable Crossover | 3 | 15
Chest Dips | 3 | 10
## ضهر | Back
Barbell Deadlift | 3 | 6
Wide-Grip Lat Pulldown | 4 | 10
T-Bar Row | 4 | 10
Seated Cable Row | 3 | 12
Straight-Arm Pulldown | 3 | 15
## كتف وترابيس | Shoulders and traps
Seated Barbell Press | 4 | 8
Lateral Raise | 4 | 12
Reverse Pec Deck | 3 | 15
Cable Front Raise | 3 | 12
Dumbbell Shrug | 4 | 12
## رجل | Legs
Barbell Back Squat | 4 | 8
Leg Press | 4 | 12
Romanian Deadlift | 3 | 10
Leg Extension | 3 | 15
Lying Leg Curl | 3 | 12
Standing Calf Raise Machine | 4 | 15
## دراع | Arms
Barbell Curl | 4 | 10
Incline Dumbbell Curl | 3 | 12
Rope Hammer Curl | 3 | 12
Close-Grip Bench Press | 4 | 10
Rope Pushdown | 3 | 12
Overhead Dumbbell Extension | 3 | 12
# hybrid5 | Upper Lower + PPL (5 أيام) | Upper Lower + PPL (5 days) | متوسط. يومين قوة و3 أيام حجم. | Intermediate. Two strength days and three size days.
## علوي قوة | Upper strength
Barbell Bench Press | 4 | 5
Bent-Over Barbell Row | 4 | 5
Standing Overhead Press | 3 | 6
Chin-Up | 3 | 6
## سفلي قوة | Lower strength
Barbell Back Squat | 4 | 5
Romanian Deadlift | 3 | 6
Leg Press | 3 | 10
Standing Calf Raise Machine | 4 | 10
## Push: صدر وكتف وتراي | Push: chest, shoulders, triceps
Incline Dumbbell Press | 4 | 10
Pec Deck (Butterfly) | 3 | 12
Machine Lateral Raise | 4 | 15
Rope Pushdown | 3 | 12
## Pull: ضهر وباي | Pull: back, biceps
Wide-Grip Lat Pulldown | 4 | 10
Machine Row | 3 | 12
Face Pull | 3 | 15
Dumbbell Curl | 3 | 12
## Legs: رجل | Legs
Hack Squat Machine | 4 | 10
Lying Leg Curl | 4 | 12
Bulgarian Split Squat | 3 | 10
Seated Calf Raise Machine | 4 | 15
# force3 | قوة 5×5 (3 أيام) | Strength 5x5 (3 days) | هدفه القوة. أوزان تقيلة وراحة طويلة بين المجموعات. | For strength. Heavy weights and long rests between sets.
## قوة أ | Strength A
Barbell Back Squat | 5 | 5
Barbell Bench Press | 5 | 5
Bent-Over Barbell Row | 5 | 5
## قوة ب | Strength B
Barbell Back Squat | 5 | 5
Standing Overhead Press | 5 | 5
Barbell Deadlift | 1 | 5
## قوة ج | Strength C
Front Squat | 3 | 5
Barbell Bench Press | 5 | 5
Pull-Up | 4 | 6
Plank | 3 | 45
# burn4 | تخسيس: أوزان وكارديو (4 أيام) | Fat Loss: Weights and Cardio (4 days) | هدفه خسارة دهون مع الحفاظ على العضل. | For losing fat while keeping muscle.
## فول بادي وكارديو أ | Full body and cardio A
Goblet Squat | 3 | 12
Dumbbell Bench Press | 3 | 12
Seated Cable Row | 3 | 12
Plank | 3 | 30
Incline Treadmill Walk | 1 | 20
## كارديو وبطن | Cardio and abs
Stationary Bike | 1 | 30
Bicycle Crunch | 3 | 15
Bent-Knee Hip Raise | 3 | 12
Side Plank | 3 | 30
## فول بادي وكارديو ب | Full body and cardio B
Leg Press | 3 | 15
Wide-Grip Lat Pulldown | 3 | 12
Dumbbell Shoulder Press | 3 | 12
Dumbbell Romanian Deadlift | 3 | 12
Elliptical | 1 | 20
## كارديو متقطع | Interval cardio
HIIT Intervals | 1 | 15
Mountain Climber | 3 | 20
Russian Twist | 3 | 20
Stretching | 1 | 10
# glute4 | تركيز مؤخرة ورجل (4 أيام) | Glute and Leg Focus (4 days) | تركيز على الجزء السفلي مع يوم علوي. | Lower-body focus with one upper day.
## مؤخرة وخلفية | Glutes and hamstrings
Barbell Hip Thrust | 4 | 10
Romanian Deadlift | 3 | 10
Cable Kickback | 3 | 15
Hip Abduction Machine | 3 | 15
## علوي | Upper body
Wide-Grip Lat Pulldown | 3 | 12
Dumbbell Shoulder Press | 3 | 12
Machine Chest Press | 3 | 12
Seated Cable Row | 3 | 12
Rope Pushdown | 3 | 15
## أمامية ومؤخرة | Quads and glutes
Barbell Back Squat | 4 | 10
Bulgarian Split Squat | 3 | 10
Leg Extension | 3 | 15
Hip Adduction Machine | 3 | 15
## مؤخرة وبطن | Glutes and abs
Hip Thrust Machine | 4 | 12
Dumbbell Step-Up | 3 | 12
Glute Bridge | 3 | 15
Dead Bug | 3 | 10
# home3 | في البيت (3 أيام) | At Home (3 days) | من غير جيم: وزن الجسم ودامبلز بس. | No gym: bodyweight and dumbbells only.
## بيت أ | Home A
Push-Up | 4 | 12
Bodyweight Squat | 4 | 15
One-Arm Dumbbell Row | 3 | 12
Plank | 3 | 40
## بيت ب | Home B
Dumbbell Lunge | 3 | 12
Dumbbell Shoulder Press | 3 | 12
Glute Bridge | 3 | 15
Dumbbell Curl | 3 | 12
Dead Bug | 3 | 10
## بيت ج | Home C
Goblet Squat | 4 | 12
Bench Dips | 3 | 12
Superman | 3 | 15
Lateral Raise | 3 | 15
Jumping Jack | 3 | 30
`.trim().split('\n').reduce((all, line) => {
  const c = line.replace(/^#+ /, '').split(' | ').map(x => x.trim()), s = all.at(-1);
  if (line.startsWith('# ')) all.push({ id: c[0], ar: c[1], en: c[2], forAr: c[3], forEn: c[4], days: [] });
  else if (line.startsWith('## ')) s.days.push({ ar: c[0], en: c[1], ex: [] });
  else if (line === 'x2') s.days.push(...s.days.map(d => ({ ...d })));
  else s.days.at(-1).ex.push([c[0], c[1], c[2]]);
  return all;
}, []);
const BY_NAME = Object.fromEntries(Object.values(MOVE).map(m => [m.name, m]));
/* usual training days for 3, 4, 5 or 6 days a week (0 is Sunday) */
const USUAL = { 3: [6, 1, 3], 4: [6, 0, 2, 3], 5: [6, 0, 1, 3, 4], 6: [6, 0, 1, 2, 3, 4] };
const splitName = s => EN ? s.en : s.ar, splitSet = ([n, s, r]) => setTxt({ n, s, r, v: BY_NAME[n].id });
const splitDay = (d, i) => `<details class="spd"><summary><b>${EN ? d.en : d.ar}</b><small>${nEx(d.ex.length)}</small></summary><ul>${d.ex.map(x => { const m = BY_NAME[x[0]]; return `<li>${exNameRow(m)}<span>${splitSet(x)}</span></li>`; }).join('')}</ul></details>`;
const exNameRow = m => `<div class="exn">${thumb(m.id)}<div>${exName({ n: m.name, v: m.id })}</div></div>`;

function plansPage() {
  document.title = _('الجداول الجاهزة | كابتن عبدالله');
  app.innerHTML = `${coachBar('#plans')}<main class="wrap"><h1>${_('الجداول الجاهزة')}</h1><p class="muted" style="margin:4px 0 24px">${_('اختار جدول، واديه لأي متدرب على الأيام اللي تناسبه. بعدها تقدر تعدله ليه لوحده.')}</p>
    <div class="splits">${SPLITS.map(s => `<article class="panel split1"><header><h2>${splitName(s)}</h2><p class="muted">${EN ? s.forEn : s.forAr}</p></header>${s.days.filter((d, i) => s.days.findIndex(x => x.ar === d.ar) === i).map(splitDay).join('')}<button class="b p" type="button" data-give="${s.id}">${_('اديه لمتدرب')}</button></article>`).join('')}</div></main>`;
}
pages.plans = plansPage;

/* give a split to a trainee: who, which weekdays. With `who` the trainee is already known; without `sid` the split is chosen here. */
function giveSplit(sid, who) {
  const list = db.trainees.filter(isIn); if (!list.length) return toastMsg(_('لسه مفيش متدربين. اقبل متدرب الأول.'));
  let s = SPLITS.find(x => x.id === sid) || SPLITS[0], t = find(who) || null, on = [];
  const d = document.createElement('dialog'); d.className = 'give';
  const pickDays = () => { const n = s.days.length; on = [...USUAL[n]]; };
  const draw = () => {
    const n = s.days.length, order = WEEK.filter(w => on.includes(w)), full = t && activeDays(t).length;
    d.innerHTML = `<div class="pkt"><h2>${who ? _('جدول جاهز لـ {0}', esc(t.name)) : splitName(s)}</h2><button class="x" type="button" data-shut aria-label="${_('اقفل')}">${X}</button></div>
      ${sid ? '' : `<label class="f"><span>${_('الجدول')}</span><select class="in" data-pick="split">${SPLITS.map(x => `<option value="${x.id}" ${x === s ? 'selected' : ''}>${splitName(x)}</option>`).join('')}</select></label><p class="muted">${EN ? s.forEn : s.forAr}</p>`}
      ${who ? '' : `<label class="f"><span>${_('المتدرب')}</span><select class="in" data-pick="who"><option value="">${_('اختار المتدرب')}</option>${list.map(x => `<option value="${x.id}" ${x === t ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`}
      ${t ? `<p class="gwho">${_('يقدر ينزل {0}', nDays(+t.want))}${t.injuries ? `<br><b>${_('إصابات')}:</b> ${esc(t.injuries)}` : ''}${t.illness ? `<br><b>${_('أمراض')}:</b> ${esc(t.illness)}` : ''}</p>` : ''}
      <fieldset><legend>${_('أيام التمرين: اختار {0}', nDays(n))}</legend><div class="opts">${WEEK.map(w => `<label><input type="checkbox" data-wd="${w}" ${on.includes(w) ? 'checked' : ''}><span>${DAYS[w]}</span></label>`).join('')}</div></fieldset>
      <ol class="gd">${order.map((w, i) => s.days[i] ? `<li><b>${DAYS[w]}</b><span>${EN ? s.days[i].en : s.days[i].ar}</span></li>` : '').join('')}</ol>
      ${full ? `<p class="warn">${_('الجدول ده هيحل محل تمارين {0} الحالية. الأكل والملاحظات زي ما هم.', esc(t.name))}</p>` : ''}
      <p class="err" role="alert"></p><div class="acts"><button class="b p" type="button" data-ok>${_('ادي الجدول للمتدرب')}</button><button class="b" type="button" data-shut>${_('إلغاء')}</button></div>`;
  };
  d.addEventListener('change', e => {
    const p = e.target.dataset.pick, w = e.target.dataset.wd;
    if (p === 'split') { s = SPLITS.find(x => x.id === e.target.value); pickDays(); } if (p === 'who') t = find(e.target.value) || null;
    if (w) on = e.target.checked ? [...on, +w] : on.filter(x => x !== +w); draw(); d.querySelector(w ? `[data-wd="${w}"]` : `[data-pick=${p}]`).focus({ preventScroll: true });
  });
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-shut]')) return d.close(); if (!e.target.closest('[data-ok]')) return;
    const err = d.querySelector('.err'), c = t && find(t.id); if (!c) return err.textContent = _('اختار المتدرب الأول.');
    if (on.length !== s.days.length) return err.textContent = _('الجدول ده {0}. اختار نفس العدد.', nDays(s.days.length));
    const old = snap(c.program), days = {}, id = c.id;
    WEEK.filter(w => on.includes(w)).forEach((w, i) => { const x = s.days[i]; days[w] = { title: EN ? x.en : x.ar, ex: x.ex.map(([n, a, b]) => ({ ...E(n, a, b), v: BY_NAME[n].id })) }; });
    c.program.days = days; selDay = null; d.close(); saveProgram(c, saved); const back = '#trainees/' + id + '/plan'; location.hash === back ? again() : go(back);
    setTimeout(() => toast(_('{0} بقى عند {1}. تقدر تعدله هنا.', splitName(s), c.name), () => { const c = find(id); if (c) { c.program.days = old.days; selDay = null; saveProgram(c, saved); again(); } }), 80);
  });
  d.addEventListener('close', () => d.remove()); pickDays(); app.append(d); draw(); d.showModal();
}
app.addEventListener('click', e => { const b = e.target.closest('[data-give]'); if (b) giveSplit(b.dataset.give, b.dataset.who); });

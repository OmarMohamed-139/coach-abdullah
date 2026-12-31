/* =====================================================================
   coach.html: follow-up, trainees list, trainee file (reports, program, form)
   ===================================================================== */
let q = '', selDay = null, lastId = null;
const reqs = () => db.trainees.filter(t => !isIn(t));
const decide = t => `<div class="decide"><button class="b p" type="button" data-a="accept" data-v="${t.id}">${_('اقبل')}</button><button class="b" type="button" data-a="reject" data-v="${t.id}">${_('ارفض')}</button></div>`;
const badge = t => !isIn(t) ? `<span class="tag new">${_('طلب جديد')}</span>` : reports(t).some(d => !t.log[d].seen) ? `<span class="tag new">${_('تقرير جديد')}</span>` : !hasProg(t) ? `<span class="tag new">${_('مستني برنامج')}</span>` : `<span class="tag">${nDays(activeDays(t).length)}</span>`;
function people() {
  const k = q.trim().toLowerCase(), l = db.trainees.filter(t => !k || t.name.toLowerCase().includes(k) || (digits(k).replace(/\D/g, '') && t.phone.includes(digits(k).replace(/\D/g, ''))));
  l.sort((a, b) => isIn(a) - isIn(b) || hasProg(a) - hasProg(b));
  return l.map(t => `<button class="person" data-a="open" data-v="${t.id}" aria-current="${t.id === lastId}">${ava(t)}<b>${esc(t.name)}</b>${badge(t)}<small>${_(esc(t.goal))}${t.injuries || t.illness ? _(' · فيه ملاحظات صحية') : ''}</small></button>`).join('')
    || `<p class="muted" style="padding:12px">${db.trainees.length ? _('مفيش متدرب بالاسم ده.') : _('لسه مفيش متدربين. أول واحد يملا الاستمارة هيظهر هنا.')}</p>`;
}
const todo = () => unseen().length + reqs().length + db.trainees.filter(t => t.reset).length;
const coachBar = cur => bar([['#coach', _('المتابعة'), todo()], ['#trainees', _('المتدربين')], ['#plans', _('الجداول')], ['#chats', _('الشات'), allNew()]], cur, `<div class="who"><i class="av"></i><span>${_('كابتن عبدالله')}</span></div><button class="b" data-a="out">${_('خروج')}</button>`);

/* follow-up: what needs the coach now */
function follow(id) {
  if (id) return go('#trainees/' + id);
  document.title = _('المتابعة | كابتن عبدالله');
  const nw = unseen(), wait = db.trainees.filter(t => isIn(t) && !hasProg(t)), ask = reqs(), late = db.trainees.filter(t => hasProg(t) && !t.log[iso()]?.sent), read = db.trainees.filter(t => t.log[iso()]?.sent && t.log[iso()].seen);
  const row = (t, sub, end, tab) => `<a class="row" href="#trainees/${t.id}/${tab}">${ava(t)}<span><b>${esc(t.name)}</b><small>${sub}</small></span>${end}</a>`;
  app.innerHTML = `${coachBar('#coach')}<main class="wrap"><div class="titled"><h1>${_('المتابعة')}</h1><div class="acts"><button class="b" type="button" data-a="qr">${_('QR الاشتراك')}</button><button class="b" type="button" data-backup>${_('نسخة احتياطية')}</button><button class="b install" type="button" data-install>${_('نزّل التطبيق')}</button></div></div><p class="muted" style="margin:4px 0 26px">${DAYS[new Date().getDay()]} ${new Date().getDate()}/${new Date().getMonth() + 1}</p>
    ${ask.length ? `<section class="panel asks"><h2>${_('طلبات اشتراك جديدة')}</h2><div class="rows">${ask.map(t => `<div class="ask"><a href="#trainees/${t.id}/info"><b>${esc(t.name)}</b><small>${_('{0} · {1} سنة · {2} كجم · {3} سم', _(esc(t.goal)), esc(t.age), esc(t.weight), esc(t.height))}</small>${t.plan ? `<small>${_('الاشتراك')}: ${_(PLANS[t.plan] || '')}</small>` : ''}${t.injuries ? `<em>${_('إصابات')}: ${esc(t.injuries)}</em>` : ''}${t.illness ? `<em>${_('أمراض')}: ${esc(t.illness)}</em>` : ''}</a>${decide(t)}</div>`).join('')}</div></section>` : ''}
    ${forgotPanel()}<div class="me"><section class="panel"><h2>${_('تقارير جديدة')}</h2><div class="rows">${nw.map(([t, d]) => { const r = t.log[d].sent; return row(t, `${dateTxt(d)} · ${repSum(r)}${r.pain ? `<em>${_('وجع: {0}', esc(r.pain))}</em>` : ''}`, `<span class="tag new">${_('جديد')}</span>`, 'log'); }).join('') || `<p class="muted">${_('شفت كل التقارير. أي تقرير جديد هيظهر هنا.')}</p>`}</div>
      ${read.length ? `<h3 style="margin-top:26px">${_('تقارير النهارده اللي شفتها')}</h3><div class="rows">${read.map(t => row(t, repSum(t.log[iso()].sent), '', 'log')).join('')}</div>` : ''}</section>
    <div class="stack" style="gap:20px"><section class="panel"><h2>${_('مستنيين برنامج')}</h2><div class="rows">${wait.map(t => row(t, _('{0} · يقدر ينزل {1}', _(esc(t.goal)), nDays(+t.want)), `<span class="tag">${_('اعمل البرنامج')}</span>`, 'plan')).join('') || `<p class="muted">${_('كل المتدربين عندهم برامج.')}</p>`}</div></section>
      ${duePanel()}
      <section class="panel"><h2>${_('لسه مبعتوش تقرير النهارده')}</h2><div class="rows">${late.map(t => row(t, t.program.days[new Date().getDay()] ? _('عليه تمرين النهارده') : _('يوم راحة'), '', 'log')).join('') || `<p class="muted">${_('مفيش حد متأخر.')}</p>`}</div></section></div></div></main>`;
}
function coach(id, tab) {
  document.title = _('المتدربين | كابتن عبدالله');
  const t = find(id) || (innerWidth > 900 ? find(lastId) || db.trainees[0] : null);
  if (t?.id !== lastId) selDay = null;
  lastId = t?.id || null;
  app.innerHTML = `${coachBar('#trainees')}
  <main class="wrap"><div class="cols ${find(id) ? 'open' : ''}"><section class="list" aria-label="${_('قائمة المتدربين')}">
      <h1 style="font-size:30px">${_('المتدربين')}</h1>
      <a class="b p" href="#add">${_('ضيف متدرب')}</a>
      <button class="b" type="button" data-a="qr">${_('QR الاشتراك')}</button>
      <input class="in" data-i="q" type="search" placeholder="${_('دور بالاسم أو الموبايل')}" aria-label="${_('بحث')}" value="${esc(q)}">
      <div class="people">${people()}</div>
    </section><section class="detail" id="detail">${t ? detail(t, tab) : `<div class="panel rest"><h2>${_('اختار متدرب من القائمة')}</h2></div>`}</section></div></main>`;
  if (t && app.querySelector('.rep')) seenNow(t);
}
/* opening the reports marks them as read */
function seenNow(t) {
  const fresh = reports(t).filter(d => !t.log[d].seen); if (!fresh.length) return;
  fresh.forEach(d => { t.log[d].seen = true; });
  markSeen(t, fresh).catch(e => { console.warn(e); fresh.forEach(d => { t.log[d].seen = false; }); });
  const b = app.querySelector('.tabs i'), n = todo(); if (b) n ? b.textContent = n : b.remove();
  app.querySelector('.people').innerHTML = people();
}
function detail(t, tab) {
  if (!isIn(t)) tab = 'info';
  if (!['log', 'plan', 'info', 'pay'].includes(tab)) tab = reports(t).length ? 'log' : hasProg(t) ? 'plan' : 'info';
  const h = (l, v) => `<div class="${v ? 'has' : ''}"><b>${l}</b><p>${esc(v) || _('مفيش')}</p></div>`;
  const f = (l, v) => `<div><dt>${l}</dt><dd>${v || _('مش محدد')}</dd></div>`;
  const others = db.trainees.filter(x => x.id !== t.id && hasProg(x)), rs = reports(t);
  const health = `<div class="health">${h(_('إصابات'), t.injuries)}${h(_('أمراض'), t.illness)}</div>`;
  const body = {
    log: () => `${strip(t)}${bodyProgress(t, true)}${weekCard(t)}${liftProgress(t, true)}${rs.map((d, i) => report(t, d, 'coach', i === 0 || !t.log[d].seen)).join('') || `<div class="panel rest"><h2>${_('لسه مفيش تقارير')}</h2><p class="muted">${_('أول ما {0} يبعت تقرير يومه، هتلاقي هنا أكل إيه واتمرن إيه.', esc(t.name))}</p></div>`}`,
    plan: () => `${t.injuries || t.illness ? health : ''}${others.length ? `<div class="copy"><label for="cp">${_('ابدأ من برنامج متدرب تاني:')}</label><select class="in" id="cp">${others.map(o => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select><button class="b" data-a="copy">${_('انسخ البرنامج')}</button></div>` : ''}
      <div class="copy"><span>${_('ابدأ من جدول جاهز، وعدله زي ما تحب:')}</span><button class="b p" type="button" data-give data-who="${t.id}">${_('الجداول الجاهزة')}</button></div>
      <div class="edit"><section class="panel" id="train">${train(t)}</section><section class="panel" id="food">${food(t)}</section></div><section class="panel" id="cal">${calCard(t)}</section>`,
    info: () => `<section class="panel"><div class="ph2" style="margin:0"><h2>${_('استمارة المتدرب')}</h2><a class="b t" href="#edit/${t.id}">${_('تعديل')}</a></div>
      <dl class="facts">${f(_('السن'), esc(t.age) + _(' سنة'))}${f(_('الوزن'), esc(t.weight) + _(' كجم'))}${f(_('الطول'), esc(t.height) + _(' سم'))}${f(_('الهدف'), _(esc(t.goal)))}${f(_('يقدر ينزل'), nDays(+t.want))}${f(_('الاشتراك'), _(PLANS[t.plan] || ''))}${f(_('الموبايل'), t.phone && `<bdi>${esc(t.phone)}</bdi>`)}</dl>${health}</section>
      ${hasProg(t) || !isIn(t) ? '' : `<div><a class="b p" href="#trainees/${t.id}/plan">${_('اعمل البرنامج')}</a></div>`}
      ${isIn(t) ? `<section class="panel"><h2>${_('كلمة السر')}</h2><p class="muted" style="margin:6px 0 14px">${_('لو نسيها، اعمله واحدة جديدة وابعتها على رقمه المسجل. القديمة هتقف على طول.')}</p>${passBox(t)}</section>` : ''}`,
    pay: () => payTab(t)
  }[tab]();
  if (!isIn(t)) return `<a class="b t back" href="#trainees">${_('كل المتدربين')}</a><div class="dh"><div><h2 style="font-size:30px">${esc(t.name)}</h2><span class="saved">${_('طلب اشتراك مستني موافقتك. لحد ما تقبله مش هيقدر يستخدم صفحته.')}</span></div>${decide(t)}</div>${body}`;
  return `<a class="b t back" href="#trainees">${_('كل المتدربين')}</a>
  <div class="dh"><div><h2 style="font-size:30px">${esc(t.name)}</h2><span class="saved" id="saved" role="status">${_('{0} · {1} سنة · {2} كجم · {3} سم', _(esc(t.goal)), esc(t.age), esc(t.weight), esc(t.height))}</span></div>
    ${hasProg(t) || rs.length ? `<button class="b" data-a="pdf" data-id="${t.id}" data-v="${tab}">${_('حمّل PDF')}</button>` : ''}<a class="b" href="#chats/${t.id}">${_('الشات')}</a><a class="b" href="#view/${t.id}">${_('شوف صفحة المتدرب')}</a><button class="b" data-a="del">${_('حذف')}</button></div>
  <nav class="sub" aria-label="${_('ملف المتدرب')}">${[['log', _('التقارير')], ['plan', _('البرنامج')], ['info', _('الاستمارة')], ['pay', _('الاشتراك')]].map(([k, l]) => `<a href="#trainees/${t.id}/${k}" ${k === tab ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>${body}`;
}
function train(t) {
  if (selDay === null) selDay = activeDays(t)[0] ?? 6;
  const x = t.program.days[selDay];
  return `<div class="ph2"><h2>${_('التمرين')}</h2><span class="muted" id="wk">${weekSum(t)}</span></div>
    <div class="days">${WEEK.map(d => dayBtn(t, d, selDay)).join('')}</div>
    <div class="daybox">${x ? `<div class="dayh"><label class="f"><span>${_('تمرين يوم {0}', DAYS[selDay])}</span><input class="in" list="dl-t" data-i="title" placeholder="${_('زي: صدر وتراي')}" value="${esc(x.title)}"></label><button class="b" data-a="rest">${_('خليه راحة')}</button></div>
      ${x.ex.length ? `<div class="ex exh" aria-hidden="true"><span>${_('التمرين')}</span><span style="text-align:center">${_('مجموعات')}</span><span style="text-align:center">${_('عدات')}</span></div>` : ''}
      ${x.ex.map((e, i) => `<div class="ex" data-n="${i}">${MOVE[e.v] ? `<div class="exn">${thumb(e.v)}<div>${exName(e)}</div></div>` : `<div class="exc"><input class="in" list="dl-e" data-i="n" aria-label="${_('اسم التمرين')}" placeholder="${_('اسم التمرين')}" value="${esc(e.n)}"><button class="b t" type="button" data-a="exlink">${_('اختاره من المكتبة')}</button></div>`}<input class="in c" data-i="s" aria-label="${_('مجموعات')}" placeholder="${_('مجموعات')}" value="${esc(e.s)}"><span class="ru"><input class="in c" data-i="r" aria-label="${unitOf(e.v) === 'reps' ? _('عدات') : unitTxt(e.v)}" placeholder="${_('عدات')}" value="${esc(e.r)}">${unitOf(e.v) === 'reps' ? '' : `<em class="un">${unitTxt(e.v)}</em>`}</span><button class="x" data-a="exdel" aria-label="${_('امسح التمرين')}">${X}</button></div>`).join('')}
      <div><button class="b p" data-a="exadd">${_('اختار التمارين')}</button></div>`
      : `<div class="rest"><p>${_('يوم {0} راحة.', DAYS[selDay])}</p><button class="b p" data-a="work">${_('خليه يوم تمرين')}</button></div>`}</div>`;
}
function food(t) {
  return `<div class="ph2"><h2>${_('الأكل')}</h2><span class="muted">${_('{0} في اليوم', nMeals(t.program.meals.length))}</span></div>
    ${t.program.meals.map((m, i) => `<div class="meal" data-n="${i}"><input class="in" list="dl-m" data-i="mn" aria-label="${_('اسم الوجبة')}" placeholder="${_('اسم الوجبة')}" value="${esc(m.n)}"><input class="in" type="time" data-i="mt" aria-label="${_('ميعاد الوجبة')}" value="${esc(m.t)}"><button class="x" data-a="mdel" aria-label="${_('امسح الوجبة')}">${X}</button><textarea class="in" data-i="mf" aria-label="${_('الأكل')}" placeholder="${_('هياكل إيه وبكمية قد إيه')}">${esc(m.f)}</textarea></div>`).join('')}
    <button class="b p" data-a="madd">${_('ضيف وجبة')}</button>
    <label class="f" style="margin-top:24px"><span>${_('ملاحظات للمتدرب')}</span><textarea class="in" data-i="notes" placeholder="${_('أي تعليمات عايزه يشوفها أول ما يفتح')}">${esc(t.program.notes)}</textarea></label>`;
}
function saved(ok) { const el = document.getElementById('saved'); if (el) el.textContent = ok ? _('اتحفظ وظهر للمتدرب') : _('لسه متحفظش. هنحاول تاني لوحدنا، متقفلش الصفحة.'); }
function touch(t) {
  const el = document.getElementById('saved'); if (el) el.textContent = _('بيتحفظ...');
  saveProgram(t, saved);
  const p = app.querySelector('.people'); if (p) p.innerHTML = people();
}
const redraw = (t, which) => { document.getElementById(which).innerHTML = which === 'train' ? train(t) : food(t); };

pages.coach = follow; pages.trainees = coach;

app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v, n = +b.closest('[data-n]')?.dataset.n;
  if (location.hash.startsWith('#view')) return;
  if (a === 'open') return go('#trainees/' + v);
  if (a === 'accept') return working(b, () => accept(v).then(() => { const n = find(v)?.name || ''; if (location.hash.startsWith('#trainees')) go(`#trainees/${v}/plan`); else again(); setTimeout(() => toastMsg(_('اتقبل {0}. اعمله البرنامج.', n)), 60); }, e => toastMsg(why(e))));
  if (a === 'reject') { b.parentElement.innerHTML = `<button class="b" type="button" data-a="unreject" data-v="${v}">${_('لأ، سيبه')}</button><button class="b danger" type="button" data-a="rejectyes" data-v="${v}">${_('أيوه، ارفض وامسح الطلب')}</button>`; return; }
  if (a === 'unreject') { b.parentElement.outerHTML = decide(find(v)); return; }
  if (a === 'rejectyes') return working(b, () => account('remove', { id: v }).then(() => { const n = find(v)?.name || ''; db.trainees = db.trainees.filter(x => x.id !== v); if (lastId === v) lastId = null; if (location.hash.startsWith('#trainees')) go('#trainees'); else again(); setTimeout(() => toastMsg(_('اترفض طلب {0}', n)), 60); }, e => toastMsg(why(e))));
  const t = find(lastId); if (!t) return;
  const P = t.program, was = () => { const o = snap(P), id = t.id; return () => { const c = find(id); if (c) { c.program = o; saveProgram(c, saved); again(); } }; };
  if (a === 'del') { b.outerHTML = `<span class="sure"><button class="b" data-a="keep">${_('لأ، سيبه')}</button><button class="b danger" data-a="delyes">${_('أيوه، امسح حساب {0} نهائي', esc(t.name))}</button></span>`; return app.querySelector('[data-a=keep]').focus(); }
  if (a === 'keep') { b.parentElement.outerHTML = `<button class="b" data-a="del">${_('حذف')}</button>`; return; }
  if (a === 'delyes') return working(b, () => account('remove', { id: t.id })).then(() => { db.trainees = db.trainees.filter(x => x !== t); lastId = null; go('#trainees'); setTimeout(() => toastMsg(_('اتمسح حساب {0}', t.name)), 60); }, e => toastMsg(why(e)));
  if (a === 'copy') {
    const u = was(), src = snap(find(document.getElementById('cp').value).program);
    for (const d of Object.values(src.days)) d.ex.forEach(e => e.id = uid()); src.meals.forEach(m => m.id = uid());
    src.notes = P.notes; src.kcal = P.kcal; t.program = src; selDay = null; touch(t); redraw(t, 'train'); redraw(t, 'food'); return toast(_('اتنسخ التمرين والأكل'), u);
  }
  if (a === 'day') { selDay = +v; redraw(t, 'train'); return app.querySelector(`[data-a=day][data-v="${v}"]`).focus(); }
  if (a === 'work') { P.days[selDay] = { title: '', ex: [] }; touch(t); redraw(t, 'train'); return app.querySelector('[data-i=title]').focus(); }
  if (a === 'rest') { const u = P.days[selDay].ex.length ? was() : null; delete P.days[selDay]; touch(t); redraw(t, 'train'); if (u) toast(_('اليوم بقى راحة'), u); return; }
  if (a === 'exadd') return pickMoves(t, selDay);
  if (a === 'exlink') return pickMoves(t, selDay, P.days[selDay].ex[n]);
  if (a === 'exdel') { const u = was(); P.days[selDay].ex.splice(n, 1); touch(t); redraw(t, 'train'); return toast(_('اتمسح التمرين'), u); }
  if (a === 'madd') { P.meals.push(M([_('الفطار'), _('الغدا'), _('العشا')][P.meals.length] || _('سناك'), '', '')); touch(t); redraw(t, 'food'); return [...app.querySelectorAll('[data-i=mf]')].pop().focus(); }
  if (a === 'mdel') { const u = was(); P.meals.splice(n, 1); touch(t); redraw(t, 'food'); return toast(_('اتمسحت الوجبة'), u); }
});
app.addEventListener('input', ev => {
  const el = ev.target, k = el.dataset.i; if (!k) return;
  if (k === 'q') { q = el.value; app.querySelector('.people').innerHTML = people(); return; }
  const t = find(lastId); if (!t) return;
  const n = +el.closest('[data-n]')?.dataset.n, P = t.program;
  if (k === 'title') P.days[selDay].title = el.value;
  else if (k === 'notes') P.notes = el.value;
  else if (k[0] === 'm') P.meals[n][k[1]] = el.value;
  else P.days[selDay].ex[n][k] = el.value;
  touch(t);
});
app.addEventListener('submit', ev => {
  const f = ev.target; if (f.dataset.f !== 'reply') return; ev.preventDefault();
  const t = find(f.dataset.id), old = t.log[f.dataset.d].reply, reply = f.elements.reply.value.trim();
  if (!reply && !old) return toastMsg(_('اكتب الرد الأول'));
  const btn = f.querySelector('button');
  working(btn, () => saveReply(t, f.dataset.d, reply)).then(() => { btn.textContent = reply ? _('عدّل الرد') : _('ابعت الرد'); toastMsg(reply ? _('الرد وصل لـ {0}', t.name) : _('اتمسح الرد')); }, e => toastMsg(_('الرد متبعتش. ') + why(e)));
});

/* suggestions while typing */
document.body.insertAdjacentHTML('beforeend', [['dl-t', [_('صدر وتراي'), _('ضهر وباي'), _('كتف وبطن'), _('رجل'), _('كارديو'), _('فول بادي'), _('علوي'), _('سفلي')]],
  ['dl-e', [_('بنش برس بار'), _('بنش مائل دامبل'), _('تفتيح كابل'), _('سحب أمامي'), _('تجديف كابل'), _('ديدليفت'), _('سكوات'), _('ليج برس'), _('رجل أمامي جهاز'), _('رجل خلفي جهاز'), _('سمانة'), _('ضغط كتف دامبل'), _('رفرفة جانبي'), _('باي بار'), _('باي هامر'), _('تراي بوش داون'), _('بلانك'), _('كرنش'), _('مشاية'), _('عجلة')]],
  ['dl-m', [_('الفطار'), _('الغدا'), _('العشا'), _('سناك'), _('قبل التمرين'), _('بعد التمرين')]]].map(([i, o]) => `<datalist id="${i}">${o.map(x => `<option value="${x}">`).join('')}</datalist>`).join(''));

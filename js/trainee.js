/* =====================================================================
   trainee.html: today's report, my program, my past reports.
   coach.html also loads this file for "see the trainee's page".
   ===================================================================== */
let meDay = null, back = 0;
const meTabs = (b, pv) => [[b, _('النهارده')], [b + '/plan', _('برنامجي')], [b + '/moves', _('التمارين')], [b + '/log', _('تقاريري')], ...(pv ? [] : [[b + '/chat', _('الشات'), allNew()]])];
function me(tab) { trainee(find(ses.get().id), tab, false); }
function view(id, tab) { trainee(find(id), tab, true); }
const lastW = (t, n, date) => { for (const d of reports(t)) if (d < date) { const s = t.log[d].sent, e = s.plan.ex.find(x => x.n === n && s.ex[x.id]?.w); if (e) return s.ex[e.id].w; } return ''; };
function trainee(t, tab, pv) {
  const base = pv ? '#view/' + t.id : '#me', cur = tab === 'plan' || tab === 'log' || tab === 'moves' || (tab === 'chat' && !pv) ? tab : '';
  document.title = _('صفحتي | كابتن عبدالله');
  if (!pv && !isIn(t)) return app.innerHTML = `${bar([], '', `<a class="b" href="#edit">${_('بياناتي')}</a><button class="b" data-a="out">${_('خروج')}</button>`)}
    <main class="wrap"><div class="hi"><div><h1>${_('طلبك وصل يا {0}', esc(t.name))}</h1><p class="muted" style="font-size:18px;margin-top:8px">${_('كابتن عبدالله هيراجع استمارتك. أول ما يقبلها، صفحتك هتفتح هنا لوحدها.')}</p>
      <button class="b install" type="button" data-install>${_('نزّل التطبيق')}</button></div><div class="pic" role="img" aria-label="${_('صورة كابتن عبدالله')}">${_('كابتن عبدالله صلاح بهيج')}</div></div></main>`;
  app.innerHTML = `${pv ? `<div class="prev">${_('دي الصفحة زي ما {0} شايفها.', esc(t.name))} <a href="#trainees/${t.id}">${_('ارجع للوحة الكابتن')}</a></div>` : ''}
    ${bar(meTabs(base, pv), base + (cur && '/' + cur), pv ? '' : `<a class="b" href="#edit">${_('بياناتي')}</a><button class="b" data-a="out">${_('خروج')}</button>`)}
    <main class="wrap">${cur === 'plan' ? myPlan(t) : cur === 'log' ? myLog(t) : cur === 'chat' ? chatBox(t) : cur === 'moves' ? '' : today(t, pv)}</main>`;
  if (cur === 'chat') chatShown();
  if (cur === 'moves') showMoves(app.querySelector('main'));
}
function today(t, pv) {
  const d = ago(back), p = planOf(t, d), l = getLog(t, d), dn = p.ex.filter(e => l.ex[e.id]?.done).length, mn = p.meals.filter(m => l.meals[m.id]?.st).length;
  const changed = l.sent && canon(draftOf(l)) !== canon(draftOf(l.sent));
  const reply = reports(t).find(x => t.log[x].reply);
  const ex = p.ex.map(e => planRow(t, e, l, pv, d)).join('');
  const ml = p.meals.map(m => { const x = l.meals[m.id] || {}, im = picURL[l.pics[m.id]];
    return `<div class="ate" data-m="${m.id}"><div class="ph2" style="margin-bottom:2px"><h3>${esc(m.n || _('وجبة'))}</h3><span class="n">${tm(m.t)}</span></div><p class="muted">${esc(m.f)}</p>
      <div class="opts">${[['ok', _('أكلت زي النظام')], ['other', _('أكلت حاجة تانية')], ['skip', _('مأكلتش')]].map(([v, tx]) => `<label><input type="radio" name="m${m.id}" value="${v}" data-c="meal" data-k="m${m.id}${v}" ${x.st === v ? 'checked' : ''}><span>${tx}</span></label>`).join('')}</div>
      ${x.st === 'other' ? `<textarea class="in" data-l="txt" aria-label="${_('أكلت إيه')}" placeholder="${_('اكتب أكلت إيه وقد إيه')}">${esc(x.txt)}</textarea>` : ''}
      ${x.st && x.st !== 'skip' ? im ? `<div class="shot"><img src="${esc(im)}" alt="${_('صورة')} ${esc(m.n)}"><button class="b" type="button" data-a="imgdel">${_('شيل الصورة')}</button></div>` : `<label class="b file">${_('ضيف صورة للأكل')}<input type="file" accept="image/*" data-c="img"></label>` : ''}</div>`; }).join('');
  const area = (k, lb, ph) => `<label class="f"><span>${lb}</span><textarea class="in" data-l="${k}" placeholder="${ph}">${esc(l[k])}</textarea></label>`;
  return `<div class="hi"><div><h1>${_('أهلا يا {0}', esc(t.name))}</h1><p class="muted" style="font-size:18px;margin-top:4px">${hasProg(t) ? _('برنامجك {0}', weekSum(t)) : _('استمارتك وصلت، وكابتن عبدالله لسه بيجهز برنامجك. لحد ما يخلص، تقدر تكتب أكلك ونشاطك هنا.')}</p>
      ${t.program.notes.trim() ? `<div class="note"><b>${_('تعليمات الكابتن')}</b><br>${esc(t.program.notes)}</div>` : ''}
      ${reply ? `<div class="note"><b>${_('رد الكابتن على تقرير {0}', dateTxt(reply))}</b><br>${esc(t.log[reply].reply)}</div>` : ''}<button class="b install" type="button" data-install>${_('نزّل التطبيق')}</button></div>
      <div class="pic" role="img" aria-label="${_('صورة كابتن عبدالله')}">${_('كابتن عبدالله صلاح بهيج')}</div></div>
    ${pv ? '' : subAlert(t) + checkNudge(t)}<div class="seg" role="group" aria-label="${_('يوم التقرير')}">${[0, 1].map(n => `<button data-a="back" data-v="${n}" data-k="b${n}" aria-pressed="${back === n}">${n ? _('امبارح') : _('النهارده')}</button>`).join('')}</div>
    <fieldset ${pv ? 'disabled' : ''}><div class="me"><section class="panel"><div class="ph2"><h2>${p.title ? _('التمرين') + ': ' + esc(p.title) : _('التمرين')}</h2>${p.ex.length ? `<span class="muted">${_('خلّصت {0} من {1}', dn, p.ex.length)}</span>` : ''}</div>
        ${ex || `<p class="muted">${hasProg(t) ? _('اليوم ده راحة.') : _('لسه مفيش تمارين متسجلة.')}</p>`}
        ${liftList(l, pv, p)}
        <div class="stack" style="margin-top:20px">${area('moreEx', p.ex.length ? _('عملت تمرين أو نشاط زيادة؟') : _('عملت أي نشاط؟'), _('زي: مشي نص ساعة'))}
        ${p.ex.length ? `<fieldset><legend>${_('التمرين كان عامل إزاي؟')}</legend><div class="opts">${['سهل', 'مناسب', 'صعب'].map(v => `<label><input type="radio" name="feel" value="${v}" data-c="feel" data-k="f${v}" ${l.feel === v ? 'checked' : ''}><span>${_(v)}</span></label>`).join('')}</div></fieldset>` : ''}
        ${area('pain', _('حسيت بوجع أو تعب؟'), _('اكتب فين وإمتى، أو سيبها فاضية'))}</div></section>
      <section class="panel"><div class="ph2"><h2>${_('الأكل')}</h2>${p.meals.length ? `<span class="muted">${_('سجلت {0} من {1}', mn, p.meals.length)}</span>` : ''}</div>${ml}
        ${area('moreFood', p.meals.length ? _('أكلت أو شربت حاجة زيادة؟') : _('أكلت إيه في اليوم؟'), p.meals.length ? _('زي: قهوة بسكر، بسكوت') : _('اكتب كل وجبة وكميتها'))}</section></div>
    <section class="panel send"><div>${area('note', _('ملاحظة للكابتن'), _('أي حاجة عايز تقولها عن يومك'))}</div>
      <div><p id="sent" role="status">${l.sent ? changed ? _('فيه تعديلات لسه متبعتتش للكابتن.') : _('التقرير وصل للكابتن الساعة {0}.', clock(l.sent.at)) : _('راجع يومك، وبعدين ابعته للكابتن.')}</p>
      <div class="err" role="alert"></div><button class="b p" type="button" data-a="send" ${l.sent && !changed ? 'disabled' : ''}>${l.sent ? changed ? _('ابعت التعديل') : _('اتبعت') : _('ابعت تقرير اليوم')}</button></div></section></fieldset>${pv ? '' : extras(t)}`;
}

/* ---------- my health, and photos for the coach's WhatsApp ---------- */
let shots = [], shotLink = '', illDraft = null;   // chosen photos stay in this page until they are sent
function extras(t) {
  return `<section class="panel" id="cal" style="margin-top:20px">${calCard(t)}</section><div class="me extras"><form class="panel" data-f="ill"><h2>${_('الأمراض اللي عندي')}</h2><p class="muted">${_('الكابتن بيشوفها وهو بيعمل برنامجك. حدّثها لو حاجة اتغيرت.')}</p>
      <textarea class="in" name="illness" maxlength="2000" aria-label="${_('الأمراض اللي عندي')}" placeholder="${_('اكتب الأمراض اللي عندك هنا، ولو بتاخد علاج أو عندك حساسية')}">${esc(illDraft ?? t.illness)}</textarea><div class="err" role="alert"></div><button class="b p">${_('احفظ')}</button></form>
    ${ses.get().whatsapp ? `<section class="panel" id="shots">${shotBox()}</section>` : ''}${subCard(t)}</div>`;
}
function shotBox() {
  return `<h2>${_('صور للكابتن')}</h2><p class="muted">${_('صور جسمك أو تقدمك، لحد 4 صور. بتتبعت للكابتن على واتساب.')}</p>
    ${shots.length ? `<div class="thumbs">${shots.map((s, i) => `<span><img src="${s.url}" alt="${_('صورة')} ${i + 1}"><button type="button" class="x" data-a="shotdel" data-v="${i}" aria-label="${_('شيل الصورة')}">${X}</button></span>`).join('')}</div>` : ''}
    <div class="acts">${shotLink ? `<a class="b p" href="${esc(shotLink)}" target="_blank" rel="noopener" data-a="shotsent">${_('افتح واتساب وابعت')}</a>` : ''}
      ${shots.length && !shotLink ? `<button class="b p" type="button" data-a="shotup">${_('جهّز الصور')}</button>` : ''}
      ${shots.length < 4 ? `<label class="b file">${shots.length ? _('ضيف صورة') : _('اختار الصور')}<input type="file" accept="image/*" multiple data-c="shots"></label>` : ''}</div>
    ${shotLink ? `<p class="muted">${_('الصور جاهزة. هيفتح شات الكابتن والرسالة مكتوبة، دوس إرسال.')}</p>` : ''}<div class="err" role="alert"></div>`;
}
const drawShots = () => { const s = document.getElementById('shots'); if (s) s.innerHTML = shotBox(); };
/* WhatsApp does not let a site attach pictures, so they are joined into one picture and its private link is sent */
async function joinShots() {
  const ims = await Promise.all(shots.map(s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s.url; })));
  for (let H = 1200; H > 300; H *= .8) {
    const lines = ims.length === 4 ? [ims.slice(0, 2), ims.slice(2)] : [ims], G = 12, w = l => l.reduce((n, i) => n + H * i.width / i.height, G * (l.length - 1));
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.max(...lines.map(w)); c.height = lines.length * H + G * (lines.length - 1);
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    lines.forEach((l, n) => { let at = (c.width - w(l)) / 2; l.forEach(i => { const iw = H * i.width / i.height; x.drawImage(i, at, n * (H + G), iw, H); at += iw + G; }); });
    const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .82)); if (b && b.size < 1e6) return b;
  }
  throw new Error('too big');
}
function myPlan(t) {
  const sel = meDay ?? new Date().getDay(), x = t.program.days[sel], ex = x ? x.ex.filter(e => e.n.trim()) : [], ms = t.program.meals.filter(m => m.n.trim() || m.f.trim());
  const exRow = e => `<div class="chk ro"><div class="exn">${thumb(e.v)}<div>${exName(e)}${MOVE[e.v] && canLift() ? `<button class="b t" type="button" data-lfopen="${e.v}">${_('طريقة التمرين')}</button>` : ''}</div></div><span class="n">${setTxt(e)}</span></div>`;
  const row = (a, b, n) => `<div class="chk ro"><div><b>${esc(a)}</b>${b ? `<p>${esc(b)}</p>` : ''}</div><span class="n">${n}</span></div>`;
  return `<div class="titled"><h1>${_('برنامجي')}</h1>${hasProg(t) ? `<button class="b" data-a="pdf" data-id="${t.id}" data-v="plan">${_('حمّل PDF')}</button>` : ''}</div><p class="muted" style="margin:4px 0 26px">${hasProg(t) ? weekSum(t) : _('كابتن عبدالله لسه بيجهز برنامجك.')}</p>${hasProg(t) ? `<div class="me"><section class="panel"><h2>${_('تمرين يوم {0}', DAYS[sel])}${x?.title ? ': ' + esc(x.title) : ''}</h2>
      <div class="days" style="margin:16px 0 10px">${WEEK.map(d => dayBtn(t, d, sel)).join('')}</div>${ex.map(exRow).join('') || `<p class="muted" style="padding-top:12px">${x ? _('الكابتن لسه مكتبش تمارين اليوم ده.') : _('يوم راحة.')}</p>`}</section>
    <section class="panel"><h2>${_('الأكل كل يوم')}</h2>${t.program.kcal ? `<p class="muted" style="margin-top:4px">${_('هدفك من الكابتن')}: ${kcalTxt(t.program.kcal)}</p>` : ''}${ms.map(m => row(m.n || _('وجبة'), m.f, tm(m.t))).join('') || `<p class="muted">${_('الكابتن لسه مكتبش نظام الأكل.')}</p>`}</section></div>` : ''}`;
}
const pvLog = () => session.role === 'coach';
function myLog(t) {
  const rs = reports(t);
  return `<div class="titled"><h1>${_('تقاريري')}</h1>${rs.length ? `<button class="b" data-a="pdf" data-id="${t.id}" data-v="log">${_('حمّل PDF')}</button>` : ''}</div><p class="muted" style="margin:4px 0 22px">${_('كل يوم بعته للكابتن، ورده عليه.')}</p><div class="stack" style="gap:18px">${strip(t)}${pvLog() ? bodyProgress(t, true) : liftWaiting(t) + bodyProgress(t, false)}${weekCard(t)}${liftProgress(t, pvLog())}${rs.map((d, i) => report(t, d, 'me', i === 0)).join('') || `<div class="panel rest"><h2>${_('لسه مبعتش تقارير')}</h2><p class="muted">${_('خلّص يومك وابعته من صفحة النهارده.')}</p></div>`}</div>`;
}
/* shrink a meal photo so it fits in storage */
const shrink = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : no(), 'image/jpeg', .75); }; im.onerror = no; im.src = u; });
/* only complain when saving fails; the retry is automatic */
const drafted = ok => { if (!ok) toastMsg(_('لسه متحفظش. هنحاول تاني أول ما النت يرجع.')); };
/* take a photo off the draft; the file stays while a sent report still uses it */
const unpic = (l, id) => { const p = l.pics[id]; delete l.pics[id]; if (p && !Object.values(l.sent?.pics || {}).includes(p)) dropPics([p]); };
const mine = () => { const t = find(ses.get().id), d = ago(back); if (!t) return null; t.log[d] = getLog(t, d); return [t, t.log[d], d]; };

app.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.f !== 'ill') return; ev.preventDefault();
  working(f.querySelector('button'), () => saveInfo(ses.get().id, { illness: f.illness.value.trim() }).then(() => { illDraft = null; toastMsg(_('اتحفظ وظهر للكابتن.')); }, e => { console.warn(e); f.querySelector('.err').textContent = why(e); })); });

if (HOME === 'me') pages.me = me; else pages.view = view;

app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v;
  if (a === 'back') { back = +v; return again('b' + v); }
  if (a === 'day' && /^#(me|view)/.test(location.hash)) { meDay = +v; again(); return app.querySelector(`[data-a=day][data-v="${v}"]`).focus(); }
  if (a === 'imgdel') { const [t, l, d] = mine(); unpic(l, b.closest('[data-m]').dataset.m); saveDraft(t, d, drafted); return again(); }
  if (a === 'shotdel') { URL.revokeObjectURL(shots.splice(+v, 1)[0].url); shotLink = ''; return drawShots(); }
  if (a === 'shotsent') return setTimeout(() => { shots.forEach(s => URL.revokeObjectURL(s.url)); shots = []; shotLink = ''; drawShots(); }, 1500);
  if (a === 'shotup') { const t = find(ses.get().id);
    return working(b, async () => {
      try {
        const { data, error } = await sb.storage.from('meals').createSignedUrl(await addPic(t, iso(), await joinShots()), 30 * 86400); if (error) throw error;
        shotLink = `https://wa.me/${window.PREVIEW ? '' : ses.get().whatsapp.replace(/^0/, '20')}?text=${encodeURIComponent(_('أهلا كابتن عبدالله، أنا {0}. دي صوري:', t.name) + '\n' + data.signedUrl)}`; drawShots();
      } catch (e) { console.warn(e); const x = document.querySelector('#shots .err'); if (x) x.textContent = _('الصورة مترفعتش. ') + why(e); }
    }); }
  if (a === 'send') {
    const [t, l, d] = mine(), err = app.querySelector('.send .err'), p = planOf(t, d);
    const miss = p.meals.find(m => l.meals[m.id]?.st === 'other' && !l.meals[m.id].txt.trim());
    if (miss) { err.textContent = _('اكتب أكلت إيه في {0}.', miss.n || _('الوجبة')); return app.querySelector(`[data-m="${miss.id}"] textarea`).focus(); }
    if (!p.ex.some(e => l.ex[e.id]?.done) && !p.meals.some(m => l.meals[m.id]?.st) && !l.lifts.length && ![l.moreEx, l.moreFood, l.pain, l.note].some(x => x.trim())) return err.textContent = _('سجل تمرين أو وجبة الأول، وبعدين ابعت.');
    err.textContent = '';
    return working(b, () => sendReport(t, d).then(() => true, e => { console.warn(e); err.textContent = _('التقرير متبعتش. ') + why(e); })).then(ok => ok && again());
  }
});
app.addEventListener('input', ev => {
  const el = ev.target; if (el.name === 'illness' && el.form?.dataset.f === 'ill') { illDraft = el.value; return; }
  if (!el.dataset.l) return;
  const [t, l, d] = mine(), f = el.dataset.l, e = el.closest('[data-e]'), m = el.closest('[data-m]');
  if (e) l.ex[e.dataset.e][f] = el.value; else if (m) l.meals[m.dataset.m][f] = el.value; else l[f] = el.value;
  saveDraft(t, d, drafted); if (l.sent) { document.getElementById('sent').textContent = _('فيه تعديلات لسه متبعتتش للكابتن.'); const b = app.querySelector('[data-a=send]'); b.disabled = false; b.textContent = _('ابعت التعديل'); } return;
});
app.addEventListener('change', ev => {
  const el = ev.target;
  const c = el.dataset.c; if (!c) return;
  if (c === 'shots') { const ok = [...el.files].filter(f => f.type.startsWith('image/')), room = 4 - shots.length; shots.push(...ok.slice(0, room).map(f => ({ url: URL.createObjectURL(f) }))); shotLink = ''; drawShots(); if (ok.length > room) toastMsg(_('آخرك 4 صور في المرة.')); return; }
  const [t, l, d] = mine();
  if (c === 'ex') { const id = el.closest('[data-e]').dataset.e, e = planOf(t, d).ex.find(x => x.id === id); if (el.checked) l.ex[id] = { s: e.s, r: e.r, w: '', ...l.ex[id], done: true }; else { const was = l.lifts, old = l.ex[id]; delete l.ex[id]; l.lifts = was.filter(x => x.id !== lid(e)); if (l.lifts.length < was.length) setTimeout(() => toast(_('اتمسحت مجموعات {0}', e.n), () => { const l2 = t.log[d] = getLog(t, d); l2.lifts = was; l2.ex[id] = old; saveDraft(t, d, drafted); again(); })); } }
  if (c === 'meal') { const id = el.closest('[data-m]').dataset.m; l.meals[id] = { txt: '', ...l.meals[id], st: el.value }; if (el.value === 'skip') unpic(l, id); }
  if (c === 'feel') l.feel = el.value;
  if (c === 'img') {
    const id = el.closest('[data-m]').dataset.m, say = m => { app.querySelector('.send .err').textContent = m; toastMsg(m); }; if (!el.files[0]) return;
    const lb = el.closest('.file'); lb.firstChild.textContent = _('بيرفع الصورة...'); el.disabled = true;
    return shrink(el.files[0]).then(blob => addPic(t, d, blob).then(p => { const [t2, l2] = [find(t.id), getLog(find(t.id), d)]; l2.pics[id] = p; t2.log[d] = l2; saveDraft(t2, d, drafted); again(); }, e => { again(); say(_('الصورة مترفعتش. ') + why(e)); }), () => { again(); say(_('الملف ده مش صورة. اختار صورة تانية.')); });
  }
  saveDraft(t, d, drafted); again(el.dataset.k);
  if (c === 'meal' && el.value === 'other') app.querySelector(`[data-m="${el.name.slice(1)}"] textarea`).focus({ preventScroll: true });
});

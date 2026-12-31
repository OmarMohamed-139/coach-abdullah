/* =====================================================================
   SUBSCRIPTIONS AND PASSWORDS (coach.html, trainee.html)
   - the coach writes down each payment; the subscription ends at the latest `ends`
   - the trainee sees when it ends and how to pay. Nothing is locked when it ends.
   - "I forgot my password": the coach makes a new one and sends it to the registered number
   ===================================================================== */
const METHODS = { vodafone: 'فودافون كاش', instapay: 'إنستاباي', cash: 'كاش', other: 'طريقة تانية' };
const SOON = 5;                                                   // days before the end that count as "soon"
const isoAt = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return iso(x); };
const addMonths = (d, n) => { const x = new Date(d + 'T12:00'), day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return iso(x); };
const planMonths = k => k === 'pro' || k === 'elite' ? 3 : 1;
const fullDate = d => `${DAYS[dayOf(d)]} ${+d.slice(8)}/${+d.slice(5, 7)}/${d.slice(0, 4)}`;
const egp = n => _('{0} ج', (+n).toLocaleString('en'));
/* { ends, left }: left is in days, 0 on the last day, below 0 once it is over; null when no payment is written down */
function subOf(t) {
  if (!t.pays?.length) return null;
  const ends = t.pays.reduce((a, p) => p.ends > a ? p.ends : a, ''); return { ends, left: Math.round((new Date(ends + 'T12:00') - new Date(iso() + 'T12:00')) / 864e5) };
}
const leftTxt = n => n > 0 ? _('باقي {0}', nDays(n)) : n === 0 ? _('آخر يوم النهارده') : _('خلص من {0}', nDays(-n));
const waTo = (phone, msg) => `https://wa.me/${window.PREVIEW ? '' : phone.replace(/^0/, '20')}?text=${encodeURIComponent(msg)}`;

/* ---------- the trainee's side ---------- */
function payLines(before = '') {
  const p = session.pay || {}, line = (l, v) => v ? `<div class="payl"><span>${l}</span><b dir="ltr">${esc(v)}</b><button class="b" type="button" data-copy="${esc(v)}">${_('انسخ')}</button></div>` : '';
  return p.vodafone || p.instapay ? before + line(_('فودافون كاش'), p.vodafone) + line(_('إنستاباي'), p.instapay) : '';
}
/* on top of today's page, only when the end is near or past */
function subAlert(t) {
  const s = subOf(t); if (!s || s.left > SOON) return '';
  const lines = payLines(`<p>${_('حوّل على الرقم ده، وابعت صورة التحويل للكابتن:')}</p>`);
  return `<section class="panel due"><h2>${s.left >= 0 ? _('اشتراكك قرب يخلص') : _('اشتراكك خلص')}</h2><p class="muted">${_('بينتهي {0}', fullDate(s.ends))} · ${leftTxt(s.left)}</p>${lines || `<p>${_('كلم الكابتن عشان تجدد.')}</p>`}
    <div class="acts">${session.whatsapp ? `<a class="b p" target="_blank" rel="noopener" href="${esc(waTo(session.whatsapp, _('أهلا كابتن عبدالله، أنا {0}. عايز أجدد اشتراكي.', t.name)))}">${_('كلم الكابتن على واتساب')}</a>` : `<a class="b p" href="#me/chat">${_('كلم الكابتن')}</a>`}</div></section>`;
}
/* at the bottom of today's page */
function subCard(t) {
  const s = subOf(t), lines = payLines(); if (!s && !lines) return '';
  return `<section class="panel subs"><h2>${_('اشتراكك')}</h2>${s ? `<p class="big">${leftTxt(s.left)}</p><p class="muted">${_('بينتهي {0}', fullDate(s.ends))}</p>` : `<p class="muted">${_('الكابتن لسه مسجلش مدة اشتراكك.')}</p>`}${lines ? `<h3>${_('طرق الدفع')}</h3>${lines}` : ''}</section>`;
}

/* ---------- the coach's side: one trainee ---------- */
function payTab(t) {
  const s = subOf(t), plan = PLANS[t.plan] && !OLD_PLANS.includes(t.plan) ? t.plan : 'core', from = s && s.left >= 0 ? s.ends : iso();
  return `<section class="panel subs"><h2>${_('الاشتراك')}</h2>${s ? `<p class="big ${s.left < 0 ? 'over' : ''}">${leftTxt(s.left)}</p><p class="muted">${_('بينتهي {0}', fullDate(s.ends))}</p>` : `<p class="muted">${_('لسه مسجلتش أي دفعة. سجلها من هنا، والمتدرب هيشوف اشتراكه بينتهي إمتى.')}</p>`}
      ${s && s.left <= SOON ? `<div class="acts"><a class="b" target="_blank" rel="noopener" href="${esc(waTo(t.phone, _('أهلا يا {0}، اشتراكك بينتهي يوم {1}. تحب تجدد؟', t.name, fullDate(s.ends))))}">${_('فكّره على واتساب')}</a></div>` : ''}</section>
    <form class="panel" data-f="pay" data-id="${t.id}" novalidate><h2>${s ? _('سجل تجديد') : _('سجل دفعة')}</h2><div class="stack" style="margin-top:16px">
      <fieldset><legend>${_('الباقة')}</legend><div class="opts">${['core', 'pro', 'elite'].map(k => `<label><input type="radio" name="plan" value="${k}" ${k === plan ? 'checked' : ''}><span>${planName(k)}</span></label>`).join('')}</div></fieldset>
      <div class="g3"><label class="f"><span>${_('المبلغ (ج)')}</span><input class="in" name="amount" inputmode="decimal" value="${digits(PRICES[plan]).replace('.', '')}"></label>
        <label class="f"><span>${_('من يوم')}</span><input class="in" type="date" name="starts" value="${from}"></label><label class="f"><span>${_('لحد يوم')}</span><input class="in" type="date" name="ends" value="${addMonths(from, planMonths(plan))}"></label></div>
      <fieldset><legend>${_('اتدفعت إزاي؟')}</legend><div class="opts">${Object.entries(METHODS).map(([k, l], i) => `<label><input type="radio" name="method" value="${k}" ${i ? '' : 'checked'}><span>${_(l)}</span></label>`).join('')}</div></fieldset></div>
      <div class="err" role="alert"></div><button class="b p" style="margin-top:20px">${_('سجل الدفعة')}</button></form>
    ${t.pays.length ? `<section class="panel"><h2>${_('الدفعات اللي فاتت')}</h2><div class="rows">${[...t.pays].sort((a, b) => b.starts.localeCompare(a.starts)).map(p => `<div class="row"><span><b>${egp(p.amount)}${PLANS[p.plan] ? ' · ' + _(PLANS[p.plan]) : ''}</b><small>${_('من {0} إلى {1}', fullDate(p.starts), fullDate(p.ends))} · ${_(METHODS[p.method] || '')}</small></span><button class="x" type="button" data-paydel="${p.id}" aria-label="${_('امسح الدفعة')}">${X}</button></div>`).join('')}</div></section>` : ''}`;
}
/* the follow-up page: who is due, and who forgot the password */
function duePanel() {
  const all = db.trainees.filter(isIn).map(t => [t, subOf(t)]), due = all.filter(([, s]) => s && s.left <= SOON).sort((a, b) => a[1].left - b[1].left), none = all.filter(([, s]) => !s).map(([t]) => t);
  const row = (t, sub, tag) => `<a class="row" href="#trainees/${t.id}/pay">${ava(t)}<span><b>${esc(t.name)}</b><small>${sub}</small></span>${tag}</a>`;
  return `<section class="panel"><div class="ph2"><h2>${_('الاشتراكات')}</h2><button class="b" type="button" data-payset>${_('طرق الدفع')}</button></div><div class="rows">${due.map(([t, s]) => row(t, _('بينتهي {0}', fullDate(s.ends)), `<span class="tag ${s.left < 0 ? 'over' : 'new'}">${leftTxt(s.left)}</span>`)).join('') || (none.length < all.length ? `<p class="muted">${_('مفيش اشتراك محتاج تجديد قريب.')}</p>` : '')}</div>
    ${none.length ? `<details class="nopay" ${none.length === all.length ? 'open' : ''}><summary>${_('من غير دفعة مسجلة ({0})', none.length)}</summary><div class="rows">${none.map(t => row(t, PLANS[t.plan] ? _(PLANS[t.plan]) : _('سجل اشتراكه'), '')).join('')}</div></details>` : all.length ? '' : `<p class="muted">${_('لسه مفيش متدربين.')}</p>`}</section>`;
}
const newPass = {};   // trainee id -> the password just made. Kept on this page only, until the coach is done
const makePass = () => { const a = crypto.getRandomValues(new Uint32Array(8)); return [...a].map(n => n % 10).join(''); };
function passBox(t) {
  const p = newPass[t.id];
  return p ? `<div class="passbox"><p>${_('كلمة السر الجديدة')}: <b dir="ltr">${p}</b></p><p class="muted">${_('ابعتها على رقمه المسجل {0} بس، حتى لو كلمك من رقم تاني.', `<bdi>${esc(t.phone)}</bdi>`)}</p><div class="acts"><a class="b p" target="_blank" rel="noopener" href="${esc(waTo(t.phone, _('أهلا يا {0}، كلمة السر الجديدة بتاعتك: {1}\nادخل بيها وغيرها من "بياناتي".', t.name, p)))}">${_('ابعتها على واتساب')}</a><button class="b" type="button" data-passok="${t.id}">${_('خلاص')}</button></div></div>`
    : `<div class="acts"><button class="b p" type="button" data-passnew="${t.id}">${_('اعمل كلمة سر جديدة')}</button>${t.reset ? `<button class="b" type="button" data-passno="${t.id}">${_('تجاهل')}</button>` : ''}</div>`;
}
const forgotPanel = () => { const l = db.trainees.filter(t => t.reset || newPass[t.id]); return l.length ? `<section class="panel asks"><h2>${_('نسيوا كلمة السر')}</h2><div class="rows">${l.map(t => `<div class="ask"><a href="#trainees/${t.id}/info"><b>${esc(t.name)}</b><small><bdi>${esc(t.phone)}</bdi></small></a>${passBox(t)}</div>`).join('')}</div></section>` : ''; };

/* where trainees send the money */
function paySettings() {
  const p = session.pay || {}, d = document.createElement('dialog');
  d.innerHTML = `<form data-f="payset" novalidate><h2>${_('طرق الدفع')}</h2><p class="muted">${_('بتظهر للمتدربين اللي قبلتهم بس، مش على الموقع. سيب اللي مش بتستخدمه فاضي.')}</p><div class="stack" style="margin-top:18px">
    <label class="f"><span>${_('رقم فودافون كاش')}</span><input class="in num" name="vodafone" inputmode="tel" dir="ltr" value="${esc(p.vodafone)}"></label><label class="f"><span>${_('عنوان إنستاباي')}</span><input class="in num" name="instapay" dir="ltr" maxlength="100" placeholder="name@instapay" value="${esc(p.instapay)}"></label></div>
    <div class="err" role="alert"></div><div class="acts"><button class="b p">${_('احفظ')}</button><button class="b" type="button" data-shut>${_('إلغاء')}</button></div></form>`;
  d.onclose = () => d.remove(); app.append(d); d.showModal();
}

app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-copy],[data-paydel],[data-payset],[data-shut],[data-passnew],[data-passok],[data-passno]'); if (!b) return; const s = b.dataset;
  if ('copy' in s) return navigator.clipboard ? navigator.clipboard.writeText(s.copy).then(() => toastMsg(_('اتنسخ')), () => toastMsg(s.copy)) : toastMsg(s.copy);
  if ('shut' in s) return b.closest('dialog').close();
  if ('payset' in s) return paySettings();
  if (s.paydel) { const t = db.trainees.find(t => t.pays.some(p => p.id === s.paydel)), p = t.pays.find(p => p.id === s.paydel), { created_at, ...row } = p;
    return working(b, () => write(() => sb.from('payments').delete().eq('id', p.id)).then(() => { t.pays = t.pays.filter(x => x !== p); again(); toast(_('اتمسحت الدفعة'), () => write(() => sb.from('payments').insert(row)).then(() => { t.pays.push(p); again(); }, e => toastMsg(why(e)))); }, e => toastMsg(why(e)))).then(() => { if (b.isConnected) b.innerHTML = X; }); }
  if (s.passok) { delete newPass[s.passok]; return again(); }
  const t = find(s.passnew || s.passno); if (!t) return;
  if (s.passno) return working(b, () => write(() => sb.from('resets').delete().eq('trainee_id', t.id)).then(() => { t.reset = null; again(); }, e => toastMsg(why(e))));
  const p = makePass(); return working(b, () => account('credentials', { id: t.id, phone: t.phone, password: p }).then(() => { newPass[t.id] = p; t.reset = null; again(); }, e => toastMsg(why(e))));
});
/* choosing a package or a start date fills in the rest */
app.addEventListener('change', ev => {
  const f = ev.target.form; if (f?.dataset.f !== 'pay' || !['plan', 'starts'].includes(ev.target.name)) return;
  if (ev.target.name === 'plan') f.amount.value = PRICES[f.plan.value].replace(',', '');
  if (f.starts.value) f.ends.value = addMonths(f.starts.value, planMonths(f.plan.value));
});
app.addEventListener('submit', ev => {
  const f = ev.target, err = f.querySelector('.err');
  if (f.dataset.f === 'payset') { ev.preventDefault(); const vodafone = f.vodafone.value.trim() ? phoneKey(f.vodafone.value) : '', instapay = f.instapay.value.trim();
    if (vodafone && !/^\d{8,15}$/.test(vodafone)) { err.textContent = WHY.bad_phone; return f.vodafone.focus(); }
    return working(f.querySelector('.p'), () => write(() => sb.rpc('set_pay_info', { p_vodafone: vodafone, p_instapay: instapay })).then(() => { session.pay = { vodafone, instapay }; f.closest('dialog').close(); toastMsg(_('اتحفظ وظهر للمتدربين.')); }, e => { console.warn(e); err.textContent = why(e); })); }
  if (f.dataset.f !== 'pay') return; ev.preventDefault();
  const t = find(f.dataset.id), amount = parseFloat(digits(f.amount.value)), row = { trainee_id: t.id, plan: f.plan.value, amount, method: f.method.value, starts: f.starts.value, ends: f.ends.value };
  if (!(amount >= 0 && amount <= 100000)) { err.textContent = _('اكتب المبلغ بالأرقام.'); return f.amount.focus(); }
  if (!row.starts || !row.ends || row.ends <= row.starts) { err.textContent = _('تاريخ النهاية لازم يكون بعد البداية.'); return f.ends.focus(); }
  if (row.ends > isoAt(row.starts, 799)) { err.textContent = _('المدة طويلة أوي. راجع التاريخ.'); return f.ends.focus(); }
  working(f.querySelector('.p'), () => write(() => sb.from('payments').insert(row).select()).then(([p]) => { if (!t.pays.some(x => x.id === p.id)) t.pays.push(p); if (t.plan !== row.plan) saveInfo(t.id, { plan: row.plan }).catch(console.warn); again(); toastMsg(_('اتسجلت. الاشتراك لحد {0}.', fullDate(subOf(t).ends))); }, e => { console.warn(e); err.textContent = why(e); }));
});

/* =====================================================================
   BODY PROGRESS (coach.html, trainee.html): once a week the trainee writes
   his weight, and if he likes measurements and up to two photos.
   ===================================================================== */
const SIZES = { waist: 'الوسط', chest: 'الصدر', hips: 'الأرداف', arm: 'الدراع' };
const checksOf = t => [...(t.checks || [])].sort((a, b) => a.date.localeCompare(b.date));
const kg = n => Math.round(n * 10) / 10 + _(' كجم');
const change = (a, b) => { const d = Math.round((b - a) * 10) / 10; return d ? `<bdi dir="ltr">${d > 0 ? '+' : '−'}${Math.abs(d)}</bdi>` : _('زي ما هو'); };
const checkDue = t => { const l = checksOf(t).at(-1); return !l || l.date <= ago(7); };

/* the weight as a line. Time runs left to right in both languages, like the numbers under it */
function weightLine(list) {
  const W = 640, H = 210, L = 64, R = 80, T = 24, B = 34, v = list.map(c => +c.weight), t = list.map(c => +new Date(c.date + 'T12:00'));
  let lo = Math.min(...v), hi = Math.max(...v); const pad = Math.max(1, (hi - lo) * .2); lo = Math.floor(lo - pad); hi = Math.ceil(hi + pad); if ((hi - lo) % 2) hi++;
  const x = i => L + (t[i] - t[0]) / (t.at(-1) - t[0]) * (W - L - R), y = n => T + (hi - n) / (hi - lo) * (H - T - B), short = d => `${+d.slice(8)}/${+d.slice(5, 7)}`, ticks = [lo, (lo + hi) / 2, hi];
  return `<svg class="wline" viewBox="0 0 ${W} ${H}" role="img" aria-label="${_('الوزن من {0} إلى {1}', kg(v[0]), kg(v.at(-1)))}">${ticks.map(n => `<path class="gr" d="M${L} ${y(n)}H${W - R}"/><text x="${L - 8}" y="${y(n) + 5}" text-anchor="end">${Math.round(n * 10) / 10}</text>`).join('')}
    <path class="ln" d="M${v.map((n, i) => x(i).toFixed(1) + ' ' + y(n).toFixed(1)).join('L')}"/>${v.map((n, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(n).toFixed(1)}" r="${i === v.length - 1 ? 6 : 4}"><title>${short(list[i].date)}: ${n}</title></circle>`).join('')}
    <text class="end" x="${W - R + 12}" y="${y(v.at(-1)) + 6}">${v.at(-1)}</text><text x="${L}" y="${H - 8}">${short(list[0].date)}</text><text x="${W - R}" y="${H - 8}" text-anchor="end">${short(list.at(-1).date)}</text></svg>`;
}
const checkPics = c => (c?.pics || []).map(p => picURL[p]).filter(Boolean).map(u => `<img src="${esc(u)}" alt="${_('صورة')} ${dateTxt(c.date)}" loading="lazy">`).join('');
function bodyProgress(t, coach) {
  const l = checksOf(t), a = l[0], z = l.at(-1); if (coach && !l.length) return '';
  const parts = Object.keys(SIZES).map(k => [k, l.filter(c => c[k])]).filter(([, x]) => x.length), withPics = l.filter(c => checkPics(c)), p0 = withPics[0], p1 = withPics.at(-1);
  return `<section class="panel body" id="body"><div class="ph2"><h2>${coach ? _('وزن المتدرب') : _('وزنك وقياساتك')}</h2>${z ? `<span class="muted">${_('آخر مرة: {0}', dateTxt(z.date))}</span>` : ''}</div>
    ${z ? `<dl class="cal"><div class="main"><dt>${_('الوزن دلوقتي')}</dt><dd>${kg(z.weight)}</dd></div>${l.length > 1 ? `<div><dt>${_('من {0}', dateTxt(a.date))}</dt><dd>${change(a.weight, z.weight)}</dd></div>` : ''}${parts.map(([k, x]) => `<div><dt>${_(SIZES[k])}</dt><dd>${+x.at(-1)[k]}${_(' سم')}${x.length > 1 ? ` <small>${change(x[0][k], x.at(-1)[k])}</small>` : ''}</dd></div>`).join('')}</dl>${l.length > 1 ? weightLine(l) : ''}` : `<p class="muted">${_('سجل وزنك مرة على الأقل كل أسبوع، والخط هيوضحلك ماشي إزاي. يوم واحد مش مقياس، الوزن بيطلع وينزل طبيعي. لو سجلت أكتر من مرة، متوسط الأسبوع يبقى أدق.')}</p>`}
    ${p1 ? `<div class="ba">${p0 !== p1 ? `<figure><div>${checkPics(p0)}</div><figcaption>${dateTxt(p0.date)}</figcaption></figure>` : ''}<figure><div>${checkPics(p1)}</div><figcaption>${dateTxt(p1.date)}</figcaption></figure></div>` : ''}
    ${coach ? '' : checkForm(t, z)}
    ${l.length > 1 ? `<details><summary>${_('كل المرات اللي فاتت')}</summary><div class="rows">${[...l].reverse().map(c => `<div class="row"><b>${dateTxt(c.date)}</b><span>${[kg(c.weight), ...Object.keys(SIZES).filter(k => c[k]).map(k => `${_(SIZES[k])} ${+c[k]}`)].join(' · ')}</span></div>`).join('')}</div></details>` : ''}</section>`;
}
/* ---------- the last 7 days next to the 7 before them: averages, and how much of the plan was done ---------- */
function weekStats(t, back) {
  const from = ago(6 + back * 7), to = ago(back * 7), inside = d => d >= from && d <= to, cs = checksOf(t).filter(c => inside(c.date)), rs = reports(t).filter(inside).map(d => t.log[d].sent), out = {};
  const avg = l => l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length * 10) / 10 : null, sum = f => rs.reduce((a, r) => a + f(r), 0), pct = (n, all) => all ? Math.round(n / all * 100) : null;
  for (const k of ['weight', ...Object.keys(SIZES)]) out[k] = avg(cs.filter(c => c[k]).map(c => +c[k]));
  out.sent = rs.length || null; out.train = rs.filter(r => r.plan.ex.some(e => r.ex[e.id]?.done) || r.lifts.length).length || null;
  out.ex = pct(sum(r => r.plan.ex.filter(e => r.ex[e.id]?.done).length), sum(r => r.plan.ex.length)); out.food = pct(sum(r => r.plan.meals.filter(m => r.meals[m.id]?.st === 'ok').length), sum(r => r.plan.meals.length));
  out.lift = Math.round(sum(r => r.lifts.reduce((a, x) => a + (unitOf(x.id) === 'reps' ? x.s.reduce((n, s) => n + s.r * s.w, 0) : 0), 0))) || null; return out;
}
function weekCard(t) {
  const a = weekStats(t, 0), b = weekStats(t, 1), cm = _(' سم'), n = v => (+v).toLocaleString('en');
  const list = [['weight', _('متوسط الوزن'), _(' كجم')], ...Object.entries(SIZES).map(([k, l]) => [k, _('متوسط {0}', _(l)), cm]), ['train', _('أيام التمرين'), ''], ['ex', _('تمارين اتعملت'), '%'], ['lift', _('إجمالي الأوزان'), _(' كجم')], ['food', _('وجبات زي النظام'), '%'], ['sent', _('تقارير اتبعتت'), '']].filter(([k]) => a[k] !== null || b[k] !== null);
  if (!list.length) return ''; const cell = (v, u) => v === null ? '<span class="muted">—</span>' : `<bdi>${n(v)}${u}</bdi>`;
  return `<section class="panel week"><h2>${_('ملخص الأسبوع')}</h2><p class="muted">${_('آخر 7 أيام، وجنبهم الـ7 اللي قبلهم.')}</p><table><thead><tr><th></th><th scope="col">${_('آخر 7 أيام')}</th><th scope="col">${_('اللي قبلهم')}</th><th scope="col">${_('الفرق')}</th></tr></thead><tbody>${list.map(([k, l, u]) => `<tr><th scope="row">${l}</th><td><b>${cell(a[k], u)}</b></td><td>${cell(b[k], u)}</td><td>${a[k] === null || b[k] === null ? '<span class="muted">—</span>' : a[k] === b[k] ? _('زي ما هو') : `<bdi dir="ltr">${a[k] > b[k] ? '+' : '−'}${n(Math.abs(Math.round((a[k] - b[k]) * 10) / 10))}${u === '%' ? '%' : ''}</bdi>`}</td></tr>`).join('')}</tbody></table>${a.weight && b.weight && b.weight - a.weight > Math.max(1, b.weight * .01) ? `<p class="warn">${_('الوزن نزل أكتر من كيلو في أسبوع. نص كيلو لـكيلو في الأسبوع أحسن وبيثبت أكتر. أول أسبوع ممكن يكون ميه. لو النزول من غير قصد أو معاه تعب، اكشف عند دكتور.')}</p>` : ''}</section>`;
}
let checkShots = [], checkOpen = false;   // photos chosen but not sent yet
function checkForm(t, z) {
  const now = z?.date === iso() ? z : null;
  if (!checkOpen && !checkDue(t)) return `<div class="acts" style="margin-top:16px"><button class="b" type="button" data-checkopen>${now ? _('عدّل وزن النهارده') : _('سجل وزنك')}</button></div>`;
  return `<form data-f="check" novalidate><h3>${_('سجل وزنك')}</h3><label class="f w"><span>${_('الوزن (كجم)')}</span><input class="in" name="weight" inputmode="decimal" autocomplete="off" value="${now ? +now.weight : ''}"></label>
    <details class="more" ${now && Object.keys(SIZES).some(k => now[k]) ? 'open' : ''}><summary>${_('ضيف قياسات أو صور (اختياري)')}</summary><div class="g4">${Object.entries(SIZES).map(([k, l]) => `<label class="f"><span>${_(l)}${_(' (سم)')}</span><input class="in" name="${k}" inputmode="decimal" autocomplete="off" value="${now?.[k] ? +now[k] : ''}"></label>`).join('')}</div>
      <p class="muted">${_('صورة من قدام وصورة من الجنب بنفس الإضاءة. بتظهر في التطبيق ليك وللكابتن بس.')}</p><div class="thumbs">${checkShots.map((s, i) => `<span><img src="${s.url}" alt="${_('صورة')} ${i + 1}"><button type="button" class="x" data-checkdel="${i}" aria-label="${_('شيل الصورة')}">${X}</button></span>`).join('')}</div>${checkShots.length < 2 ? `<label class="b file">${_('ضيف صورة')}<input type="file" accept="image/*" multiple data-check></label>` : ''}</details>
    <div class="err" role="alert"></div><button class="b p">${_('احفظ')}</button></form>`;
}
/* a line on today's page once a week */
const checkNudge = t => checkDue(t) ? `<section class="panel nudge"><div><b>${t.checks.length ? _('عدى أسبوع على آخر وزن') : _('سجل وزنك أول مرة')}</b><p class="muted">${_('دقيقة واحدة، والكابتن يشوف ماشي إزاي ويظبط برنامجك.')}</p></div><a class="b p" href="#me/log">${_('سجل وزنك')}</a></section>` : '';
/* redraw this box only, and keep what is typed in it */
function drawBody(keep) {
  const s = document.getElementById('body'); if (!s) return; const old = keep && s.querySelector('form') ? Object.fromEntries([...new FormData(s.querySelector('form'))]) : {};
  s.outerHTML = bodyProgress(find(session.id), false); const w = document.querySelector('#app .week'), wk = weekCard(find(session.id)); if (w) w.outerHTML = wk; else document.getElementById('body').insertAdjacentHTML('afterend', wk); const f = document.querySelector('#body form'); if (f && keep) { for (const k in old) if (f.elements[k]) f.elements[k].value = old[k]; f.querySelector('.more').open = true; }
}
app.addEventListener('click', ev => {
  if (ev.target.closest('[data-checkopen]')) { checkOpen = true; drawBody(); return document.querySelector('#body [name=weight]').focus(); }
  const b = ev.target.closest('[data-checkdel]'); if (b) { URL.revokeObjectURL(checkShots.splice(+b.dataset.checkdel, 1)[0].url); drawBody(true); }
});
app.addEventListener('change', ev => { const el = ev.target; if (!('check' in el.dataset)) return;
  checkShots.push(...[...el.files].filter(f => f.type.startsWith('image/')).slice(0, 2 - checkShots.length).map(f => ({ f, url: URL.createObjectURL(f) }))); drawBody(true); });
app.addEventListener('submit', ev => {
  const f = ev.target; if (f.dataset.f !== 'check') return; ev.preventDefault();
  const t = find(session.id), err = f.querySelector('.err'), num = (k, a, b) => { const s = digits(f.elements[k].value).trim(); if (!s) return null; const n = Math.round(parseFloat(s) * 10) / 10; return n >= a && n <= b ? n : NaN; };
  const row = { trainee_id: t.id, date: iso(), weight: num('weight', 20, 350) }; err.textContent = '';
  if (!row.weight) { err.textContent = _('اكتب الوزن بالكيلو، زي 80.'); return f.weight.focus(); }
  for (const k in SIZES) { row[k] = num(k, k === 'arm' ? 10 : 20, k === 'arm' ? 100 : 300); if (Number.isNaN(row[k])) { err.textContent = _('راجع قياس {0}. اكتبه بالسنتيمتر.', _(SIZES[k])); f.querySelector('.more').open = true; return f.elements[k].focus(); } }
  const old = t.checks.find(c => c.date === row.date);
  working(f.querySelector('.p'), async () => {
    try {
      row.pics = checkShots.length ? await Promise.all(checkShots.map(async s => addPic(t, row.date, await shrink(s.f)))) : old?.pics || [];
      const [c] = await write(() => sb.from('checkins').upsert(row).select());
      if (checkShots.length && old?.pics.length) dropPics(old.pics);
      t.checks = [...t.checks.filter(x => x.date !== c.date), c]; t.weight = c.weight; checkShots.forEach(s => URL.revokeObjectURL(s.url)); checkShots = []; checkOpen = false; drawBody(); toastMsg(_('اتسجل ووصل للكابتن.'));
    } catch (e) { console.warn(e); err.textContent = why(e); }
  });
});

/* =====================================================================
   WORKOUT LOG: writes down sets (reps and weight) on each exercise card of
   the library. Kept in the day's report as
   lifts = [{ id: drawing, n: English name, a: Arabic name, k: tool, s: [{ r, w }] }]
   so it reaches the coach when the trainee sends the day.
   ===================================================================== */
const liftIn = {};   // what is in the two boxes of each exercise
const canLift = () => session.role === 'trainee' && HOME === 'me' && !!find(session.id);
const liftNum = (s, top) => { const n = parseFloat(digits(s).replace(/[^\d.]/g, '')); return n >= 0 && n <= top ? String(Math.round(n * 100) / 100) : ''; };
const liftSet = x => `${esc(x.r)}${_(' عدة')}${+x.w ? ` × ${esc(x.w)}${_(' كجم')}` : ''}`;
const liftName = x => EN || !x.a ? esc(x.n) : `${esc(x.a)} <small lang="en" dir="ltr">${esc(x.n)}</small>`;
const liftSum = ls => _('{0} · {1}', nEx(ls.length), nSets(ls.reduce((n, x) => n + x.s.length, 0)));
const nSets = n => EN ? many(n, 'set') : cnt(n, _('مجموعة واحدة'), _('مجموعتين'), _('مجموعات'), _('مجموعة'));
/* earlier days this exercise was written down, newest first */
const liftPast = (t, id) => Object.keys(t.log).filter(d => d < liftDay()).sort().reverse().map(d => [d, (t.log[d].lifts || []).find(x => x.id === id)]).filter(x => x[1]);

function liftForm(id) {
  if (!canLift()) return '';
  const t = find(session.id), now = getLog(t, liftDay()).lifts.find(x => x.id === id), past = liftPast(t, id), last = past[0]?.[1];
  const seed = now?.s.at(-1) || last?.s[0] || { r: '12', w: '' }, v = liftIn[id] ||= { r: seed.r, w: seed.w };
  const best = Math.max(0, ...past.flatMap(([, x]) => x.s.map(s => +s.w || 0)));
  const step = (k, label, by, mode) => `<div class="lfn"><label for="lf${k}${id}">${label}</label><div><button type="button" data-lf="-${by}" data-k2="${k}" aria-label="${_('قلل')} ${label}">−</button><input id="lf${k}${id}" data-li="${k}" inputmode="${mode}" autocomplete="off" maxlength="6" value="${esc(v[k])}" placeholder="${k === 'w' ? '0' : ''}"><button type="button" data-lf="${by}" data-k2="${k}" aria-label="${_('زود')} ${label}">+</button></div></div>`;
  return `<div class="lf" data-lift="${id}"><div class="lfh"><h5>${_('سجل تمرينك')}</h5>${last ? `<p>${_('آخر مرة ({0}):', dateTxt(past[0][0]))} ${last.s.map(liftSet).join(EN ? ', ' : '، ')}${best ? ` · ${_('أعلى وزن:')} <b>${best}${_(' كجم')}</b>` : ''}</p>` : ''}</div>
    ${now ? `<ol class="lfs">${now.s.map((s, i) => `<li><span>${_('مجموعة {0}', i + 1)}</span><b>${liftSet(s)}</b><button type="button" data-lfdel="${i}" aria-label="${_('امسح مجموعة {0}', i + 1)}">${X}</button></li>`).join('')}</ol>` : ''}
    <div class="lfr">${step('r', _('عدات'), 1, 'numeric')}${step('w', _('الوزن (كجم)'), 2.5, 'decimal')}<button type="button" class="lfgo" data-lfadd>${_('سجل المجموعة {0}', (now?.s.length || 0) + 1)}</button></div><p class="lfe" role="alert"></p>
    ${past.length > 1 ? `<details><summary>${_('كل المرات اللي فاتت')}</summary><ul>${past.slice(0, 12).map(([d, x]) => `<li><span>${dateTxt(d)}</span><b>${x.s.map(liftSet).join(EN ? ', ' : '، ')}</b></li>`).join('')}</ul></details>` : ''}</div>`;
}
/* the line on top of the library: what is written down today */
function liftTop() {
  if (!canLift()) return '';
  const l = getLog(find(session.id), iso()), waits = canon(l.lifts) !== canon(l.sent?.lifts || []);
  if (!l.lifts.length) return `<p>${_('سجل كل مجموعة وإنت بتتمرن: اختار التمرين ونوعه، واكتب العدات والوزن.')}</p>`;
  return `<div><b>${_('تمرين النهارده')}: ${liftSum(l.lifts)}</b><p>${waits ? _('اتحفظ عندك. ابعته للكابتن لما تخلص.') : _('وصل للكابتن.')}</p></div>${waits ? `<a href="#me">${_('راجع وابعت للكابتن')}</a>` : ''}`;
}
/* ---------- today's page: the list, and a box to choose an exercise and write it down ---------- */
let liftPick = '', liftNow = '';   // exercise family and drawing chosen in the box
const liftDay = () => location.hash.startsWith('#me/moves') ? iso() : ago(back);   // the library is always today; today's page can also show yesterday
const families = () => MOVES.flatMap(m => m.g.map((g, i) => ({ m, g, key: m.k + i })));
const setsBox = x => `<ol class="sets">${x.s.map(s => `<li>${liftSet(s)}</li>`).join('')}</ol>`;
const liftTotal = x => { const kg = Math.round(x.s.reduce((n, s) => n + s.r * s.w, 0)); return nSets(x.s.length) + (kg ? ` · ${_('إجمالي {0} كجم', kg.toLocaleString('en'))}` : ''); };
function liftList(l, pv) {
  if (!l.lifts.length && pv) return '';
  const f = !pv && families().find(x => x.key === liftPick), list = l.lifts.filter(x => !f || x.id !== liftNow);
  return `<div class="lfday"><h3>${_('التمارين اللي سجلتها')}${l.lifts.length ? ` <small>${liftSum(l.lifts)}</small>` : ''}</h3>
    ${list.map(x => `<div class="lfi"><div><b>${liftName(x)}</b>${setsBox(x)}</div>${pv ? '' : `<div class="lfb"><button class="b" type="button" data-lfopen="${esc(x.id)}">${_('عدّل أو زود مجموعة')}</button><button class="x" type="button" data-lfoff="${esc(x.id)}" aria-label="${_('امسح')} ${esc(x.n)}">${X}</button></div>`}</div>`).join('')}
    ${pv ? '' : `<div class="lfpick moves"><label class="f"><span>${l.lifts.length ? _('سجل تمرين تاني') : _('سجل تمرين')}</span><select class="in" data-lfsel data-k="lfsel"><option value="">${_('اختار التمرين')}</option>${MOVES.map(m => `<optgroup label="${inLang(m)}">${m.g.map((g, i) => `<option value="${m.k + i}" ${liftPick === m.k + i ? 'selected' : ''}>${EN ? g.en : `${g.ar} (${g.en})`}</option>`).join('')}</optgroup>`).join('')}</select></label>
      ${f ? `<div class="mvt" role="group" aria-label="${_('اختار الأداة')}">${f.g.v.map(v => `<button type="button" data-lftype="${v.id}" data-k="lt${v.id}" aria-pressed="${v.id === liftNow}">${TOOLS[v.tool][EN ? 1 : 0]}<small lang="en" dir="ltr">${v.name}</small></button>`).join('')}</div>${liftForm(liftNow)}` : `<a class="b t" href="#me/moves">${_('شوف التمارين بالرسومات')}</a>`}</div>`}</div>`;
}
/* ---------- reports ---------- */
const liftRows = r => r.lifts?.length ? `<section class="lfrep"><h3>${_('التمارين اللي اتسجلت')} <small>${liftSum(r.lifts)}</small></h3><div>${r.lifts.map(x => `<article><b>${liftName(x)}</b><p>${liftTotal(x)}</p>${setsBox(x)}</article>`).join('')}</div></section>` : '';
/* written down but not sent yet: shown on top of the trainee's reports */
const liftWaiting = t => [0, 1].map(n => { const d = ago(n), l = getLog(t, d); if (!l.lifts.length || canon(l.lifts) === canon(l.sent?.lifts || [])) return '';
  return `<section class="panel lfwait"><div class="ph2"><div><h2>${_('تمرين {0}', dateTxt(d))}</h2><p class="muted">${_('اتحفظ، ولسه موصلش للكابتن.')}</p></div><button class="b p" type="button" data-lfsend="${n}">${_('راجع وابعت للكابتن')}</button></div>${liftRows(l)}</section>`; }).join('');
/* first weight, last weight and best weight of each exercise. The coach's copy counts only what was sent. */
function liftProgress(t, sentOnly) {
  const all = {};
  for (const d of Object.keys(t.log).sort()) for (const x of (sentOnly ? t.log[d].sent?.lifts : t.log[d].lifts) || []) { const kg = Math.max(...x.s.map(s => +s.w || 0)), reps = Math.max(...x.s.map(s => +s.r || 0)); (all[x.id] ||= { x, days: [] }).days.push({ d, kg, reps }); }
  const list = Object.values(all).sort((a, b) => b.days.at(-1).d.localeCompare(a.days.at(-1).d)); if (!list.length) return '';
  const row = ({ x, days }) => { const a = days[0], z = days.at(-1), kg = Math.max(...days.map(d => d.kg)), k = kg ? 'kg' : 'reps', unit = kg ? _(' كجم') : _(' عدة'), up = Math.round((z[k] - a[k]) * 100) / 100;
    return `<li><b>${liftName(x)}</b><span>${_('أعلى رقم')}: <strong>${kg || Math.max(...days.map(d => d.reps))}${unit}</strong></span><span>${dateTxt(z.d)}: ${z[k]}${unit}</span><span class="${up > 0 ? 'up' : ''}">${days.length < 2 ? _('أول مرة') : up > 0 ? _('زاد {0} من أول مرة', up + unit) : up < 0 ? _('قل {0} عن أول مرة', -up + unit) : _('زي أول مرة')}</span></li>`; };
  return `<section class="panel lfprog"><h2>${sentOnly ? _('تقدم المتدرب في التمارين') : _('تقدمك في التمارين')}</h2><ul>${list.slice(0, 6).map(row).join('')}</ul>${list.length > 6 ? `<details><summary>${_('شوف الباقي ({0})', list.length - 6)}</summary><ul>${list.slice(6).map(row).join('')}</ul></details>` : ''}</section>`;
}

app.addEventListener('input', e => { const k = e.target.dataset.li; if (k) liftIn[e.target.closest('[data-lift]').dataset.lift][k] = e.target.value; });
app.addEventListener('change', e => { if (!('lfsel' in e.target.dataset)) return; liftPick = e.target.value; liftNow = families().find(f => f.key === liftPick)?.g.v[0].id || ''; again('lfsel'); });
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.li) { e.preventDefault(); e.target.closest('[data-lift]').querySelector('[data-lfadd]').click(); } });
app.addEventListener('click', e => {
  const b = e.target.closest('[data-lf],[data-lfadd],[data-lfdel],[data-lfoff],[data-lfopen],[data-lftype],[data-lfsend]'); if (!b) return;
  if (b.dataset.lfsend) { back = +b.dataset.lfsend; return go('#me'); }
  if (b.dataset.lftype) { liftNow = b.dataset.lftype; return again('lt' + liftNow); }
  if (b.dataset.lfopen) { liftNow = b.dataset.lfopen; liftPick = families().find(f => f.g.v.some(v => v.id === liftNow))?.key || ''; again(); app.querySelector('.lfpick').scrollIntoView({ block: 'center' }); return app.querySelector('[data-lfadd]')?.focus({ preventScroll: true }); }
  const t = find(session.id), d = liftDay(), l = t.log[d] = getLog(t, d);
  if ('lfoff' in b.dataset) {
    const was = l.lifts, save = v => { t.log[d] = { ...getLog(t, d), lifts: v }; saveDraft(t, d, drafted); if (location.hash === '#me') again(); };
    save(was.filter(x => x.id !== b.dataset.lfoff)); return toast(_('اتمسح التمرين'), () => save(was));
  }
  const box = b.closest('[data-lift]'), id = box.dataset.lift, v = liftIn[id];
  if ('lf' in b.dataset) {   // the - and + buttons
    const k = b.dataset.k2, n = Math.max(k === 'r' ? 1 : 0, Math.min(k === 'r' ? 200 : 1000, (parseFloat(digits(v[k])) || 0) + +b.dataset.lf)); v[k] = String(n); box.querySelector(`[data-li=${k}]`).value = v[k]; return;
  }
  const draw = sel => { if (!location.hash.startsWith('#me/moves')) { again(); return app.querySelector(`[data-lift="${id}"] ${sel}`)?.focus({ preventScroll: true }); }
    box.outerHTML = liftForm(id); movesNode.querySelector('.lft').innerHTML = liftTop(); app.querySelector(`[data-lift="${id}"] ${sel}`)?.focus({ preventScroll: true }); };
  if ('lfdel' in b.dataset) {
    l.lifts = l.lifts.map(x => x.id === id ? { ...x, s: x.s.filter((s, i) => i !== +b.dataset.lfdel) } : x).filter(x => x.s.length);
    saveDraft(t, d, drafted); return draw('[data-lfadd]');
  }
  const r = liftNum(v.r, 200), w = v.w.trim() ? liftNum(v.w, 1000) : '0', err = box.querySelector('.lfe'), old = l.lifts.find(x => x.id === id);
  if (!+r || !Number.isInteger(+r)) { err.textContent = _('اكتب عملت كام عدة، من 1 لـ 200.'); return box.querySelector('[data-li=r]').focus(); }
  if (w === '') { err.textContent = _('اكتب الوزن بالكيلو، من 0 لـ 1000.'); return box.querySelector('[data-li=w]').focus(); }
  if (old?.s.length >= 20) return err.textContent = _('آخرك 20 مجموعة للتمرين في اليوم.');
  const past = Math.max(0, ...liftPast(t, id).flatMap(([, x]) => x.s.map(s => +s.w || 0))), today = Math.max(0, ...(old?.s || []).map(s => +s.w || 0));
  const f = MOVES.flatMap(m => m.g).find(g => g.v.some(x => x.id === id)), m = f.v.find(x => x.id === id);
  l.lifts = old ? l.lifts.map(x => x === old ? { ...x, s: [...x.s, { r, w }] } : x) : [...l.lifts, { id, n: m.name, a: f.ar, k: m.tool, s: [{ r, w }] }];
  v.r = r; v.w = w === '0' ? '' : w; saveDraft(t, d, drafted); draw('[data-lfadd]');
  if (past && +w > past && +w > today) toastMsg(_('رقم جديد ليك: {0} كجم!', w));
});

/* =====================================================================
   WORKOUT LOG: writes down sets (reps and weight) on each exercise card of
   the library. Kept in the day's report as
   lifts = [{ id: drawing, n: English name, a: Arabic name, k: tool, s: [{ r, w }] }]
   so it reaches the coach when the trainee sends the day.
   ===================================================================== */
const liftIn = {};   // what is in the two boxes of each exercise
const canLift = () => session.role === 'trainee' && HOME === 'me' && !!find(session.id);
const liftNum = (s, top) => { const n = parseFloat(digits(s).replace(/[^\d.]/g, '')); return n >= 0 && n <= top ? String(Math.round(n * 100) / 100) : ''; };
const unitTxt = id => ({ min: _(' دقيقة'), sec: _(' ثانية'), reps: _(' عدة') })[unitOf(id)];
const liftSet = (x, id) => `${esc(x.r)}${unitTxt(id)}${+x.w ? ` × ${esc(x.w)}${_(' كجم')}` : ''}`;
/* The coach's exercise and the log share one key: the library id, or the name when the coach typed it himself. */
const lid = e => MOVE[e.v] ? e.v : 'x:' + e.n.trim();
const planLift = (ls, e) => (ls || []).find(x => x.id === lid(e));
const extraLifts = (ls, ex) => (ls || []).filter(x => !ex.some(e => lid(e) === x.id));
const thumb = id => MOVE[id] ? drawn(id) ? `<img class="th" src="assets/moves/${id}.svg#s" alt="" loading="lazy" width="52" height="52">` : `<span class="th" aria-hidden="true">${TOOLS[MOVE[id].tool][EN ? 1 : 0]}</span>` : '';
const exName = e => { const m = MOVE[e.v]; return m ? `<b lang="en" dir="ltr">${esc(e.n)}</b><small>${EN ? TOOLS[m.tool][1] : `${m.ar} · ${TOOLS[m.tool][0]}`}</small>` : `<b>${esc(e.n)}</b>`; };
/* the coach's exercises tick themselves from what was written down */
function syncPlan(t, d, l, gone) {
  for (const e of planOf(t, d).ex) { const x = planLift(l.lifts, e);
    if (x) l.ex[e.id] = { done: true, s: String(x.s.length), r: [...new Set(x.s.map(s => s.r))].length === 1 ? x.s[0].r : x.s.map(s => s.r).join(EN ? ', ' : '، '), w: String(Math.max(...x.s.map(s => +s.w || 0)) || '') };
    else if (gone === lid(e)) delete l.ex[e.id]; }
}
const liftName = x => EN || !x.a ? esc(x.n) : `${esc(x.a)} <small lang="en" dir="ltr">${esc(x.n)}</small>`;
const liftSum = ls => _('{0} · {1}', nEx(ls.length), nSets(ls.reduce((n, x) => n + x.s.length, 0)));
const nSets = n => EN ? many(n, 'set') : cnt(n, _('مجموعة واحدة'), _('مجموعتين'), _('مجموعات'), _('مجموعة'));
/* earlier days this exercise was written down, newest first */
const liftPast = (t, id) => Object.keys(t.log).filter(d => d < liftDay()).sort().reverse().map(d => [d, (t.log[d].lifts || []).find(x => x.id === id)]).filter(x => x[1]);

function liftForm(id, start) {
  if (!canLift()) return '';
  const t = find(session.id), now = getLog(t, liftDay()).lifts.find(x => x.id === id), past = liftPast(t, id), last = past[0]?.[1];
  const seed = now?.s.at(-1) || last?.s[0] || start || { r: { min: '20', sec: '30', reps: '12' }[unitOf(id)], w: '' }, v = liftIn[id] ||= { r: seed.r, w: seed.w };
  const best = Math.max(0, ...past.flatMap(([, x]) => x.s.map(s => +s.w || 0)));
  const kind = unitOf(id), step = (k, label, by, mode) => `<div class="lfn"><label for="lf${k}${esc(id)}">${label}</label><div><button type="button" data-lf="-${by}" data-k2="${k}" aria-label="${_('قلل')} ${label}">−</button><input id="lf${k}${esc(id)}" data-li="${k}" inputmode="${mode}" autocomplete="off" maxlength="6" value="${esc(v[k])}" placeholder="${k === 'w' ? '0' : ''}"><button type="button" data-lf="${by}" data-k2="${k}" aria-label="${_('زود')} ${label}">+</button></div></div>`;
  return `<div class="lf" data-lift="${esc(id)}"><div class="lfh"><h5>${_('سجل تمرينك')}</h5>${last ? `<p>${_('آخر مرة ({0}):', dateTxt(past[0][0]))} ${last.s.map(s => liftSet(s, id)).join(EN ? ', ' : '، ')}${best ? ` · ${_('أعلى وزن:')} <b>${best}${_(' كجم')}</b>` : ''}</p>` : ''}</div>
    ${now ? `<ol class="lfs">${now.s.map((s, i) => `<li><span>${_('مجموعة {0}', i + 1)}</span><b>${liftSet(s, id)}</b><button type="button" data-lfdel="${i}" aria-label="${_('امسح مجموعة {0}', i + 1)}">${X}</button></li>`).join('')}</ol>` : ''}
    <div class="lfr">${step('r', { min: _('دقايق'), sec: _('ثواني'), reps: _('عدات') }[kind], kind === 'reps' ? 1 : 5, 'numeric')}${kind === 'min' ? '' : step('w', _('الوزن (كجم)'), 2.5, 'decimal')}<button type="button" class="lfgo" data-lfadd>${_('سجل المجموعة {0}', (now?.s.length || 0) + 1)}</button></div><p class="lfe" role="alert"></p>${restOff() ? `<button class="b t" type="button" data-reston>${_('شغّل عداد الراحة')}</button>` : ''}
    ${past.length > 1 ? `<details><summary>${_('كل المرات اللي فاتت')}</summary><ul>${past.slice(0, 12).map(([d, x]) => `<li><span>${dateTxt(d)}</span><b>${x.s.map(s => liftSet(s, x.id)).join(EN ? ', ' : '، ')}</b></li>`).join('')}</ul></details>` : ''}</div>`;
}
/* the line on top of the library: what is written down today */
function liftTop() {
  if (!canLift()) return '';
  const l = getLog(find(session.id), iso()), waits = canon(l.lifts) !== canon(l.sent?.lifts || []);
  if (!l.lifts.length) return `<p>${_('سجل كل مجموعة وإنت بتتمرن: اختار التمرين ونوعه، واكتب العدات والوزن.')}</p>`;
  return `<div><b>${_('تمرين النهارده')}: ${liftSum(l.lifts)}</b><p>${waits ? _('اتحفظ عندك. ابعته للكابتن لما تخلص.') : _('وصل للكابتن.')}</p></div>${waits ? `<a href="#me">${_('راجع وابعت للكابتن')}</a>` : ''}`;
}
/* ---------- today's page: what was written down beside the coach's exercises ---------- */
let exOpen = null;   // the coach's exercise whose box is open
const liftDay = () => location.hash.startsWith('#me/moves') ? iso() : ago(back);   // the library is always today; today's page can also show yesterday
const setsBox = x => `<ol class="sets">${x.s.map(s => `<li>${liftSet(s, x.id)}</li>`).join('')}</ol>`;
const liftTotal = x => { const kg = unitOf(x.id) === 'min' ? 0 : Math.round(x.s.reduce((n, s) => n + s.r * s.w, 0)); return nSets(x.s.length) + (kg ? ` · ${_('إجمالي {0} كجم', kg.toLocaleString('en'))}` : ''); };
function planRow(t, e, l, pv, d) {
  const id = lid(e), x = planLift(l.lifts, e), done = l.ex[e.id]?.done, open = !pv && exOpen === e.id, w = l.ex[e.id]?.w || lastW(t, e.n, d);
  return `<div class="did ${open ? 'open' : ''}" data-e="${e.id}"><label class="chk"><input type="checkbox" data-c="ex" data-k="e${e.id}" ${done ? 'checked' : ''}><div class="exn">${thumb(e.v)}<div>${exName(e)}</div></div><span class="n">${setTxt(e)}</span></label>
    ${x && !open ? setsBox(x) : ''}${pv ? '' : `<div class="exb"><button class="b ${x || open ? '' : 'p'}" type="button" data-exopen="${e.id}" data-k="o${e.id}" aria-expanded="${open}">${open ? _('اقفل') : x ? _('عدّل أو زود مجموعة') : _('سجل عداتك ووزنك')}</button>${MOVE[e.v] ? `<button class="b t" type="button" data-lfopen="${e.v}">${_('طريقة التمرين')}</button>` : ''}</div>`}
    ${open ? liftForm(id, { r: digits(e.r).match(/\d+/)?.[0] || '12', w: String(w || '') }) : ''}</div>`;
}
function liftList(l, pv, plan) {
  const list = extraLifts(l.lifts, plan.ex); if (!list.length && (pv || back)) return '';
  return `<div class="lfday"><h3>${_('تمارين زيادة من المكتبة')}</h3>${list.map(x => `<div class="lfi"><div><b>${liftName(x)}</b>${setsBox(x)}</div>${pv ? '' : `<div class="lfb">${MOVE[x.id] && !back ? `<button class="b" type="button" data-lfopen="${esc(x.id)}">${_('عدّل أو زود مجموعة')}</button>` : ''}<button class="x" type="button" data-lfoff="${esc(x.id)}" aria-label="${_('امسح')} ${esc(x.n)}">${X}</button></div>`}</div>`).join('')}
    ${pv || back ? '' : `<a class="b" href="#me/moves">${_('افتح مكتبة التمارين')}</a>`}</div>`;
}
/* ---------- reports ---------- */
const liftRows = r => { const ls = r.plan ? extraLifts(r.lifts, r.plan.ex) : r.lifts; return ls?.length ? `<section class="lfrep"><h3>${r.plan ? _('تمارين زيادة من المكتبة') : _('التمارين اللي اتسجلت')} <small>${liftSum(ls)}</small></h3><div>${ls.map(x => `<article><b>${liftName(x)}</b><p>${liftTotal(x)}</p>${setsBox(x)}</article>`).join('')}</div></section>` : ''; };
/* written down but not sent yet: shown on top of the trainee's reports */
const liftWaiting = t => [0, 1].map(n => { const d = ago(n), l = getLog(t, d); if (!l.lifts.length || canon(l.lifts) === canon(l.sent?.lifts || [])) return '';
  return `<section class="panel lfwait"><div class="ph2"><div><h2>${_('تمرين {0}', dateTxt(d))}</h2><p class="muted">${_('اتحفظ، ولسه موصلش للكابتن.')}</p></div><button class="b p" type="button" data-lfsend="${n}">${_('راجع وابعت للكابتن')}</button></div>${liftRows(l)}</section>`; }).join('');
/* first weight, last weight and best weight of each exercise. The coach's copy counts only what was sent. */
function liftProgress(t, sentOnly) {
  const all = {};
  for (const d of Object.keys(t.log).sort()) for (const x of (sentOnly ? t.log[d].sent?.lifts : t.log[d].lifts) || []) { const kg = Math.max(...x.s.map(s => +s.w || 0)), reps = Math.max(...x.s.map(s => +s.r || 0)); (all[x.id] ||= { x, days: [] }).days.push({ d, kg, reps }); }
  const list = Object.values(all).sort((a, b) => b.days.at(-1).d.localeCompare(a.days.at(-1).d)); if (!list.length) return '';
  const row = ({ x, days }) => { const a = days[0], z = days.at(-1), kg = Math.max(...days.map(d => d.kg)), k = kg ? 'kg' : 'reps', unit = kg ? _(' كجم') : unitTxt(x.id), up = Math.round((z[k] - a[k]) * 100) / 100;
    return `<li><b>${liftName(x)}</b><span>${_('أعلى رقم')}: <strong>${kg || Math.max(...days.map(d => d.reps))}${unit}</strong></span><span>${dateTxt(z.d)}: ${z[k]}${unit}</span><span class="${up > 0 ? 'up' : ''}">${days.length < 2 ? _('أول مرة') : up > 0 ? _('زاد {0} من أول مرة', up + unit) : up < 0 ? _('قل {0} عن أول مرة', -up + unit) : _('زي أول مرة')}</span></li>`; };
  return `<section class="panel lfprog"><h2>${sentOnly ? _('تقدم المتدرب في التمارين') : _('تقدمك في التمارين')}</h2><ul>${list.slice(0, 6).map(row).join('')}</ul>${list.length > 6 ? `<details><summary>${_('شوف الباقي ({0})', list.length - 6)}</summary><ul>${list.slice(6).map(row).join('')}</ul></details>` : ''}</section>`;
}

app.addEventListener('click', e => { const b = e.target.closest('[data-reston]'); if (b) { restOn(); b.remove(); toastMsg(_('العداد هيشتغل لوحده بعد كل مجموعة تسجلها.')); } });
app.addEventListener('input', e => { const k = e.target.dataset.li; if (k) liftIn[e.target.closest('[data-lift]').dataset.lift][k] = e.target.value; });
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.li) { e.preventDefault(); e.target.closest('[data-lift]').querySelector('[data-lfadd]').click(); } });
app.addEventListener('click', e => {
  const b = e.target.closest('[data-lf],[data-lfadd],[data-lfdel],[data-lfoff],[data-lfopen],[data-exopen],[data-lfsend]'); if (!b) return;
  if (b.dataset.lfsend) { back = +b.dataset.lfsend; return go('#me'); }
  if (b.dataset.lfopen) return openMove(b.dataset.lfopen);
  if (b.dataset.exopen) { exOpen = exOpen === b.dataset.exopen ? null : b.dataset.exopen; return again('o' + b.dataset.exopen); }
  const t = find(session.id), d = liftDay(), l = t.log[d] = getLog(t, d);
  if ('lfoff' in b.dataset) {
    const was = l.lifts, save = v => { t.log[d] = { ...getLog(t, d), lifts: v }; saveDraft(t, d, drafted); if (location.hash === '#me') again(); };
    save(was.filter(x => x.id !== b.dataset.lfoff)); return toast(_('اتمسح التمرين'), () => save(was));
  }
  const box = b.closest('[data-lift]'), id = box.dataset.lift, v = liftIn[id];
  if ('lf' in b.dataset) {   // the - and + buttons
    const k = b.dataset.k2, n = Math.max(k === 'r' ? 1 : 0, Math.min(k === 'r' ? 200 : 1000, (parseFloat(digits(v[k])) || 0) + +b.dataset.lf)); v[k] = String(n); box.querySelector(`[data-li=${k}]`).value = v[k]; return;
  }
  const draw = sel => { if (!location.hash.startsWith('#me/moves')) { again(); return app.querySelector(`[data-lift="${CSS.escape(id)}"] ${sel}`)?.focus({ preventScroll: true }); }
    box.outerHTML = liftForm(id); movesNode.querySelector('.lft').innerHTML = liftTop(); app.querySelector(`[data-lift="${CSS.escape(id)}"] ${sel}`)?.focus({ preventScroll: true }); };
  if ('lfdel' in b.dataset) {
    l.lifts = l.lifts.map(x => x.id === id ? { ...x, s: x.s.filter((s, i) => i !== +b.dataset.lfdel) } : x).filter(x => x.s.length);
    if (!l.lifts.some(x => x.id === id)) delete liftIn[id]; syncPlan(t, d, l, id); saveDraft(t, d, drafted); return draw('[data-lfadd]');
  }
  const r = liftNum(v.r, 200), w = v.w.trim() ? liftNum(v.w, 1000) : '0', err = box.querySelector('.lfe'), old = l.lifts.find(x => x.id === id);
  if (!+r || !Number.isInteger(+r)) { err.textContent = _('اكتب رقم من 1 لـ 200.'); return box.querySelector('[data-li=r]').focus(); }
  if (w === '') { err.textContent = _('اكتب الوزن بالكيلو، من 0 لـ 1000.'); return box.querySelector('[data-li=w]').focus(); }
  if (old?.s.length >= 20) return err.textContent = _('آخرك 20 مجموعة للتمرين في اليوم.');
  const past = Math.max(0, ...liftPast(t, id).flatMap(([, x]) => x.s.map(s => +s.w || 0))), today = Math.max(0, ...(old?.s || []).map(s => +s.w || 0));
  const m = MOVE[id] || { name: id.slice(2), ar: '', tool: '' };
  l.lifts = old ? l.lifts.map(x => x === old ? { ...x, s: [...x.s, { r, w }] } : x) : [...l.lifts, { id, n: m.name, a: m.ar, k: m.tool, s: [{ r, w }] }];
  v.r = r; v.w = w === '0' ? '' : w; syncPlan(t, d, l); saveDraft(t, d, drafted); if (unitOf(id) !== 'min') restStart(); draw('[data-lfadd]');
  if (past && +w > past && +w > today) toastMsg(_('رقم جديد ليك: {0} كجم!', w));
});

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
const liftPast = (t, id) => Object.keys(t.log).filter(d => d < iso()).sort().reverse().map(d => [d, (t.log[d].lifts || []).find(x => x.id === id)]).filter(x => x[1]);

function liftForm(id) {
  if (!canLift()) return '';
  const t = find(session.id), now = getLog(t, iso()).lifts.find(x => x.id === id), past = liftPast(t, id), last = past[0]?.[1];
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
/* the same list in today's page */
function liftList(l, pv) {
  if (!l.lifts.length && pv) return '';
  return `<div class="lfday"><h3>${_('التمارين اللي سجلتها')}</h3>${l.lifts.map(x => `<div data-day="${esc(x.id)}"><b>${liftName(x)}</b><p>${x.s.map(liftSet).join(EN ? ', ' : '، ')}</p>${pv ? '' : `<button class="x" type="button" data-lfoff="${esc(x.id)}" aria-label="${_('امسح')} ${esc(x.n)}">${X}</button>`}</div>`).join('')}
    ${pv || back ? '' : `<a class="b" href="#me/moves">${l.lifts.length ? _('سجل تمرين تاني') : _('سجل تمرين')}</a>`}</div>`;
}
/* rows for the sent report, and for the PDF */
const liftRows = r => (r.lifts || []).map(x => `<li class="ok"><b>${liftName(x)}</b><p>${x.s.map(liftSet).join(EN ? ', ' : '، ')}</p></li>`).join('');

app.addEventListener('input', e => { const k = e.target.dataset.li; if (k) liftIn[e.target.closest('[data-lift]').dataset.lift][k] = e.target.value; });
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.li) { e.preventDefault(); e.target.closest('[data-lift]').querySelector('[data-lfadd]').click(); } });
app.addEventListener('click', e => {
  const b = e.target.closest('[data-lf],[data-lfadd],[data-lfdel],[data-lfoff]'); if (!b) return;
  const t = find(session.id), d = 'lfoff' in b.dataset ? ago(back) : iso(), l = t.log[d] = getLog(t, d);
  if ('lfoff' in b.dataset) {
    const was = l.lifts, save = v => { t.log[d] = { ...getLog(t, d), lifts: v }; saveDraft(t, d, drafted); if (location.hash === '#me') again(); };
    save(was.filter(x => x.id !== b.dataset.lfoff)); return toast(_('اتمسح التمرين'), () => save(was));
  }
  const box = b.closest('[data-lift]'), id = box.dataset.lift, v = liftIn[id];
  if ('lf' in b.dataset) {   // the - and + buttons
    const k = b.dataset.k2, n = Math.max(k === 'r' ? 1 : 0, Math.min(k === 'r' ? 200 : 1000, (parseFloat(digits(v[k])) || 0) + +b.dataset.lf)); v[k] = String(n); box.querySelector(`[data-li=${k}]`).value = v[k]; return;
  }
  const draw = sel => { box.outerHTML = liftForm(id); movesNode.querySelector('.lft').innerHTML = liftTop(); app.querySelector(`[data-lift="${id}"] ${sel}`)?.focus({ preventScroll: true }); };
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

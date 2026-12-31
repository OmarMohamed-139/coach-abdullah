/* =====================================================================
   SHARED by all dashboard pages: moving between pages, header, toast,
   and the report card that both the coach and the trainee see.
   ===================================================================== */
const app = document.getElementById('app'), BOOT = app.innerHTML;   // BOOT: the loading screen, written in each page so it shows before any script runs
const X = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg>';
const langBtn = `<button class="b lang" data-a="lang" lang="${EN ? 'ar' : 'en'}" aria-label="${EN ? _('العربية') : 'English'}">${EN ? _('ع') : 'EN'}</button>`;
const eye = `<button class="eye" type="button" data-a="eye">${_('إظهار')}</button>`;   // shows or hides the password beside it
const LOGO = '<a class="logo" href="index.html">Coach<span>Abdullah</span></a>';

/* ---------- pages ----------
   Each file registers its screens in `pages`. The part after # picks the
   screen, e.g. coach.html#trainees/ID/plan */
const pages = {};
const FILE = { login: 'login.html', join: 'join.html', coach: 'coach.html', trainees: 'coach.html', chats: 'coach.html', plans: 'coach.html', add: 'coach.html', view: 'coach.html', me: 'trainee.html' };
if (window.PREVIEW) Object.assign(FILE, { login: 'index.html', coach: 'preview-coach.html', trainees: 'preview-coach.html', chats: 'preview-coach.html', plans: 'preview-coach.html', add: 'preview-coach.html', view: 'preview-coach.html', me: 'preview-trainee.html' });
const HOME = document.body.dataset.page;
async function go(h, replace) {
  const file = FILE[h.slice(1).split('/')[0]];
  if (file && file !== FILE[HOME]) { await flush(); }
  if (file && file !== FILE[HOME]) return replace ? location.replace(file + h) : location.assign(file + h);
  if (location.hash === h) route(); else location.hash = h;
}
function route() {
  if (!(location.hash.slice(1).split('/')[0] in pages)) history.replaceState(null, '', '#' + HOME);
  const [name, arg, tab] = location.hash.slice(1).split('/'), s = ses.get();
  if (HOME === 'coach' && s.role !== 'coach') return go(s.role ? '#me' : '#login', true);
  if (HOME === 'me' && s.role !== 'trainee') return go(s.role ? '#coach' : '#login', true);
  if ((name === 'view' || (name === 'edit' && HOME === 'coach')) && !find(arg)) return go('#trainees', true);
  if (name === 'login' && s.role === 'coach') return go('#coach', true);
  if ((name === 'login' || name === 'join') && s.role === 'trainee') return go('#me', true);
  pages[name](arg, tab); scrollTo(0, 0);
}
/* redraw the current screen in place, keeping scroll and keyboard position */
function again(key) {
  const y = scrollY, [name, arg, tab] = location.hash.slice(1).split('/');
  pages[name](arg, tab); scrollTo(0, y);
  if (key) app.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
}

/* ---------- layout ---------- */
const split = (title, main) => `<div class="split"><main class="main"><div class="top">${LOGO}${langBtn}</div>${main}</main><div class="side" role="img" aria-label="${_('كابتن عبدالله في الجيم')}"><h2>${title}</h2></div></div>`;

/* icons for the tabs, picked by the last part of the address */
const ICON = {
  today: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 2.800V6.500M16 2.800V6.500M9 15.200l2.2 2.2 4-4.2"/>',
  plan: '<path d="M7 6.500v11M3.5 9v6M17 6.500v11M20.5 9v6M7 12h10"/>',
  plans: '<rect x="4" y="3.500" width="16" height="17" rx="3"/><path d="M8 8.500h8M8 12.500h8M8 16.500h5"/>',
  moves: '<path d="M5 4.5h11.500A2.5 2.5 0 0 1 19 7v13H7.500A2.5 2.5 0 0 1 5 17.500zM5 17.500A2.5 2.5 0 0 1 7.5 15H19M9.5 9.500h5"/>',
  log: '<path d="M4 20.500h16M6.5 16.500v-4M12 16.500v-9M17.5 16.500v-12"/>',
  chat: '<path d="M20.5 11.500c0 4-3.8 7.2-8.5 7.2-1 0-2-.1-2.9-.4L4.5 20.500l1.2-3.900c-1.4-1.3-2.2-3.1-2.2-5.1 0-4 3.8-7.2 8.5-7.200s8.5 3.2 8.5 7.200Z"/>',
  coach: '<path d="M3 12.500h4l2.5-7 4.5 13 2.5-6H21"/>',
  trainees: '<circle cx="9" cy="8" r="3.7"/><path d="M2.5 20c.4-3.8 3-6 6.5-6s6.1 2.2 6.5 6M16 4.700a3.7 3.7 0 0 1 0 6.600M18 14.600c2 .8 3.2 2.7 3.5 5.4"/>' };
const icon = h => { const k = h.split('/').at(-1).replace('#', ''); return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k === 'chats' ? 'chat' : k] || ICON.today}</svg>`; };
/* a person's first letter in a circle, for the lists */
const ava = t => `<span class="ava" aria-hidden="true">${esc([...t.name.trim()][0]?.toUpperCase() || '')}</span>`;

/* shared header: tabs sit in the bar on wide screens and at the bottom on phones */
const bar = (tabs, cur, end) => `<header class="bar">${LOGO}<nav class="tabs" aria-label="${_('أقسام اللوحة')}">${tabs.map(([h, l, n]) => `<a href="${h}" ${h === cur ? 'aria-current="page"' : ''}>${icon(h)}<span>${l}</span>${n ? `<i>${n}</i>` : ''}</a>`).join('')}</nav><div class="end">${langBtn}${end}</div></header>${window.pushCard ? pushCard() : ''}`;

/* ---------- program and report pieces ---------- */
const setTxt = e => [e.s && !(e.s === '1' && unitOf(e.v) === 'min') && (e.s === '1' ? nSets(1) : _('{0} مجموعات', esc(e.s))), e.r && `${esc(e.r)}${/^\d+$/.test(digits(e.r)) ? unitTxt(e.v) : ''}`].filter(Boolean).join(' × ');
const tm = s => { if (!s) return ''; const [h, m] = s.split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? _('ص') : _('م')}`; };
const dayBtn = (t, d, sel) => { const x = t.program.days[d]; return `<button class="day ${x ? 'on' : ''}" data-a="day" data-v="${d}" aria-pressed="${d === sel}"><b>${SHORT[d]}</b><small>${x ? nEx(x.ex.length) : _('راحة')}</small></button>`; };
const weekSum = t => _('{0} في الأسبوع · {1}', nDays(activeDays(t).length), nEx(exTotal(t)));
const dateTxt = d => d === iso() ? _('النهارده') : d === ago(1) ? _('امبارح') : `${DAYS[dayOf(d)]} ${+d.slice(8)}/${+d.slice(5, 7)}`;
const clock = at => { const d = new Date(at); return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? _('ص') : _('م')}`; };
const repSum = r => { const e = r.plan.ex.length, m = r.plan.meals.length;
  return [e ? _('{0} من {1} تمارين', r.plan.ex.filter(x => r.ex[x.id]?.done).length, e) : _('يوم راحة'), extraLifts(r.lifts, r.plan.ex).length ? _('زيادة: {0}', nEx(extraLifts(r.lifts, r.plan.ex).length)) : '', m ? _('{0} من {1} وجبات زي النظام', r.plan.meals.filter(x => r.meals[x.id]?.st === 'ok').length, m) : ''].filter(Boolean).join(' · '); };

/* one sent report: planned next to what really happened */
function report(t, d, who, open) {
  const l = t.log[d], r = l.sent, fresh = who === 'coach' ? !l.seen : false;
  const ex = r.plan.ex.map(e => { const x = r.ex[e.id], on = x?.done, sets = planLift(r.lifts, e), diff = on && (digits(x.s) !== digits(e.s) || digits(x.r) !== digits(e.r));
    return `<li class="${on ? 'ok' : 'no'}"><div>${exName(e)}</div><span>${on ? sets ? nSets(sets.s.length) : [setTxt({ ...x, v: e.v }), x.w && esc(x.w) + _(' كجم')].filter(Boolean).join(' · ') : _('متعملش')}</span>${on && sets ? setsBox(sets) : ''}${diff ? `<small>${_('المطلوب:')} ${setTxt(e)}</small>` : ''}</li>`; }).join('');
  const ml = r.plan.meals.map(m => { const x = r.meals[m.id] || {}, img = picURL[r.pics[m.id]];
    return `<li class="${x.st === 'ok' ? 'ok' : x.st === 'other' ? 'alt' : 'no'}"><b>${esc(m.n || _('وجبة'))}</b><span>${{ ok: _('زي النظام'), other: _('أكل حاجة تانية'), skip: _('مأكلش') }[x.st] || _('مكتبش')}</span>${x.st === 'other' ? `<p>${esc(x.txt)}</p><small>${_('النظام:')} ${esc(m.f)}</small>` : x.st === 'ok' ? `<small>${esc(m.f)}</small>` : ''}${img ? `<img src="${esc(img)}" alt="${_('صورة')} ${esc(m.n)}" loading="lazy">` : ''}</li>`; }).join('');
  const line = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';
  return `<details class="panel rep" ${open ? 'open' : ''}><summary><span><b>${dateTxt(d)}${r.plan.title ? ': ' + esc(r.plan.title) : ''}</b><small>${repSum(r)}</small></span>${fresh ? `<span class="tag new">${_('جديد')}</span>` : `<span class="muted">${clock(r.at)}</span>`}</summary>
    ${r.pain ? `<div class="pain"><b>${_('وجع أو تعب')}</b><p>${esc(r.pain)}</p></div>` : ''}
    <div class="two"><section><h3>${_('التمرين')}</h3><ul class="res">${ex || `<li><span>${_('يوم راحة')}</span></li>`}${r.moreEx ? `<li class="alt"><b>${_('زيادة')}</b><p>${esc(r.moreEx)}</p></li>` : ''}</ul></section>
      <section><h3>${_('الأكل')}</h3><ul class="res">${ml}${r.moreFood ? `<li class="alt"><b>${ml ? _('زيادة') : _('أكل اليوم')}</b><p>${esc(r.moreFood)}</p></li>` : ''}${!ml && !r.moreFood ? `<li><span>${_('مكتبش أكل')}</span></li>` : ''}</ul></section></div>
    ${liftRows(r)}
    ${r.feel || r.note ? `<dl class="ext">${line(_('التمرين كان'), r.feel && _(r.feel))}${line(_('ملاحظة المتدرب'), r.note)}</dl>` : ''}
    <p class="dayfile"><button class="b t" data-a="pdfday" data-id="${t.id}" data-v="${d}">${_('حمّل تقرير اليوم ده PDF')}</button></p>
    ${who === 'coach' ? `<form class="reply" data-f="reply" data-id="${t.id}" data-d="${d}"><label class="f"><span>${_('ردك على {0}', esc(t.name))}</span><textarea class="in" name="reply" placeholder="${_('اكتب تعليقك على اليوم')}">${esc(l.reply)}</textarea></label><button class="b p">${l.reply ? _('عدّل الرد') : _('ابعت الرد')}</button></form>`
      : l.reply ? `<div class="note"><b>${_('رد الكابتن')}</b><br>${esc(l.reply)}</div>` : ''}</details>`;
}
const strip = t => `<div class="strip" role="img" aria-label="${_('بعت {0} تقارير في آخر 7 أيام', [...Array(7)].filter((x, i) => t.log[ago(i)]?.sent).length)}">${[6, 5, 4, 3, 2, 1, 0].map(i => { const d = ago(i), on = t.log[d]?.sent; return `<span class="${on ? 'on' : ''}"><b>${SHORT[dayOf(d)]}</b><small>${on ? _('اتبعت') : i ? _('مبعتش') : _('لسه')}</small></span>`; }).join('')}</div>`;

/* ---------- toast with undo ---------- */
let toastT;
function toastMsg(m) { toast(m, () => {}); document.querySelector('.toast button').remove(); }
function toast(msg, undo) {
  document.querySelector('.toast')?.remove(); clearTimeout(toastT);
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(msg)}</span><button type="button">${_('تراجع')}</button>`;
  el.querySelector('button').onclick = () => { el.remove(); undo(); };
  app.append(el); toastT = setTimeout(() => el.remove(), 8000);
}

/* ---------- events ---------- */
app.addEventListener('click', ev => { const e = ev.target.closest('.eye'); if (e) { const i = e.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; e.textContent = on ? _('إخفاء') : _('إظهار'); }
  if (ev.target.closest('[data-a=lang]')) return flush().then(switchLang); if (ev.target.closest('[data-a=out]')) signOut().then(() => go('#login')); });
/* run a button's request once, and show it is working */
async function working(btn, fn) {
  if (btn.disabled) return; const was = btn.textContent; btn.disabled = true; btn.textContent = _('لحظة...');
  try { return await fn(); } finally { btn.disabled = false; if (btn.textContent === _('لحظة...')) btn.textContent = was; }
}

/* ---------- start ---------- */
const typing = () => app.contains(document.activeElement) && document.activeElement.matches('input:not([type=checkbox]):not([type=radio]),textarea,select');
/* something changed on another phone: redraw, but never under someone's fingers */
function changed() {
  if (session.role === 'trainee' && !find(session.id)) return signOut().then(() => go('#login'));
  if (app.querySelector('.chat')) { drawChat(); return chatRead(); }   // the open chat redraws only its messages
  if (!/^#(me|view|coach|trainees|chats)/.test(location.hash)) return;
  /* a window is open (QR code, PDF): keep it, and redraw once it closes */
  const open = app.querySelector('dialog[open]'); if (open) return open.addEventListener('close', () => again(), { once: true });
  if (app.querySelector('.moves')) return;                          // the exercise library is open: nothing in it changes
  if (!typing()) return again();
  const p = app.querySelector('.people'); if (p) p.innerHTML = people();
}
async function start() {
  if (!app.querySelector('.boot .lift')) app.innerHTML = BOOT;
  const say = t => { const p = app.querySelector('.boot .lift ~ p'); if (p) p.textContent = t; }, slow = setTimeout(() => say(_('النت بطيء شوية. لحظة كمان...')), 7000);
  say(_('بيحمّل...'));
  /* opened from its icon: let the short opening animation finish */
  const first = !document.documentElement.classList.contains('again') && matchMedia('(display-mode: standalone)').matches ? new Promise(ok => setTimeout(ok, 1300)) : null;
  try { sessionStorage.setItem('coach-abdullah-opened', 1); } catch {}
  try { await load(); await first; } catch (e) {
    console.warn(e); app.innerHTML = `<div class="boot"><p>${why(e)}</p><button class="b p" type="button">${_('جرب تاني')}</button></div>`;
    return app.querySelector('.boot button').onclick = start;
  } finally { clearTimeout(slow); }
  route(); app.classList.add('shown'); setTimeout(() => app.classList.remove('shown'), 500);
  if (session.role && !start.on) { start.on = true; live(changed); window.pushSync?.(); }
}
addEventListener('hashchange', () => { if (!app.querySelector('.boot')) route(); });
addEventListener('DOMContentLoaded', start);

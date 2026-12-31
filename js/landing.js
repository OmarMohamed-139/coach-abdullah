/* Home page: the walk through the gym, the body with its muscles, navigation, menu */
(() => {
const $ = id => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the walk through the dark gym (js/gym.js) ----------
   t follows the three dark blocks: 0 the headline, 1 training, 2 why me.
   Ceiling lights come on as the walk reaches them; the word on the end wall comes last. */
const film = $('film'), blocks = [$('hero'), $('training'), $('why')];
const WALK = [{ t: 0, eye: [-.55, 1.42, 2.75], look: [-1.95, 1.12, .3] }, { t: .5, eye: [.35, 1.5, .3], look: [-1.6, 1, -4] }, { t: 1, eye: [.15, 1.3, -3.7], look: [-2.5, .72, -6.5] }, { t: 1.5, eye: [.1, 1.5, -8.3], look: [-.9, 1.3, -14] }, { t: 2, eye: [0, 1.5, -11], look: [0, 1.75, -19] }, { t: 2.5, eye: [0, 1.7, -14], look: [0, 2.05, -19.5] }];
const COME_ON = [-1, .22, .5, .95, 1.4, 1.7, 1.86];
const smooth = x => x * x * (3 - 2 * x), lamp = COME_ON.map(() => ({ on: false, at: -1e4, v: 0 }));
let gym = null, now = null, seen = true, last = 0, slow = 0, count = 0, calm = false, moved = 0;
function where() {
  const y = scrollY, at = blocks.map(b => b.offsetTop + film.offsetTop + Math.max(0, b.offsetHeight - innerHeight) * .5);
  return y <= at[0] ? 0 : y < at[1] ? (y - at[0]) / (at[1] - at[0]) : clamp(1 + (y - at[1]) / (at[2] - at[1]), 1, 2.5);
}
function pose(t, time) {
  let i = 0; while (i < WALK.length - 2 && t > WALK[i + 1].t) i++;
  const a = WALK[i], b = WALK[i + 1], f = clamp((t - a.t) / (b.t - a.t)), mix = k => a[k].map((v, n) => v + (b[k][n] - v) * f), wide = innerWidth > 980, sway = still || calm ? 0 : 1;
  const p = { eye: mix('eye'), look: mix('look') };
  p.eye[0] += Math.sin(time / 3100) * .07 * sway; p.eye[1] += Math.sin(time / 2300) * .025 * sway;       // a hand-held camera, barely moving
  p.x = wide ? (EN ? .42 : -.42) : 0; p.up = wide ? 0 : .36; p.zoom = wide ? 1.75 : clamp(1.9 * innerWidth / innerHeight, .8, 1.6); return p;
}
/* a tube light: two short flashes, then steady */
const flash = d => d < 70 ? .8 : d < 170 ? .06 : d < 230 ? 1 : d < 380 ? .2 : clamp(.55 + (d - 380) / 700);
function frame(time) {
  if (!seen || document.hidden) { now = null; return void (last = 0); }
  const gap = time - last, t = where(), to = pose(t, time), k = !now || still ? 1 : 1 - Math.exp(-gap / 170); last = time;
  now ||= to; for (const n of ['eye', 'look']) now[n] = now[n].map((v, i) => v + (to[n][i] - v) * k); Object.assign(now, { x: to.x, up: to.up, zoom: to.zoom });
  lamp.forEach((l, i) => { const on = t * (innerWidth > 980 ? 1 : 1.22) >= COME_ON[i]; if (on !== l.on) { l.on = on; l.at = time; } l.v = still ? +on : on ? flash(time - l.at) : Math.max(0, l.v - gap / 350); });
  Object.assign(gym.s, now, { on: lamp.slice(0, 6).map((l, i) => l.on || l.v ? l.v : 0), sign: Math.max(lamp[6].v, .07) }); gym.draw(time);
  if (gap < 200) { slow += gap; if (++count === 24) { calm ||= gym.ease(slow / 24); slow = count = 0; } }
  still || (calm && time - moved > 1800) ? last = 0 : requestAnimationFrame(frame);      // a very slow phone rests when nobody scrolls
}
addEventListener('scroll', () => { moved = performance.now(); if (calm) wake(); }, { passive: true });
const wake = () => { if (gym && seen && !document.hidden && !last) { last = performance.now(); requestAnimationFrame(frame); } };
makeGym($('gym'), { night: rgbOf(cssVar('--night')), brand: rgbOf(cssVar('--brand')), pop: rgbOf(cssVar('--pop')), word: EN ? 'START' : 'ابدأ', flip: EN }).then(g => {
  gym = g; new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(film);
  document.addEventListener('visibilitychange', wake); if (still) for (const n of ['scroll', 'resize']) addEventListener(n, wake, { passive: true });
  wake(); $('gym').classList.add('on');
}).catch(e => { console.warn(e); film.classList.add('flat'); });          // no 3D on this device: a still picture instead

/* ---------- the body: tap a muscle, see its exercises ---------- */
const lib = $('moves'), cv = $('body'), chips = $('muscles'), cards = lib.querySelector('.libs'), more = $('allof');
let figure = null, muscle = 'chest', bones = false, spin = 0, goal = null, run = 0;
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
function choose(k) {
  const m = MOVES.find(x => x.k === k); muscle = k; spin = 0; if (bones) flesh(false);
  chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  const list = m.g.flatMap(g => g.v), pick = [...new Map(list.filter(v => /^\d{4}$/.test(v.id)).map(v => [v.tool, v])).values()].slice(0, 3), fill = list.filter(v => /^\d{4}$/.test(v.id) && !pick.includes(v)); while (pick.length < 3 && fill.length) pick.push(fill.shift());
  cards.innerHTML = pick.map(v => `<a href="exercises.html#${k}"><img src="assets/moves/${v.id}.svg" alt="" width="220" height="220"><b>${TOOLS[v.tool][EN ? 1 : 0]}</b><small lang="en" dir="ltr">${v.name}</small></a>`).join('');
  more.href = 'exercises.html#' + k; more.textContent = EN ? `All ${m.en} exercises (${list.length})` : `كل تمارين ${m.ar} (${list.length})`;
  goal = { yaw: m.yaw, y: m.y * .2, dist: 4, glow: m.glow }; turn();
}
function flesh(v) { bones = v; $('bones').setAttribute('aria-pressed', v); turn(); }
const turn = () => { if (figure && !run) run = requestAnimationFrame(step); };
function step() {
  const s = figure.s, k = still ? 1 : .11; let far = 0, d = (goal.yaw + spin - s.yaw) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
  s.yaw += d * k; far += Math.abs(d); for (const n of ['y', 'dist']) { const e = goal[n] - s[n]; s[n] += e * k; far += Math.abs(e); }
  const scan = bones ? 1.25 : -1.25, e = clamp(scan - s.scan, -.05, .05); s.scan = still ? scan : s.scan + e; far += Math.abs(e);
  for (const [n] of PARTS) { const to = goal.glow.includes(n) ? 1 : 0, g = to - (s.glow[n] || 0); s.glow[n] = (s.glow[n] || 0) + g * k; far += Math.abs(g); }
  figure.draw(); run = far > .004 ? requestAnimationFrame(step) : 0;
}
new IntersectionObserver(async (e, o) => {                                   // the model is fetched only when this part comes near
  if (!e[0].isIntersecting) return; o.disconnect();
  try { await load('js/moves-data.js'); await load('js/moves-more.js'); } catch { return; }
  chips.innerHTML = MOVES.map(m => `<button type="button" data-k="${m.k}">${EN ? m.en : m.ar}</button>`).join(''); lib.classList.add('ready');
  chips.onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k); }; $('bones').onclick = () => flesh(!bones);
  choose(muscle);
  try { figure = await makeBody(cv, { bone: rgbOf('#C9CFDD'), muscle: rgbOf('#B4BED8'), pop: rgbOf(cssVar('--brand')), rim: [.5, .55, .7], boneRim: .25, muscleRim: .2 }); } catch (e) { console.warn(e); return lib.classList.add('no3d'); }
  Object.assign(figure.s, { yaw: -1.6, y: 0, dist: 4.6, scan: 1.25 }); turn(); addEventListener('resize', () => figure.draw());   // the muscles grow over the bones the first time
  let from = null;
  cv.onpointerdown = e => { from = { x: e.clientX, y: e.clientY, spin, far: 0 }; };
  addEventListener('pointermove', e => { if (!from) return; from.far = Math.max(from.far, Math.hypot(e.clientX - from.x, e.clientY - from.y)); spin = from.spin + (e.clientX - from.x) * .011; turn(); });
  addEventListener('pointercancel', () => { from = null; });
  addEventListener('pointerup', e => { if (!from) return; const tap = from.far < 7; from = null; if (!tap || bones) return;
    const part = figure.at(e.clientX, e.clientY, p => MOVES.some(x => x.glow.includes(p))), m = MOVES.find(x => x.glow.includes(part)); if (m) choose(m.k); });
}, { rootMargin: '700px' }).observe(lib);

/* ---------- menu ---------- */
const nav = document.querySelector('.nav'), menu = $('menu'), dot = $('dot'), links = [...document.querySelectorAll('.links a')];
const ICONS = ['<path d="M7 6.5v11M3.5 9v6M17 6.5v11M20.5 9v6M7 12h10"/>', '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.5-4 3.5-6.5 7.5-6.5s7 2.5 7.5 6.5"/>',
  '<path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v13H7.5A2.5 2.5 0 0 1 5 17.500zM5 17.500A2.5 2.5 0 0 1 7.5 15H19M9.500 9.500h5"/>', '<path d="M12.6 3.5H20.5v7.9l-9 9a1.5 1.5 0 0 1-2.1 0l-5.8-5.8a1.5 1.5 0 0 1 0-2.1z"/><path d="M16.3 7.7h.01"/>', '<circle cx="12" cy="12" r="8.8"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.8 2.3c-.9.5-1.3 1-1.3 2M12 16.8h.01"/>'];
menu.innerHTML = links.map((a, i) => `<a href="${a.getAttribute('href')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[i]}</svg>${a.textContent}</a>`).join('')
  + `<a class="start" href="join.html">${EN ? 'Join' : 'اشترك'}</a><button type="button" class="install" data-install>${EN ? 'Install the app' : 'نزّل التطبيق'}</button>`;
const openMenu = v => { menu.hidden = !v; dot.setAttribute('aria-expanded', v); };
dot.onclick = e => { e.stopPropagation(); openMenu(menu.hidden); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { openMenu(false); dot.focus(); } });
document.addEventListener('click', e => { if (!menu.hidden && (!menu.contains(e.target) || e.target.closest('a,button'))) openMenu(false); });

/* ---------- header colours, and the link of the part on screen ---------- */
const all = [...links, ...menu.querySelectorAll('a[href^="#"]')], parts = links.map(a => document.querySelector(a.getAttribute('href')));
function mark() {
  const y = scrollY + 90; nav.classList.toggle('solid', scrollY > 30); nav.classList.toggle('light', y > film.offsetTop + film.offsetHeight);
  const line = innerHeight * .45, end = scrollY + innerHeight > document.documentElement.scrollHeight - 6; let cur = ''; parts.forEach(p => { if (p.getBoundingClientRect().top < line) cur = '#' + p.id; }); if (end && $('faq').getBoundingClientRect().top < innerHeight) cur = '#faq';
  all.forEach(a => a.classList.toggle('on', a.getAttribute('href') === cur));
}
addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();

/* ---------- language, and one button that always leads to the right dashboard ---------- */
const b = $('lang'); b.onclick = switchLang; b.textContent = EN ? 'ع' : 'EN'; b.lang = EN ? 'ar' : 'en'; b.setAttribute('aria-label', EN ? 'العربية' : 'English');
addEventListener('pageshow', () => {
  let role = ''; try { role = localStorage.getItem('coach-abdullah-role') || ''; } catch {}
  const d = document.querySelector('.dash'); d.href = { coach: 'coach.html', trainee: 'trainee.html' }[role] || 'login.html';
  d.textContent = role ? (EN ? 'My dashboard' : 'لوحتي') : (EN ? 'Sign in' : 'دخول');
  document.querySelectorAll('.nav .start, .menu .start').forEach(a => { a.hidden = !!role; });
});
})();

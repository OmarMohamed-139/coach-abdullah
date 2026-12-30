/* Home page: the 3D body that moves with the scroll, navigation, menu */
(() => {
const $ = id => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 3D body ----------
   t follows the three dark blocks: 0 the headline, 1 training, 2 why me.
   Bones first; muscles then grow over them from the head down; the body turns
   and its muscle groups light up one after the other. */
const film = $('film'), blocks = [$('hero'), $('training'), $('why')];
const POSE = [{ yaw: -.5, y: .5, dist: 2.7 }, { yaw: .45, y: .3, dist: 2.85 }, { yaw: 3.6, y: .05, dist: 3.9 }];
const LIGHT = [[.95, 'chest'], [1.12, 'shoulders'], [1.3, 'abs'], [1.55, 'lats'], [1.72, 'traps'], [1.86, 'glutes'], [2, 'hams']];
const smooth = x => x * x * (3 - 2 * x);
let body = null, now = null, seen = true, last = 0;
function where() {
  const y = scrollY, at = blocks.map(b => b.offsetTop + film.offsetTop + Math.max(0, b.offsetHeight - innerHeight) * .5);
  return y <= at[0] ? 0 : y < at[1] ? (y - at[0]) / (at[1] - at[0]) : clamp(1 + (y - at[1]) / (at[2] - at[1]), 1, 2.4);
}
function pose(t, time) {
  const k = Math.min(2, t), i = Math.min(1, Math.floor(k)), f = smooth(k - i), a = POSE[i], b = POSE[i + 1], wide = innerWidth > 980, tall = innerHeight / innerWidth;
  const s = { glow: {} }; for (const n of ['yaw', 'y', 'dist']) s[n] = a[n] + (b[n] - a[n]) * f;
  s.yaw += (still ? 0 : Math.sin(time / 2600) * .22) + Math.max(0, t - 2) * 1.2;
  if (!EN) s.yaw = -s.yaw;                                              // the body looks toward the text, which is on the other side in English
  s.scan = 1.25 - 2.5 * smooth(clamp((t - .18) / .66));
  LIGHT.forEach(([m, n], j) => { const end = LIGHT[j + 1]?.[0] ?? 9; s.glow[n] = clamp((t - m + .1) / .1) * (1 - clamp((t - end + .02) / .1)); });
  if (wide) { s.x = (EN ? 1 : -1) * .46; s.up = 0; s.dist *= Math.max(1, .5 * tall / .28); }
  else { s.x = 0; s.up = .42 - .06 * Math.min(1, t); s.dist *= 1.5; }
  return s;
}
function frame(time) {
  if (!seen || document.hidden) { now = null; return void (last = 0); }
  const to = pose(where(), time), k = !now || still ? 1 : 1 - Math.exp(-(time - last) / 130); last = time;
  now ||= { ...to, glow: { ...to.glow } };
  for (const n of ['yaw', 'y', 'dist', 'x', 'up', 'scan']) now[n] += (to[n] - now[n]) * k;
  for (const n in to.glow) now.glow[n] += (to.glow[n] - now.glow[n]) * k;
  Object.assign(body.s, now, { x: to.x, up: to.up }); body.draw();
  still ? last = 0 : requestAnimationFrame(frame);
}
const wake = () => { if (body && seen && !document.hidden && !last) { last = performance.now(); requestAnimationFrame(frame); } };
makeBody($('body'), { bone: rgbOf('#E3E9FA'), muscle: rgbOf(cssVar('--brand')), pop: rgbOf(cssVar('--pop')), rim: rgbOf('#B9CBFF'), boneRim: .35, muscleRim: .5 }).then(b => {
  body = b; new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(film);
  document.addEventListener('visibilitychange', wake); if (still) for (const n of ['scroll', 'resize']) addEventListener(n, wake, { passive: true });
  wake(); $('body').classList.add('on');
}).catch(e => { console.warn(e); film.classList.add('flat'); });          // no 3D on this device: a still picture instead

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

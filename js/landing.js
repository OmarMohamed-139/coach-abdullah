/* Home page: the walk through the gym (moves with the scroll), the body with its muscles, navigation, menu */
(() => {
/* the opening screen stays until the first picture and the fonts are here, 1.5 seconds at least */
const intro = document.querySelector('.intro'), opened = performance.now(); let up = false;
function enter() { if (up) return; up = true; try { sessionStorage.setItem('coach-abdullah-opened', 1); } catch {}
  setTimeout(() => { intro.classList.add('out'); setTimeout(() => intro.remove(), 600); }, document.documentElement.classList.contains('again') ? 0 : Math.max(0, 1500 - opened)); }
setTimeout(enter, 5000);
const $ = id => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the walk through the dark gym ----------
   A film of FRAMES pictures, rendered beforehand (assets/walk). The scroll moves it:
   t follows the three dark blocks: 0 the headline, 1 training, 2 why me.
   Phones get narrower pictures (m000...). The last ones say START in English (e024...). */
const FRAMES = 121, SIGN_FROM = 24, SCROLL = [[0, 0], [1, .46], [2, .93], [2.5, 1]];
const film = $('film'), blocks = [$('hero'), $('training'), $('why')], screen = $('gym'), pen = screen.getContext('2d'), narrow = innerWidth <= 620, WIDE = narrow ? 768 : 1600, TALL = 900;
const files = [], ready = new Map(); let now = 0, seen = true, last = 0, drawn = '';
function where() {
  const y = scrollY, at = blocks.map(b => b.offsetTop + film.offsetTop + Math.max(0, b.offsetHeight - innerHeight) * .5);
  const t = y <= at[0] ? 0 : y < at[1] ? (y - at[0]) / (at[1] - at[0]) : clamp(1 + (y - at[1]) / (at[2] - at[1]) * (innerWidth > 980 ? 1 : 1.35), 1, 2.5);
  const i = Math.max(1, SCROLL.findIndex(p => t <= p[0])), [a, b] = [SCROLL[i - 1], SCROLL[i]]; return (a[1] + (b[1] - a[1]) * clamp((t - a[0]) / (b[0] - a[0]))) * (FRAMES - 1);
}
const address = i => `assets/walk/${narrow ? 'm' : ''}${EN && i >= SIGN_FROM ? 'e' : ''}${String(i).padStart(3, '0')}.webp`;
/* the nearest picture that has arrived; the ones around it are unpacked early, and far ones let go */
const near = i => { for (let d = 0; d < FRAMES; d++) { if (files[i - d]) return i - d; if (files[i + d]) return i + d; } return -1; };
function open(i) { if (!files[i] || ready.has(i)) return; ready.set(i, null); createImageBitmap(files[i]).then(b => { ready.set(i, b); drawn = ''; wake(); }, () => ready.delete(i)); }
function show(p) {
  const i = clamp(near(Math.floor(p)), 0, FRAMES - 1), next = Math.min(FRAMES - 1, i + 1), mix = files[next] ? clamp(p - i) : 0;
  for (let d = 0; d <= 4; d++) { open(i + d); open(i - d); } for (const [k, b] of ready) if (Math.abs(k - i) > 9 && b) { b.close(); ready.delete(k); }
  const key = i + '|' + mix.toFixed(2) + '|' + screen.clientWidth + '|' + screen.clientHeight, a = ready.get(i); if (key === drawn || !a) return;
  const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(screen.clientWidth * k), h = Math.round(screen.clientHeight * k); if (!w || !h) return; if (screen.width !== w || screen.height !== h) { screen.width = w; screen.height = h; }
  const room = innerWidth > 980 ? h : h * .6, z = Math.max(w / WIDE, room / TALL), W = WIDE * z, H = TALL * z, x = (w - W) * (narrow ? .5 : innerWidth > 980 ? .3 : .16), y = (room - H) * .5 - (innerWidth > 980 ? 0 : clamp(1 - p / 24) * H * .13);          // phones: the bar sits above the headline
  pen.globalAlpha = 1; pen.drawImage(a, x, y, W, H); const b = ready.get(next); if (mix > .02 && b) { pen.globalAlpha = mix; pen.drawImage(b, x, y, W, H); } drawn = key; screen.classList.add('on'); if (!up) document.fonts.ready.then(enter);
}
function frame(time) {
  if (!seen || document.hidden) return void (last = 0);
  const to = Math.round(where() / 2) * 2, k = still ? 1 : 1 - Math.exp(-(time - last) / 140); last = time; now += (to - now) * k; if (Math.abs(to - now) < .01) now = to;
  show(now); now === to ? last = 0 : requestAnimationFrame(frame);
}
function wake() { if (seen && !document.hidden && !last) { last = performance.now(); requestAnimationFrame(frame); } }
new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(film); for (const n of ['scroll', 'resize']) addEventListener(n, wake, { passive: true });
document.addEventListener('visibilitychange', wake);
/* first a few pictures along the whole walk, then the ones between them */
(async () => {
  now = Math.round(where() / 2) * 2; const order = [now]; for (const step of [24, 12, 6, 3, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
  if (navigator.connection?.saveData) order.length = 11;
  const work = async () => { while (order.length) { const i = order.shift(); for (let n = 0; n < 2 && !files[i]; n++) try { const r = await fetch(address(i)); if (r.ok) { files[i] = await r.blob(); wake(); } } catch {} } };
  await Promise.all([work(), work(), work(), work(), work(), work()]);
})();

/* the other colour theme: the same pictures, with blue and lime turned into its two colours (white stays white) */
if (document.documentElement.dataset.theme) {
  const inv = m => { const [a, b, c, d, e, f, g, h, i] = m.flat(), D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g); return [[e * i - f * h, c * h - b * i, b * f - c * e], [f * g - d * i, a * i - c * g, c * d - a * f], [d * h - e * g, b * g - a * h, a * e - b * d]].map(r => r.map(v => v / D)); };
  const col = (a, b, c) => a.map((v, i) => [v, b[i], c[i]]), A = inv(col(rgbOf('#C8F03C'), rgbOf('#2E4BFF'), [1, 1, 1])), B = col(rgbOf(cssVar('--pop')), rgbOf(cssVar('--brand')), [1, 1, 1]);
  const M = B.map(r => [0, 1, 2].map(k => r[0] * A[0][k] + r[1] * A[1][k] + r[2] * A[2][k]));
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tint" color-interpolation-filters="sRGB"><feColorMatrix values="${M.map(r => [...r, 0, 0].map(v => v.toFixed(4)).join(' ')).join(' ')} 0 0 0 1 0"/></filter></svg>`);
}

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

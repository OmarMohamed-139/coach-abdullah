/* Landing page: scroll-driven fly-through, navigation, menu */
(() => {
const HX = u => 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(u);
const ASSETS = {
  plate: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_073007_fd088ed5-20f7-442a-bb2f-c7918a9896ce.png',
  film: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_075950_92b83b6a-b2f5-4cc9-8670-b633e9ff612d.mp4'
};
const $ = id => document.getElementById(id);
$('plate').style.backgroundImage = `url("${HX(ASSETS.plate)}&w=1920&q=85")`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeIn = x => x * x * x;
const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- reel time <-> film time ----------
   Reel (24 fps, 9.8 s): fly 0-4.3, hold (why) 4.3-6.0, move (about) 6.0-7.0,
   hold 7.0-7.6, pull-back 7.6-8.6, hold (overview) 8.6-9.8.
   Film (6.16 s, measured): fly 0-2.7, turn to rack 2.5-3.6, hold 3.6-4.45,
   rise 4.45-5.95, hold. The card stops play during the hold at the rack.
   Packages and questions follow the film as ordinary sections (#flow). */
const REEL = 9.8;
const KEYS = [[0, 0], [4.3, 3.62], [6.0, 3.95], [7.0, 4.3], [7.6, 4.45], [8.6, 5.96], [9.8, 6.12]];
function filmTime(T) {
  for (let i = 1; i < KEYS.length; i++) {
    const [t0, f0] = KEYS[i - 1], [t1, f1] = KEYS[i];
    if (T <= t1) return mix(f0, f1, lin(T, t0, t1));
  }
  return 6.12;
}

/* ---------- scene frame (1600x900 cover, same as film) ---------- */
const scene = $('scene'), track = $('track');
let S = 1, VX0 = 0, VW = 1600, VH = 900, narrow = false;
/* keep a scene element of width w inside the visible part of the cover-cropped frame */
const fx = (x, w, pad = 24) => Math.min(Math.max(x, VX0 + pad), VX0 + VW - w - pad);
function layout() {
  S = Math.max(innerWidth / 1600, innerHeight / 900);
  VW = innerWidth / S; VH = innerHeight / S; VX0 = 800 - VW / 2; narrow = VW < 760;
  for (const id of ['about', 'training', 'why']) $(id).classList.toggle('tight', id === 'about' ? VW < 860 : narrow);
  scene.style.transform = `translate(${-800 * S}px, ${-450 * S}px) scale(${S})`;
}
addEventListener('resize', layout); layout();

/* ---------- film frames: worker demux + decode -> JPEG blobs ---------- */
const canvas = $('film'), ctx = canvas.getContext('2d');
canvas.addEventListener('transitionend', () => { if (canvas.classList.contains('on')) $('plate').style.visibility = 'hidden'; });
const frames = []; let fps = 25, total = 0, filmReady = false;
const bitmaps = new Map(); const pending = new Set();
function want(i) {
  if (i < 0 || i >= frames.length || !frames[i] || bitmaps.has(i) || pending.has(i)) return;
  pending.add(i);
  createImageBitmap(frames[i]).then(b => { pending.delete(i); bitmaps.set(i, b);
    if (bitmaps.size > (innerWidth > 900 ? 60 : 30)) { let far = -1, fd = -1; for (const k of bitmaps.keys()) { const d = Math.abs(k - curFrame); if (d > fd) { fd = d; far = k; } } bitmaps.get(far).close(); bitmaps.delete(far); }
  });
}
const WORKER = `
try { importScripts('${new URL('js/vendor/mp4box.js', location.href)}'); }   // our own copy
catch { importScripts('https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js'); }   // site opened from a folder
onmessage = async e => {
  const { url, w, h } = e.data;
  const buf = await (await fetch(url)).arrayBuffer();
  const file = MP4Box.createFile(); let track; const samples = [];
  file.onReady = info => { track = info.videoTracks[0]; file.setExtractionOptions(track.id, null, { nbSamples: 1e6 }); file.start(); };
  file.onSamples = (id, u, s) => { for (const x of s) samples.push(x); };
  buf.fileStart = 0; file.appendBuffer(buf); file.flush();
  const trak = file.getTrackById(track.id); let desc;
  for (const en of trak.mdia.minf.stbl.stsd.entries) { const b = en.avcC || en.hvcC; if (b) { const st = new DataStream(undefined, 0, DataStream.BIG_ENDIAN); b.write(st); desc = new Uint8Array(st.buffer, 8); break; } }
  const fpsv = samples.length / (track.duration / track.timescale);
  postMessage({ meta: true, n: samples.length, fps: fpsv });
  let idx = 0; const jobs = [];
  const dec = new VideoDecoder({ output: f => { const c = new OffscreenCanvas(w, h); c.getContext('2d').drawImage(f, 0, 0, w, h); f.close(); const i = idx++;
      jobs.push(c.convertToBlob({ type: 'image/jpeg', quality: .86 }).then(blob => postMessage({ i, blob }))); },
    error: err => postMessage({ err: String(err) }) });
  dec.configure({ codec: track.codec, codedWidth: track.video.width, codedHeight: track.video.height, description: desc });
  for (const s of samples) dec.decode(new EncodedVideoChunk({ type: s.is_sync ? 'key' : 'delta', timestamp: 1e6 * s.cts / s.timescale, duration: 1e6 * s.duration / s.timescale, data: s.data }));
  await dec.flush(); await Promise.all(jobs); postMessage({ done: true });
};`;
function loadFilm() {
  if (!ASSETS.film.startsWith('http') || !('VideoDecoder' in window)) return;
  const w = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
  w.onmessage = e => {
    const d = e.data;
    if (d.meta) { total = d.n; fps = d.fps; }
    else if (d.blob) { frames[d.i] = d.blob; if (d.i === 0) want(0); }
    else if (d.done) { filmReady = true; canvas.classList.add('on'); w.terminate(); }
    else if (d.err) console.warn(d.err);
  };
  w.postMessage({ url: ASSETS.film, w: 1280, h: 720 });
}
loadFilm();

let curFrame = 0, drawnKey = '';
function drawFilm(ft) {
  if (!total) return;
  const x = clamp(ft * fps, 0, total - 1), i0 = Math.floor(x), i1 = Math.min(total - 1, i0 + 1), a = x - i0;
  curFrame = i0;
  for (let k = -3; k <= 12; k++) want(i0 + k * (lastDir >= 0 ? 1 : -1));
  let b0 = bitmaps.get(i0), b1 = bitmaps.get(i1);
  /* frame not decoded yet: show the closest one so motion never freezes */
  if (!b0) { b1 = null; for (let k = 1; k < 16 && !b0; k++) b0 = bitmaps.get(i0 - k) || bitmaps.get(i0 + k); if (!b0) return; drawnKey = ''; ctx.globalAlpha = 1; ctx.drawImage(b0, 0, 0, 1280, 720); return; }
  const key = i0 + ':' + (b1 ? a.toFixed(2) : 0);
  if (key === drawnKey) return; drawnKey = key;
  ctx.globalAlpha = 1; ctx.drawImage(b0, 0, 0, 1280, 720);
  if (b1 && a > .02) { ctx.globalAlpha = a; ctx.drawImage(b1, 0, 0, 1280, 720); }
  if (!filmReady && !canvas.classList.contains('on') && i0 === 0) canvas.classList.add('on');
}

/* ---------- elements ---------- */
const hero = $('hero'), signA = $('signA'), training = $('training'), why = $('why'), about = $('about');
const s1 = $('s1'), s2 = $('s2'), arrows = $('arrows'), dots = $('dots');
const VP = { x: 800, y: 455 };   // vanishing point of the aisle in scene units

/* perspective sign: q = travelled fraction of the distance (0 far .. ~1 at the camera) */
let turn = 0;
function placeSign(el, q, off, base, fadeIn) {
  const s = 1 / Math.max(.06, 1 - q);
  if (s >= 9 || fadeIn <= 0) { if (!el._off) { el._off = true; el.style.visibility = 'hidden'; } return; } el._off = false;
  const x = VP.x + turn * 900 + off.x * s, y = VP.y + off.y * s;
  const blur = Math.max(0, s - 2.6) * 1.6;
  const op = clamp(fadeIn) * (1 - lin(s, 5.5, 9));
  el.style.fontSize = base + 'px';
  el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s})`;
  el.style.filter = blur > .05 ? `blur(${blur / s}px)` : 'none';
  el.style.opacity = op;
  el.style.visibility = op < .01 ? 'hidden' : 'visible';
}
function show(el, op, extra = '', blur = 0) {
  if (op < .01) { if (!el._off) { el._off = true; el.style.visibility = 'hidden'; el.style.opacity = 0; } return; }
  el._off = false; el.style.opacity = op; el.style.visibility = 'visible'; blur = Math.round(blur * 2) / 2;
  el.style.filter = blur > .05 ? `blur(${blur}px)` : 'none';
  if (extra) el.style.transform = extra;
}

/* a panel in the middle of the screen: in from a to b, out from c to d. A panel a little too tall
   shrinks; one much too tall keeps its readable size and slides up while the visitor scrolls */
function stop(el, T, a, b, c, d, w) {
  const i = easeOut(lin(T, a, b)), o = easeIn(lin(T, c, d)), h = el.offsetHeight || 500, room = VH - 100 / S, wide = Math.min(Math.max(1, 1 / S), (VW - 36) / w), fit = room / h;
  const long = fit < wide * .88, f = long ? wide : Math.min(wide, fit), more = long ? h * f - room : 0;
  show(el, i * (1 - o), `translate(800px, ${450 + 30 / S + more * (.5 - lin(T, b, c - (c - b) * .12)) + (1 - i) * 40 - o * 60}px) translate(-50%, -50%) scale(${f * mix(.92, 1, i)})`, (1 - i) * 8 + o * 10);
  el.style.pointerEvents = i > .9 && o < .1 ? 'auto' : 'none';
}

/* ---------- slides on the overview ---------- */
let slide = 0, slideManual = null;
function setDots(n) { [...dots.children].forEach((d, i) => d.classList.toggle('on', i === n)); }
$('next').onclick = () => { slideManual = Math.min(1, (slideManual ?? slide) + 1); };
$('prev').onclick = () => { slideManual = Math.max(0, (slideManual ?? slide) - 1); };
let slideMix = 0;

/* ---------- main loop ---------- */
let curSec = -1; const side = EN ? 1 : -1;   // the headline sits on the reading side
const nav = document.querySelector('.nav');
let target = 0, p = 0, lastDir = 1, last = performance.now();
const reel = () => track.offsetHeight - innerHeight;   // scroll distance of the film; the sections come after it
function readScroll() { const max = reel(); target = max > 0 ? clamp(scrollY / max) : 0; }
addEventListener('scroll', readScroll, { passive: true }); readScroll(); p = target;

/* scroll -> reel time: extra scroll distance where there is something to read: training, why, about */
const WARP = [[0, 0], [.13, 2.05], [.24, 2.6], [.34, 4.3], [.56, 5.9], [.61, 6.25], [.8, 6.65], [.88, 7.7], [1, REEL]];
const warp = (v, a = 0, b = 1) => { for (let i = 1; i < WARP.length; i++) { const A = WARP[i - 1], B = WARP[i]; if (v <= B[a]) return mix(A[b], B[b], lin(v, A[a], B[a])); } return WARP[WARP.length - 1][b]; };

function render(T) {
  drawFilm(filmTime(T));
  const sec = T < 1.7 ? 0 : T < 3.3 ? 1 : T < 6 ? 2 : $('packages').getBoundingClientRect().top > innerHeight * .4 ? 3 : $('faq').getBoundingClientRect().top > innerHeight * .4 && scrollY + innerHeight < document.documentElement.scrollHeight - 4 ? 4 : 5;
  if (sec !== curSec) { curSec = sec; document.querySelectorAll('.links a, .menu a:is([data-t],[data-to])').forEach((a, i) => a.classList.toggle('on', i % 6 === sec)); }
  nav.classList.toggle('solid', T > .4);

  /* hero headline: the camera flies past it toward the lower-left (reel 0.3-1.2 s) */
  const h = easeIn(lin(T, .25, 1.2));
  show(hero, 1 - lin(T, .75, 1.2), `translate(${side * -h * 260 * S}px, ${h * 140 * S}px) scale(${1 + h * .9})`, h * 16);
  hero.style.pointerEvents = T < .5 ? 'auto' : 'none';

  /* hanging sign A: far at the vanishing point, passes over the camera ~1.6 s */
  placeSign(signA, easeIn(lin(T, 0, 1.65)) * .93, { x: 0, y: narrow ? -190 : -70 }, 34, 1);
  turn = easeIO(lin(T, 2.8, 4.3));
  /* training panel: comes up the aisle, stops to be read (2.05-2.6), then the camera flies past it */
  const tIn = easeOut(lin(T, 1.45, 2.05)), tOut = easeIn(lin(T, 2.65, 3.2)), th = training.offsetHeight || 420, tw = narrow ? 370 : 1000;
  const tf = Math.min(Math.max(1, 1 / S), (VW - 36) / tw, (VH - 130) / th) * mix(.3, 1, tIn) * (1 + tOut * 1.5);
  show(training, tIn * (1 - lin(T, 2.75, 3.15)), `translate(${VP.x + turn * 500}px, ${mix(VP.y, 482, tIn)}px) translate(-50%, -50%) scale(${tf})`, (1 - tIn) * 8 + tOut * 14);
  training.style.pointerEvents = T > 1.9 && T < 2.75 ? 'auto' : 'none';

  /* the three stops after the turn. Each panel comes in, stays still to be read, then leaves */
  stop(why, T, 4.0, 4.35, 5.85, 6.1, narrow ? 370 : 1000);
  stop(about, T, 6.05, 6.27, 6.62, 6.8, about.classList.contains('tight') ? 380 : 900);

  /* overview: headline rushes in blurred 7.75-8.05, then slide 2 by scroll at 8.85-9.3 */
  const oIn = easeOut(lin(T, 7.7, 8.1));
  const autoSlide = lin(T, 8.85, 9.3);
  if (T < 8.8) slideManual = null;
  const goal = slideManual ?? autoSlide;
  slideMix += (goal - slideMix) * (slideManual === null ? 1 : .12);
  const sm = slideMix;
  show(s1, oIn * (1 - sm), `translateY(-50%) scale(${1.25 - .25 * oIn})`, (1 - oIn) * 14 + sm * 10);
  show(s2, oIn * sm, 'translateY(-50%)', (1 - sm) * 10);
  s1.style.pointerEvents = sm < .5 ? 'auto' : 'none'; s2.style.pointerEvents = sm >= .5 ? 'auto' : 'none';
  const ui = lin(T, 8.75, 9.0);
  arrows.style.opacity = ui; dots.style.opacity = oIn;
  arrows.style.pointerEvents = ui > .5 ? 'auto' : 'none';
  setDots(sm >= .5 ? 1 : 0);
}

function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const d = target - p; if (Math.abs(d) > 1e-5) lastDir = Math.sign(d);
  p += d * (reduce ? 1 : 1 - Math.exp(-dt * 5.5));
  render(warp(p));
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* menu + in-page links: jump to a moment of the fly-through */
const menu = $('menu'), dot = $('dot'), links = [...document.querySelectorAll('.links a')];
menu.innerHTML = [...document.querySelectorAll('.links a')].map(a => a.outerHTML).join('') + document.querySelector('.nav .start').outerHTML.replace('pill line ', '') + `<a href="#" class="install" data-install>${EN ? 'Install the app' : 'نزّل التطبيق'}</a>`;
const ICONS = ['<path d="M4 11.200 12 4.500l8 6.700V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM9.500 20.500v-6h5v6"/>', '<path d="M7 6.500v11M3.500 9v6M17 6.500v11M20.500 9v6M7 12h10"/>', '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.5-4 3.500-6.500 7.500-6.500s7 2.500 7.500 6.500"/>', '<path d="M12.600 3.500H20.500v7.900l-9 9a1.500 1.500 0 0 1-2.100 0l-5.800-5.800a1.500 1.500 0 0 1 0-2.100z"/><path d="M16.300 7.700h.01"/>', '<circle cx="12" cy="12" r="8.800"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.800 2.300c-.9.500-1.300 1-1.300 2M12 16.800h.01"/>'];
[...menu.children].forEach((a, i) => { if (ICONS[i]) a.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[i]}</svg>${a.innerHTML}`; });
/* glide through the film instead of jumping; any input from the user takes over */
let gl = 0; const halt = () => { gl++; };
['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, halt, { passive: true }));
function glide(to) {
  if (reduce) return scrollTo(0, to);
  const me = ++gl, from = scrollY, t0 = performance.now(), ms = Math.min(2600, 700 + Math.abs(to - from) * .45);
  (function step(now) { if (me !== gl) return; const x = clamp((now - t0) / ms); scrollTo(0, mix(from, to, x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x))); if (x < 1) requestAnimationFrame(step); })(t0);
}
const openMenu = v => { menu.hidden = !v; dot.setAttribute('aria-expanded', v); };
dot.onclick = e => { e.stopPropagation(); openMenu(menu.hidden); };
addEventListener('click', e => {
  const a = e.target.closest('#site a:is([data-t],[data-to])');
  if (a) { e.preventDefault(); glide(a.dataset.to ? $(a.dataset.to).getBoundingClientRect().top + scrollY - 63 : warp(+a.dataset.t, 1, 0) * reel()); }
  if (!menu.hidden) openMenu(false);
});
addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
})();

/* language switch, and one button that always leads to the right dashboard */
(() => {
  const b = document.getElementById('lang'); b.onclick = switchLang;
  b.textContent = EN ? 'ع' : 'EN'; b.lang = EN ? 'ar' : 'en'; b.setAttribute('aria-label', EN ? 'العربية' : 'English');
  addEventListener('pageshow', () => {
    let role = ''; try { role = localStorage.getItem('coach-abdullah-role') || ''; } catch {}
    const d = document.querySelector('.dash'); d.href = { coach: 'coach.html', trainee: 'trainee.html' }[role] || 'login.html';
    d.textContent = role ? (EN ? 'My dashboard' : 'لوحتي') : (EN ? 'Sign in' : 'دخول');
    document.querySelectorAll('.nav .start, .menu .start').forEach(a => { a.hidden = !!role; });
  });
})();

/* =====================================================================
   PDF DOWNLOADS: program and reports, in the language of the page.
   Each A4 page is drawn on a canvas (so Arabic is shaped by the browser),
   then the pages are wrapped into one PDF file. No outside service is used.
   ===================================================================== */
const PDF = { W: 1240, H: 1754, M: 74, scale: 1.5 };
const inkOf = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK = { paper: '#FFFFFF', ink: inkOf('--ink'), soft: inkOf('--soft'), line: inkOf('--line'), dark: inkOf('--night'), dark2: inkOf('--night-2'), copper: inkOf('--brand'), apricot: inkOf('--pop'), tint: inkOf('--mist'), box: '#9AA3B8', warn: inkOf('--warn') };

const roundRect = (c, x, y, w, h, r) => c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);   // older phones get square corners

/* ---------- a small page writer ----------
   x is measured from the reading side: right in Arabic, left in English. */
const MARK = 'M50 12.61 65.32 52.7H34.68zM29.5 77.03 25.9 86.49H40.09L43.69 77.03zM70.5 77.03 74.1 86.49H59.91L56.31 77.03zM0 61.71H100V68.02H0zM16.67 52.25h6.31v9.46h-6.31zM16.67 68.02h6.31v9.46h-6.31zM6.31 46.85h8.56v14.86h-8.56zM6.31 68.02h8.56v14.86h-8.56zM77.03 52.25h6.31v9.46h-6.31zM77.03 68.02h6.31v9.46h-6.31zM85.14 46.85h8.56v14.86h-8.56zM85.14 68.02h8.56v14.86h-8.56z';   // the logo's mark, same shape as assets/mark.svg
class Sheet {
  constructor(title, name, o = {}) {   // o: { gym, coach } pictures (may be missing), { facts, full } what the first page shows
    Object.assign(this, { gym: null, coach: null, facts: [], full: true }, o); this.title = title; this.name = name; this.jpgs = []; this.no = 0;
    this.cv = document.createElement('canvas'); this.cv.width = PDF.W * PDF.scale; this.cv.height = PDF.H * PDF.scale;
    this.c = this.cv.getContext('2d'); this.page();
  }
  px(x, w = 0) { return EN ? x : PDF.W - x - w; }
  font(o) { return `${o.w || 400} ${o.s || 22}px ${o.head ? 'Montserrat' : 'Outfit'}, Alexandria, sans-serif`; }
  width(str, o) { this.c.font = this.font(o); return this.c.measureText(str).width; }
  text(str, x, y, o = {}) {
    const c = this.c; str = String(str ?? ''); c.font = this.font(o); c.fillStyle = o.c || INK.ink; c.textBaseline = 'alphabetic';
    const first = /[\u0600-\u06ff]|[A-Za-z]/.exec(str); c.direction = first ? (/[\u0600-\u06ff]/.test(first[0]) ? 'rtl' : 'ltr') : EN ? 'ltr' : 'rtl';
    const a = o.a || 'start'; c.textAlign = a === 'center' ? 'center' : (a === 'start') === EN ? 'left' : 'right';
    c.fillText(str, this.px(x), y);
  }
  lines(str, w, o) {
    const out = [];
    for (const para of String(str ?? '').split('\n')) {
      let cur = '';
      for (let word of para.split(/\s+/)) {
        while (this.width(word, o) > w) { let n = word.length; while (n > 1 && this.width(word.slice(0, n), o) > w) n--; if (cur) { out.push(cur); cur = ''; } out.push(word.slice(0, n)); word = word.slice(n); }
        const t = cur ? cur + ' ' + word : word;
        if (this.width(t, o) > w) { out.push(cur); cur = word; } else cur = t;
      }
      out.push(cur);
    }
    return out;
  }
  para(ls, x, y, o = {}, lh = 33) { ls.forEach((l, i) => this.text(l, x, y + i * lh, o)); return ls.length * lh; }
  box(x, y, w, h, r, fill) { const c = this.c; c.beginPath(); roundRect(c, this.px(x, w), y, w, h, r); c.fillStyle = fill; c.fill(); }
  rule(y, x = PDF.M, w = PDF.W - 2 * PDF.M, col = INK.line) { this.c.fillStyle = col; this.c.fillRect(this.px(x, w), y, w, 1.5); }
  page() {
    if (this.no) this.finish();
    this.no++; const c = this.c; c.setTransform(PDF.scale, 0, 0, PDF.scale, 0, 0);
    c.fillStyle = INK.paper; c.fillRect(0, 0, PDF.W, PDF.H);
    if (this.no === 1 && this.full) return this.cover();
    this.no === 1 ? this.top() : this.band();
    const y = PDF.H - 44; this.rule(PDF.H - 84); this.text(_('كابتن عبدالله صلاح بهيج'), PDF.M, y, { s: 18, c: INK.soft, w: 600 });
    this.made(PDF.W / 2, y, INK.soft, INK.ink); this.text(_('صفحة {0}', this.no), PDF.W - PDF.M, y, { s: 18, c: INK.soft, a: 'end' });
  }
  made(x, y, a, b) {   // the maker's signature, centred on x
    const o = { s: 15, w: 500 }, q = { s: 15, w: 700, head: 1 }, m = 'Made By ', n = 'Eng Omar Mohamed Ezzat', w = this.width(m, o), all = w + this.width(n, q), c = this.c, l = x - all / 2;
    c.direction = 'ltr'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = this.font(o); c.fillStyle = a; c.fillText(m, l, y); c.font = this.font(q); c.fillStyle = b; c.fillText(n, l + w, y);
  }
  logo(y, s, x0 = PDF.M) {
    const c = this.c, k = s * 1.95, x = this.px(x0, k); c.save(); c.translate(x, y - s * .85); c.scale(k / 100, k / 100); c.fillStyle = INK.apricot; c.fill(new Path2D(MARK), 'evenodd'); c.restore();
    const m = x0 + k + s * .35; this.text('COACH', m, y, { s, w: 800, head: 1, c: '#fff' }); this.text('ABDULLAH', m, y + s * .92, { s, w: 800, head: 1, c: INK.apricot });
  }
  /* a picture cut to fill a box; fy picks which height of the picture is kept (0 top, 1 bottom) */
  fill(img, x, y, w, h, r = 0, fy = .5) {
    const c = this.c, k = Math.max(w / img.width, h / img.height), sw = w / k, sh = h / k, X = this.px(x, w); c.save(); c.beginPath(); roundRect(c, X, y, w, h, r); c.clip();
    c.drawImage(img, (img.width - sw) / 2, (img.height - sh) * fy, sw, sh, X, y, w, h); c.restore();
  }
  shade(x, y, w, h, stops, across) { const c = this.c, X = this.px(x, w), g = across ? c.createLinearGradient(EN ? X : X + w, 0, EN ? X + w : X, 0) : c.createLinearGradient(0, y, 0, y + h); stops.forEach(([at, a]) => g.addColorStop(at, INK.dark + Math.round(a * 255).toString(16).padStart(2, '0'))); c.fillStyle = g; c.fillRect(X, y, w, h); }
  face(x, y, s, ring = INK.apricot) { if (!this.coach) return 0; const c = this.c, X = this.px(x, s) + s / 2; c.beginPath(); c.arc(X, y + s / 2, s / 2 + 4, 0, 7); c.fillStyle = ring; c.fill(); this.fill(this.coach, x, y, s, s, s / 2, 0); return s + 26; }
  cover() {
    const { W, H, M } = PDF, c = this.c; c.fillStyle = INK.dark; c.fillRect(0, 0, W, H);
    if (this.gym) this.fill(this.gym, 0, 0, W, H, 0, .5);
    this.shade(0, 0, W, 420, [[0, .82], [1, 0]]); this.shade(0, 620, W, H - 620, [[0, 0], [.42, .86], [.62, .97], [1, 1]]);
    this.logo(132, 44);
    const o = { s: 92, w: 800, head: 1 }; let ls; while ((ls = this.lines(this.title, W - 2 * M, o)).length > 2 && o.s > 50) o.s -= 4;
    const nm = this.lines(this.name, W - 2 * M, { s: 46, w: 600 })[0], rows = Math.ceil(this.facts.length / 3), base = H - 190 - rows * 122;
    this.para(ls, M, base - 176 - (ls.length - 1) * o.s * 1.28, { ...o, c: '#fff' }, o.s * 1.28);
    this.text(nm, M, base - 92, { s: 46, w: 600, c: INK.apricot }); this.text(_('اتعمل يوم {0}', longDate(iso())), M, base - 44, { s: 22, c: 'rgba(255,255,255,.8)' });
    const w = (W - 2 * M) / 3; this.facts.forEach(([k, v], i) => { const x = M + (i % 3) * w, y = base + Math.floor(i / 3) * 122; if (i % 3 === 0) this.rule(y, M, W - 2 * M, 'rgba(255,255,255,.2)');
      fitText(this, String(v), x, y + 58, w - 24, { s: 36, w: 700, c: '#fff' }); this.text(k, x, y + 94, { s: 20, c: 'rgba(255,255,255,.72)' }); });
    const y = H - 156, d = this.face(M, y, 84); this.text(_('كابتن عبدالله صلاح بهيج'), M + d, y + 52, { s: 25, w: 700, c: '#fff' });
    const q = this.width('Made By Eng Omar Mohamed Ezzat', { s: 15, w: 700, head: 1 }); this.made(this.px(W - M - q, q) + q / 2, y + 52, 'rgba(255,255,255,.62)', '#fff');
  }
  top() {   // one day's report opens with a shorter picture
    const { W, M } = PDF, H = 336, c = this.c; c.fillStyle = INK.dark; c.fillRect(0, 0, W, H);
    if (this.gym) this.fill(this.gym, 0, 0, W, H, 0, .44);
    this.shade(0, 0, W, H, [[0, .97], [.45, .84], [1, .1]], 1); this.logo(78, 30);
    fitText(this, this.title, M, 206, 720, { s: 54, w: 800, head: 1, c: '#fff' }); fitText(this, this.name, M, 256, 720, { s: 32, w: 600, c: INK.apricot }); this.text(_('اتعمل يوم {0}', longDate(iso())), M, 298, { s: 20, c: 'rgba(255,255,255,.82)' });
    this.y = H + 52; if (this.facts.length) drawFacts(this, this.facts);
  }
  band() { this.c.fillStyle = INK.dark; this.c.fillRect(0, 0, PDF.W, 92); this.logo(42, 21); this.text(this.lines(this.name, 600, { s: 21, w: 500 })[0], PDF.W - PDF.M, 55, { s: 21, w: 500, c: INK.apricot, a: 'end' }); this.y = 140; }
  finish() { const b = atob(this.cv.toDataURL('image/jpeg', .9).split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); this.jpgs.push(u); }
  need(h) { if (this.y + h > PDF.H - 112) this.page(); }
  heading(str, keep = 130) { this.need(keep); this.text(str, PDF.M, this.y + 34, { s: 44, w: 800, head: 1, c: INK.ink }); this.y += 76; }
  /* wrap the page pictures into a PDF file */
  file() {
    this.finish(); const enc = new TextEncoder(), parts = []; let at = 0; const off = [];
    const put = x => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); at += u.length; };
    const obj = (n, body) => { off[n] = at; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
    const n = this.jpgs.length, hex = 'FEFF' + [...(this.title + ' - ' + this.name)].map(ch => ch.length > 1 ? '' : ch.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase();
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, () => put(`<< /Type /Catalog /Pages 2 0 R /Lang (${EN ? 'en' : 'ar'}) /ViewerPreferences << /DisplayDocTitle true >> >>`));
    obj(2, () => put(`<< /Type /Pages /Count ${n} /Kids [${this.jpgs.map((x, i) => `${4 + i * 3} 0 R`).join(' ')}] >>`));
    obj(3, () => put(`<< /Title <${hex}> /Subject (Exercise drawings: Everkinetic, CC BY-SA 4.0, recoloured) >>`));
    this.jpgs.forEach((j, i) => {
      const a = 4 + i * 3, draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
      obj(a, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /I ${a + 2} 0 R >> >> /Contents ${a + 1} 0 R >>`));
      obj(a + 1, () => put(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
      obj(a + 2, () => { put(`<< /Type /XObject /Subtype /Image /Width ${this.cv.width} /Height ${this.cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`); put(j); put('\nendstream'); });
    });
    const x = at, total = 4 + n * 3; put(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let i = 1; i < total; i++) put(String(off[i]).padStart(10, '0') + ' 00000 n \n');
    put(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
}
/* an exercise's drawing, still, ready for the page. Missing drawings (or no internet) give null */
const figs = new Map();
function fig(id) {
  if (!id || !MOVE[id] || !drawn(id)) return Promise.resolve(null);
  if (!figs.has(id)) figs.set(id, fetch(`assets/moves/${id}.svg`).then(r => r.ok ? r.text() : Promise.reject()).then(async s => {
    const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s), k = 420 / Math.max(w, h);
    return pic('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/<style>.*?<\/style>/s, '<style>.a{display:none}</style>').replace('<svg ', `<svg width="${Math.round(w * k)}" height="${Math.round(h * k)}" `)));
  }).catch(() => { figs.delete(id); return null; }));
  return figs.get(id);
}
/* the drawing in its box; exercises without one show the tool's name */
function figBox(p, id, img, x, y, s) {
  p.box(x, y, s, s, s * .14, INK.tint);
  if (img) { const k = s * .84 / Math.max(img.width, img.height), w = img.width * k, h = img.height * k; p.c.drawImage(img, p.px(x, s) + (s - w) / 2, y + (s - h) / 2, w, h); }
  else if (MOVE[id]) fitText(p, TOOLS[MOVE[id].tool][EN ? 1 : 0], x + s / 2, y + s / 2 + 7, s - 16, { s: 20, w: 600, c: INK.soft, a: 'center' });
  else { const c = p.c, k = s * .5; c.save(); c.translate(p.px(x, s) + (s - k) / 2, y + (s - k) / 2); c.scale(k / 100, k / 100); c.fillStyle = INK.line; c.fill(new Path2D(MARK), 'evenodd'); c.restore(); }
}
const about = id => { const v = MOVE[id]; if (!v) return ''; const m = MOVES.find(m => m.k === v.m); return `${EN ? m.en : m.ar}، ${TOOLS[v.tool][EN ? 1 : 0]}`.replace('،', EN ? ',' : '،'); };
const longDate = d => `${DAYS[dayOf(d)]} ${+d.slice(8)}/${+d.slice(5, 7)}/${d.slice(0, 4)}`;
const pic = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; const t = setTimeout(() => ok(null), 12000); i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src; });
/* texts here go on a canvas, not into HTML */
const plainSets = x => x.s.map(s => s.r + unitTxt(x.id) + (+s.w ? ' × ' + s.w + _(' كجم') : '')).join(EN ? ', ' : '، ');
const plainSet = e => [e.s && !(e.s === '1' && unitOf(e.v) === 'min') && (e.s === '1' ? nSets(1) : _('{0} مجموعات', e.s)), e.r && e.r + (/^\d+$/.test(digits(e.r)) ? unitTxt(e.v) : '')].filter(Boolean).join(' × ');

/* ---------- the program ---------- */
function drawFacts(p, list) {
  const w = (PDF.W - 2 * PDF.M) / list.length;
  list.forEach(([k, v], i) => { const x = PDF.M + i * w; fitText(p, String(v), x, p.y + 34, w - 20, { s: 38, w: 700, c: INK.copper }); p.text(k, x, p.y + 70, { s: 20, c: INK.soft }); });
  p.y += 98; p.rule(p.y); p.y += 40;
}
function fitText(p, str, x, y, w, o) { let s = o.s; while (s > 16 && p.width(str, { ...o, s }) > w) s--; p.text(str, x, y, { ...o, s }); }
function bandRow(p, a, b, end) {
  const H = 92, o = { s: 34, w: 800, head: 1, c: '#fff' }, W = PDF.W - 2 * PDF.M; p.box(PDF.M, p.y, W, H, 18, INK.dark); p.text(a, PDF.M + 30, p.y + 58, o);
  const x = PDF.M + 30 + p.width(a, o) + 24, e = end ? p.width(end, { s: 21, w: 500 }) + 30 : 0; if (b) fitText(p, b, x, p.y + 57, PDF.W - PDF.M - 30 - e - x, { s: 27, w: 600, c: INK.apricot });
  if (end) p.text(end, PDF.W - PDF.M - 30, p.y + 56, { s: 21, w: 500, c: 'rgba(255,255,255,.82)', a: 'end' });
  p.y += H;
}
const perRep = e => e.r ? /^\d+$/.test(digits(e.r)) ? unitTxt(e.v).trim() : '' : '';
async function drawTraining(p, t) {
  p.heading(_('أيام التمرين'), 330);
  const { M, W } = PDF, w = (W - 2 * M - 6 * 10) / 7;
  WEEK.forEach((d, i) => { const x = M + i * (w + 10), on = t.program.days[d]; p.box(x, p.y, w, 96, 16, on ? INK.copper : INK.tint);
    fitText(p, DAYS[d], x + w / 2, p.y + 43, w - 14, { s: 22, w: 700, a: 'center', c: on ? '#fff' : INK.soft }); fitText(p, on ? nEx(on.ex.filter(e => e.n.trim()).length) : _('راحة'), x + w / 2, p.y + 74, w - 14, { s: 18, a: 'center', c: on ? '#fff' : INK.soft }); });
  p.y += 136;
  const cr = W - M - 70, cs = W - M - 220, tx = M + 206, tw = cs - 90 - tx, TH = 132;
  for (const d of activeDays(t)) {
    const x = t.program.days[d], ex = x.ex.filter(e => e.n.trim()), pics = await Promise.all(ex.map(e => fig(e.v)));
    const rows = ex.map(e => { const ls = p.lines(e.n, tw, { s: 27, w: 700 }), k = unitOf(e.v) === 'min' ? 0 : Math.min(6, +digits(e.s) || 0); return { ls, k, h: Math.max(TH + 28, 24 + ls.length * 36 + (about(e.v) ? 30 : 0) + (k ? 66 : 0) + 16) }; });
    const all = 92 + 18 + rows.reduce((a, b) => a + b.h, 0) + 40; p.need(all < 1450 ? all : 300);
    const head = () => { bandRow(p, DAYS[d], x.title, nEx(ex.length)); p.y += 18; }; head();
    if (!ex.length) { p.text(_('الكابتن لسه مكتبش تمارين اليوم ده.'), M + 30, p.y + 34, { s: 22, c: INK.soft }); p.y += 56; }
    ex.forEach((e, i) => {
      const { ls, k, h } = rows[i]; if (p.y + h > PDF.H - 100) { p.page(); head(); }
      const y = p.y; p.text(i + 1, M + 18, y + 14 + TH / 2 + 10, { s: 30, w: 800, head: 1, c: INK.copper, a: 'center' }); figBox(p, e.v, pics[i], M + 50, y + 14, TH);
      let ty = y + 44; p.para(ls, tx, ty, { s: 27, w: 700 }, 36); ty += (ls.length - 1) * 36; if (about(e.v)) { ty += 32; p.text(about(e.v), tx, ty, { s: 20, c: INK.soft }); }
      if (k) {   // one empty box for each set, to write the weight by hand on a printed page
        const lab = _('وزنك'), lw = p.width(lab, { s: 18, w: 500 }) + 14; p.text(lab, tx, ty + 47, { s: 18, w: 500, c: INK.soft }); const bw = Math.min(84, (tw - lw - (k - 1) * 8) / k);
        for (let j = 0; j < k; j++) { const c = p.c, X = p.px(tx + lw + j * (bw + 8), bw); c.beginPath(); roundRect(c, X, ty + 20, bw, 40, 9); c.strokeStyle = INK.box; c.lineWidth = 1.5; c.stroke(); }
      }
      const num = (v, l, cx, wd) => { fitText(p, v || '-', cx, y + 74, wd, { s: 42, w: 800, a: 'center', c: INK.ink }); if (v && l) p.text(l, cx, y + 106, { s: 19, c: INK.soft, a: 'center' }); };
      num(e.s, +digits(e.s) > 10 || +digits(e.s) < 3 ? _('مجموعة') : _('مجموعات'), cs, 130); const own = /^([\d٠-٩\-–]+)\s+(\D+)$/.exec((e.r || '').trim()); own ? num(own[1], own[2], cr, 150) : num(e.r, perRep(e) || (/^[\d٠-٩\s\-–]*$/.test(e.r || '') ? _('عدات') : ''), cr, 150);
      p.y += h; if (i < ex.length - 1) p.rule(p.y - 1);
    });
    p.y += 40;
  }
}
function drawMeals(p, t) {
  const ms = t.program.meals.filter(m => m.n.trim() || m.f.trim()), { M, W } = PDF;
  p.heading(_('الأكل كل يوم'), 260);
  if (!ms.length) { p.text(_('الكابتن لسه مكتبش نظام الأكل.'), M, p.y + 24, { s: 22, c: INK.soft }); p.y += 60; }
  const tx = M + 290, w = W - M - 30 - tx, lh = 38, o = { s: 25, w: 500 };
  for (const m of ms) {
    const ls = p.lines(m.f || '-', w, o), nl = p.lines(m.n || _('وجبة'), 226, { s: 29, w: 700 }), side = nl.length * 38 + (m.t ? 56 : 0), whole = Math.max(ls.length * lh, side) + 56; if (whole < 1300) p.need(whole);
    for (let i = 0; i < ls.length;) {   // a very long meal goes on in a second card
      p.need(side + 56); const n = Math.max(1, Math.min(ls.length - i, Math.floor((PDF.H - 112 - p.y - 56) / lh))), h = Math.max(n * lh, side) + 56;
      p.box(M, p.y, W - 2 * M, h, 18, INK.tint); p.para(nl, M + 30, p.y + 58, { s: 29, w: 700 }, 38);
      if (m.t) { const s = tm(m.t), q = { s: 21, w: 600, c: '#fff' }, bw = p.width(s, q) + 32, by = p.y + 30 + nl.length * 38 + 10; p.box(M + 30, by, bw, 40, 20, INK.copper); p.text(s, M + 30 + bw / 2, by + 27, { ...q, a: 'center' }); }
      p.para(ls.slice(i, i + n), tx, p.y + 56, o, lh); i += n; p.y += h + 16;
    }
  }
  p.y += 26;
}
function noteBox(p, title, body, col = INK.tint, ink = INK.ink, face = false) {
  const at = PDF.M + 30 + (face && p.coach ? 122 : 0), o = { s: 24, c: ink }, lh = 37, ls = p.lines(body, PDF.W - PDF.M - 30 - at, o); let i = 0; const lead = ls.length * lh + 120; if (lead < 1200) p.need(lead);
  while (i < ls.length) {
    p.need(170); const n = Math.max(1, Math.min(ls.length - i, Math.floor((PDF.H - 112 - p.y - 104) / lh))), h = Math.max(82 + n * lh + 18, face && p.coach ? 150 : 0);
    p.box(PDF.M, p.y, PDF.W - 2 * PDF.M, h, 18, col); if (face) p.face(PDF.M + 30, p.y + 28, 92, ink === '#fff' ? INK.apricot : INK.copper);
    p.text(title, at, p.y + 50, { s: 24, w: 700, c: ink === INK.ink ? INK.copper : ink === '#fff' ? INK.apricot : ink }); p.para(ls.slice(i, i + n), at, p.y + 94, o, lh); p.y += h + 20; i += n;
  }
}

/* ---------- reports ---------- */
const reportFacts = R => { const sum = f => R.reduce((a, r) => a + f(r), 0), exA = sum(r => r.plan.ex.length), exD = sum(r => r.plan.ex.filter(e => r.ex[e.id]?.done).length), mA = sum(r => r.plan.meals.length), mD = sum(r => r.plan.meals.filter(m => r.meals[m.id]?.st === 'ok').length);
  return [[_('تقرير'), R.length], [_('تمارين اتعملت'), exA ? _('{0} من {1}', exD, exA) : '-'], [_('وجبات زي النظام'), mA ? _('{0} من {1}', mD, mA) : '-']]; };
/* the weight of each exercise over the chosen days: name, a line, first and last */
function drawProgress(p, R, dates) {
  const all = {}; R.forEach((r, i) => (r.lifts || []).forEach(x => { const kg = Math.max(...x.s.map(s => +s.w || 0)); if (kg) (all[x.id] ||= { x, v: [] }).v.push(kg); }));
  const list = Object.values(all).filter(a => a.v.length > 1).sort((a, b) => b.v.length - a.v.length).slice(0, 8); if (!list.length) return;
  const { M, W } = PDF, H = 84, c = p.c; p.need(100 + list.length * H); p.text(_('تقدم الأوزان'), M, p.y + 26, { s: 28, w: 700 }); p.y += 48;
  for (const { x, v } of list) {
    const a = v[0], z = v[v.length - 1], up = Math.round((z - a) * 100) / 100, lo = Math.min(...v), hi = Math.max(...v), gx = M + 440, gw = 250, at = (k, i) => [p.px(gx + i * gw / (v.length - 1)), p.y + (hi === lo ? 40 : 60 - (k - lo) / (hi - lo) * 40)];
    fitText(p, EN || !x.a ? x.n : x.a, M, p.y + 48, 410, { s: 23, w: 600 });
    c.beginPath(); v.forEach((k, i) => c[i ? 'lineTo' : 'moveTo'](...at(k, i))); c.strokeStyle = INK.copper; c.lineWidth = 4; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.beginPath(); c.arc(...at(z, v.length - 1), 8, 0, 7); c.fillStyle = INK.copper; c.fill();
    p.text(_('من {0} إلى {1}', a, z) + _(' كجم'), gx + gw + 50, p.y + 48, { s: 23, w: 600 }); p.text(up ? '‎' + (up > 0 ? '+' : '-') + Math.abs(up) : '0', W - M, p.y + 48, { s: 27, w: 800, a: 'end', c: up > 0 ? INK.copper : INK.soft });
    p.y += H; p.rule(p.y - 4);
  }
  p.y += 36;
}
async function drawReports(p, t, dates, facts) {
  const R = dates.map(d => t.log[d].sent), { M, W } = PDF;
  if (dates.length > 1 || facts) { p.heading(_('تقارير المتابعة'), 320); p.text(dates.length > 1 ? _('من {0} إلى {1}', longDate(dates[0]), longDate(dates[dates.length - 1])) : longDate(dates[0]), M, p.y + 8, { s: 22, c: INK.soft }); p.y += 50; }
  if (facts) drawFacts(p, facts);
  drawProgress(p, R, dates);
  for (const d of dates) {
    const l = t.log[d], r = l.sent; p.need(420); bandRow(p, longDate(d), r.plan.title, ''); p.y += 14;
    const label = s => { p.need(150); p.text(s, M, p.y + 36, { s: 27, w: 700, c: INK.copper }); p.y += 56; };
    /* one line: picture, name, small text under it, and on the far side either sets as chips or a sentence */
    const row = ({ id, name, img, photo, sub, sets, end, col = INK.ink, off }) => {
      const S = photo ? 116 : 84, pad = img !== undefined || photo ? S + 24 : 0, x0 = M + pad, half = 400 - pad * .4, q = { s: 21, w: 600 }, ew = W - 2 * M - pad - half - 30;
      const nl = p.lines(name, half, { s: 24, w: 700 }), sl = sub ? p.lines(sub, half, { s: 19 }) : [], el = sets ? [] : p.lines(end || '', ew, { s: 23, w: 600 }), chips = [[]]; let cw = 0;
      if (sets) for (const s of sets) { const b = p.width(s, q) + 30; if (cw + b > ew && cw) { chips.push([]); cw = 0; } chips[chips.length - 1].push([s, b]); cw += b + 10; }
      const h = Math.max(pad ? S + 24 : 0, nl.length * 33 + sl.length * 28 + 34, sets ? chips.length * 54 + 26 : el.length * 34 + 34); p.need(Math.min(h, 1200));
      const y = p.y, mid = n => y + (h - n) / 2;
      if (photo) p.fill(photo, M, y + (h - S) / 2, S, S, 14); else if (pad) { p.c.globalAlpha = off ? .45 : 1; figBox(p, id, img, M, y + (h - S) / 2, S); p.c.globalAlpha = 1; }
      const ty = mid(nl.length * 33 + sl.length * 28) + 24; p.para(nl, x0, ty, { s: 24, w: 700, c: off ? INK.soft : INK.ink }, 33); p.para(sl, x0, ty + nl.length * 33 - 2, { s: 19, c: INK.soft }, 28);
      if (sets) chips.forEach((ln, i) => { let e = W - M - ln.reduce((a, b) => a + b[1] + 10, -10), cy = mid(chips.length * 54 - 10) + i * 54; for (const [s, b] of ln) { p.box(e, cy, b, 44, 12, INK.tint); p.text(s, e + b / 2, cy + 30, { ...q, a: 'center' }); e += b + 10; } });
      else p.para(el, W - M, mid(el.length * 34) + 25, { s: 23, w: 600, c: off ? INK.soft : col, a: 'end' }, 34);
      p.y += h; p.rule(p.y - 1);
    };
    const chip = x => x.s.map(s => s.r + (+s.w ? ' × ' + s.w + _(' كجم') : unitTxt(x.id)));
    label(_('التمرين'));
    if (!r.plan.ex.length) row({ name: _('يوم راحة'), off: 1 });
    for (const e of r.plan.ex) { const x = r.ex[e.id], on = x?.done, sets = planLift(r.lifts, e), diff = on && (digits(x.s) !== digits(e.s) || digits(x.r) !== digits(e.r));
      row({ id: e.v, name: e.n, img: await fig(e.v), off: !on, sub: diff ? _('المطلوب:') + ' ' + plainSet(e) : '', ...(on && sets ? { sets: chip(sets) } : { end: on ? [plainSet({ ...x, v: e.v }), x.w && x.w + _(' كجم')].filter(Boolean).join(' · ') : _('متعملش'), col: INK.copper }) }); }
    for (const x of extraLifts(r.lifts, r.plan.ex)) row({ id: x.id, name: EN || !x.a ? x.n : x.a, img: await fig(x.id), sub: [EN || !x.a ? '' : x.n, _('تمرين زيادة')].filter(Boolean).join('\n'), sets: chip(x) });
    if (r.moreEx) row({ name: _('نشاط زيادة'), end: r.moreEx });
    p.y += 18; label(_('الأكل'));
    for (const m of r.plan.meals) {
      const x = r.meals[m.id] || {}, src = picURL[r.pics[m.id]], photo = src ? await pic(src) : null;
      row({ name: m.n || _('وجبة'), photo, end: { ok: _('زي النظام'), other: String(x.txt || ''), skip: _('مأكلش') }[x.st] || _('مكتبش'), sub: x.st === 'other' ? _('النظام:') + '\n' + m.f : x.st === 'ok' ? m.f : '', col: x.st === 'ok' ? INK.copper : x.st === 'other' ? INK.warn : INK.soft });
    }
    if (r.moreFood) row({ name: r.plan.meals.length ? _('أكل زيادة') : _('أكل اليوم'), end: r.moreFood });
    if (!r.plan.meals.length && !r.moreFood) row({ name: _('مكتبش أكل'), off: 1 });
    p.y += 26;
    if (r.feel) { p.need(60); p.text(_('التمرين كان') + ': ' + _(r.feel), M, p.y + 24, { s: 24, w: 600 }); p.y += 52; }
    if (r.pain) noteBox(p, _('وجع أو تعب'), r.pain, inkOf('--warn-bg'), INK.warn);
    if (r.note) noteBox(p, _('ملاحظة المتدرب'), r.note);
    if (l.reply) noteBox(p, _('رد الكابتن'), l.reply, INK.dark, '#fff', true);
    p.y += 34;
  }
}

/* parts: { train, food, notes, reports: [dates] } */
async function makePDF(t, parts) {
  const dates = [...(parts.reports || [])].sort(), prog = parts.train || parts.food || parts.notes;
  const title = prog && dates.length ? _('ملف المتابعة الكامل') : dates.length ? _('تقارير المتابعة') : parts.train && parts.food ? _('برنامج التدريب والأكل') : parts.food ? _('نظام الأكل') : parts.train ? _('برنامج التدريب') : _('تعليمات الكابتن');
  await Promise.all([400, 500, 600, 700, 800].flatMap(w => ['Outfit', 'Alexandria', 'Montserrat'].map(f => document.fonts.load(`${w} 24px ${f}`, 'Aa ابج'))));
  const facts = [[_('الهدف'), _(t.goal)], [_('الأسبوع'), nDays(activeDays(t).length)], [_('الوزن'), t.weight + _(' كجم')], [_('الطول'), t.height + _(' سم')], [_('السن'), t.age + _(' سنة')], ...(t.program.kcal ? [[_('السعرات في اليوم'), t.program.kcal]] : [])];
  const rep = dates.length ? reportFacts(dates.map(d => t.log[d].sent)) : null, [gym, coach] = await Promise.all([pic('assets/cover.webp'), pic(COACH_PHOTO)]);
  const p = new Sheet(title, t.name, { gym, coach, full: !!prog || dates.length > 1, facts: prog ? facts : rep });
  if (p.full) p.page();
  if (parts.notes && t.program.notes.trim()) { noteBox(p, _('تعليمات الكابتن'), t.program.notes.trim(), INK.tint, INK.ink, true); p.y += 24; }
  if (parts.train) await drawTraining(p, t);
  if (parts.food) { if (parts.train && p.y > 700) p.page(); drawMeals(p, t); }
  if (dates.length) { if (prog && p.y > 200) p.page(); await drawReports(p, t, dates, prog ? rep : null); }
  handOver(URL.createObjectURL(p.file()), `${(t.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'trainee').slice(0, 40)} ${iso()}.pdf`);
}

/* iPhones may ignore a download that starts by itself after a wait, so there the
   person gets a button to tap; everywhere else the file simply downloads */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
function handOver(url, name) {
  setTimeout(() => URL.revokeObjectURL(url), 600000);
  const a = document.createElement('a'); a.href = url; a.download = name;
  if (!IOS) { document.body.append(a); a.click(); return a.remove(); }
  const d = document.createElement('dialog'); d.className = 'ready';
  d.innerHTML = `<h2>${_('الملف جاهز')}</h2><div class="acts"><button class="b" type="button">${_('إغلاق')}</button></div>`;
  a.className = 'b p'; a.textContent = _('حمّل الملف'); d.querySelector('.acts').prepend(a);
  d.querySelector('button').onclick = () => d.close(); d.onclose = () => d.remove(); app.append(d); d.showModal();
}

/* ---------- choosing what to download ---------- */
function askPDF(t, from) {
  document.getElementById('pdf')?.remove();
  const rs = reports(t), pr = hasProg(t), log = from === 'log' || !pr;
  const tick = (n, l, on, ok) => `<label><input type="checkbox" name="${n}" ${on && ok ? 'checked' : ''} ${ok ? '' : 'disabled'}><span>${l}</span></label>`, one = (v, l, on) => `<label><input type="radio" name="span" value="${v}" ${on ? 'checked' : ''}><span>${l}</span></label>`;
  const d = document.createElement('dialog'); d.id = 'pdf';
  d.innerHTML = `<form method="dialog" novalidate><h2>${_('تحميل PDF')}</h2><p class="muted">${esc(t.name)}</p>
    <fieldset><legend>${_('اختار اللي عايزه في الملف')}</legend><div class="opts">${tick('train', _('التمرين'), !log, activeDays(t).length)}${tick('food', _('الأكل'), !log, t.program.meals.length)}${tick('notes', _('تعليمات الكابتن'), !log, t.program.notes.trim())}${tick('reports', _('التقارير'), log, rs.length)}</div></fieldset>
    <fieldset class="span"><legend>${_('الفترة')}</legend><div class="opts">${one('last', _('آخر تقرير'))}${one('7', _('آخر 7 أيام'), 1)}${one('30', _('آخر 30 يوم'))}${one('pick', _('من تاريخ لتاريخ'))}</div>
      <div class="g2 dates"><label class="f"><span>${_('من')}</span><input class="in" type="date" name="a" value="${rs[rs.length - 1] || iso()}" min="${rs[rs.length - 1] || ''}" max="${iso()}"></label><label class="f"><span>${_('إلى')}</span><input class="in" type="date" name="b" value="${iso()}" max="${iso()}"></label></div></fieldset>
    <div class="err" role="alert"></div><div class="acts"><button class="b p" type="submit">${_('حمّل الملف')}</button><button class="b" type="button" value="x">${_('إلغاء')}</button></div></form>`;
  app.append(d); const f = d.firstChild, sync = () => { d.querySelector('.span').hidden = !f.reports.checked; d.querySelector('.dates').hidden = f.span.value !== 'pick'; }; sync(); f.onchange = sync;
  f.querySelector('[value=x]').onclick = () => d.close(); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); };
  f.onsubmit = async e => {
    e.preventDefault(); const err = f.querySelector('.err'); err.textContent = '';
    const v = f.span.value, lo = v === 'pick' ? f.a.value : ago(v - 1), hi = v === 'pick' ? f.b.value : iso();
    const parts = { train: f.train.checked, food: f.food.checked, notes: f.notes.checked, reports: !f.reports.checked ? [] : v === 'last' ? rs.slice(0, 1) : rs.filter(x => x >= lo && x <= hi) };
    if (f.reports.checked && !parts.reports.length) return err.textContent = _('مفيش تقارير في الفترة دي.');
    if (!parts.train && !parts.food && !parts.notes && !parts.reports.length) return err.textContent = _('اختار جزء واحد على الأقل.');
    await working(f.querySelector('.p'), () => makePDF(t, parts)).then(() => d.close(), x => { console.warn(x); err.textContent = _('الملف متعملش. جرب تاني.'); });
  };
  d.showModal();
}
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a=pdf],[data-a=pdfday]'); if (!b) return;
  const t = find(b.dataset.id); if (!t) return;
  if (b.dataset.a === 'pdf') return askPDF(t, b.dataset.v);
  working(b, () => makePDF(t, { reports: [b.dataset.v] })).catch(e => { console.warn(e); toastMsg(_('الملف متعملش. جرب تاني.')); });
});

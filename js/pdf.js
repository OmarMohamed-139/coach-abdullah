/* =====================================================================
   PDF DOWNLOADS: program and reports, in the language of the page.
   Each A4 page is drawn on a canvas (so Arabic is shaped by the browser),
   then the pages are wrapped into one PDF file. No outside service is used.
   ===================================================================== */
const PDF = { W: 1240, H: 1754, M: 84, scale: 1.5 };
const inkOf = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK = { paper: '#FFFFFF', ink: inkOf('--ink'), soft: inkOf('--soft'), line: inkOf('--line'), dark: inkOf('--night'), dark2: inkOf('--night-2'), copper: inkOf('--brand'), apricot: inkOf('--pop'), tint: inkOf('--mist'), warn: inkOf('--warn') };

const roundRect = (c, x, y, w, h, r) => c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);   // older phones get square corners

/* ---------- a small page writer ----------
   x is measured from the reading side: right in Arabic, left in English. */
const MARK = 'M50 12.61 65.32 52.7H34.68zM29.5 77.03 25.9 86.49H40.09L43.69 77.03zM70.5 77.03 74.1 86.49H59.91L56.31 77.03zM0 61.71H100V68.02H0zM16.67 52.25h6.31v9.46h-6.31zM16.67 68.02h6.31v9.46h-6.31zM6.31 46.85h8.56v14.86h-8.56zM6.31 68.02h8.56v14.86h-8.56zM77.03 52.25h6.31v9.46h-6.31zM77.03 68.02h6.31v9.46h-6.31zM85.14 46.85h8.56v14.86h-8.56zM85.14 68.02h8.56v14.86h-8.56z';   // the logo's mark, same shape as assets/mark.svg
class Sheet {
  constructor(title, name, photo) {
    this.title = title; this.name = name; this.photo = photo; this.jpgs = []; this.no = 0;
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
    this.no === 1 ? this.cover() : this.band();
    this.rule(PDF.H - 84); this.text(_('كابتن عبدالله صلاح بهيج'), PDF.M, PDF.H - 46, { s: 18, c: INK.soft, w: 500 });
    this.text(_('صفحة {0}', this.no), PDF.W - PDF.M, PDF.H - 46, { s: 18, c: INK.soft, a: 'end' });
  }
  logo(y, s) {
    const c = this.c, k = s * 1.95, x = this.px(PDF.M, k); c.save(); c.translate(x, y - s * .85); c.scale(k / 100, k / 100); c.fillStyle = INK.apricot; c.fill(new Path2D(MARK), 'evenodd'); c.restore();
    const m = PDF.M + k + s * .35; this.text('COACH', m, y, { s, w: 800, head: 1, c: '#fff' }); this.text('ABDULLAH', m, y + s * .92, { s, w: 800, head: 1, c: INK.apricot });
  }
  cover() {
    const c = this.c, H = 372, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, INK.dark2); g.addColorStop(1, INK.dark);
    c.fillStyle = g; c.fillRect(0, 0, PDF.W, H);
    if (this.photo) {
      const w = H * this.photo.width / this.photo.height, x = this.px(PDF.W - w, w); c.drawImage(this.photo, x, 0, w, H);
      const f = EN ? c.createLinearGradient(x - 1, 0, x + w * .5, 0) : c.createLinearGradient(x + w + 1, 0, x + w * .5, 0);
      f.addColorStop(0, INK.dark2); f.addColorStop(1, INK.dark2 + '00'); c.fillStyle = f; c.fillRect(x - 2, 0, w + 4, H);
    }
    this.logo(78, 30);
    let s = 52; while (s > 34 && this.width(this.title, { s, w: 800, head: 1 }) > 720) s -= 2;
    this.text(this.title, PDF.M, 226, { s, w: 800, head: 1, c: '#fff' });
    const n = this.lines(this.name, 700, { s: 32, w: 600 })[0]; this.text(n, PDF.M, 280, { s: 32, w: 600, c: INK.apricot });
    this.text(_('اتعمل يوم {0}', longDate(iso())), PDF.M, 326, { s: 20, c: 'rgba(255,255,255,.78)' });
    this.y = H + 62;
  }
  band() { this.c.fillStyle = INK.dark; this.c.fillRect(0, 0, PDF.W, 92); this.logo(42, 21); this.text(this.lines(this.name, 600, { s: 21, w: 500 })[0], PDF.W - PDF.M, 55, { s: 21, w: 500, c: INK.apricot, a: 'end' }); this.y = 150; }
  finish() { const b = atob(this.cv.toDataURL('image/jpeg', .9).split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); this.jpgs.push(u); }
  need(h) { if (this.y + h > PDF.H - 112) this.page(); }
  heading(str, keep = 130) { this.need(keep); this.text(str, PDF.M, this.y + 26, { s: 33, w: 800, head: 1, c: INK.copper }); this.y += 58; }
  /* wrap the page pictures into a PDF file */
  file() {
    this.finish(); const enc = new TextEncoder(), parts = []; let at = 0; const off = [];
    const put = x => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); at += u.length; };
    const obj = (n, body) => { off[n] = at; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
    const n = this.jpgs.length, hex = 'FEFF' + [...(this.title + ' - ' + this.name)].map(ch => ch.length > 1 ? '' : ch.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase();
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, () => put(`<< /Type /Catalog /Pages 2 0 R /Lang (${EN ? 'en' : 'ar'}) /ViewerPreferences << /DisplayDocTitle true >> >>`));
    obj(2, () => put(`<< /Type /Pages /Count ${n} /Kids [${this.jpgs.map((x, i) => `${4 + i * 3} 0 R`).join(' ')}] >>`));
    obj(3, () => put(`<< /Title <${hex}> >>`));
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
const longDate = d => `${DAYS[dayOf(d)]} ${+d.slice(8)}/${+d.slice(5, 7)}/${d.slice(0, 4)}`;
const pic = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; const t = setTimeout(() => ok(null), 12000); i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src; });
/* texts here go on a canvas, not into HTML */
const plainSets = x => x.s.map(s => s.r + unitTxt(x.id) + (+s.w ? ' × ' + s.w + _(' كجم') : '')).join(EN ? ', ' : '، ');
const plainSet = e => [e.s && !(e.s === '1' && unitOf(e.v) === 'min') && (e.s === '1' ? nSets(1) : _('{0} مجموعات', e.s)), e.r && e.r + (/^\d+$/.test(digits(e.r)) ? unitTxt(e.v) : '')].filter(Boolean).join(' × ');

/* ---------- the program ---------- */
function drawFacts(p, list) {
  const w = (PDF.W - 2 * PDF.M) / list.length;
  list.forEach(([k, v], i) => { const x = PDF.M + i * w; fitText(p, String(v), x, p.y + 30, w - 16, { s: 30, w: 700 }); p.text(k, x, p.y + 64, { s: 19, c: INK.soft }); });
  p.y += 92; p.rule(p.y); p.y += 48;
}
function fitText(p, str, x, y, w, o) { let s = o.s; while (s > 16 && p.width(str, { ...o, s }) > w) s--; p.text(str, x, y, { ...o, s }); }
function bandRow(p, a, b, end) {
  p.box(PDF.M, p.y, PDF.W - 2 * PDF.M, 60, 12, INK.dark); p.text(a, PDF.M + 24, p.y + 39, { s: 24, w: 700, c: '#fff' });
  const x = PDF.M + 24 + p.width(a, { s: 24, w: 700 }) + 20; if (b) fitText(p, b, x, p.y + 39, 600, { s: 24, w: 500, c: INK.apricot });
  if (end) p.text(end, PDF.W - PDF.M - 24, p.y + 38, { s: 20, c: 'rgba(255,255,255,.8)', a: 'end' });
  p.y += 60;
}
function drawTraining(p, t) {
  p.heading(_('أيام التمرين'), 330);
  const w = (PDF.W - 2 * PDF.M - 6 * 10) / 7;
  WEEK.forEach((d, i) => { const x = PDF.M + i * (w + 10), on = t.program.days[d]; p.box(x, p.y, w, 88, 12, on ? INK.copper : INK.tint);
    p.text(DAYS[d], x + w / 2, p.y + 39, { s: 20, w: 700, a: 'center', c: on ? '#fff' : INK.soft }); p.text(on ? nEx(on.ex.filter(e => e.n.trim()).length) : _('راحة'), x + w / 2, p.y + 68, { s: 17, a: 'center', c: on ? '#fff' : INK.soft }); });
  p.y += 126;
  const cs = PDF.W - PDF.M - 330, cr = PDF.W - PDF.M - 110;
  for (const d of activeDays(t)) {
    const x = t.program.days[d], ex = x.ex.filter(e => e.n.trim()), rowsH = ex.map(e => Math.max(1, p.lines(e.n, 560, { s: 23, w: 600 }).length) * 32 + 26);
    const all = 60 + 44 + rowsH.reduce((a, b) => a + b, 0) + 36; p.need(all < 1300 ? all : 260);
    const head = () => { bandRow(p, DAYS[d], x.title, nEx(ex.length)); if (!ex.length) return; p.text(_('مجموعات'), cs, p.y + 34, { s: 18, c: INK.soft, a: 'center' }); p.text(_('عدات'), cr, p.y + 34, { s: 18, c: INK.soft, a: 'center' }); p.y += 44; };
    head();
    if (!ex.length) { p.text(_('الكابتن لسه مكتبش تمارين اليوم ده.'), PDF.M + 24, p.y + 40, { s: 21, c: INK.soft }); p.y += 56; }
    ex.forEach((e, i) => {
      const h = rowsH[i]; if (p.y + h > PDF.H - 112) { p.page(); head(); }
      p.text(i + 1, PDF.M + 24, p.y + 36, { s: 23, w: 700, c: INK.copper }); p.para(p.lines(e.n, 560, { s: 23, w: 600 }), PDF.M + 70, p.y + 36, { s: 23, w: 600 }, 32);
      fitText(p, e.s || '-', cs, p.y + 36, 150, { s: 23, w: 600, a: 'center' }); fitText(p, e.r ? e.r + (unitOf(e.v) !== 'reps' && /^\d+$/.test(digits(e.r)) ? unitTxt(e.v) : '') : '-', cr, p.y + 36, 190, { s: 23, w: 600, a: 'center' });
      p.y += h; if (i < ex.length - 1) p.rule(p.y);
    });
    p.y += 36;
  }
}
function drawMeals(p, t) {
  const ms = t.program.meals.filter(m => m.n.trim() || m.f.trim());
  p.heading(_('الأكل كل يوم'), 220);
  if (!ms.length) { p.text(_('الكابتن لسه مكتبش نظام الأكل.'), PDF.M, p.y + 24, { s: 22, c: INK.soft }); p.y += 60; }
  const tx = PDF.M + 230, w = PDF.W - PDF.M - tx;
  ms.forEach((m, i) => {
    const ls = p.lines(m.f || '-', w, { s: 23 }), h = Math.max(ls.length * 34, m.t ? 66 : 34) + 40; p.need(Math.min(h, 1200));
    fitText(p, m.n || _('وجبة'), PDF.M, p.y + 34, 210, { s: 25, w: 700 }); if (m.t) p.text(tm(m.t), PDF.M, p.y + 66, { s: 20, c: INK.copper, w: 600 });
    ls.forEach((l, j) => { if (p.y + 34 + j * 0 > PDF.H - 130) p.page(); p.text(l, tx, p.y + 34, { s: 23 }); p.y += 34; });
    p.y += h - ls.length * 34; if (i < ms.length - 1) p.rule(p.y - 8);
  });
  p.y += 30;
}
function noteBox(p, title, body, col = INK.tint, ink = INK.ink) {
  const ls = p.lines(body, PDF.W - 2 * PDF.M - 56, { s: 22 }); let i = 0;
  while (i < ls.length) {
    p.need(150); const n = Math.max(1, Math.min(ls.length - i, Math.floor((PDF.H - 112 - p.y - 90) / 33))), h = 66 + n * 33 + 14;
    p.box(PDF.M, p.y, PDF.W - 2 * PDF.M, h, 14, col); p.text(title, PDF.M + 28, p.y + 42, { s: 21, w: 700, c: ink === INK.ink ? INK.copper : ink });
    p.para(ls.slice(i, i + n), PDF.M + 28, p.y + 80, { s: 22, c: ink }); p.y += h + 18; i += n;
  }
}

/* ---------- reports ---------- */
async function drawReports(p, t, dates) {
  const R = dates.map(d => t.log[d].sent), sum = (f) => R.reduce((a, r) => a + f(r), 0);
  const exA = sum(r => r.plan.ex.length), exD = sum(r => r.plan.ex.filter(e => r.ex[e.id]?.done).length), mA = sum(r => r.plan.meals.length), mD = sum(r => r.plan.meals.filter(m => r.meals[m.id]?.st === 'ok').length);
  p.heading(_('تقارير المتابعة'), 320);
  p.text(dates.length > 1 ? _('من {0} إلى {1}', longDate(dates[0]), longDate(dates[dates.length - 1])) : longDate(dates[0]), PDF.M, p.y + 12, { s: 21, c: INK.soft }); p.y += 46;
  drawFacts(p, [[_('تقرير'), dates.length], [_('تمارين اتعملت'), exA ? _('{0} من {1}', exD, exA) : '-'], [_('وجبات زي النظام'), mA ? _('{0} من {1}', mD, mA) : '-']]);
  const full = PDF.W - 2 * PDF.M;
  for (const d of dates) {
    const l = t.log[d], r = l.sent; p.need(300); bandRow(p, longDate(d), r.plan.title, ''); p.y += 10;
    const label = s => { p.need(90); p.text(s, PDF.M, p.y + 32, { s: 21, w: 700, c: INK.copper }); p.y += 46; };
    const row = (name, end, sub, col, img) => {
      const nl = p.lines(name, 430, { s: 22, w: 600 }), el = p.lines(end, 540 - (img ? 130 : 0), { s: 22, w: 500 }), sl = sub ? p.lines(sub, full - (img ? 140 : 0), { s: 19 }) : [];
      const h = Math.max(Math.max(nl.length, el.length) * 32 + sl.length * 28 + 22, img ? 128 : 0); p.need(Math.min(h, 1200));
      const ex = img ? PDF.W - PDF.M - 130 : PDF.W - PDF.M;
      p.para(nl, PDF.M, p.y + 30, { s: 22, w: 600, c: col === INK.soft ? INK.soft : INK.ink }, 32); el.forEach((x, i) => p.text(x, ex, p.y + 30 + i * 32, { s: 22, w: 500, c: col, a: 'end' }));
      p.para(sl, PDF.M, p.y + 30 + Math.max(nl.length, el.length) * 32 - 2, { s: 19, c: INK.soft }, 28);
      if (img) { const c = p.c, x = p.px(PDF.W - PDF.M - 112, 112), k = Math.min(img.width, img.height); c.save(); c.beginPath(); roundRect(c, x, p.y + 8, 112, 112, 10); c.clip(); c.drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, x, p.y + 8, 112, 112); c.restore(); }
      p.y += h; p.rule(p.y - 4);
    };
    label(_('التمرين'));
    if (!r.plan.ex.length) row(_('يوم راحة'), '', '', INK.soft);
    for (const e of r.plan.ex) { const x = r.ex[e.id], on = x?.done, sets = planLift(r.lifts, e), now = on ? sets ? plainSets(sets) : [plainSet({ ...x, v: e.v }), x.w && x.w + _(' كجم')].filter(Boolean).join(' · ') : _('متعملش'), diff = on && (digits(x.s) !== digits(e.s) || digits(x.r) !== digits(e.r)); row(e.n, now, diff ? _('المطلوب:') + ' ' + plainSet(e) : '', on ? INK.copper : INK.soft); }
    for (const x of extraLifts(r.lifts, r.plan.ex)) row(EN || !x.a ? x.n : x.a, plainSets(x), EN || !x.a ? '' : x.n, INK.copper);
    if (r.moreEx) row(_('نشاط زيادة'), r.moreEx, '', INK.ink);
    p.y += 12; label(_('الأكل'));
    for (const m of r.plan.meals) {
      const x = r.meals[m.id] || {}, src = picURL[r.pics[m.id]], img = src ? await pic(src) : null;
      row(m.n || _('وجبة'), { ok: _('زي النظام'), other: String(x.txt || ''), skip: _('مأكلش') }[x.st] || _('مكتبش'), x.st === 'other' ? _('النظام:') + '\n' + m.f : x.st === 'ok' ? m.f : '', x.st === 'ok' ? INK.copper : x.st === 'other' ? INK.warn : INK.soft, img);
    }
    if (r.moreFood) row(r.plan.meals.length ? _('أكل زيادة') : _('أكل اليوم'), r.moreFood, '', INK.ink);
    if (!r.plan.meals.length && !r.moreFood) row(_('مكتبش أكل'), '', '', INK.soft);
    p.y += 20;
    if (r.feel) { p.need(60); p.text(_('التمرين كان') + ': ' + _(r.feel), PDF.M, p.y + 24, { s: 22, w: 500 }); p.y += 48; }
    if (r.pain) noteBox(p, _('وجع أو تعب'), r.pain, inkOf('--warn-bg'), INK.warn);
    if (r.note) noteBox(p, _('ملاحظة المتدرب'), r.note);
    if (l.reply) noteBox(p, _('رد الكابتن'), l.reply, INK.dark, '#fff');
    p.y += 34;
  }
}

/* parts: { train, food, notes, reports: [dates] } */
async function makePDF(t, parts) {
  const dates = [...(parts.reports || [])].sort(), prog = parts.train || parts.food || parts.notes;
  const title = prog && dates.length ? _('ملف المتابعة الكامل') : dates.length ? _('تقارير المتابعة') : parts.train && parts.food ? _('برنامج التدريب والأكل') : parts.food ? _('نظام الأكل') : parts.train ? _('برنامج التدريب') : _('تعليمات الكابتن');
  await Promise.all([400, 500, 600, 700, 800].flatMap(w => ['Outfit', 'Alexandria', 'Montserrat'].map(f => document.fonts.load(`${w} 24px ${f}`, 'Aa ابج'))));
  const p = new Sheet(title, t.name, await pic(COACH_PHOTO));
  if (prog) drawFacts(p, [[_('الهدف'), _(t.goal)], [_('الأسبوع'), nDays(activeDays(t).length)], [_('الوزن'), t.weight + _(' كجم')], [_('الطول'), t.height + _(' سم')], [_('السن'), t.age + _(' سنة')], ...(t.program.kcal ? [[_('السعرات في اليوم'), t.program.kcal]] : [])]);
  if (parts.notes && t.program.notes.trim()) { noteBox(p, _('تعليمات الكابتن'), t.program.notes.trim()); p.y += 24; }
  if (parts.train) drawTraining(p, t);
  if (parts.food) drawMeals(p, t);
  if (dates.length) { if (prog) p.page(); await drawReports(p, t, dates); }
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

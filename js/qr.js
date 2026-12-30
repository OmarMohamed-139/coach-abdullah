/* =====================================================================
   SIGN-UP QR CODE (coach.html): a trainee scans it and lands on the form.
   The code is made here in the browser; it holds only the form's address.
   ===================================================================== */
const JOIN_URL = /^https?:$/.test(location.protocol) ? new URL('join.html', location.href).href : 'https://omarmohamed-139.github.io/coach-abdullah/join.html';

/* draw the code with a white margin around it, which cameras need */
function drawQR(c, x, y, size) {
  const q = qrcode(0, 'M'); q.addData(JOIN_URL); q.make();
  const n = q.getModuleCount(), k = Math.floor(size / (n + 8)), at = Math.floor((size - k * n) / 2);
  c.fillStyle = '#fff'; c.fillRect(x, y, size, size); c.fillStyle = INK.ink;
  for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) if (q.isDark(r, i)) c.fillRect(x + at + i * k, y + at + r * k, k, k);
}

/* a poster to print and hang in the gym, or send as a picture */
async function qrPoster() {
  await Promise.all([600, 800].flatMap(w => ['Outfit', 'Alexandria', 'Montserrat'].map(f => document.fonts.load(`${w} 40px ${f}`, 'Aa ابج'))));
  const W = 1240, H = 1754, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W; cv.height = H;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, INK.dark2); g.addColorStop(1, INK.dark); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const line = (s, y, size, weight, col, head) => { c.direction = EN ? 'ltr' : 'rtl'; c.textAlign = 'center'; c.fillStyle = col; do { c.font = `${weight} ${size}px ${head ? 'Montserrat' : 'Outfit'}, Alexandria, sans-serif`; size -= 2; } while (c.measureText(s).width > W - 140); c.fillText(s, W / 2, y); };
  line(_('كابتن عبدالله صلاح بهيج'), 210, 76, 800, '#fff', true);
  line(_('امسح الكود وسجل بياناتك'), 320, 56, 600, INK.apricot);
  c.fillStyle = '#fff'; c.beginPath(); roundRect(c, 170, 420, 900, 900, 44); c.fill(); drawQR(c, 190, 440, 860);
  line(_('افتح كاميرا الموبايل ووجهها على الكود'), 1450, 44, 600, '#fff');
  c.direction = 'ltr'; line(JOIN_URL.replace(/^https?:\/\//, ''), 1560, 34, 600, INK.apricot);
  return new Promise(ok => cv.toBlob(ok, 'image/png'));
}

function showQR() {
  const d = document.createElement('dialog'); d.className = 'qr';
  d.innerHTML = `<h2>${_('QR الاشتراك')}</h2><p class="muted">${_('خلي المتدرب يمسحه بكاميرا الموبايل، وهتفتحله استمارة الاشتراك على طول.')}</p>
    <canvas width="840" height="840" role="img" aria-label="${_('QR الاشتراك')}"></canvas><p class="link" dir="ltr">${esc(JOIN_URL.replace(/^https?:\/\//, ''))}</p>
    <div class="acts"><button class="b p" type="button" data-q="poster">${_('حمّل صورة للطباعة')}</button><button class="b" type="button" data-q="copy">${_('انسخ اللينك')}</button><button class="b" type="button" data-q="close">${_('إغلاق')}</button></div>`;
  drawQR(d.querySelector('canvas').getContext('2d'), 0, 0, 840);
  d.onclose = () => d.remove();
  d.onclick = async e => {
    const b = e.target.closest('[data-q]'); if (e.target === d || b?.dataset.q === 'close') return d.close(); if (!b) return;
    if (b.dataset.q === 'poster') return working(b, async () => handOver(URL.createObjectURL(await qrPoster()), 'coach-abdullah-qr.png'));
    try { await navigator.clipboard.writeText(JOIN_URL); b.textContent = _('اتنسخ'); }
    catch { getSelection().selectAllChildren(d.querySelector('.link')); }   // copying is blocked: select the address instead
  };
  app.append(d); d.showModal();
}
app.addEventListener('click', e => { if (e.target.closest('[data-a=qr]')) showQR(); });

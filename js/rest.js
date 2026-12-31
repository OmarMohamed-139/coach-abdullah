/* =====================================================================
   REST TIMER (trainee.html): starts by itself when a set is written down.
   It counts to a clock time, so it stays right if the phone sleeps; the
   sound can only play while the page is open.
   ===================================================================== */
(() => {
  const KEY = 'coach-abdullah-rest', CHOICES = [60, 90, 120, 180]; let len = 90, end = 0, tick = 0, box = null, ac = null, lock = null;
  try { const v = localStorage.getItem(KEY); if (v !== null) len = +v; } catch {}
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch {} };
  function beep() { try { [0, .22, .44].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .2); }); } catch {} navigator.vibrate?.([180, 90, 180]); }
  function stop() { clearInterval(tick); tick = 0; box?.remove(); box = null; document.documentElement.classList.remove('resting'); awake(false); }
  function draw() {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (!box) return;
    box.querySelector('b').textContent = left ? mmss(left) : _('يلا، المجموعة الجاية'); box.style.setProperty('--p', left / len); box.classList.toggle('done', !left);
    if (!left && tick) { clearInterval(tick); tick = 0; if (Date.now() - end < 4000) beep(); setTimeout(() => { if (!tick) stop(); }, 6000); }
  }
  function start() {
    stop(); if (!len) return;
    try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {}
    end = Date.now() + len * 1000; box = document.createElement('div'); box.className = 'restbar'; box.setAttribute('role', 'timer'); box.setAttribute('aria-label', _('عداد الراحة'));
    box.innerHTML = `<i></i><span>${_('راحة')}</span><b></b><button type="button" data-r="add">+30</button><button type="button" data-r="skip">${_('تخطي')}</button><select aria-label="${_('مدة الراحة')}">${CHOICES.map(s => `<option value="${s}" ${s === len ? 'selected' : ''}>${mmss(s)}</option>`).join('')}<option value="0">${_('من غير عداد')}</option></select>`;
    box.onclick = e => { const r = e.target.dataset.r; if (r === 'skip') stop(); if (r === 'add') { end = Math.max(end, Date.now()) + 30000; if (!tick) tick = setInterval(draw, 250); draw(); } };
    box.onchange = e => { len = +e.target.value; try { localStorage.setItem(KEY, len); } catch {} if (len) start(); else { stop(); toastMsg(_('العداد اتقفل. ترجعه من تحت خانة تسجيل المجموعة.')); } };
    document.body.append(box); document.documentElement.classList.add('resting'); awake(true); tick = setInterval(draw, 250); draw();
  }
  window.restStart = start;
  window.restOff = () => !len;
  window.restOn = () => { len = 90; try { localStorage.setItem(KEY, len); } catch {} };
  addEventListener('visibilitychange', () => { if (!document.hidden && tick) { awake(true); draw(); } });
})();

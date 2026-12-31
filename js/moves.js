/* =====================================================================
   EXERCISE LIBRARY: open it while training. Choose a muscle (from the list
   or on the 3D body), then the tool that is free: dumbbell, machine, cable.
   Shown in exercises.html, and as a tab in the trainee's page.
   ===================================================================== */
const inLang = o => EN ? o.en : o.ar;
let movesNode = null, moveNow = 'chest', moveTool = '', moveWord = '';
const moveOpen = new Set();   // families whose every form is shown
const movePick = {};   // exercise family -> the drawing chosen in it

function moveCard(m, g, gi) {
  const all = g.v.filter(v => (!moveTool || v.tool === moveTool) && (!moveWord || moveMatch(m, g, v))); if (!all.length) return '';
  const key = m.k + gi, v = all.find(x => x.id === movePick[key]) || all[0], both = v.how, list = all.length < 7 || moveOpen.has(key) ? all : all.filter((x, i) => i < 5 || x === v);
  return `<article class="mv"><header><h3>${EN ? g.en : `${g.ar} <span lang="en" dir="ltr">${g.en}</span>`}</h3></header>
    <div class="mvt" role="group" aria-label="${_('اختار الأداة')}">${list.map(x => `<button type="button" data-mv="${key}" data-id="${x.id}" aria-pressed="${x === v}">${TOOLS[x.tool][EN ? 1 : 0]}${list.filter(y => y.tool === x.tool).length > 1 ? `<small lang="en" dir="ltr">${x.name}</small>` : EN ? '' : `<small lang="en">${TOOLS[x.tool][1]}</small>`}</button>`).join('')}${list.length < all.length ? `<button type="button" class="mvmore" data-mvopen="${key}">${_('كل الأشكال ({0})', all.length)}</button>` : ''}</div>
    ${window.liftForm ? liftForm(v.id) : ''}<div class="mvb${drawn(v.id) ? '' : ' nodraw'}">${drawn(v.id) ? `<img src="assets/moves/${v.id}.svg" alt="${esc2(v.name)}" loading="lazy" width="300" height="300">` : ''}<div><h4 lang="en" dir="ltr">${v.name}</h4><p>${inLang(both)}</p>${v.watch ? `<p class="mvw"><b>${_('خد بالك')}</b> ${inLang(v.watch)}</p>` : ''}</div></div></article>`;
}
const esc2 = s => s.replace(/"/g, '&quot;');
const plain = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064b-\u0652-]/g, ' ').replace(/\s+/g, ' ');
/* English names said in Arabic, for the search box */
const SAID = { 'بنش': 'bench press', 'سكوات': 'squat', 'ديدليفت': 'deadlift', 'لات': 'lat', 'كيرل': 'curl', 'لانج': 'lunge', 'لانجز': 'lunge', 'بلانك': 'plank', 'ضغط': 'push up', 'عقله': 'pull up', 'متوازي': 'dip', 'رفرفه': 'raise', 'تفتيح': 'fly', 'كرانش': 'crunch', 'شراج': 'shrug', 'بول': 'pull', 'بوش': 'push', 'رو': 'row', 'تجديف': 'row', 'باي': 'biceps', 'تراي': 'triceps', 'رجل': 'leg', 'بريس': 'press', 'هامر': 'hammer', 'بريتشر': 'preacher', 'سمانه': 'calf' };
const moveMatch = (m, g, v, word = moveWord) => { const all = ' ' + plain([m.ar, m.en, g.ar, g.en, v.name, ...TOOLS[v.tool]].join(' ')); return plain(word).trim().split(' ').every(w => all.includes(w) || (SAID[w] && all.includes(' ' + SAID[w]))); };

function drawMoves() {
  const m = MOVES.find(x => x.k === moveNow), list = moveWord ? MOVES : [m];
  movesNode.querySelectorAll('[data-mk]').forEach(b => b.setAttribute('aria-pressed', !moveWord && b.dataset.mk === moveNow));
  movesNode.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === moveTool));
  const top = movesNode.querySelector('.lft'); if (top) top.innerHTML = liftTop();
  const html = list.map(x => { const cards = x.g.map((g, i) => moveCard(x, g, i)).join(''); return cards && `<section><h2>${EN ? x.en : `${x.ar} <span lang="en" dir="ltr">${x.en}</span>`}</h2>${cards}</section>`; }).join('');
  movesNode.querySelector('.mvl').innerHTML = html || `<p class="mvnone">${moveWord ? _('مفيش تمرين بالاسم ده. جرب اسم العضلة أو الأداة.') : _('مفيش تمارين بالأداة دي للعضلة دي. جرب أداة تانية.')} <button type="button" class="mvall" data-tool="" data-clear>${_('شوف كل التمارين')}</button></p>`;
  bodyShow(m);
}

/* the 3D body beside the list: turns to the chosen muscle and lights it */
let moveBody = null, bodyGoal = null, bodySpin = 0, bodyRun = 0;
function bodyShow(m) { bodyGoal = { yaw: m.yaw, y: m.y, dist: m.dist * .84, glow: m.glow }; bodySpin = 0; if (moveBody && !bodyRun) bodyRun = requestAnimationFrame(bodyStep); }
function bodyStep() {
  const s = moveBody.s, g = bodyGoal, k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : .12; let far = 0;
  let turn = (g.yaw + bodySpin - s.yaw) % (2 * Math.PI); if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI;
  s.yaw += turn * k; far += Math.abs(turn); for (const n of ['y', 'dist']) { const d = g[n] - s[n]; s[n] += d * k; far += Math.abs(d); }
  for (const [n] of PARTS) { const to = g.glow.includes(n) ? 1 : 0, d = to - (s.glow[n] || 0); s.glow[n] = (s.glow[n] || 0) + d * k; far += Math.abs(d); }
  moveBody.draw(); bodyRun = far > .004 && movesNode.isConnected ? requestAnimationFrame(bodyStep) : 0;
}
async function bodyStart(cv) {
  try {
    moveBody = await makeBody(cv, { bone: rgbOf('#C9CFDD'), muscle: rgbOf('#B4BED8'), pop: rgbOf(cssVar('--brand')), rim: [.5, .55, .7], boneRim: .25, muscleRim: .2 });
  } catch (e) { console.warn(e); return movesNode.classList.add('no3d'); }
  Object.assign(moveBody.s, { yaw: bodyGoal.yaw - 1.4, y: 0, dist: 4.4 }); bodyShow(MOVES.find(x => x.k === moveNow));
  addEventListener('resize', () => movesNode.isConnected && moveBody.draw());
  let from = null;
  cv.addEventListener('pointerdown', e => { from = { x: e.clientX, y: e.clientY, spin: bodySpin, far: 0 }; });
  addEventListener('pointermove', e => { if (!from) return; from.far = Math.max(from.far, Math.hypot(e.clientX - from.x, e.clientY - from.y)); bodySpin = from.spin + (e.clientX - from.x) * .011; if (!bodyRun) bodyRun = requestAnimationFrame(bodyStep); });
  addEventListener('pointercancel', () => { from = null; });
  addEventListener('pointerup', e => {
    if (!from) return; const tap = from.far < 7; from = null; if (!tap) return;
    const part = moveBody.at(e.clientX, e.clientY, p => MOVES.some(x => x.glow.includes(p))), m = MOVES.find(x => x.glow.includes(part)); if (m) { moveNow = m.k; moveWord = ''; movesNode.querySelector('input').value = ''; drawMoves(); }
  });
}

/* open the library at one exercise */
function openMove(id) {
  const f = MOVES.flatMap(m => m.g.map((g, i) => ({ m, g, key: m.k + i }))).find(f => f.g.v.some(v => v.id === id)); if (!f) return;
  moveNow = f.m.k; moveTool = moveWord = ''; movePick[f.key] = id; if (movesNode) movesNode.querySelector('input').value = '';
  go('#me/moves'); setTimeout(() => movesNode?.querySelector(`[data-mv="${f.key}"]`)?.closest('.mv').scrollIntoView({ block: 'start' }), 120);
}
/* the library is built once and kept, so the choices stay when the page around it is redrawn */
function showMoves(box) {
  if (!movesNode) {
    movesNode = document.createElement('div'); movesNode.className = 'moves';
    movesNode.innerHTML = `<div class="mvh"><h1>${_('مكتبة التمارين')}</h1><p>${_('اختار العضلة، وبعدين الأداة الفاضية قدامك في الجيم.')}</p></div>${window.liftTop ? '<div class="lft" aria-live="polite"></div>' : ''}
      <div class="mvg"><aside><div class="mv3"><canvas aria-hidden="true"></canvas><small>${_('دوس على العضلة، أو لف الجسم بصباعك')}</small></div>
        <div class="mvm" role="group" aria-label="${_('العضلات')}">${MOVES.map(m => `<button type="button" data-mk="${m.k}">${inLang(m)}</button>`).join('')}</div></aside>
      <div class="mvr"><div class="mvf"><input type="search" placeholder="${_('دور: بنش، Lat Pulldown، سكوات...')}" aria-label="${_('دور على تمرين')}">
        <div role="group" aria-label="${_('الأداة')}">${[['', _('الكل')], ...Object.entries(TOOLS).map(([k, t]) => [k, t[EN ? 1 : 0]])].map(([k, t]) => `<button type="button" data-tool="${k}">${t}</button>`).join('')}</div></div>
        <div class="mvl" aria-live="polite"></div>
        <p class="mvn">${_('برنامج الكابتن هو الأساس. لو حسيت بوجع حاد في مفصل، وقف التمرين وكلم الكابتن.')}</p>
        <p class="mvc">${_('الرسومات')}: <a href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. ${_('الجسم')}: BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 Japan</a>. ${_('الاتنين متعدلين للموقع.')}</p></div></div>`;
    movesNode.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mk) { moveNow = b.dataset.mk; moveWord = ''; movesNode.querySelector('input').value = ''; b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
      else if ('clear' in b.dataset) { moveTool = moveWord = ''; movesNode.querySelector('input').value = ''; }
      else if ('tool' in b.dataset) moveTool = b.dataset.tool;
      else if (b.dataset.mvopen) moveOpen.add(b.dataset.mvopen);
      else if (b.dataset.mv) { movePick[b.dataset.mv] = b.dataset.id; drawMoves(); return movesNode.querySelector(`[data-mv="${b.dataset.mv}"][data-id="${b.dataset.id}"]`)?.focus({ preventScroll: true }); }
      else return; drawMoves();
    });
    movesNode.querySelector('input').addEventListener('input', e => { moveWord = e.target.value.trim(); drawMoves(); });
    const want = location.hash.slice(1); if (MOVES.some(m => m.k === want)) moveNow = want;
    box.append(movesNode); drawMoves(); bodyStart(movesNode.querySelector('canvas')); return;
  }
  box.append(movesNode); drawMoves(); if (moveBody) bodyShow(MOVES.find(x => x.k === moveNow));
}

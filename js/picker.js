/* =====================================================================
   CHOOSING EXERCISES for a day of the program: every exercise in the
   library from A to Z, by name, muscle or tool. The coach can also add a
   name that is not in the library.
   pickMoves(t, day)        adds as many as are ticked
   pickMoves(t, day, ex)    replaces one typed name with a library exercise
   ===================================================================== */
const AZ = MOVES.flatMap(m => m.g.flatMap(g => g.v.map(v => ({ m, g, v })))).sort((a, b) => a.v.name.localeCompare(b.v.name, 'en'));
function pickMoves(t, day, swap) {
  const id = t.id, chosen = new Set(), had = new Set(t.program.days[day].ex.map(e => e.v).filter(Boolean)); let mus = '', tool = '', word = '';
  const d = document.createElement('dialog'); d.className = 'pick'; d.setAttribute('aria-label', _('اختار التمارين'));
  const chip = (k, v, tx) => `<button type="button" data-${k}="${v}" aria-pressed="${!v}">${tx}</button>`;
  d.innerHTML = `<div class="pkh"><div class="pkt"><h2>${swap ? _('اختار بدل {0}', esc(swap.n || _('التمرين'))) : _('تمارين يوم {0}', DAYS[day])}</h2><button class="x" type="button" data-shut aria-label="${_('اقفل')}">${X}</button></div>
      <input class="in" type="search" placeholder="${_('دور: بنش، Lat Pulldown، سكوات...')}" aria-label="${_('دور على تمرين')}">
      <div class="pkc" role="group" aria-label="${_('العضلات')}">${chip('mus', '', _('كل العضلات'))}${MOVES.map(m => chip('mus', m.k, inLang(m))).join('')}</div>
      <div class="pkc" role="group" aria-label="${_('الأداة')}">${chip('tl', '', _('كل الأدوات'))}${Object.entries(TOOLS).map(([k, x]) => chip('tl', k, x[EN ? 1 : 0])).join('')}</div></div>
    <div class="pkl"></div><div class="pkf"><button class="b p" type="button" data-add></button></div>`;
  const $ = s => d.querySelector(s);
  const foot = () => { const b = $('[data-add]'); b.hidden = !!swap; b.disabled = !chosen.size; b.textContent = chosen.size ? _('ضيف {0}', nEx(chosen.size)) : _('علّم على التمارين اللي عايزها'); };
  const draw = () => {
    d.querySelectorAll('[data-mus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mus === mus)); d.querySelectorAll('[data-tl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tl === tool));
    const list = AZ.filter(x => (!mus || x.m.k === mus) && (!tool || x.v.tool === tool) && (!word || moveMatch(x.m, x.g, x.v, word))); let az = '';
    const own = word ? `<button type="button" class="pko" data-own>${_('مش لاقيه؟ ضيف "{0}" بالاسم ده', esc(word))}</button>` : '';
    $('.pkl').innerHTML = `<p class="muted">${nEx(list.length)}</p>` + list.map(({ m, g, v }) => { const l = v.name[0], h = !word && l !== az ? `<h3 lang="en">${az = l}</h3>` : '';
      return `${h}<button type="button" class="pki" data-id="${v.id}" aria-pressed="${chosen.has(v.id)}" ${had.has(v.id) ? 'disabled' : ''}>${thumb(v.id)}<span><b lang="en" dir="ltr">${v.name}</b><small>${EN ? `${m.en} · ${TOOLS[v.tool][1]}` : `${m.ar} · ${g.ar} · ${TOOLS[v.tool][0]}`}</small></span><i>${had.has(v.id) ? _('موجود') : ''}</i></button>`; }).join('') + own; foot();
  };
  /* writes to the program as it is now, and can be undone */
  const save = fn => { const c = find(id); d.close(); if (!c?.program.days[day]) return; const old = snap(c.program); fn(c.program.days[day].ex); touch(c); redraw(c, 'train');
    toast(swap ? _('اتغير التمرين') : _('اتضافت التمارين'), () => { const c = find(id); if (c) { c.program = old; saveProgram(c, saved); again(); } }); };
  const made = v => ({ ...E(v.name, ...({ min: ['1', '20'], sec: ['3', '30'], reps: ['3', '12'] })[unitOf(v.id)]), v: v.id });
  d.addEventListener('input', e => { word = e.target.value.trim(); draw(); $('.pkl').scrollTop = 0; });
  d.addEventListener('click', e => {
    const b = e.target.closest('button'); if (e.target === d || (b && 'shut' in b.dataset)) return d.close(); if (!b) return;
    if ('mus' in b.dataset || 'tl' in b.dataset) { if ('mus' in b.dataset) mus = b.dataset.mus; else tool = b.dataset.tl; draw(); $('.pkl').scrollTop = 0; return b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    if ('own' in b.dataset) { const n = word; return save(ex => { const x = swap && ex.find(e => e.id === swap.id); if (x) x.n = n; else ex.push(E(n, '3', '12')); }); }
    if ('add' in b.dataset) return save(ex => ex.push(...[...chosen].map(i => made(MOVE[i]))));
    const i = b.dataset.id; if (!i) return;
    if (swap) return save(ex => { const x = ex.find(e => e.id === swap.id); if (x) Object.assign(x, { n: MOVE[i].name, v: i }); });
    chosen.has(i) ? chosen.delete(i) : chosen.add(i); b.setAttribute('aria-pressed', chosen.has(i)); foot();
  });
  d.addEventListener('close', () => d.remove()); app.append(d); draw(); d.showModal();
}

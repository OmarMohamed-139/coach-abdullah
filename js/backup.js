/* =====================================================================
   BACKUP (coach.html): the coach saves a copy of all the data on his device.
   Photos and passwords are not in it.
   ===================================================================== */
const TABLES = { trainees: 'id', programs: 'trainee_id', logs: 'date', replies: 'date', messages: 'id', payments: 'id', checkins: 'date' };
async function allData() {
  const names = Object.keys(TABLES), got = await Promise.all(names.map(t => rows(() => { const q = sb.from(t).select('*').order(TABLES[t]); return TABLES[t] === 'date' ? q.order('trainee_id') : q; })));
  return Object.fromEntries(names.map((t, i) => [t, got[i]]));
}
const lastBackup = () => { try { return localStorage.getItem('coach-abdullah-backup') || ''; } catch { return ''; } };
const saveFile = (parts, type, name) => handOver(URL.createObjectURL(new Blob(parts, { type })), name);
/* a sheet Excel opens. A text that starts like a formula gets a quote mark, so it is never run */
const cell = v => { const s = String(v ?? '').replace(/\r?\n/g, ' '); return `"${(/^[=+\-@\t]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; };
function sheet() {
  const head = ['الاسم', 'الموبايل', 'السن', 'الوزن (كجم)', 'الطول (سم)', 'الهدف', 'الباقة', 'الاشتراك بينتهي', 'إجمالي المدفوع', 'إصابات', 'أمراض', 'اتسجل يوم'].map(h => _(h));
  return '\ufeff' + [head, ...db.trainees.map(t => [t.name, t.phone, t.age, t.weight, t.height, _(t.goal), _(PLANS[t.plan] || ''), subOf(t)?.ends || '', t.pays.reduce((a, p) => a + p.amount, 0), t.injuries, t.illness, t.created_at.slice(0, 10)])].map(r => r.map((v, i) => i === 1 && r !== head ? `="${String(v).replace(/\D/g, '')}"` : cell(v)).join(',')).join('\r\n');
}
app.addEventListener('click', ev => {
  if (ev.target.closest('[data-backup]')) {
    const d = document.createElement('dialog'), last = lastBackup();
    d.innerHTML = `<h2>${_('نسخة احتياطية')}</h2><p class="muted" style="margin-top:6px">${_('نزّل نسخة مرة كل أسبوع واحفظها في مكان آمن، لأن فيها أرقام الناس وبياناتهم الصحية. الصور وكلمات السر مش فيها.')}</p>${last ? `<p style="margin-top:10px">${_('آخر نسخة: {0}', fullDate(last))}</p>` : ''}
      <div class="bk"><button class="b p" type="button" data-bk="all">${_('نسخة كاملة من كل البيانات')}</button><button class="b" type="button" data-bk="sheet">${_('كشف المتدربين يفتح في Excel')}</button></div><div class="err" role="alert"></div><div class="acts"><button class="b" type="button" data-shut>${_('إغلاق')}</button></div>`;
    d.onclose = () => d.remove(); app.append(d); return d.showModal();
  }
  const b = ev.target.closest('[data-bk]'); if (!b) return; const err = b.closest('dialog').querySelector('.err'), day = iso(); err.textContent = '';
  if (b.dataset.bk === 'sheet') return saveFile([sheet()], 'text/csv', `coach-abdullah-trainees-${day}.csv`);
  working(b, async () => { try { const data = await allData(); saveFile([JSON.stringify({ made_at: new Date().toISOString(), ...data }, null, 1)], 'application/json', `coach-abdullah-backup-${day}.json`); try { localStorage.setItem('coach-abdullah-backup', day); } catch {} toastMsg(_('النسخة نزلت: {0} متدرب و{1} تقرير.', data.trainees.length, data.logs.filter(l => l.sent).length)); } catch (e) { console.warn(e); err.textContent = why(e); } });
});

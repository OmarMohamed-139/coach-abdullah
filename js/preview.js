/* =====================================================================
   PREVIEW: preview-coach.html and preview-trainee.html show the dashboards
   without an account. This file stands in for the database: sample people,
   kept in this browser only. It never contacts the real database.
   ===================================================================== */
window.PREVIEW = true;
const CONFIG = { url: '', key: '' };
const supabase = (() => {
  const KEY = 'coach-abdullah-preview', day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const ME = 'sample-karim', wd = n => (new Date().getDay() + n + 7) % 7;
  function sample() {
    let n = 0; const X = (n_, s, r, v) => ({ id: 'x' + ++n, n: n_, s, r, v }), M = (n_, t, f) => ({ id: 'm' + ++n, n: n_, t, f });
    const person = (id, name, phone, age, weight, height, goal, want, injuries, illness, plan) => ({ id, name, phone, age, weight, height, goal, want, injuries, illness, plan, created_at: new Date().toISOString(), accepted_at: new Date().toISOString() });
    const chest = { title: 'صدر وتراي', ex: [X('Barbell Bench Press', '4', '10', '0042'), X('Incline Dumbbell Press', '3', '12', '0061'), X('Cable Crossover', '3', '15', '0048'), X('Bar Pushdown', '4', '12', '0205')] };
    const back = { title: 'ضهر وباي', ex: [X('Wide-Grip Lat Pulldown', '4', '12', 'n05'), X('Seated Cable Row', '4', '10', '0025'), X('Barbell Curl', '3', '12', '0211')] };
    const legs = { title: 'رجل', ex: [X('Barbell Back Squat', '4', '10', '0122'), X('Leg Press', '4', '12', '0127'), X('Standing Calf Raise Machine', '4', '20', '0282')] }, abs = { title: 'كتف وبطن', ex: [X('Incline Shoulder Press', '4', '10', '0031'), X('Lateral Raise', '4', '15', '0018'), X('Plank', '3', '45', 't03')] };
    const food = [M('الفطار', '09:00', '3 بيضات، رغيف بلدي صغير، خيار وطماطم'), M('الغدا', '15:00', 'صدور فراخ مشوية، رز، سلطة'), M('العشا', '21:00', 'زبادي وعلبة تونة وخضار')];
    const sent = (id, ago, plan, done, weights, meals, more = {}) => { const r = { ex: {}, meals: {}, pics: {}, moreEx: '', moreFood: '', feel: '', pain: '', note: '', ...more }, at = new Date(); at.setDate(at.getDate() - ago); if (ago) at.setHours(21, 40, 0, 0);
      plan.ex.slice(0, done).forEach((e, i) => { r.ex[e.id] = { done: true, s: e.s, r: e.r, w: weights[i] || '' }; }); food.forEach((m, i) => { r.meals[m.id] = { st: meals[i][0], txt: meals[i][1] || '' }; });
      return { trainee_id: id, date: day(ago), draft: r, sent: { ...r, plan: { ...plan, meals: food } }, sent_at: at.toISOString() }; };
    const ok = ['ok'], rest = { title: '', ex: [] };
    return { made: day(0),
      trainees: [{ ...person('sample-mona', 'منى (مثال)', '01000000004', 26, 71, 168, 'تخسيس', 3, '', 'ضغط، وباخد علاج يومي', 'both'), accepted_at: null }, person('sample-youssef', 'يوسف (مثال)', '01000000003', 22, 61, 181, 'زيادة وزن', 5, '', '', 'gym'), person('sample-sara', 'سارة (مثال)', '01000000002', 31, 64, 165, 'لياقة عامة', 3, '', 'حساسية صدر، ومعايا البخاخة', 'both'), person(ME, 'كريم (مثال)', '01000000001', 27, 92, 178, 'تخسيس', 4, 'خشونة بسيطة في الركبة اليمين', '', 'follow')].map(t => t.id === ME ? { ...t, sex: 'm', activity: 1.55 } : t),
      programs: [{ trainee_id: ME, days: { [wd(0)]: chest, [wd(-1)]: back, [wd(2)]: legs, [wd(4)]: abs }, meals: food, notes: 'لو حسيت بوجع في الركبة وقف التمرين وكلمني.', kcal: 2300 }, { trainee_id: 'sample-sara', days: { [wd(0)]: abs, [wd(2)]: back, [wd(4)]: legs }, meals: food, notes: 'خلي البخاخة معاكي في التمرين.' }],
      logs: [sent(ME, 1, back, 2, ['55', '45'], [ok, ['other', 'كشري علبة وسط'], ok], { feel: 'صعب', pain: 'شد خفيف في الكتف الشمال', note: 'سبت آخر تمرين عشان الوقت.', lifts: [{ id: '0055', n: 'Dumbbell Bench Press', a: 'الصدر المستوي', k: 'DB', s: [{ r: '12', w: '20' }, { r: '10', w: '22.5' }] }] }), sent(ME, 2, rest, 0, [], [ok, ok, ok], { moreEx: 'مشي نص ساعة' }), sent(ME, 3, legs, 3, ['60', '120', '40'], [ok, ok, ['skip']], { feel: 'مناسب', lifts: [{ id: '0055', n: 'Dumbbell Bench Press', a: 'الصدر المستوي', k: 'DB', s: [{ r: '12', w: '17.5' }, { r: '12', w: '20' }] }] }), sent('sample-sara', 0, abs, 3, ['8', '5'], [ok, ok, ok], { feel: 'سهل', moreFood: 'قهوة بسكر' })],
      messages: [['ركبتي بتوجعني شوية في السكوات، أعمل إيه؟', false, 95, 1], ['قلل الوزن النهارده وانزل لحد 90 درجة بس. لو الوجع زاد وقف وابعتلي.', true, 80, 1], ['تمام يا كابتن، هجرب وأقولك.', false, 12, 0]].map(([body, from_coach, min, read], i) => ({ id: 'g' + i, trainee_id: ME, from_coach, body, created_at: new Date(Date.now() - min * 6e4).toISOString(), read_at: read ? new Date().toISOString() : null })),
      replies: [{ trainee_id: ME, date: day(2), reply: 'ممتاز، كمل على كده.', seen_at: new Date().toISOString() }, { trainee_id: ME, date: day(3), reply: 'أوزانك بتتحسن. متنساش العشا.', seen_at: new Date().toISOString() }], files: {},
      pay: { vodafone: '01000000000', instapay: 'sample@instapay' }, resets: [{ trainee_id: 'sample-sara', asked_at: new Date().toISOString() }],
      payments: [[ME, 'pro', 1800, 'instapay', 88, -3], ['sample-youssef', 'core', 750, 'vodafone', 20, -11]].map(([trainee_id, plan, amount, method, a, b], i) => ({ id: 'p' + i, trainee_id, plan, amount, method, starts: day(a), ends: day(b), created_at: new Date().toISOString() })),
      checkins: [[56, 96.4, 104], [49, 95.8, null], [42, 95.1, 102.5], [35, 95.3, null], [28, 94.2, 101], [21, 93.6, null], [14, 93.1, 99.5], [11, 92.8, 99.5], [8, 92.3, 99], [5, 92.1, 98.5], [1, 91.6, 98]].map(([n, weight, waist]) => ({ trainee_id: ME, date: day(n), weight, waist, chest: null, hips: null, arm: null, pics: [], created_at: new Date().toISOString() })) };
  }
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  let D = read(); if (!D || D.made !== day(0) || !D.trainees.some(t => t.accepted_at) || !D.messages || !D.checkins) { D = sample(); }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return null; } catch (e) { return e; } };
  keep();
  window.resetPreview = () => { D = sample(); keep(); location.reload(); };
  const copy = v => JSON.parse(JSON.stringify(v)), same = (t, a, b) => t === 'trainees' || t === 'messages' || t === 'payments' ? a.id === b.id : a.trainee_id === b.trainee_id && a.date === b.date;
  /* answers the same calls the real database client answers */
  function from(t) {
    const tests = []; let act = () => D[t].filter(r => tests.every(f => f(r))), cut = r => r;
    const q = { select: () => q, order: () => q, eq: (k, v) => (tests.push(r => r[k] === v), q), gte: (k, v) => (tests.push(r => r[k] >= v), q), range: (a, b) => (cut = r => r.slice(a, b + 1), q),
      upsert: v => (act = () => [].concat(v).map(n => { let r = D[t].find(x => same(t, x, n)); if (!r) D[t].push(r = t === 'logs' ? { draft: {}, sent: null, sent_at: null } : t === 'replies' ? { reply: '', seen_at: null } : {}); Object.assign(r, copy(n)); if (n.sent) r.sent_at = new Date().toISOString(); return r; }), q),
      insert: v => (act = () => { const r = { created_at: new Date().toISOString(), read_at: null, ...copy(v) }; if (t === 'payments') { r.id ||= 'p' + Date.now(); delete r.read_at; } D[t].push(r); return [r]; }, q),
      delete: () => { const all = act; act = () => { const gone = all(); D[t] = D[t].filter(r => !gone.includes(r)); return gone; }; return q; },
      update: v => { const all = act; act = () => all().map(r => Object.assign(r, copy(v))); return q; },
      then: (ok, no) => Promise.resolve().then(() => { const before = JSON.stringify(D), data = copy(cut(act())); let error = null; if (JSON.stringify(D) !== before && (error = keep())) D = JSON.parse(before); return { data, error }; }).then(ok, no) };
    return q;
  }
  const fail = code => ({ data: null, error: { context: { json: async () => ({ error: code }) } } });
  async function accounts(b) {
    const taken = D.trainees.some(t => t.phone === b.phone && t.id !== b.id);
    if (b.action === 'remove') { D.trainees = D.trainees.filter(t => t.id !== b.id); for (const t of ['programs', 'logs', 'replies', 'messages', 'payments', 'checkins', 'resets']) D[t] = D[t].filter(r => r.trainee_id !== b.id); }
    else if (taken) return fail('phone_taken');
    else if (b.action === 'add') { const { action, password, ...row } = b; row.id = 'sample-' + Date.now(); row.created_at = new Date().toISOString(); D.trainees.push(row); keep(); return { data: { id: row.id }, error: null }; }
    else if (b.action === 'credentials') { D.trainees.find(t => t.id === b.id).phone = b.phone; D.resets = D.resets.filter(r => r.trainee_id !== b.id); }
    keep(); return { data: { ok: true }, error: null };
  }
  const coach = () => document.body.dataset.page === 'coach', heard = {};
  /* both previews open side by side: a change in one shows in the other */
  addEventListener('storage', e => { if (e.key !== KEY) return; const old = D; D = read() || D;
    for (const t in heard) { D[t].filter(r => !old[t].some(o => same(t, o, r) && JSON.stringify(o) === JSON.stringify(r))).forEach(r => heard[t]({ eventType: 'UPDATE', new: r })); old[t].filter(o => !D[t].some(r => same(t, o, r))).forEach(o => heard[t]({ eventType: 'DELETE', old: o })); } });
  const channel = { on: (_e, f, cb) => { heard[f.table] = cb; return channel; }, subscribe: () => channel };
  const box = { upload: async (p, blob) => { D.files[p] = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); }); const error = keep(); if (error) delete D.files[p]; return { error }; },
    createSignedUrl: async () => ({ data: { signedUrl: location.href }, error: null }), createSignedUrls: async ps => ({ data: ps.map(p => ({ path: p, signedUrl: D.files[p] })) }), remove: async ps => { ps.forEach(p => delete D.files[p]); keep(); return {}; } };
  return { createClient: () => ({ from, channel: () => channel, storage: { from: () => box }, rpc: async (n, a) => { if (n === 'accept_trainee') { const t = D.trainees.find(x => x.id === a.p_id); t.accepted_at = new Date().toISOString(); keep(); return { data: t.accepted_at, error: null }; } if (n === 'read_messages') { D.messages.forEach(m => { if (m.trainee_id === a.p_trainee && m.from_coach !== coach()) m.read_at ||= new Date().toISOString(); }); keep(); return { error: null }; } if (n === 'set_pay_info') { D.pay = { vodafone: a.p_vodafone, instapay: a.p_instapay }; keep(); return { data: null, error: null }; } if (n === 'pay_info') return { data: D.pay, error: null }; return { data: n === 'is_coach' ? coach() : n === 'coach_whatsapp' ? 'sample' : null, error: null }; }, functions: { invoke: (n, { body }) => accounts(body) },
    auth: { getSession: async () => ({ data: { session: { user: { id: coach() ? 'sample-coach' : ME } } }, error: null }), signOut: async () => ({}), updateUser: async () => ({ error: null }) } }) };
})();

/* a strip on top says this is a preview, and switches between the two sides */
addEventListener('DOMContentLoaded', () => {
  const c = document.body.dataset.page === 'coach', s = document.createElement('div'); s.className = 'preview-strip';
  s.innerHTML = `<b>${_('معاينة ببيانات تجريبية')}</b><a href="${c ? 'preview-trainee.html' : 'preview-coach.html'}">${c ? _('افتح لوحة المتدرب') : _('افتح لوحة الكابتن')}</a><button type="button">${_('رجّع البيانات التجريبية')}</button>`;
  s.querySelector('button').onclick = resetPreview; document.body.prepend(s);
});

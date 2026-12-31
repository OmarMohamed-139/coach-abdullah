/* =====================================================================
   DATA: talks to the database (Supabase) and keeps a copy in `db` that the
   screens draw from.
   - load()      reads what this person is allowed to see
   - save…()     each writes one row; typing is saved after a short pause
   - live()      picks up changes made on other phones
   Table and access rules are in supabase/migrations.
   ===================================================================== */
const sb = supabase.createClient(CONFIG.url, CONFIG.key);
let db = { trainees: [] };
let session = {};            // { role: 'coach' | 'trainee', id }
const ses = { get: () => session };
/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const digits = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,]/g, '.');
const phoneKey = s => digits(s).replace(/\D/g, '').replace(/^(0020|20)(?=1)/, '0');
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const DAYS = [_('الأحد'), _('الاثنين'), _('الثلاثاء'), _('الأربعاء'), _('الخميس'), _('الجمعة'), _('السبت')];
const SHORT = EN ? DAYS.map(d => d.slice(0, 3)) : DAYS;   // for the narrow day boxes
const WEEK = [6, 0, 1, 2, 3, 4, 5];
const PLANS = { core: 'باقة الأساس (Core)', pro: 'باقة التطور الشامل (Pro)', elite: 'باقة الرعاية المكثفة (Elite)', food: 'نظام غذائي', train: 'نظام تدريبي', both: 'النظامين مع بعض', follow: 'النظامين مع المتابعة', gym: 'الجيم' };
const PRICES = { core: '750', pro: '1,800', elite: '3,000', food: '300', train: '300', both: '500', follow: '800', gym: '1,500' };   // EGP. The first three are also written in index.html
const OLD_PLANS = ['food', 'train', 'both', 'follow', 'gym'];   // no longer offered; kept for people who signed up with them
const planName = k => !PLANS[k] ? '' : `${_(PLANS[k])} · ${_('{0} ج', PRICES[k])}` + (OLD_PLANS.includes(k) ? '' : ` / ${k === 'core' ? _('شهر') : _('3 أشهر')}`);
const GOALS = ['تخسيس', 'بناء عضل', 'لياقة عامة', 'زيادة وزن'];
const cnt = (n, one, two, few, many) => n === 0 ? _('مفيش ') + few : n === 1 ? one : n === 2 ? two : n + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : many);
const many = (n, w) => `${n || 'No'} ${w}${n === 1 ? '' : 's'}`;
const nDays = n => EN ? many(n, 'day') : cnt(n, _('يوم واحد'), _('يومين'), _('أيام'), _('يوم'));
const nEx = n => EN ? many(n, 'exercise') : cnt(n, _('تمرين واحد'), _('تمرينين'), _('تمارين'), _('تمرين'));
const nMeals = n => EN ? many(n, 'meal') : cnt(n, _('وجبة واحدة'), _('وجبتين'), _('وجبات'), _('وجبة'));
const latin = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
/* same text for the same data, whatever order the database returns the keys in */
const canon = v => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);

/* ---------- data ---------- */
const emptyProg = () => ({ days: {}, meals: [], notes: '', kcal: null });
const E = (n, s, r) => ({ id: uid(), n, s, r });
const M = (n, t, f) => ({ id: uid(), n, t, f });

/* ---------- daily report ----------
   log[date] = { ex:{id:{done,s,r,w}}, meals:{id:{st,txt}}, moreEx, moreFood, feel, pain, note, pics:{mealId:path}, lifts:[...] (js/lifts.js),  <- draft
                 sent:{...copy of the draft + the plan of that day, at}, seen, reply }
   The coach only ever reads `sent`, and the plan is copied into it, so old
   reports stay correct after the program changes. */
const dayOf = date => new Date(date + 'T12:00').getDay();
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const DRAFT = { ex: {}, meals: {}, moreEx: '', moreFood: '', feel: '', pain: '', note: '', pics: {}, lifts: [] };
const blank = () => snap(DRAFT);
const draftOf = l => Object.fromEntries(Object.keys(DRAFT).map(k => [k, l[k] ?? DRAFT[k]]));
const getLog = (t, date) => t.log[date] ? { ...blank(), ...t.log[date] } : blank();
const planOf = (t, date) => { const x = t.program.days[dayOf(date)]; return { title: x?.title || '', ex: (x?.ex || []).filter(e => e.n.trim()), meals: t.program.meals.filter(m => m.n.trim() || m.f.trim()) }; };
const reports = t => Object.keys(t.log).filter(d => t.log[d].sent).sort().reverse();
const unseen = () => db.trainees.flatMap(t => reports(t).filter(d => !t.log[d].seen).map(d => [t, d])).sort((a, b) => b[0].log[b[1]].sent.at.localeCompare(a[0].log[a[1]].sent.at));
const snap = o => JSON.parse(JSON.stringify(o));
const find = id => db.trainees.find(t => t.id === id);
const activeDays = t => WEEK.filter(d => t.program.days[d]);
const exTotal = t => activeDays(t).reduce((a, d) => a + t.program.days[d].ex.length, 0);
const isIn = t => !!t.accepted_at;   // false: a request the coach has not accepted yet
const hasProg = t => activeDays(t).length > 0 || t.program.meals.length > 0;



/* ---------- database rows -> app objects ---------- */
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const arr = v => (Array.isArray(v) ? v : []).filter(x => x && typeof x === 'object').map(x => ({ ...x, n: String(x.n ?? '') }));
const text = v => typeof v === 'string' ? v : '';
const cleanLifts = v => arr(v).map(x => ({ id: String(x.id), n: x.n, a: text(x.a), k: text(x.k), s: (Array.isArray(x.s) ? x.s : []).map(s => ({ r: String(s?.r ?? ''), w: String(s?.w ?? '') })) })).filter(x => x.s.length);
const cleanDraft = d => ({ ex: obj(d.ex), meals: obj(d.meals), pics: obj(d.pics), lifts: cleanLifts(d.lifts), moreEx: text(d.moreEx), moreFood: text(d.moreFood), feel: text(d.feel), pain: text(d.pain), note: text(d.note) });
const put = {
  trainees(r) { const t = find(r.id), row = { ...r, plan: r.plan || '' }; if (t) Object.assign(t, row); else db.trainees.unshift({ program: emptyProg(), log: {}, chat: [], pays: [], checks: [], reset: null, ...row }); },
  programs(r) { const t = find(r.trainee_id); if (!t) return; const days = {}; for (const [d, x] of Object.entries(obj(r.days))) if (x) days[d] = { title: text(x.title), ex: arr(x.ex) };
    t.program = { days, meals: arr(r.meals).map(m => ({ ...m, f: text(m.f), t: text(m.t) })), notes: r.notes, kcal: r.kcal || null }; },
  logs(r) { const t = find(r.trainee_id); if (!t) return; const l = t.log[r.date] || {}, plan = obj(r.sent?.plan);
    t.log[r.date] = { ...l, ...cleanDraft(obj(r.draft)), sent: r.sent ? { ...cleanDraft(r.sent), plan: { title: text(plan.title), ex: arr(plan.ex), meals: arr(plan.meals) }, at: r.sent_at } : undefined }; mark(t.log[r.date]); },
  replies(r) { const t = find(r.trainee_id); if (!t) return; const l = t.log[r.date] ||= blank(); l.reply = r.reply; l.seenAt = r.seen_at; mark(l); }
};
const nums = (r, ks) => Object.fromEntries(ks.filter(k => r[k] != null).map(k => [k, +r[k]]));
const putPay = r => find(r.trainee_id)?.pays.push({ ...r, amount: +r.amount });
const putCheck = r => find(r.trainee_id)?.checks.push({ ...r, ...nums(r, ['weight', 'waist', 'chest', 'hips', 'arm']), pics: (Array.isArray(r.pics) ? r.pics : []).filter(p => typeof p === 'string' && p.startsWith(r.trainee_id + '/')).slice(0, 2) });
/* a chat message: added in its place, or updated when it is read */
function putMsg(r) {
  const c = find(r.trainee_id)?.chat; if (!c) return;
  const old = c.find(m => m.id === r.id); if (old) return Object.assign(old, r, { read_at: r.read_at || old.read_at });
  c.push(r); c.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}
/* what is on screen, as text: used to tell whether anything really changed */
const look = () => canon(db.trainees.map(t => ({ ...t, log: Object.fromEntries(Object.entries(t.log).map(([d, { seenAt, ...l }]) => [d, l])) })));
/* a report is new until the coach opens it, and new again if it is sent again */
const mark = l => { l.seen = !!(l.sent && l.seenAt && new Date(l.seenAt) >= new Date(l.sent.at)); };

/* ---------- reading ---------- */
async function rows(query) { // the server returns at most 1000 rows per request
  const all = [];
  for (let i = 0; ; i += 1000) { const { data, error } = await query().range(i, i + 999); if (error) throw error; all.push(...data); if (data.length < 1000) return all; }
}
const COACH_DAYS = 60;       // how far back the coach's page loads reports
const CHAT_DAYS = 180;       // and chat messages
async function load() {
  const { data: { session: s }, error } = await sb.auth.getSession();
  if (error) throw error;
  if (!s) { session = {}; db = { trainees: [] }; return hint(''); }
  const [who, ts] = await Promise.all([sb.rpc('is_coach'), rows(() => sb.from('trainees').select('*').order('created_at').order('id'))]);
  if (who.error) throw who.error;
  const role = who.data ? 'coach' : ts.some(t => t.id === s.user.id) ? 'trainee' : '';
  if (!role) { await sb.auth.signOut({ scope: 'local' }); session = {}; db = { trainees: [] }; return hint(''); }
  const since = role === 'coach' ? ago(COACH_DAYS) : '2000-01-01';
  const chatFrom = role === 'coach' ? ago(CHAT_DAYS) : '2000-01-01';
  const [ps, ls, rs, ms, pay, chk, rst] = await Promise.all([rows(() => sb.from('programs').select('*').order('trainee_id')),
    rows(() => sb.from('logs').select('*').gte('date', since).order('date').order('trainee_id')),
    rows(() => sb.from('replies').select('*').gte('date', since).order('date').order('trainee_id')),
    rows(() => sb.from('messages').select('*').gte('created_at', chatFrom).order('created_at').order('id')),
    rows(() => sb.from('payments').select('*').order('ends').order('id')), rows(() => sb.from('checkins').select('*').order('date').order('trainee_id')), role === 'coach' ? rows(() => sb.from('resets').select('*').order('asked_at').order('trainee_id')) : []]);
  session = { role, id: s.user.id }; db = { trainees: [] };
  ts.forEach(put.trainees); ps.forEach(put.programs); ls.forEach(put.logs); rs.forEach(put.replies); ms.forEach(putMsg); pay.forEach(putPay); chk.forEach(putCheck);
  rst.forEach(r => { const t = find(r.trainee_id); if (t) t.reset = r.asked_at; });
  session.pay = (await sb.rpc('pay_info')).data || null;
  if (role === 'trainee') session.whatsapp = (await sb.rpc('coach_whatsapp')).data || '';
  hint(role); await signPics();
}
/* lets the landing page show "My dashboard" without loading the database */
const hint = role => { if (window.PREVIEW) return; try { role ? localStorage.setItem('coach-abdullah-role', role) : localStorage.removeItem('coach-abdullah-role'); } catch {} };

/* ---------- meal photos (private; shown through temporary links) ---------- */
const picURL = {};
async function signPics() {
  const need = [...new Set(db.trainees.flatMap(t => Object.values(t.log).flatMap(l => [...Object.values(l.pics || {}), ...Object.values(l.sent?.pics || {})]).concat(t.checks.flatMap(c => c.pics))))].filter(p => typeof p === 'string' && !picURL[p]);
  for (let i = 0; i < need.length; i += 200) {
    const { data } = await sb.storage.from('meals').createSignedUrls(need.slice(i, i + 200), 12 * 3600);
    (data || []).forEach(x => { if (x.signedUrl) picURL[x.path] = x.signedUrl; });
  }
}
async function addPic(t, date, blob) {
  const path = `${t.id}/${date}/${uid()}.jpg`, { error } = await sb.storage.from('meals').upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw error;
  picURL[path] = URL.createObjectURL(blob); return path;
}
const dropPics = paths => paths.length && sb.storage.from('meals').remove(paths);

/* ---------- writing ---------- */
const waiting = new Map();   // key -> { run, timer }: edits typed but not yet saved
let running = 0;
const busy = () => waiting.size > 0 || running > 0;
async function write(fn) { running++; try { const { data, error } = await fn(); if (error) throw error; return data; } finally { running--; } }
/* save after a pause; `done(ok)` reports how it went. A failed save is kept and tried again. */
function later(key, fn, done, wait = 600) {
  clearTimeout(waiting.get(key)?.timer);
  const run = async () => {
    const me = waiting.get(key); clearTimeout(me?.timer); waiting.delete(key);
    try { await write(fn); done?.(true); return true; }
    catch (e) { console.warn(e); if (!waiting.has(key)) later(key, fn, done, 5000); done?.(false); return false; }
  };
  waiting.set(key, { run, timer: setTimeout(run, wait) });
}
const flush = async () => (await Promise.all([...waiting.values()].map(w => w.run()))).every(Boolean);
addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
addEventListener('beforeunload', e => { if (busy()) { flush(); e.preventDefault(); } });

const saveProgram = (t, done) => later('p' + t.id, () => { const { days, meals, notes } = t.program; return sb.from('programs').upsert({ trainee_id: t.id, days, meals, notes, updated_at: new Date().toISOString() }); }, done);
const saveDraft = (t, date, done) => later('l' + date, () => sb.from('logs').upsert({ trainee_id: t.id, date, draft: draftOf(t.log[date]) }), done);
async function sendReport(t, date) {
  const l = t.log[date] = getLog(t, date), draft = snap(draftOf(l)), old = Object.values(l.sent?.pics || {});
  clearTimeout(waiting.get('l' + date)?.timer); waiting.delete('l' + date);
  const [r] = await write(() => sb.from('logs').upsert({ trainee_id: t.id, date, draft, sent: { ...draft, plan: planOf(t, date) } }).select());
  put.logs(r);
  const keep = Object.values(draft.pics); dropPics(old.filter(p => !keep.includes(p)));
}
const saveReply = (t, date, reply) => write(() => sb.from('replies').upsert({ trainee_id: t.id, date, reply, seen_at: new Date(Math.max(Date.now(), new Date(t.log[date].sent.at))).toISOString() }).select()).then(([r]) => put.replies(r));
const markSeen = (t, dates) => write(() => sb.from('replies').upsert(dates.map(date => ({ trainee_id: t.id, date, seen_at: new Date(Math.max(Date.now(), new Date(t.log[date].sent.at))).toISOString() }))));
const saveInfo = (id, row) => write(() => sb.from('trainees').update(row).eq('id', id).select()).then(d => { if (!d.length) throw new Error('not saved'); put.trainees(d[0]); });

const accept = async id => { const [at] = await write(() => sb.rpc('accept_trainee', { p_id: id }).then(r => ({ ...r, data: [r.data] }))); const t = find(id); if (t && at) t.accepted_at = at; };

/* ---------- accounts ---------- */
const mail = phone => phone + '@phone.invalid';   // sign-in is by phone; nothing is ever mailed
async function account(action, body) {
  const { data, error } = await sb.functions.invoke('accounts', { body: { action, ...body } });
  if (error) { let code = 'offline'; try { code = (await error.context.json()).error || 'server'; } catch {} throw { code }; }
  return data;
}
async function signIn(phone, password) {
  const { error } = await sb.auth.signInWithPassword({ email: mail(phone), password });
  if (error) throw { code: error.code === 'invalid_credentials' ? 'bad_login' : error.status === 429 ? 'too_many' : error.status ? 'server' : 'offline' };
  await load();
}
async function signOut() { await flush(); await window.pushStop?.().catch(console.warn); await sb.auth.signOut({ scope: 'local' }); session = {}; db = { trainees: [] }; hint(''); }
const WHY = {
  bad_login: _('الموبايل أو كلمة السر غلط. دوس "إظهار" وراجع اللي كتبته. لو لسه معملتش حساب، املا استمارة الاشتراك الأول.'), bad_phone: _('اكتب رقم موبايل صحيح.'), bad_password: _('كلمة السر لازم تكون 6 حروف أو أرقام على الأقل، ومش سهلة التخمين.'),
  phone_taken: _('الرقم ده متسجل قبل كده.'), bad_code: _('كود التفعيل غلط أو اتستخدم قبل كده.'), too_many: _('محاولات كتير. استنى شوية وجرب تاني.'),
  not_allowed: _('حسابك مش مسموح له بكده. اخرج وادخل تاني.'), bad_form: _('فيه بيانات ناقصة أو غلط. راجع الاستمارة.'), not_found: _('الحساب ده مش موجود.'),
  offline: _('مفيش اتصال. اتأكد من النت وجرب تاني.'), server: _('حصلت مشكلة في السيرفر. جرب تاني بعد شوية.')
};
const why = e => WHY[e?.code] || (navigator.onLine === false || /fetch|network/i.test(e?.message || '') ? WHY.offline : WHY.server);

/* ---------- live changes from other phones ---------- */
function live(changed) {
  const pull = async (table, row) => {
    if (busy()) return setTimeout(pull, 1500, table, row);   // never overwrite what is being typed
    const id = row.id || row.trainee_id, before = look();
    let q = sb.from(table).select('*').eq(row.id ? 'id' : 'trainee_id', id); if (row.date) q = q.eq('date', row.date);
    const { data, error } = await q; if (error || busy()) return;
    if (data.length) put[table](data[0]); else if (table === 'trainees') db.trainees = db.trainees.filter(t => t.id !== id);
    await signPics(); if (look() !== before) changed();
  };
  const ch = sb.channel('site');
  Object.keys(put).forEach(table => ch.on('postgres_changes', { event: '*', schema: 'public', table }, p => { const r = p.eventType === 'DELETE' ? p.old : p.new; if (r && (r.id || r.trainee_id)) pull(table, r); }));
  ch.on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, p => { if (p.new?.id) window.onMessage?.(p.new); });
  /* payments, weigh-ins and password requests change rarely: read everything again */
  let again_ = 0; const all = () => { clearTimeout(again_); again_ = setTimeout(async () => { if (busy()) return all(); const before = look(); try { await load(); } catch { return; } if (look() !== before) changed(); }, 700); };
  ['payments', 'checkins', 'resets'].forEach(table => ch.on('postgres_changes', { event: '*', schema: 'public', table }, all));
  ch.subscribe();
  /* phones cut the connection while asleep: read everything again on return */
  let hid = 0;
  const wake = async () => { if (busy()) return; const before = look(); try { await load(); } catch { return; } if (look() !== before) changed(); };
  addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid > 20000) wake(); });
  addEventListener('online', wake);
}

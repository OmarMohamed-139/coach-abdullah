/* =====================================================================
   CHAT between the coach and each trainee (coach.html#chats, trainee.html#me/chat).
   Messages sit in t.chat, oldest first. One that has not reached the server yet
   waits in `outbox`, so it is never lost silently.
   ===================================================================== */
const outbox = {}, chatText = {};    // trainee id -> messages being sent / text typed but not sent
const mineMsg = m => m.from_coach === (session.role === 'coach');
const newMsgs = t => t.chat.filter(m => !mineMsg(m) && !m.read_at).length;
const allNew = () => db.trainees.reduce((n, t) => n + newMsgs(t), 0);
const lastMsg = t => (outbox[t.id] || []).at(-1) || t.chat.at(-1);
const newId = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));

/* ---------- what is drawn ---------- */
function msgList(t) {
  let day = '';
  const all = [...t.chat, ...(outbox[t.id] || [])], coach = session.role === 'coach';
  if (!all.length) return `<p class="muted none">${coach ? _('لسه مفيش رسايل مع {0}. ابدأ إنت.', esc(t.name)) : _('اكتب للكابتن أي سؤال عن تمرينك أو أكلك.')}</p>`;
  return all.map(m => { const at = m.created_at || new Date().toISOString(), d = iso(new Date(at)), head = d === day ? '' : `<div class="when">${dateTxt(d)}</div>`; day = d;
    const mine = mineMsg(m), state = !mine ? '' : m.failed ? '' : m.wait ? _('بتتبعت...') : m.read_at ? _('اتشافت') : _('وصلت');
    return `${head}<div class="msg ${mine ? 'mine' : ''}"><p>${esc(m.body)}</p><small>${m.wait || m.failed ? '' : clock(at)}${state ? ` ${state}` : ''}${m.failed ? `<button type="button" class="b t" data-chatagain="${m.id}">${_('متبعتتش. جرب تاني')}</button>` : ''}</small></div>`; }).join('');
}
function chatBox(t) {
  return `<section class="panel chat" data-id="${t.id}"><h2>${session.role === 'coach' ? esc(t.name) : _('كابتن عبدالله')}</h2><div class="msgs" role="log" aria-label="${_('الرسايل')}" tabindex="0">${msgList(t)}</div>
    <form data-f="chat"><textarea class="in" name="body" rows="1" maxlength="2000" aria-label="${_('اكتب رسالة')}" placeholder="${_('اكتب رسالة')}">${esc(chatText[t.id] || '')}</textarea><button class="b p">${_('ابعت')}</button></form></section>`;
}
/* coach: every conversation, latest first */
function chatList(cur) {
  const l = db.trainees.filter(isIn), at = t => { const m = lastMsg(t); return m ? m.created_at || '9' : ''; };
  return l.sort((a, b) => at(b).localeCompare(at(a))).map(t => { const m = lastMsg(t), n = newMsgs(t);
    return `<a class="person" href="#chats/${t.id}" ${t.id === cur ? 'aria-current="true"' : ''}><b>${esc(t.name)}</b>${n ? `<span class="tag new">${n}</span>` : m?.created_at ? `<span class="tag">${iso(new Date(m.created_at)) === iso() ? clock(m.created_at) : dateTxt(iso(new Date(m.created_at)))}</span>` : ''}<small>${m ? (mineMsg(m) ? _('إنت: ') : '') + esc(m.body.slice(0, 80)) : _('مفيش رسايل')}</small></a>`; }).join('')
    || `<p class="muted" style="padding:12px">${_('لما تقبل أول متدرب، هتقدر تكلمه من هنا.')}</p>`;
}
function chats(id) {
  const t = find(id), ok = t && isIn(t); document.title = _('الشات | كابتن عبدالله');
  app.innerHTML = `${coachBar('#chats')}<main class="wrap"><div class="cols ${ok ? 'open' : ''}"><aside class="panel list"><h2>${_('الشات')}</h2><div class="chatlist people">${chatList(id)}</div></aside>
    <div class="detail">${ok ? `<a class="b t back" href="#chats">${_('كل المحادثات')}</a>${chatBox(t)}` : `<div class="panel rest"><h2>${_('اختار محادثة')}</h2><p class="muted">${_('اختار متدرب من القايمة عشان تكلمه.')}</p></div>`}</div></div></main>`;
  chatShown();
}

/* ---------- keeping the open chat up to date without touching what is being typed ---------- */
const openChat = () => { const b = app.querySelector('.chat'); return b && find(b.dataset.id); };
const chatEnd = () => { const m = app.querySelector('.msgs'); if (m) m.scrollTop = m.scrollHeight; };
function chatShown() { chatSize(); grow(app.querySelector('.chat textarea')); chatEnd(); chatRead(); }
function drawChat(end) {
  const t = openChat(), box = app.querySelector('.msgs'); chatSize();
  if (t && box) { const low = box.scrollHeight - box.scrollTop - box.clientHeight < 80; box.innerHTML = msgList(t); if (end || low) chatEnd(); }
  const list = app.querySelector('.chatlist'); if (list) list.innerHTML = chatList(t?.id);
  chatBadge();
}
function chatBadge() {
  const a = app.querySelector('.tabs a[href="#chats"],.tabs a[href="#me/chat"]'); if (!a) return;
  const n = allNew(), i = a.querySelector('i'); if (!n) return i?.remove();
  if (i) i.textContent = n; else a.insertAdjacentHTML('beforeend', `<i>${n}</i>`);
}
function chatRead() {
  const t = openChat(); if (!t || document.hidden || !newMsgs(t)) return;
  const fresh = t.chat.filter(m => !mineMsg(m) && !m.read_at); fresh.forEach(m => { m.read_at = new Date().toISOString(); });
  chatBadge(); const list = app.querySelector('.chatlist'); if (list) list.innerHTML = chatList(t.id);
  sb.rpc('read_messages', { p_trainee: t.id }).then(({ error }) => { if (error) { console.warn(error); fresh.forEach(m => { m.read_at = null; }); } });
}
/* a message arrived, or was read on the other side */
function onMessage(r) { const t = find(r.trainee_id); if (!t) return; putMsg(r); drawChat(); chatRead(); }
addEventListener('visibilitychange', () => { if (!document.hidden) chatRead(); });

/* ---------- sending ---------- */
async function sendMsg(t, m) {
  m.wait = true; m.failed = false; drawChat(true);
  try {
    const { data, error } = await sb.from('messages').insert({ id: m.id, trainee_id: t.id, from_coach: m.from_coach, body: m.body }).select();
    if (error && error.code !== '23505') throw error;         // 23505: it had arrived, only the answer was lost
    outbox[t.id] = outbox[t.id].filter(x => x !== m);
    putMsg(data?.[0] || { ...m, trainee_id: t.id, created_at: new Date().toISOString(), read_at: null });
  } catch (e) { console.warn(e); m.wait = false; m.failed = true; }
  drawChat(true);
}
const resend = () => { for (const id in outbox) { const t = find(id); if (t) outbox[id].filter(m => m.failed).forEach(m => sendMsg(t, m)); } };
addEventListener('online', () => setTimeout(resend, 1500));
addEventListener('beforeunload', e => { if (Object.values(outbox).some(l => l.length)) e.preventDefault(); });
const grow = x => { if (!x) return; x.style.height = 'auto'; x.style.height = Math.min(x.scrollHeight + 2, 160) + 'px'; };
app.addEventListener('input', ev => { const f = ev.target.form; if (f?.dataset.f !== 'chat') return; chatText[f.closest('.chat').dataset.id] = ev.target.value; grow(ev.target); });
app.addEventListener('submit', ev => {
  const f = ev.target; if (f.dataset.f !== 'chat') return; ev.preventDefault();
  const t = openChat(), body = f.body.value.trim(); if (!t || !body) return f.body.focus();
  const m = { id: newId(), from_coach: session.role === 'coach', body };
  (outbox[t.id] ||= []).push(m); f.body.value = chatText[t.id] = ''; grow(f.body); f.body.focus(); sendMsg(t, m);
});
/* the chat fills the space left on screen, so the writing box is always in sight.
   While a phone's keyboard is open, the bottom tabs and cards step aside. */
function chatSize() {
  const c = app.querySelector('.chat'); if (!c) return;
  const tabs = app.querySelector('.tabs'), low = getComputedStyle(tabs).position === 'fixed' && tabs.offsetHeight ? tabs.offsetHeight + 14 : 20, h = window.visualViewport?.height || innerHeight;
  c.style.height = Math.max(document.documentElement.classList.contains('kb') ? 180 : 320, h - (c.getBoundingClientRect().top + scrollY) - low) + 'px';
}
if (window.visualViewport) {
  const v = visualViewport, root = document.documentElement; let w = 0, full = 0;
  const fit = () => { if (v.width !== w) { w = v.width; full = 0; } full = Math.max(full, v.height); const kb = full - v.height > 150, was = root.classList.contains('kb');
    root.classList.toggle('kb', kb); chatSize(); if (kb !== was && app.querySelector('.chat')) { scrollTo(0, 0); chatEnd(); } };
  v.addEventListener('resize', fit); fit();
}
/* pressing Send keeps the phone's keyboard open; closing it would move the button from under the finger */
app.addEventListener('mousedown', ev => { if (ev.target.closest('.chat form button')) ev.preventDefault(); });
/* with a real keyboard, Enter sends and Shift+Enter starts a new line */
app.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.target.form?.dataset.f === 'chat' && matchMedia('(pointer:fine)').matches) { ev.preventDefault(); ev.target.form.requestSubmit(); } });
app.addEventListener('click', ev => { if (ev.target.closest('.alerts')) setTimeout(chatSize); const b = ev.target.closest('[data-chatagain]'); if (!b) return; const t = openChat(), m = outbox[t.id]?.find(x => x.id === b.dataset.chatagain); if (m) sendMsg(t, m); });
if (HOME === 'coach') pages.chats = chats;
/* the web fonts change line heights when they arrive */
document.fonts?.addEventListener('loadingdone', () => { if (app.querySelector('.chat')) { chatSize(); chatEnd(); } });

// Everything that needs the server key: creating logins, changing a trainee's
// phone or password, deleting an account. The browser never sees that key.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
class Fail extends Error { constructor(public code: string, public status = 400) { super(code); } }

const str = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
const phoneOf = (v: unknown) => {
  const p = str(v, 40).replace(/\D/g, "").replace(/^(0020|20)(?=1)/, "0");
  if (!/^\d{8,15}$/.test(p)) throw new Fail("bad_phone");
  return p;
};
const passOf = (v: unknown) => {
  if (typeof v !== "string" || v.length < 6 || v.length > 72) throw new Fail("bad_password");
  return v;
};
// people sign in with a phone number; no SMS or email is ever sent to this address
const mail = (phone: string) => `${phone}@phone.invalid`;

const num = (v: unknown, a: number, b: number) => { const n = Number(v); if (!(n >= a && n <= b)) throw new Fail("bad_form"); return n; };
function formOf(b: Record<string, unknown>) {
  const name = str(b.name, 80), goal = str(b.goal, 40), plan = str(b.plan, 10);
  if (!name || !goal || !["", "food", "train", "both", "follow", "gym", "core", "pro", "elite"].includes(plan)) throw new Fail("bad_form");
  return { name, goal, plan, age: Math.round(num(b.age, 5, 100)), weight: num(b.weight, 20, 350), height: num(b.height, 90, 250),
    want: Math.round(num(b.want, 1, 7)), injuries: str(b.injuries, 2000), illness: str(b.illness, 2000) };
}
async function createLogin(phone: string, password: string) {
  const { data, error } = await admin.auth.admin.createUser({ email: mail(phone), password, email_confirm: true });
  if (error) throw new Fail(error.code === "email_exists" || error.status === 422 && /registered/i.test(error.message) ? "phone_taken" : error.code === "weak_password" ? "bad_password" : "server", 409);
  return data.user!.id;
}
async function caller(req: Request) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data } = await admin.auth.getUser(token);
  if (!data.user) throw new Fail("not_allowed", 403);
  return data.user.id;
}
async function mustBeCoach(req: Request) {
  const { data } = await admin.rpc("srv_is_coach", { p_user: await caller(req) });
  if (data !== true) throw new Fail("not_allowed", 403);
}
async function limit(action: string, ip: string, max: number) {
  const { data, error } = await admin.rpc("srv_allow", { p_action: action, p_ip: ip, p_max: max });
  if (error) throw new Fail("server", 500);
  if (!data) throw new Fail("too_many", 429);
}
async function newTrainee(b: Record<string, unknown>) {
  const row = formOf(b), phone = phoneOf(b.phone), id = await createLogin(phone, passOf(b.password));
  const { error } = await admin.from("trainees").insert({ id, phone, ...row });
  if (error) { await admin.auth.admin.deleteUser(id); throw new Fail(error.code === "23505" ? "phone_taken" : "bad_form"); }
  return { id };
}
async function traineeId(v: unknown) {
  const id = str(v, 40);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Fail("not_found", 404);
  const { data } = await admin.from("trainees").select("id, phone").eq("id", id).maybeSingle();
  if (!data) throw new Fail("not_found", 404);
  return data as { id: string; phone: string };
}

const actions: Record<string, (b: Record<string, unknown>, req: Request, ip: string) => Promise<unknown>> = {
  // public: the sign-up form
  async join(b, _req, ip) { formOf(b); phoneOf(b.phone); passOf(b.password); await limit("join", ip, 20); await limit("join", "all", 150); return newTrainee(b); },
  // public, but needs the one-time code
  async setup_coach(b, _req, ip) {
    await limit("setup", ip, 8); await limit("setup", "all", 60);
    const code = str(b.code, 40), phone = phoneOf(b.phone), password = passOf(b.password);
    if ((await admin.rpc("srv_code_ok", { p_code: code })).data !== true) throw new Fail("bad_code", 403);
    const id = await createLogin(phone, password);
    if ((await admin.rpc("srv_claim_coach", { p_code: code, p_user: id })).data !== true) { await admin.auth.admin.deleteUser(id); throw new Fail("bad_code", 403); }
    return { id };
  },
  // public: "I forgot my password". Says the same thing whether the number is registered or not.
  async forgot(b, _req, ip) {
    const phone = phoneOf(b.phone); await limit("forgot", ip, 6); await limit("forgot", "all", 100);
    const { data } = await admin.from("trainees").select("id").eq("phone", phone).maybeSingle();
    if (data) await admin.from("resets").upsert({ trainee_id: data.id }, { onConflict: "trainee_id", ignoreDuplicates: true });
    return { ok: true };
  },
  // coach only
  async add(b, req) { await mustBeCoach(req); return newTrainee(b); },
  async credentials(b, req) {
    await mustBeCoach(req);
    const t = await traineeId(b.id), phone = phoneOf(b.phone), ch: { email?: string; password?: string; email_confirm?: boolean } = {};
    if (b.password) ch.password = passOf(b.password);
    if (phone !== t.phone) {
      const { data } = await admin.from("trainees").select("id").eq("phone", phone).maybeSingle();
      if (data) throw new Fail("phone_taken", 409);
      ch.email = mail(phone); ch.email_confirm = true;
    }
    if (Object.keys(ch).length) {
      const { error } = await admin.auth.admin.updateUserById(t.id, ch);
      if (error) throw new Fail(ch.email ? "phone_taken" : "bad_password", 409);
      if (ch.email) { const { error: e } = await admin.from("trainees").update({ phone }).eq("id", t.id); if (e) { await admin.auth.admin.updateUserById(t.id, { email: mail(t.phone), email_confirm: true }); throw new Fail("server", 500); } }
    }
    if (ch.password) await admin.from("resets").delete().eq("trainee_id", t.id);
    return { ok: true };
  },
  async remove(b, req) {
    await mustBeCoach(req);
    const t = await traineeId(b.id), box = admin.storage.from("meals");
    const { data: days } = await box.list(t.id, { limit: 1000 });
    for (const d of days ?? []) {
      const { data: files } = await box.list(`${t.id}/${d.name}`, { limit: 1000 });
      if (files?.length) await box.remove(files.map((f) => `${t.id}/${d.name}/${f.name}`));
    }
    const { error } = await admin.auth.admin.deleteUser(t.id);
    if (error) throw new Fail("server", 500);
    return { ok: true };
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return out({ error: "bad_request" }, 405);
  try {
    if (Number(req.headers.get("content-length") ?? 0) > 20000) throw new Fail("bad_request");
    const b = await req.json().catch(() => { throw new Fail("bad_request"); });
    const act = Object.hasOwn(actions, b?.action) ? actions[b.action] : null;
    if (!act) throw new Fail("bad_request");
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
    return out(await act(b, req, ip));
  } catch (e) {
    if (e instanceof Fail) return out({ error: e.code }, e.status);
    console.error(e);
    return out({ error: "server" }, 500);
  }
});

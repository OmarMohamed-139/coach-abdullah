// Sends the waiting phone notifications. Called every minute by the database (005),
// with a secret only the database knows. Encryption follows the Web Push standards
// (RFC 8291 for the message, RFC 8292 for the site's signature).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = "https://omarmohamed-139.github.io/coach-abdullah/";
const PUSH_HOST = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
type Device = { endpoint: string; p256dh: string; auth: string; lang: "ar" | "en" };
type Item = { id: number; kind: string; first: boolean; trainee: string | null; name: string | null; self?: boolean; devices: Device[] };
type Bytes = Uint8Array<ArrayBuffer>;

const enc = (s: string) => new TextEncoder().encode(s) as Bytes;
const join = (...p: Uint8Array[]) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const un64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

/* ---------- words ---------- */
function message(i: Item, en: boolean) {
  const coach = (tab: string) => `coach.html#trainees/${i.trainee}/${tab}`;
  const m: Record<string, [string, string, string, string, string]> = {
    joined: ["طلب اشتراك جديد", `استمارة ${i.name} وصلت، ومستنية موافقتك.`, "New request", `${i.name} filled in the form and is waiting for your approval.`, coach("info")],
    accepted: ["طلبك اتقبل", "أهلا بيك مع كابتن عبدالله.", "You are in", "Coach Abdullah accepted your request.", "trainee.html#me"],
    report: ["تقرير جديد", `وصلك تقرير اليوم من ${i.name}.`, "New report", `${i.name} sent a daily report.`, coach("log")],
    update: ["التطبيق اتحدث", "افتحه وشوف الجديد.", "The app was updated", "Open it to see what is new.", "login.html"],
    message: i.self ? ["رسالة من الكابتن", "كابتن عبدالله بعتلك رسالة.", "Message from your coach", "Coach Abdullah sent you a message.", "trainee.html#me/chat"]
      : ["رسالة جديدة", `وصلتك رسالة من ${i.name}.`, "New message", `${i.name} sent you a message.`, `coach.html#chats/${i.trainee}`],
    forgot: ["نسي كلمة السر", `${i.name} محتاج كلمة سر جديدة.`, "Forgotten password", `${i.name} needs a new password.`, "coach.html#coach"],
    renew: i.self ? ["اشتراكك قرب يخلص", "افتح التطبيق وشوف طريقة التجديد.", "Your subscription is ending", "Open the app to see how to renew.", "trainee.html#me"]
      : ["اشتراك قرب يخلص", `اشتراك ${i.name} محتاج تجديد.`, "Subscription ending", `${i.name} is due to renew.`, coach("pay")],
    reply: ["رد من الكابتن", "كابتن عبدالله رد على تقريرك.", "Your coach replied", "Coach Abdullah replied to your report.", "trainee.html#me/log"],
    program: i.first ? ["برنامجك جاهز", "كابتن عبدالله كتب برنامجك.", "Your program is ready", "Coach Abdullah wrote your program.", "trainee.html#me/plan"]
      : ["برنامجك اتعدل", "كابتن عبدالله عدّل برنامجك.", "Your program changed", "Coach Abdullah updated your program.", "trainee.html#me/plan"],
  };
  const x = m[i.kind];
  return JSON.stringify({ title: en ? x[2] : x[0], body: en ? x[3] : x[1], url: x[4], tag: i.kind + i.trainee, lang: en ? "en" : "ar" });
}

/* ---------- Web Push ---------- */
const hkdf = async (salt: Bytes, key: Bytes, info: Bytes, len: number) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info },
  await crypto.subtle.importKey("raw", key, "HKDF", false, ["deriveBits"]), len * 8));
async function encrypt(text: string, d: Device) {
  const theirs = un64(d.p256dh), pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const ours = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", theirs, { name: "ECDH", namedCurve: "P-256" }, false, []) }, pair.privateKey, 256));
  const ikm = await hkdf(un64(d.auth), shared, join(enc("WebPush: info\0"), theirs, ours), 32);
  const key = await crypto.subtle.importKey("raw", await hkdf(salt, ikm, enc("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(salt, ikm, enc("Content-Encoding: nonce\0"), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, join(enc(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, ours.length]), ours, body);
}
async function signer(pub: string, jwk: JsonWebKey) {
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]), made: Record<string, string> = {};
  return async (origin: string) => {
    if (!made[origin]) {
      const head = b64(enc(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + b64(enc(JSON.stringify({ aud: origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE })));
      made[origin] = `vapid t=${head}.${b64(new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc(head))))}, k=${pub}`;
    }
    return made[origin];
  };
}
/* true: delivered to the push service. null: this phone no longer exists. false: try again later */
async function send(d: Device, text: string, sign: (o: string) => Promise<string>) {
  try {
    const u = new URL(d.endpoint); if (u.protocol !== "https:" || !PUSH_HOST.test(u.host)) return null;
    const r = await fetch(u, { method: "POST", redirect: "error", signal: AbortSignal.timeout(8000), body: await encrypt(text, d),
      headers: { Authorization: await sign(u.origin), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high" } });
    const why = r.ok ? "" : (await r.text()).slice(0, 200); if (r.ok) return true;
    console.warn(u.host, r.status, why); return r.status === 404 || r.status === 410 ? null : false;
  } catch (e) { console.warn(String(e)); return false; }
}

Deno.serve(async (req) => {
  const { data: job, error } = await admin.rpc("srv_push_start", { p_secret: req.headers.get("x-push-secret") ?? "" });
  if (error) { console.error(error); return new Response("error", { status: 500 }); }
  if (!job) return new Response("not allowed", { status: 403 });
  if (!job.public_key) {                                    // first run: make the site's own keys
    const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]) as CryptoKeyPair;
    await admin.rpc("srv_push_keys", { p_public: b64(new Uint8Array(await crypto.subtle.exportKey("raw", p.publicKey))), p_private: await crypto.subtle.exportKey("jwk", p.privateKey) });
    return new Response("keys ready");
  }
  const sign = await signer(job.public_key, job.private_key), done: number[] = [], gone: string[] = [];
  await Promise.all((job.items as Item[]).map(async (i) => {
    const res = await Promise.all(i.devices.map(async (d) => { const ok = await send(d, message(i, d.lang === "en"), sign); if (ok === null) gone.push(d.endpoint); return ok; }));
    if (res.includes(true) || !res.includes(false)) done.push(i.id);
  }));
  const end = await admin.rpc("srv_push_done", { p_ids: done, p_gone: gone }); if (end.error) console.error(end.error);
  return new Response(JSON.stringify({ sent: done.length, gone: gone.length }));
});

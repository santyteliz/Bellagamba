/**
 * Sesión del panel: cookie httpOnly firmada con HMAC-SHA256 (Web Crypto: sirve en middleware y en Node).
 * Formato: "<vencimiento ms>.<firma base64url>". Sin usuario en la base: credenciales en variables de entorno.
 */
export const SESSION_COOKIE = "bg_admin";
export const SESSION_DAYS = 7;

const enc = new TextEncoder();

function secret() {
  const s = process.env.ADMIN_SECRET || (process.env.ADMIN_PASSWORD ? `pw:${process.env.ADMIN_PASSWORD}:${process.env.ADMIN_EMAIL ?? ""}` : "");
  return s;
}

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

async function sign(payload: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}

export function adminConfigured() {
  return !!(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}

export async function createSessionToken() {
  const exp = String(Date.now() + SESSION_DAYS * 86400_000);
  return `${exp}.${await sign(`admin:${exp}`)}`;
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function verifySessionToken(token: string | undefined | null) {
  if (!token || !adminConfigured()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await sign(`admin:${exp}`));
}

/** Compara credenciales en tiempo constante (hash de ambos lados para igualar longitudes). */
export async function checkCredentials(email: string, password: string) {
  if (!adminConfigured()) return false;
  const h = async (s: string) => b64url(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  const [a, b, c, d] = await Promise.all([h(email.trim().toLowerCase()), h(process.env.ADMIN_EMAIL!.trim().toLowerCase()), h(password), h(process.env.ADMIN_PASSWORD!)]);
  const okEmail = safeEqual(a, b);
  const okPass = safeEqual(c, d);
  return okEmail && okPass;
}

import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { q } from "./db";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** IP du client (derrière un proxy de confiance : X-Forwarded-For). */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}

/** Empreinte irréversible de l'IP : l'adresse n'est jamais stockée en clair. */
export function ipHash(headers: Headers): string {
  const salt = process.env.IP_HASH_SALT ?? "done-web-default-salt";
  return sha256(`${salt}:${clientIp(headers)}`).slice(0, 32);
}

/**
 * Limiteur de débit stocké en base (fonctionne avec plusieurs instances).
 * Retourne true si l'action est autorisée (et la comptabilise).
 */
export async function rateLimit(
  bucket: string,
  key: string,
  max: number,
  windowSeconds: number
): Promise<boolean> {
  const rows = await q<{ n: string }>(
    `SELECT count(*)::text AS n FROM rate_events
     WHERE bucket = $1 AND key = $2 AND created_at > now() - ($3 || ' seconds')::interval`,
    [bucket, key, String(windowSeconds)]
  );
  if (Number(rows[0]?.n ?? 0) >= max) return false;
  await q("INSERT INTO rate_events(bucket, key) VALUES ($1, $2)", [bucket, key]);
  // Nettoyage opportuniste
  if (Math.random() < 0.02) {
    await q("DELETE FROM rate_events WHERE created_at < now() - interval '2 days'");
  }
  return true;
}

/** Même origine obligatoire pour les requêtes qui modifient des données. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Vérification optionnelle Cloudflare Turnstile (active si TURNSTILE_SECRET_KEY est défini). */
export async function verifyTurnstile(token: string | null, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

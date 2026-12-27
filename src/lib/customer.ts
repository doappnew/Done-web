import "server-only";
import { cookies } from "next/headers";
import { q, q1 } from "./db";
import { randomToken, sha256 } from "./security";

const PROD = process.env.NODE_ENV === "production";
export const CLIENT_COOKIE = PROD ? "__Host-dw_client" : "dw_client";
const SESSION_DAYS = 30;
const ACCESS_DAYS = 30;
const LOGIN_MINUTES = 15;

export type Customer = { id: number; email: string };

export async function findOrCreateCustomer(email: string): Promise<Customer> {
  const e = email.trim().toLowerCase();
  const rows = await q<Customer>(
    "INSERT INTO customers(email) VALUES ($1) ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email RETURNING id, email",
    [e]
  );
  return rows[0];
}

export async function findCustomer(email: string): Promise<Customer | null> {
  return q1<Customer>("SELECT id, email FROM customers WHERE email = $1", [email.trim().toLowerCase()]);
}

/** Jeton à placer dans un lien. Seule son empreinte est stockée en base. */
export async function createToken(customerId: number, kind: "access" | "login"): Promise<string> {
  const token = randomToken(32);
  const interval = kind === "access" ? `${ACCESS_DAYS} days` : `${LOGIN_MINUTES} minutes`;
  await q(
    "INSERT INTO customer_tokens(token_hash, customer_id, kind, expires_at) VALUES ($1,$2,$3, now() + $4::interval)",
    [sha256(token), customerId, kind, interval]
  );
  await q("DELETE FROM customer_tokens WHERE expires_at < now() - interval '1 day'").catch(() => {});
  return token;
}

export async function spaceLink(customerId: number, lang: string): Promise<string> {
  const { siteUrl } = await import("./site");
  const token = await createToken(customerId, "access");
  return `${siteUrl()}/api/client/access?t=${encodeURIComponent(token)}&lang=${lang}`;
}

/** Vérifie un jeton de lien ; le jeton « login » ne sert qu'une fois. */
export async function consumeToken(token: string): Promise<Customer | null> {
  if (!token || token.length < 20 || token.length > 200) return null;
  const h = sha256(token);
  const row = await q1<{ customer_id: number; kind: string; used_at: string | null }>(
    "SELECT customer_id, kind, used_at FROM customer_tokens WHERE token_hash = $1 AND expires_at > now()",
    [h]
  );
  if (!row) return null;
  if (row.kind === "login") {
    const upd = await q("UPDATE customer_tokens SET used_at = now() WHERE token_hash = $1 AND used_at IS NULL RETURNING token_hash", [h]);
    if (upd.length === 0) return null;
  }
  return q1<Customer>("SELECT id, email FROM customers WHERE id = $1", [row.customer_id]);
}

export async function startSession(customerId: number): Promise<void> {
  const token = randomToken(32);
  await q(
    "INSERT INTO customer_sessions(token_hash, customer_id, expires_at) VALUES ($1,$2, now() + $3::interval)",
    [sha256(token), customerId, `${SESSION_DAYS} days`]
  );
  (await cookies()).set(CLIENT_COOKIE, token, {
    httpOnly: true,
    secure: PROD,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  await q("DELETE FROM customer_sessions WHERE expires_at < now()").catch(() => {});
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(CLIENT_COOKIE)?.value;
  if (token) await q("DELETE FROM customer_sessions WHERE token_hash = $1", [sha256(token)]).catch(() => {});
  jar.delete(CLIENT_COOKIE);
}

export async function getCustomer(): Promise<Customer | null> {
  const token = (await cookies()).get(CLIENT_COOKIE)?.value;
  if (!token || token.length < 20) return null;
  return q1<Customer>(
    `SELECT c.id, c.email FROM customer_sessions s JOIN customers c ON c.id = s.customer_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)]
  );
}

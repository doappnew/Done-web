import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { q, q1 } from "./db";
import { randomToken, sameOrigin, sha256 } from "./security";

const PROD = process.env.NODE_ENV === "production";
// Le préfixe __Host- impose Secure + Path=/ + pas de Domain : protection renforcée en production.
export const SESSION_COOKIE = PROD ? "__Host-dw_admin" : "dw_admin";
const SESSION_HOURS = 8;

export type AdminSession = { userId: number; email: string; csrf: string };

export async function createSession(userId: number): Promise<void> {
  const token = randomToken(32);
  const csrf = randomToken(24);
  await q(
    `INSERT INTO admin_sessions(token_hash, user_id, csrf, expires_at)
     VALUES ($1,$2,$3, now() + ($4 || ' hours')::interval)`,
    [sha256(token), userId, csrf, String(SESSION_HOURS)]
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: PROD,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  // Nettoyage des sessions expirées
  await q("DELETE FROM admin_sessions WHERE expires_at < now()").catch(() => {});
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await q("DELETE FROM admin_sessions WHERE token_hash = $1", [sha256(token)]).catch(() => {});
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length < 20) return null;
  const row = await q1<{ user_id: number; email: string; csrf: string }>(
    `SELECT s.user_id, u.email, s.csrf
       FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)]
  );
  return row ? { userId: row.user_id, email: row.email, csrf: row.csrf } : null;
}

/** Pour les pages serveur de l'administration. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

type Ctx = { params: Promise<Record<string, string>> };

/**
 * Enveloppe pour les routes API d'administration :
 *  - session valide obligatoire
 *  - requêtes modifiantes : même origine + jeton CSRF (en-tête x-csrf-token)
 */
export function adminApi(
  handler: (req: Request, ctx: { params: Record<string, string>; session: AdminSession }) => Promise<Response>
) {
  return async (req: Request, ctx: Ctx): Promise<Response> => {
    try {
      const session = await getSession();
      if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
      const mutating = !["GET", "HEAD", "OPTIONS"].includes(req.method);
      if (mutating) {
        if (!sameOrigin(req)) return NextResponse.json({ error: "bad_origin" }, { status: 403 });
        if (req.headers.get("x-csrf-token") !== session.csrf) {
          return NextResponse.json({ error: "bad_csrf" }, { status: 403 });
        }
      }
      return await handler(req, { params: await ctx.params, session });
    } catch (e) {
      console.error("[done-web] admin api error", e);
      return NextResponse.json({ error: "server_error" }, { status: 500 });
    }
  };
}

export async function requestHeaders(): Promise<Headers> {
  return headers();
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { q1, logActivity, ready } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { ipHash, rateLimit, sameOrigin, verifyPassword } from "@/lib/security";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(200), password: z.string().min(1).max(200) });
// Hachage factice pour garder un temps de réponse constant si l'e-mail est inconnu
const DUMMY = "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$" + Buffer.alloc(64).toString("base64");

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "bad_origin" }, { status: 403 });
  await ready();
  const hash = ipHash(req.headers);
  if (!(await rateLimit("login", hash, 8, 900))) return NextResponse.json({ error: "rate" }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 401 });
  if (!(await rateLimit("login-email", parsed.data.email, 10, 900))) return NextResponse.json({ error: "rate" }, { status: 429 });
  const user = await q1<{ id: number; password_hash: string }>("SELECT id, password_hash FROM admin_users WHERE email=$1", [parsed.data.email]);
  const ok = await verifyPassword(parsed.data.password, user?.password_hash ?? DUMMY);
  if (!user || !ok) return NextResponse.json({ error: "invalid" }, { status: 401 });
  await createSession(user.id);
  await logActivity("admin", "Connexion administrateur");
  return NextResponse.json({ ok: true });
}

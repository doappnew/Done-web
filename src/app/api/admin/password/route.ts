import { NextResponse } from "next/server";
import { z } from "zod";
import { adminApi } from "@/lib/auth";
import { hashPassword, q, q1 } from "@/lib/db";
import { verifyPassword } from "@/lib/security";

const schema = z.object({ current: z.string().min(1), next: z.string().min(12).max(200) });
export const POST = adminApi(async (req, { session }) => {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "weak" }, { status: 422 });
  const u = await q1<{ password_hash: string }>("SELECT password_hash FROM admin_users WHERE id=$1", [session.userId]);
  if (!u || !(await verifyPassword(p.data.current, u.password_hash))) return NextResponse.json({ error: "wrong" }, { status: 403 });
  await q("UPDATE admin_users SET password_hash=$1 WHERE id=$2", [hashPassword(p.data.next), session.userId]);
  // invalide les autres sessions
  await q("DELETE FROM admin_sessions WHERE user_id=$1 AND csrf <> $2", [session.userId, session.csrf]);
  return NextResponse.json({ ok: true });
});

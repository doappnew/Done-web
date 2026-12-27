import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { q } from "@/lib/db";

/** PATCH : marque la demande comme envoyée. DELETE : supprime l'invitation (l'avis reçu est conservé). */
export const PATCH = adminApi(async (_req, { params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await q("UPDATE review_invites SET status='sent', sent_at=now() WHERE id=$1 AND status='created'", [id]);
  return NextResponse.json({ ok: true });
});

export const DELETE = adminApi(async (_req, { params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await q("DELETE FROM review_invites WHERE id=$1 AND status<>'submitted'", [id]);
  return NextResponse.json({ ok: true });
});

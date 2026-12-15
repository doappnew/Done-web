import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { q } from "@/lib/db";

export const PATCH = adminApi(async (req, { params }) => {
  const b = (await req.json().catch(() => null)) as { read?: boolean } | null;
  await q("UPDATE contact_messages SET read=$1 WHERE id=$2", [b?.read !== false, Number(params.id)]);
  return NextResponse.json({ ok: true });
});
export const DELETE = adminApi(async (_req, { params }) => {
  await q("DELETE FROM contact_messages WHERE id=$1", [Number(params.id)]);
  return NextResponse.json({ ok: true });
});

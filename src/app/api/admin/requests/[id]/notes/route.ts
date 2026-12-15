import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { q } from "@/lib/db";

export const POST = adminApi(async (req, { params }) => {
  const body = (await req.json().catch(() => null)) as { body?: string } | null;
  const id = Number(params.id);
  const text = String(body?.body ?? "").trim().slice(0, 4000);
  if (!Number.isInteger(id) || !text) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await q("INSERT INTO request_notes(request_id, body) VALUES ($1,$2)", [id, text]);
  await q("UPDATE quote_requests SET updated_at=now() WHERE id=$1", [id]);
  return NextResponse.json({ ok: true });
});

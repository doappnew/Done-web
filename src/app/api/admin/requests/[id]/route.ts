import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { REQUEST_STATUSES } from "@/lib/admin-resources";
import { logActivity, q } from "@/lib/db";

export const PATCH = adminApi(async (req, { params }) => {
  const body = (await req.json().catch(() => null)) as { status?: string } | null;
  const id = Number(params.id);
  if (!Number.isInteger(id) || !body?.status || !REQUEST_STATUSES.some((s) => s.value === body.status)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const rows = await q<{ reference: string }>("UPDATE quote_requests SET status=$1, updated_at=now() WHERE id=$2 RETURNING reference", [body.status, id]);
  if (!rows.length) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await logActivity("status", `Demande ${rows[0].reference} → ${REQUEST_STATUSES.find((s) => s.value === body.status)?.label}`);
  return NextResponse.json({ ok: true });
});

export const DELETE = adminApi(async (_req, { params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const rows = await q<{ reference: string }>("DELETE FROM quote_requests WHERE id=$1 RETURNING reference", [id]);
  await q("DELETE FROM files WHERE request_id=$1", [id]);
  if (rows[0]) await logActivity("delete", `Demande ${rows[0].reference} supprimée`);
  return NextResponse.json({ ok: true });
});

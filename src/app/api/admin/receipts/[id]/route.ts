import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { logActivity, q } from "@/lib/db";
import { parseReceipt, type ReceiptBody } from "../route";

export const PATCH = adminApi(async (req, { params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const p = parseReceipt((await req.json().catch(() => null)) as ReceiptBody | null);
  if ("error" in p) return NextResponse.json({ error: p.error }, { status: 422 });
  const rows = await q<{ number: string }>(
    `UPDATE manual_receipts SET project_ref=$1, client_name=$2, client_phone=$3, client_email=$4, description=$5, currency=$6, total=$7, prior_paid=$8, paid=$9,
       method=$10, tx_ref=$11, paid_on=$12, notes=$13, lang=$14, updated_at=now() WHERE id=$15 RETURNING number`, [...p.v, id]);
  if (!rows[0]) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await logActivity("admin", `Reçu ${rows[0].number} modifié`);
  return NextResponse.json({ ok: true });
});

export const DELETE = adminApi(async (_req, { params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const rows = await q<{ number: string }>("DELETE FROM manual_receipts WHERE id=$1 RETURNING number", [id]);
  if (rows[0]) await logActivity("admin", `Reçu ${rows[0].number} supprimé`);
  return NextResponse.json({ ok: true });
});

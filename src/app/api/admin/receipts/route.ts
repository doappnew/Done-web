import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { logActivity, q } from "@/lib/db";

export type ReceiptBody = {
  projectRef?: string; clientName?: string; clientPhone?: string; clientEmail?: string; description?: string; currency?: string;
  total?: number | string; priorPaid?: number | string; paid?: number | string; method?: string; txRef?: string; paidOn?: string; notes?: string; lang?: string;
};

export function parseReceipt(b: ReceiptBody | null) {
  const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
  const num = (v: unknown) => { const n = Number(String(v ?? "0").replace(/\s/g, "").replace(",", ".")); return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN; };
  const total = num(b?.total), priorPaid = num(b?.priorPaid), paid = num(b?.paid);
  const clientName = s(b?.clientName, 120);
  const paidOn = /^\d{4}-\d{2}-\d{2}$/.test(String(b?.paidOn ?? "")) ? String(b?.paidOn) : new Date().toISOString().slice(0, 10);
  if (clientName.length < 2) return { error: "name_required" as const };
  if ([total, priorPaid, paid].some((n) => Number.isNaN(n) || n < 0 || n > 1e12)) return { error: "amount_invalid" as const };
  if (paid <= 0) return { error: "paid_required" as const };
  if (total < priorPaid + paid) return { error: "over_total" as const };
  const currency = ["XOF", "EUR", "USD", "CAD", "XAF", "GHS", "NGN"].includes(String(b?.currency)) ? String(b?.currency) : "XOF";
  return {
    ok: true as const,
    v: [s(b?.projectRef, 60), clientName, String(b?.clientPhone ?? "").replace(/[^\d+ ]/g, "").slice(0, 25), s(b?.clientEmail, 160), s(b?.description, 300), currency,
        total, priorPaid, paid, s(b?.method, 80), s(b?.txRef, 80), paidOn, s(b?.notes, 400), b?.lang === "en" ? "en" : "fr"],
  };
}

export const POST = adminApi(async (req) => {
  const p = parseReceipt((await req.json().catch(() => null)) as ReceiptBody | null);
  if ("error" in p) return NextResponse.json({ error: p.error }, { status: 422 });
  const rows = await q<{ id: number; number: string }>(
    `WITH n AS (SELECT nextval(pg_get_serial_sequence('manual_receipts','id')) AS id)
     INSERT INTO manual_receipts(id, number, project_ref, client_name, client_phone, client_email, description, currency, total, prior_paid, paid, method, tx_ref, paid_on, notes, lang)
     SELECT n.id, 'REC-' || to_char(now() AT TIME ZONE 'Africa/Porto-Novo','YYYY') || '-' || lpad(n.id::text, 4, '0'), $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14 FROM n
     RETURNING id, number`, p.v);
  await logActivity("admin", `Reçu ${rows[0].number} établi pour ${p.v[1]}`);
  return NextResponse.json({ ok: true, id: rows[0].id, number: rows[0].number });
});

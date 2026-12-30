import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { q1 } from "@/lib/db";
import { getSettings } from "@/lib/i18n";
import { buildManualReceiptPdf } from "@/lib/receipt-manual";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";

export const GET = adminApi(async (_req, { params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const r = await q1<Record<string, string | number | Date>>(
    "SELECT *, to_char(paid_on,'YYYY-MM-DD') AS paid_on_s FROM manual_receipts WHERE id=$1", [id]);
  if (!r) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const pdf = await buildManualReceiptPdf({
    number: String(r.number), projectRef: String(r.project_ref), clientName: String(r.client_name), clientPhone: String(r.client_phone), clientEmail: String(r.client_email),
    description: String(r.description), currency: String(r.currency), total: Number(r.total), priorPaid: Number(r.prior_paid), paid: Number(r.paid),
    method: String(r.method), txRef: String(r.tx_ref), paidOn: String(r.paid_on_s), notes: String(r.notes), lang: r.lang === "en" ? "en" : "fr",
    issuedAt: new Date(r.created_at as Date),
    issuer: (s.founder_name || "DONEVA WEB").trim() + (s.founder_name ? " - DONEVA WEB" : ""),
    contactEmail: (s.contact_email || "").trim(), contactPhone: (s.whatsapp || "").trim(), site: siteUrl(),
  });
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Recu-${r.number}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
});

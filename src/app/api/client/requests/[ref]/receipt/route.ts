import { NextResponse } from "next/server";
import { ready, q1 } from "@/lib/db";
import { getCustomer } from "@/lib/customer";
import { buildReceiptPdf } from "@/lib/receipt";
import { getSettings } from "@/lib/i18n";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  try {
    await ready();
    const customer = await getCustomer();
    if (!customer) return NextResponse.json({ error: "auth" }, { status: 401 });
    const { ref } = await ctx.params;
    const r = await q1<Record<string, string | Date | null>>(
      `SELECT * FROM quote_requests WHERE reference = $1 AND customer_id = $2 AND payment_status IN ('declared','confirmed') AND quote_amount IS NOT NULL`,
      [ref, customer.id]
    );
    if (!r) return NextResponse.json({ error: "not_found" }, { status: 404 });
    const s = await getSettings().catch(() => ({} as Record<string, string>));
    const confirmed = r.payment_status === "confirmed";
    const pdf = await buildReceiptPdf({
      lang: r.lang === "en" ? "en" : "fr",
      reference: String(r.reference), name: String(r.name), email: String(r.email), service: String(r.service),
      amount: String(r.quote_amount), currency: String(r.quote_currency), method: String(r.payment_method),
      payerName: String(r.payer_name), txid: String(r.payer_txid),
      declaredAt: r.payment_declared_at ? new Date(r.payment_declared_at) : null,
      confirmedAt: r.payment_confirmed_at ? new Date(r.payment_confirmed_at) : null,
      issuer: (s.founder_name || "DONE WEB").trim() + (s.founder_name ? " - DONE WEB" : ""),
      contactEmail: (s.contact_email || "").trim(), confirmed,
    });
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${confirmed ? "Recu-paiement-confirme" : "Recu-paiement-declare"}-${r.reference}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    console.error("[done-web] receipt error", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

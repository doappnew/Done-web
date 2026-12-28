import { NextResponse } from "next/server";
import { ready, q1 } from "@/lib/db";
import { getCustomer } from "@/lib/customer";
import { buildReceiptPdf } from "@/lib/receipt";
import { listPayments } from "@/lib/payments";
import { getSettings } from "@/lib/i18n";

export const runtime = "nodejs";

export async function GET(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  try {
    await ready();
    const customer = await getCustomer();
    if (!customer) return NextResponse.json({ error: "auth" }, { status: 401 });
    const { ref } = await ctx.params;
    const kindRaw = new URL(req.url).searchParams.get("t") ?? "deposit";
    const kind = kindRaw === "balance" ? "balance" : kindRaw === "final" ? "final" : "deposit";
    const r = await q1<Record<string, string | Date | null>>(
      "SELECT * FROM quote_requests WHERE reference = $1 AND customer_id = $2 AND quote_amount IS NOT NULL", [ref, customer.id]);
    if (!r) return NextResponse.json({ error: "not_found" }, { status: 404 });
    const pays = await listPayments(Number(r.id));
    const dep = pays.find((p) => p.tranche === "deposit");
    const bal = pays.find((p) => p.tranche === "balance");
    const s = await getSettings().catch(() => ({} as Record<string, string>));
    const common = {
      lang: (r.lang === "en" ? "en" : "fr") as "fr" | "en",
      reference: String(r.reference), name: String(r.name), email: String(r.email), service: String(r.service),
      issuer: (s.founder_name || "DONEVA WEB").trim() + (s.founder_name ? " - DONEVA WEB" : ""),
      contactEmail: (s.contact_email || "").trim(),
    };
    let pdf: Uint8Array;
    let fileName: string;
    if (kind === "final") {
      const complete = dep?.status === "confirmed" && (!bal ? Number(r.quote_deposit_percent) >= 100 : bal.status === "confirmed");
      if (!complete || !dep) return NextResponse.json({ error: "not_found" }, { status: 404 });
      pdf = await buildReceiptPdf({
        ...common, kind: "final", confirmed: true, amount: String(r.quote_amount), total: String(r.quote_amount), currency: String(r.quote_currency),
        method: "", payerName: "", txid: "", declaredAt: null, confirmedAt: bal?.confirmed_at ? new Date(bal.confirmed_at) : dep.confirmed_at ? new Date(dep.confirmed_at) : null,
        deposit: { amount: dep.amount, at: dep.confirmed_at ? new Date(dep.confirmed_at) : null },
        balance: bal ? { amount: bal.amount, at: bal.confirmed_at ? new Date(bal.confirmed_at) : null } : undefined,
      });
      fileName = `Recu-final-${r.reference}.pdf`;
    } else {
      const p = kind === "balance" ? bal : dep;
      if (!p || (p.status !== "declared" && p.status !== "confirmed")) return NextResponse.json({ error: "not_found" }, { status: 404 });
      const confirmed = p.status === "confirmed";
      pdf = await buildReceiptPdf({
        ...common, kind, confirmed, amount: p.amount, currency: p.currency, method: p.method, payerName: p.payer_name, txid: p.payer_txid,
        declaredAt: p.declared_at ? new Date(p.declared_at) : null, confirmedAt: p.confirmed_at ? new Date(p.confirmed_at) : null,
      });
      fileName = `Recu-${kind === "deposit" ? "acompte" : "solde"}-${confirmed ? "confirme" : "declare"}-${r.reference}.pdf`;
    }
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    console.error("[done-web] receipt error", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

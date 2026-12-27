import { NextResponse } from "next/server";
import { ready, q, q1, logActivity } from "@/lib/db";
import { getCustomer } from "@/lib/customer";
import { ipHash, rateLimit, sameOrigin } from "@/lib/security";
import { validateUpload } from "@/lib/files";
import { notifyPaymentDeclared } from "@/lib/notify";
import { formatAmount } from "@/lib/receipt";
import type { Lang } from "@/lib/routes";

export const runtime = "nodejs";
const METHODS = ["mtn", "moov"];

export async function POST(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
    await ready();
    const customer = await getCustomer();
    if (!customer) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    if (!(await rateLimit("client-pay", ipHash(req.headers), 12, 3600))) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });
    const { ref } = await ctx.params;
    const form = await req.formData();
    const tranche = String(form.get("tranche") ?? "deposit") === "balance" ? "balance" : "deposit";
    // Seul le propriétaire, seulement pour une tranche due (ou à renvoyer)
    const r = await q1<{ id: number; reference: string; name: string; email: string; lang: string; pid: number; amount: string; currency: string }>(
      `SELECT r.id, r.reference, r.name, r.email, r.lang, p.id AS pid, p.amount, p.currency
         FROM quote_requests r JOIN request_payments p ON p.request_id = r.id
        WHERE r.reference = $1 AND r.customer_id = $2 AND r.quote_decision = 'accepted'
          AND p.tranche = $3 AND p.status IN ('due','rejected')`,
      [ref, customer.id, tranche]
    );
    if (!r) return NextResponse.json({ ok: false, error: "state" }, { status: 409 });

    const file = form.get("proof");
    if (!(file instanceof File) || file.size === 0) return NextResponse.json({ ok: false, error: "file" }, { status: 400 });
    const v = await validateUpload(file, { imagesOnly: true, maxBytes: 6 * 1024 * 1024 });
    if (!v.ok) return NextResponse.json({ ok: false, error: v.error === "size" ? "size" : "file" }, { status: 400 });
    const payer = String(form.get("payer") ?? "").trim().slice(0, 120);
    const txid = String(form.get("txid") ?? "").trim().slice(0, 80);
    const methodRaw = String(form.get("method") ?? "");
    const method = METHODS.includes(methodRaw) ? (methodRaw === "mtn" ? "MTN MoMo" : "Moov Money") : "";

    await q("DELETE FROM files WHERE kind = 'payment_proof' AND payment_id = $1", [r.pid]);
    await q("INSERT INTO files(kind, original_name, mime, size, data, is_public, request_id, payment_id) VALUES ('payment_proof',$1,$2,$3,$4,false,$5,$6)", [v.file.name, v.file.mime, v.file.size, v.file.data, r.id, r.pid]);
    await q("UPDATE request_payments SET status='declared', payer_name=$1, payer_txid=$2, method=$3, declared_at=now() WHERE id=$4", [payer, txid, method, r.pid]);
    await q("UPDATE quote_requests SET updated_at=now() WHERE id=$1", [r.id]);
    await logActivity("quote", `Paiement déclaré (${tranche === "deposit" ? "acompte" : "solde"}) — ${r.reference}`);
    const lang: Lang = r.lang === "en" ? "en" : "fr";
    await notifyPaymentDeclared({ customerId: customer.id, email: r.email, name: r.name, reference: r.reference, lang, amount: `${formatAmount(r.amount)} ${r.currency}`, payer, txid, tranche: trancheName(lang, tranche) });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[done-web] payment error", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

function trancheName(lang: Lang, t: string): string {
  return lang === "fr" ? (t === "deposit" ? "acompte" : "solde") : (t === "deposit" ? "deposit" : "balance");
}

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
    const r = await q1<{ id: number; reference: string; name: string; email: string; lang: string; quote_amount: string; quote_currency: string }>(
      `SELECT id, reference, name, email, lang, quote_amount, quote_currency FROM quote_requests
        WHERE reference = $1 AND customer_id = $2 AND quote_decision = 'accepted' AND payment_status <> 'confirmed'`,
      [ref, customer.id]
    );
    if (!r) return NextResponse.json({ ok: false, error: "state" }, { status: 409 });

    const form = await req.formData();
    const file = form.get("proof");
    if (!(file instanceof File) || file.size === 0) return NextResponse.json({ ok: false, error: "file" }, { status: 400 });
    const v = await validateUpload(file, { imagesOnly: true, maxBytes: 6 * 1024 * 1024 });
    if (!v.ok) return NextResponse.json({ ok: false, error: v.error === "size" ? "size" : "file" }, { status: 400 });
    const payer = String(form.get("payer") ?? "").trim().slice(0, 120);
    const txid = String(form.get("txid") ?? "").trim().slice(0, 80);
    const methodRaw = String(form.get("method") ?? "");
    const method = METHODS.includes(methodRaw) ? (methodRaw === "mtn" ? "MTN MoMo" : "Moov Money") : "";

    await q("DELETE FROM files WHERE request_id = $1 AND kind = 'payment_proof'", [r.id]);
    await q("INSERT INTO files(kind, original_name, mime, size, data, is_public, request_id) VALUES ('payment_proof',$1,$2,$3,$4,false,$5)", [v.file.name, v.file.mime, v.file.size, v.file.data, r.id]);
    await q(
      `UPDATE quote_requests SET payment_status='declared', payer_name=$1, payer_txid=$2, payment_method=$3, payment_declared_at=now(), updated_at=now() WHERE id=$4`,
      [payer, txid, method, r.id]
    );
    await logActivity("quote", `Paiement déclaré — ${r.reference}`);
    const lang: Lang = r.lang === "en" ? "en" : "fr";
    await notifyPaymentDeclared({ customerId: customer.id, email: r.email, name: r.name, reference: r.reference, lang, amount: `${formatAmount(r.quote_amount)} ${r.quote_currency}`, payer, txid });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[done-web] payment error", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

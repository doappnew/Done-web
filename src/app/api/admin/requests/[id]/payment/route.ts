import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { logActivity, q } from "@/lib/db";
import { notifyPaymentConfirmed, notifyPaymentRejected } from "@/lib/notify";
import { formatAmount } from "@/lib/receipt";

export const POST = adminApi(async (req, { params }) => {
  const id = Number(params.id);
  const b = (await req.json().catch(() => null)) as { action?: string; tranche?: string } | null;
  const action = b?.action === "confirm" ? "confirm" : b?.action === "reject" ? "reject" : "";
  const tranche = b?.tranche === "balance" ? "balance" : "deposit";
  if (!Number.isInteger(id) || !action) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const rows = await q<{ amount: string; currency: string }>(
    action === "confirm"
      ? "UPDATE request_payments SET status='confirmed', confirmed_at=now() WHERE request_id=$1 AND tranche=$2 AND status='declared' RETURNING amount, currency"
      : "UPDATE request_payments SET status='rejected' WHERE request_id=$1 AND tranche=$2 AND status='declared' RETURNING amount, currency",
    [id, tranche]
  );
  if (!rows.length) return NextResponse.json({ error: "state" }, { status: 409 });
  const info = await q<{ reference: string; name: string; email: string; lang: string; customer_id: number; pct: number }>(
    "SELECT reference, name, email, lang, customer_id, quote_deposit_percent AS pct FROM quote_requests WHERE id=$1", [id]);
  const r = info[0];
  if (action === "confirm") {
    const fullyPaid = tranche === "balance" || r.pct >= 100;
    await q("UPDATE quote_requests SET status=$1, updated_at=now() WHERE id=$2", [fullyPaid ? "done" : "in_progress", id]);
  }
  const lang = (r.lang === "en" ? "en" : "fr") as "fr" | "en";
  const label = lang === "fr" ? (tranche === "deposit" ? "acompte" : "solde") : tranche === "deposit" ? "deposit" : "balance";
  await logActivity("quote", `${action === "confirm" ? "Paiement confirmé" : "Paiement non retrouvé"} (${label}) — ${r.reference}`);
  const m = { customerId: r.customer_id, email: r.email, name: r.name, reference: r.reference, lang, amount: `${formatAmount(rows[0].amount)} ${rows[0].currency}`, tranche: label };
  if (action === "confirm") await notifyPaymentConfirmed(m); else await notifyPaymentRejected(m);
  return NextResponse.json({ ok: true });
});

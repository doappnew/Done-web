import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { logActivity, q } from "@/lib/db";
import { notifyPaymentConfirmed, notifyPaymentRejected } from "@/lib/notify";
import { formatAmount } from "@/lib/receipt";

export const POST = adminApi(async (req, { params }) => {
  const id = Number(params.id);
  const b = (await req.json().catch(() => null)) as { action?: string } | null;
  const action = b?.action === "confirm" ? "confirm" : b?.action === "reject" ? "reject" : "";
  if (!Number.isInteger(id) || !action) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const rows = await q<{ reference: string; name: string; email: string; lang: string; customer_id: number; quote_amount: string; quote_currency: string }>(
    action === "confirm"
      ? `UPDATE quote_requests SET payment_status='confirmed', payment_confirmed_at=now(), status='in_progress', updated_at=now()
          WHERE id=$1 AND payment_status='declared' RETURNING reference, name, email, lang, customer_id, quote_amount, quote_currency`
      : `UPDATE quote_requests SET payment_status='rejected', updated_at=now()
          WHERE id=$1 AND payment_status='declared' RETURNING reference, name, email, lang, customer_id, quote_amount, quote_currency`,
    [id]
  );
  if (!rows.length) return NextResponse.json({ error: "state" }, { status: 409 });
  const r = rows[0];
  await logActivity("quote", `${action === "confirm" ? "Paiement confirmé" : "Paiement non retrouvé"} — ${r.reference}`);
  const m = { customerId: r.customer_id, email: r.email, name: r.name, reference: r.reference, lang: (r.lang === "en" ? "en" : "fr") as "fr" | "en", amount: `${formatAmount(r.quote_amount)} ${r.quote_currency}` };
  if (action === "confirm") await notifyPaymentConfirmed(m); else await notifyPaymentRejected(m);
  return NextResponse.json({ ok: true });
});

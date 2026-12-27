import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { logActivity, q } from "@/lib/db";
import { notifyBalanceDue } from "@/lib/notify";
import { formatAmount } from "@/lib/receipt";

/** Livraison effectuée : demande le solde (2e tranche) au client. */
export const POST = adminApi(async (_req, { params }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const rows = await q<{ amount: string; currency: string; reference: string; name: string; email: string; lang: string; customer_id: number }>(
    `INSERT INTO request_payments(request_id, tranche, amount, currency)
     SELECT r.id, 'balance', r.quote_amount - d.amount, r.quote_currency
       FROM quote_requests r JOIN request_payments d ON d.request_id = r.id AND d.tranche = 'deposit' AND d.status = 'confirmed'
      WHERE r.id = $1 AND r.quote_amount - d.amount > 0
     ON CONFLICT DO NOTHING
     RETURNING amount, currency,
       (SELECT reference FROM quote_requests WHERE id = $1) AS reference, (SELECT name FROM quote_requests WHERE id = $1) AS name,
       (SELECT email FROM quote_requests WHERE id = $1) AS email, (SELECT lang FROM quote_requests WHERE id = $1) AS lang,
       (SELECT customer_id FROM quote_requests WHERE id = $1) AS customer_id`,
    [id]
  );
  if (!rows.length) return NextResponse.json({ error: "state" }, { status: 409 });
  const r = rows[0];
  await logActivity("quote", `Solde demandé — ${r.reference}`);
  await notifyBalanceDue({ customerId: r.customer_id, email: r.email, name: r.name, reference: r.reference, lang: r.lang === "en" ? "en" : "fr", amount: `${formatAmount(r.amount)} ${r.currency}` });
  return NextResponse.json({ ok: true });
});

import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { logActivity, q } from "@/lib/db";
import { findOrCreateCustomer } from "@/lib/customer";
import { notifyQuoteSent } from "@/lib/notify";
import { formatAmount } from "@/lib/receipt";
import { CURRENCIES } from "@/lib/i18n";

export const POST = adminApi(async (req, { params }) => {
  const id = Number(params.id);
  const b = (await req.json().catch(() => null)) as { amount?: string | number; currency?: string; message?: string; percent?: string | number } | null;
  const amount = Number(String(b?.amount ?? "").replace(/\s/g, "").replace(",", "."));
  const currency = String(b?.currency ?? "XOF").toUpperCase();
  const percent = Math.round(Number(b?.percent ?? 50));
  const message = String(b?.message ?? "").trim().slice(0, 4000);
  if (!Number.isInteger(id) || !Number.isFinite(amount) || amount <= 0 || amount > 1e12 || !Number.isFinite(percent) || percent < 1 || percent > 100 || !(CURRENCIES as readonly string[]).concat(["XOF"]).includes(currency)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const cur = await q<{ reference: string; name: string; email: string; lang: string; customer_id: number | null; quote_decision: string; has_pay: boolean }>(
    "SELECT reference, name, email, lang, customer_id, quote_decision, EXISTS (SELECT 1 FROM request_payments p WHERE p.request_id = quote_requests.id) AS has_pay FROM quote_requests WHERE id=$1", [id]);
  if (!cur.length) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const r = cur[0];
  if (r.quote_decision === "accepted" || r.has_pay) return NextResponse.json({ error: "locked" }, { status: 409 });
  let customerId = r.customer_id;
  if (!customerId) {
    customerId = (await findOrCreateCustomer(r.email)).id;
    await q("UPDATE quote_requests SET customer_id=$1 WHERE id=$2", [customerId, id]);
  }
  await q(
    `UPDATE quote_requests SET quote_amount=$1, quote_currency=$2, quote_message=$3, quote_deposit_percent=$5, quote_sent_at=now(), quote_decision='', decided_at=NULL, status='quote_sent', updated_at=now() WHERE id=$4`,
    [amount, currency, message, id, percent]
  );
  await logActivity("quote", `Devis envoyé — ${r.reference} (${formatAmount(amount)} ${currency})`);
  await notifyQuoteSent({ customerId, email: r.email, name: r.name, reference: r.reference, lang: r.lang === "en" ? "en" : "fr", amount: `${formatAmount(amount)} ${currency}` });
  return NextResponse.json({ ok: true });
});

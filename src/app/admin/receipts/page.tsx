import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { Receipts, type ReceiptRow, type RequestOpt } from "@/components/admin/Receipts";

export default async function Page() {
  const session = await requireAdminPage();
  const receipts = await q<ReceiptRow>(
    `SELECT id, number, project_ref AS "projectRef", client_name AS "clientName", client_phone AS "clientPhone", client_email AS "clientEmail",
            description, currency, total::float8 AS total, prior_paid::float8 AS "priorPaid", paid::float8 AS paid, method, tx_ref AS "txRef",
            to_char(paid_on,'YYYY-MM-DD') AS "paidOn", notes, lang
       FROM manual_receipts ORDER BY id DESC LIMIT 200`);
  const requests = await q<RequestOpt>(
    `SELECT r.reference, r.name, r.email, r.service, r.lang, COALESCE(r.quote_amount,0)::float8 AS total, r.quote_currency AS currency,
            COALESCE((SELECT SUM(p.amount) FROM request_payments p WHERE p.request_id = r.id AND p.status='confirmed'),0)::float8 AS confirmed
       FROM quote_requests r ORDER BY r.id DESC LIMIT 100`);
  return <Receipts csrf={session.csrf} receipts={receipts} requests={requests} />;
}

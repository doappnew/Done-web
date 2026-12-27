import "server-only";
import { q, q1 } from "./db";

export type Payment = {
  id: number; request_id: number; tranche: "deposit" | "balance"; amount: string; currency: string;
  status: "due" | "declared" | "rejected" | "confirmed"; payer_name: string; payer_txid: string; method: string;
  declared_at: string | null; confirmed_at: string | null;
};

/** Acompte = pourcentage du total, arrondi à l'unité pour les francs CFA. */
export function computeDeposit(total: number, percent: number, currency: string): number {
  const pct = Math.min(100, Math.max(1, Math.round(percent)));
  const raw = (total * pct) / 100;
  return currency === "XOF" || currency === "XAF" ? Math.round(raw) : Math.round(raw * 100) / 100;
}

export const listPayments = (requestId: number) =>
  q<Payment>("SELECT * FROM request_payments WHERE request_id = $1 ORDER BY id", [requestId]);

export const getPayment = (requestId: number, tranche: string) =>
  q1<Payment>("SELECT * FROM request_payments WHERE request_id = $1 AND tranche = $2", [requestId, tranche]);

/** Crée l'acompte (1re tranche) à l'acceptation du devis. */
export async function createDeposit(requestId: number): Promise<void> {
  await q(
    `INSERT INTO request_payments(request_id, tranche, amount, currency)
     SELECT id, 'deposit',
            ROUND(quote_amount * quote_deposit_percent / 100.0, CASE WHEN quote_currency IN ('XOF','XAF') THEN 0 ELSE 2 END),
            quote_currency
       FROM quote_requests WHERE id = $1 AND quote_amount IS NOT NULL
     ON CONFLICT DO NOTHING`,
    [requestId]
  );
}

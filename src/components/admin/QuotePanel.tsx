"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Paperclip } from "lucide-react";
import { adminFetch } from "./client";

type Props = {
  csrf: string; id: number;
  amount: string | null; currency: string; message: string; sentAt: string | null;
  decision: string; paymentStatus: string; payer: string; txid: string; method: string; declaredAt: string | null; confirmedAt: string | null;
  proofId: string | null;
};

const DECISION: Record<string, string> = { "": "En attente de la réponse du client", accepted: "Accepté par le client", declined: "Refusé par le client" };
const PAY: Record<string, string> = { "": "Aucun paiement", declared: "Paiement déclaré — à vérifier", rejected: "Paiement non retrouvé (le client peut renvoyer une preuve)", confirmed: "Paiement confirmé" };

export function QuotePanel(p: Props) {
  const router = useRouter();
  const [amount, setAmount] = useState(p.amount ? String(Number(p.amount)) : "");
  const [currency, setCurrency] = useState(p.currency || "XOF");
  const [message, setMessage] = useState(p.message);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const locked = p.decision === "accepted" || !!p.paymentStatus;

  async function send() {
    if (!confirm("Envoyer ce devis au client ? Il le verra dans son espace" + " (et par e-mail si l'envoi est activé).")) return;
    const r = await adminFetch(p.csrf, `/api/admin/requests/${p.id}/quote`, "POST", { amount, currency, message });
    setMsg({ ok: r.ok, t: r.ok ? "Devis envoyé." : r.status === 409 ? "Devis verrouillé (déjà accepté ou payé)." : "Montant invalide." });
    if (r.ok) router.refresh();
  }
  async function pay(action: "confirm" | "reject") {
    if (!confirm(action === "confirm" ? "Confirmer que vous avez bien reçu ce paiement sur votre compte ? Le reçu officiel sera alors disponible pour le client." : "Indiquer que le paiement n'a pas été retrouvé ?")) return;
    const r = await adminFetch(p.csrf, `/api/admin/requests/${p.id}/payment`, "POST", { action });
    setMsg({ ok: r.ok, t: r.ok ? (action === "confirm" ? "Paiement confirmé. Le reçu est disponible pour le client." : "Client prévenu : paiement non retrouvé.") : "Action impossible." });
    router.refresh();
  }

  return (
    <div className="card-light mt-5 p-6">
      <h2 className="text-lg font-extrabold">Devis et paiement</h2>
      {p.sentAt && <p className="mt-2 text-sm"><strong>{Number(p.amount).toLocaleString("fr-FR")} {p.currency}</strong> — {DECISION[p.decision] ?? p.decision}{p.paymentStatus ? ` · ${PAY[p.paymentStatus]}` : ""}</p>}
      {!locked && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="q-amount">Montant</label><input id="q-amount" inputMode="decimal" className="field" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="150000" /></div>
          <div><label className="label" htmlFor="q-cur">Devise</label><select id="q-cur" className="field" value={currency} onChange={(e) => setCurrency(e.target.value)}>{["XOF", "XAF", "EUR", "USD", "GBP", "CAD", "CHF"].map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="sm:col-span-3"><label className="label" htmlFor="q-msg">Message au client (détail de l&apos;offre, délais…)</label><textarea id="q-msg" rows={4} className="field" value={message} onChange={(e) => setMessage(e.target.value)} /></div>
          <div className="sm:col-span-3"><button onClick={send} className="btn btn-primary !min-h-11 text-sm">{p.sentAt ? "Renvoyer le devis modifié" : "Envoyer le devis au client"}</button></div>
        </div>
      )}
      {p.paymentStatus && (
        <div className="mt-5 rounded-xl bg-mist p-4 text-sm">
          <p><strong>Moyen :</strong> {p.method || "—"} · <strong>Payeur :</strong> {p.payer || "—"} · <strong>Transaction :</strong> {p.txid || "—"}</p>
          {p.declaredAt && <p className="mt-1 text-slate-soft">Déclaré le {new Date(p.declaredAt).toLocaleString("fr-FR")}{p.confirmedAt ? ` · confirmé le ${new Date(p.confirmedAt).toLocaleString("fr-FR")}` : ""}</p>}
          {p.proofId && <p className="mt-2"><a href={`/api/admin/files/${p.proofId}`} className="inline-flex items-center gap-2 font-semibold text-electric underline"><Paperclip className="h-4 w-4" aria-hidden="true" />Capture d&apos;écran du client</a></p>}
          <p className="mt-2 text-xs text-slate-soft">Une capture d&apos;écran n&apos;est pas une preuve : vérifiez la réception sur votre propre compte MoMo/Moov avant de confirmer.</p>
          {p.paymentStatus === "declared" && (
            <div className="mt-3 flex flex-wrap gap-3">
              <button onClick={() => pay("confirm")} className="btn btn-primary !min-h-10 text-sm">Paiement confirmé</button>
              <button onClick={() => pay("reject")} className="btn border border-[#c9d6ee] !min-h-10 text-sm">Paiement non retrouvé</button>
            </div>
          )}
        </div>
      )}
      {msg && <p role="status" className={`mt-3 text-sm font-semibold ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.t}</p>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Paperclip } from "lucide-react";
import { adminFetch } from "./client";

type Pay = { tranche: "deposit" | "balance"; amount: string; currency: string; status: string; payer: string; txid: string; method: string; declaredAt: string | null; confirmedAt: string | null; proofId: string | null };
type Props = {
  csrf: string; id: number;
  amount: string | null; currency: string; message: string; sentAt: string | null; percent: number;
  decision: string; payments: Pay[];
};

const DECISION: Record<string, string> = { "": "En attente de la réponse du client", accepted: "Accepté par le client", declined: "Refusé par le client" };
const PAY: Record<string, string> = { due: "En attente du paiement du client", declared: "Paiement déclaré, à vérifier", rejected: "Non retrouvé (le client peut renvoyer une preuve)", confirmed: "Confirmé" };
const NAME = { deposit: "Acompte (1re tranche)", balance: "Solde (2e tranche)" };
const fmt = (a: string | number) => Number(a).toLocaleString("fr-FR");

export function QuotePanel(p: Props) {
  const router = useRouter();
  const [amount, setAmount] = useState(p.amount ? String(Number(p.amount)) : "");
  const [currency, setCurrency] = useState(p.currency || "XOF");
  const [percent, setPercent] = useState(String(p.percent || 50));
  const [message, setMessage] = useState(p.message);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const locked = p.decision === "accepted" || p.payments.length > 0;
  const dep = p.payments.find((x) => x.tranche === "deposit");
  const bal = p.payments.find((x) => x.tranche === "balance");
  const total = Number(amount) || 0;
  const pct = Math.min(100, Math.max(1, Number(percent) || 50));
  const depPreview = currency === "XOF" || currency === "XAF" ? Math.round((total * pct) / 100) : Math.round(total * pct) / 100;

  async function send() {
    if (!confirm("Envoyer ce devis au client ? Il le verra dans son espace (et par e-mail si l'envoi est activé).")) return;
    const r = await adminFetch(p.csrf, `/api/admin/requests/${p.id}/quote`, "POST", { amount, currency, message, percent });
    setMsg({ ok: r.ok, t: r.ok ? "Devis envoyé." : r.status === 409 ? "Devis verrouillé (déjà accepté)." : "Montant ou pourcentage invalide." });
    if (r.ok) router.refresh();
  }
  async function pay(tranche: string, action: "confirm" | "reject") {
    if (!confirm(action === "confirm" ? "Confirmer que vous avez bien reçu ce paiement sur votre compte ? Le reçu officiel sera disponible pour le client." : "Indiquer que le paiement n'a pas été retrouvé ?")) return;
    const r = await adminFetch(p.csrf, `/api/admin/requests/${p.id}/payment`, "POST", { action, tranche });
    setMsg({ ok: r.ok, t: r.ok ? (action === "confirm" ? "Paiement confirmé. Le reçu est disponible pour le client." : "Client prévenu : paiement non retrouvé.") : "Action impossible." });
    router.refresh();
  }
  async function askBalance() {
    if (!confirm("Confirmer la livraison et demander le solde (2e tranche) au client ?")) return;
    const r = await adminFetch(p.csrf, `/api/admin/requests/${p.id}/balance`, "POST");
    setMsg({ ok: r.ok, t: r.ok ? "Solde demandé au client." : "Impossible : l'acompte doit être confirmé et il doit rester un solde." });
    router.refresh();
  }

  const row = (x: Pay) => (
    <div key={x.tranche} className="mt-4 rounded-xl bg-mist p-4 text-sm">
      <p className="font-extrabold">{NAME[x.tranche]} : {fmt(x.amount)} {x.currency} — {PAY[x.status]}</p>
      {x.status !== "due" && (
        <>
          <p className="mt-1"><strong>Moyen :</strong> {x.method || "—"} · <strong>Payeur :</strong> {x.payer || "—"} · <strong>Transaction :</strong> {x.txid || "—"}</p>
          {x.declaredAt && <p className="mt-1 text-slate-soft">Déclaré le {new Date(x.declaredAt).toLocaleString("fr-FR")}{x.confirmedAt ? ` · confirmé le ${new Date(x.confirmedAt).toLocaleString("fr-FR")}` : ""}</p>}
          {x.proofId && <p className="mt-2"><a href={`/api/admin/files/${x.proofId}`} className="inline-flex items-center gap-2 font-semibold text-electric underline"><Paperclip className="h-4 w-4" aria-hidden="true" />Capture d&apos;écran du client</a></p>}
        </>
      )}
      {x.status === "declared" && (
        <>
          <p className="mt-2 text-xs text-slate-soft">Une capture d&apos;écran n&apos;est pas une preuve : vérifiez la réception sur votre propre compte MoMo/Moov avant de confirmer.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button onClick={() => pay(x.tranche, "confirm")} className="btn btn-primary !min-h-10 text-sm">Paiement confirmé</button>
            <button onClick={() => pay(x.tranche, "reject")} className="btn border border-[#c9d6ee] !min-h-10 text-sm">Paiement non retrouvé</button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="card-light mt-5 p-6">
      <h2 className="text-lg font-extrabold">Devis et paiement (2 tranches)</h2>
      {p.sentAt && <p className="mt-2 text-sm"><strong>{fmt(p.amount ?? 0)} {p.currency}</strong> (acompte {p.percent} %) — {DECISION[p.decision] ?? p.decision}</p>}
      {!locked && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="q-amount">Montant total</label><input id="q-amount" inputMode="decimal" className="field" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="150000" /></div>
          <div><label className="label" htmlFor="q-cur">Devise</label><select id="q-cur" className="field" value={currency} onChange={(e) => setCurrency(e.target.value)}>{["XOF", "XAF", "EUR", "USD", "GBP", "CAD", "CHF"].map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label" htmlFor="q-pct">Acompte (%)</label><input id="q-pct" inputMode="numeric" className="field" value={percent} onChange={(e) => setPercent(e.target.value)} /></div>
          {total > 0 && <p className="text-sm text-slate-soft sm:col-span-3">1re tranche (acompte) : <strong>{fmt(depPreview)} {currency}</strong> · 2e tranche (solde, à la livraison) : <strong>{fmt(total - depPreview)} {currency}</strong>{pct >= 100 ? " (paiement unique)" : ""}</p>}
          <div className="sm:col-span-3"><label className="label" htmlFor="q-msg">Message au client (détail de l&apos;offre, délais…)</label><textarea id="q-msg" rows={4} className="field" value={message} onChange={(e) => setMessage(e.target.value)} /></div>
          <div className="sm:col-span-3"><button onClick={send} className="btn btn-primary !min-h-11 text-sm">{p.sentAt ? "Renvoyer le devis modifié" : "Envoyer le devis au client"}</button></div>
        </div>
      )}
      {dep && row(dep)}
      {bal && row(bal)}
      {dep?.status === "confirmed" && !bal && p.percent < 100 && (
        <div className="mt-4 rounded-xl border border-electric/30 p-4 text-sm">
          <p>Acompte reçu. À la <strong>livraison</strong> du projet, demandez le solde au client.</p>
          <button onClick={askBalance} className="btn btn-dark mt-3 !min-h-10 text-sm">Livraison effectuée : demander le solde</button>
        </div>
      )}
      {msg && <p role="status" className={`mt-3 text-sm font-semibold ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.t}</p>}
    </div>
  );
}

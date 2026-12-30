"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "./client";

export type ReceiptRow = { id: number; number: string; projectRef: string; clientName: string; clientPhone: string; clientEmail: string; description: string; currency: string; total: number; priorPaid: number; paid: number; method: string; txRef: string; paidOn: string; notes: string; lang: string };
export type RequestOpt = { reference: string; name: string; email: string; service: string; lang: string; total: number; currency: string; confirmed: number };

const fmt = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n).replace(/[\u202f\u00a0]/g, " ");
const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = { projectRef: "", clientName: "", clientPhone: "", clientEmail: "", description: "", currency: "XOF", total: "", priorPaid: "0", paid: "", method: "MTN MoMo", txRef: "", paidOn: today(), notes: "", lang: "fr" };
type Form = typeof EMPTY;
const ERR: Record<string, string> = {
  name_required: "Indiquez le nom du client.", amount_invalid: "Montant invalide : utilisez uniquement des chiffres.",
  paid_required: "Indiquez le montant versé (supérieur à 0).", over_total: "Le montant versé dépasse le montant total du projet.",
};

export function Receipts({ csrf, receipts, requests }: { csrf: string; receipts: ReceiptRow[]; requests: RequestOpt[] }) {
  const router = useRouter();
  const [f, setF] = useState<Form>(EMPTY);
  const [editId, setEditId] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const num = (v: string) => { const n = Number(v.replace(/\s/g, "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
  const rest = Math.max(0, num(f.total) - num(f.priorPaid) - num(f.paid));

  function fromRequest(ref: string) {
    const r = requests.find((x) => x.reference === ref);
    if (!r) return setF((p) => ({ ...p, projectRef: "" }));
    setF((p) => ({ ...p, projectRef: r.reference, clientName: r.name, clientEmail: r.email, lang: r.lang === "en" ? "en" : "fr", total: r.total ? String(r.total) : p.total,
      currency: r.currency || p.currency, priorPaid: String(r.confirmed || 0), description: p.description || r.service }));
  }
  function edit(r: ReceiptRow) {
    setEditId(r.id); setErr("");
    setF({ projectRef: r.projectRef, clientName: r.clientName, clientPhone: r.clientPhone, clientEmail: r.clientEmail, description: r.description, currency: r.currency, total: String(r.total),
      priorPaid: String(r.priorPaid), paid: String(r.paid), method: r.method, txRef: r.txRef, paidOn: r.paidOn, notes: r.notes, lang: r.lang });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function reset() { setEditId(null); setF({ ...EMPTY, paidOn: today() }); setErr(""); }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = editId ? await adminFetch(csrf, `/api/admin/receipts/${editId}`, "PATCH", f) : await adminFetch(csrf, "/api/admin/receipts", "POST", f);
    setBusy(false);
    if (!r.ok) return setErr(ERR[String(r.json.error)] ?? "Enregistrement impossible. Vérifiez les champs et réessayez.");
    reset(); router.refresh();
  }
  async function remove(r: ReceiptRow) {
    if (!window.confirm(`Supprimer le reçu ${r.number} (${r.clientName}) ? Cette action est définitive.`)) return;
    await adminFetch(csrf, `/api/admin/receipts/${r.id}`, "DELETE"); router.refresh();
  }
  async function share(r: ReceiptRow) {
    try {
      const res = await fetch(`/api/admin/receipts/${r.id}/pdf`);
      if (!res.ok) throw new Error();
      const file = new File([await res.blob()], `Recu-${r.number}.pdf`, { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: `Reçu ${r.number}` }); return; }
    } catch (e) { if ((e as Error)?.name === "AbortError") return; }
    window.location.href = `/api/admin/receipts/${r.id}/pdf`;
  }
  const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-electric focus:ring-2 focus:ring-electric/20";

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-extrabold text-night">Reçus de paiement</h1>
      <p className="mt-2 max-w-3xl text-sm text-slate-600">Établissez un reçu à tout moment : choisissez le projet (ou saisissez-le), indiquez le montant versé, le reste à payer se calcule tout seul. Le reçu se télécharge en PDF aux couleurs DONEVA WEB. Sur téléphone, « Partager » ouvre directement WhatsApp avec le fichier.</p>

      <form onSubmit={submit} className="mt-6 grid gap-4 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2">
        <h2 className="text-lg font-bold text-night sm:col-span-2">{editId ? "Modifier le reçu" : "Nouveau reçu"}</h2>
        <label className="text-sm font-semibold sm:col-span-2">Projet / demande existante (facultatif : remplit automatiquement)
          <select className={input} value={requests.some((r) => r.reference === f.projectRef) ? f.projectRef : ""} onChange={(e) => fromRequest(e.target.value)}>
            <option value="">— Saisie libre —</option>
            {requests.map((r) => <option key={r.reference} value={r.reference}>{r.reference} · {r.name}{r.total ? ` · ${fmt(r.total)} ${r.currency}` : ""}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">N° du projet / de la demande<input className={input} value={f.projectRef} onChange={set("projectRef")} maxLength={60} placeholder="ex. DW-2026-0012" /></label>
        <label className="text-sm font-semibold">Nom du client<input className={input} value={f.clientName} onChange={set("clientName")} required maxLength={120} /></label>
        <label className="text-sm font-semibold">Téléphone / WhatsApp<input className={input} value={f.clientPhone} onChange={set("clientPhone")} inputMode="tel" placeholder="+229 …" /></label>
        <label className="text-sm font-semibold">E-mail (facultatif)<input className={input} value={f.clientEmail} onChange={set("clientEmail")} type="email" maxLength={160} /></label>
        <label className="text-sm font-semibold sm:col-span-2">Désignation du projet<input className={input} value={f.description} onChange={set("description")} maxLength={300} placeholder="ex. Création du site vitrine" /></label>
        <label className="text-sm font-semibold">Montant total du projet<input className={input} value={f.total} onChange={set("total")} inputMode="decimal" required /></label>
        <label className="text-sm font-semibold">Devise
          <select className={input} value={f.currency} onChange={set("currency")}>{["XOF", "XAF", "EUR", "USD", "CAD", "GHS", "NGN"].map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Déjà versé avant ce reçu<input className={input} value={f.priorPaid} onChange={set("priorPaid")} inputMode="decimal" /></label>
        <label className="text-sm font-semibold">Montant versé ce jour<input className={input} value={f.paid} onChange={set("paid")} inputMode="decimal" required /></label>
        <div className="rounded-xl bg-slate-50 p-4 text-sm sm:col-span-2">
          <span className="text-slate-600">Reste à payer après ce reçu : </span>
          <strong className={`text-lg ${rest === 0 && num(f.paid) > 0 ? "text-emerald-700" : "text-night"}`}>{fmt(rest)} {f.currency}</strong>
          {rest === 0 && num(f.paid) > 0 && <span className="ml-2 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">Payé intégralement</span>}
        </div>
        <label className="text-sm font-semibold">Mode de paiement
          <input className={input} value={f.method} onChange={set("method")} list="pay-methods" maxLength={80} />
          <datalist id="pay-methods"><option value="MTN MoMo" /><option value="Moov Money" /><option value="Espèces" /><option value="Virement bancaire" /><option value="Autre" /></datalist>
        </label>
        <label className="text-sm font-semibold">Référence de transaction (facultatif)<input className={input} value={f.txRef} onChange={set("txRef")} maxLength={80} /></label>
        <label className="text-sm font-semibold">Date du paiement<input className={input} type="date" value={f.paidOn} onChange={set("paidOn")} required /></label>
        <label className="text-sm font-semibold">Langue du reçu
          <select className={input} value={f.lang} onChange={set("lang")}><option value="fr">Français</option><option value="en">English</option></select>
        </label>
        <label className="text-sm font-semibold sm:col-span-2">Observations (facultatif)<textarea className={input} rows={2} value={f.notes} onChange={set("notes")} maxLength={400} /></label>
        {err && <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-2">{err}</p>}
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button disabled={busy} className="rounded-lg bg-electric px-6 py-2.5 text-sm font-bold text-white hover:brightness-110 disabled:opacity-60">{editId ? "Enregistrer les modifications" : "Établir le reçu"}</button>
          {editId && <button type="button" onClick={reset} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50">Annuler</button>}
        </div>
      </form>

      <ul className="mt-8 space-y-3">
        {receipts.length === 0 && <li className="rounded-2xl bg-white p-6 text-center text-sm text-slate-500">Aucun reçu pour le moment.</li>}
        {receipts.map((r) => {
          const left = Math.max(0, r.total - r.priorPaid - r.paid);
          return (
            <li key={r.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="font-bold text-night">{r.number} <span className="font-normal text-slate-500">· {r.clientName}</span></p>
                <p className="mt-0.5 text-xs text-slate-500">{r.projectRef ? `Projet ${r.projectRef} · ` : ""}{r.paidOn.split("-").reverse().join("/")} · {r.method || "—"}</p>
                <p className="mt-1.5 text-sm"><strong>{fmt(r.paid)} {r.currency}</strong> versés · total {fmt(r.total)} · {left === 0
                  ? <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">Soldé</span>
                  : <span className="font-semibold text-amber-700">reste {fmt(left)} {r.currency}</span>}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => share(r)} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">Partager (WhatsApp)</button>
                <a href={`/api/admin/receipts/${r.id}/pdf`} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Télécharger PDF</a>
                <button onClick={() => edit(r)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Modifier</button>
                <button onClick={() => remove(r)} className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Supprimer</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

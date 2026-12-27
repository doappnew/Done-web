"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type T = { payMethod: string; payer: string; txid: string; proof: string; submitProof: string; sendingProof: string; errState: string; errFile: string; errSize: string };

export function PaymentProof({ reference, tranche, methods, t }: { reference: string; tranche: string; methods: { id: string; label: string }[]; t: T }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr("");
    const res = await fetch(`/api/client/requests/${encodeURIComponent(reference)}/payment`, { method: "POST", body: new FormData(e.currentTarget) }).catch(() => null);
    const json = res ? await res.json().catch(() => null) : null;
    setBusy(false);
    if (res?.ok && json?.ok) router.refresh();
    else setErr(json?.error === "size" ? t.errSize : json?.error === "file" ? t.errFile : t.errState);
  }
  return (
    <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="tranche" value={tranche} />
      {methods.length > 0 && (
        <div>
          <label className="label" htmlFor={`m-${reference}-${tranche}`}>{t.payMethod}</label>
          <select id={`m-${reference}-${tranche}`} name="method" className="field">{methods.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
        </div>
      )}
      <div><label className="label" htmlFor={`p-${reference}-${tranche}`}>{t.payer}</label><input id={`p-${reference}-${tranche}`} name="payer" maxLength={120} className="field" /></div>
      <div><label className="label" htmlFor={`x-${reference}-${tranche}`}>{t.txid}</label><input id={`x-${reference}-${tranche}`} name="txid" maxLength={80} className="field" /></div>
      <div><label className="label" htmlFor={`f-${reference}-${tranche}`}>{t.proof}</label><input id={`f-${reference}-${tranche}`} name="proof" type="file" accept="image/png,image/jpeg,image/webp" required className="field !py-2" /></div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60 sm:w-auto">{busy ? t.sendingProof : t.submitProof}</button>
        {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
      </div>
    </form>
  );
}

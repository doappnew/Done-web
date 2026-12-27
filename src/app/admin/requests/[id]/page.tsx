import Link from "next/link";
import { notFound } from "next/navigation";
import { Paperclip } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { countryOptions } from "@/lib/i18n";
import { QuotePanel } from "@/components/admin/QuotePanel";
import { RequestActions } from "@/components/admin/RequestActions";

export default async function RequestDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const r = await q1<Record<string, string | number | Date>>("SELECT * FROM quote_requests WHERE id=$1", [id]);
  if (!r) notFound();
  const [files, notes] = await Promise.all([
    q<{ id: string; original_name: string; size: number }>("SELECT id, original_name, size FROM files WHERE request_id=$1 AND kind='attachment'", [id]),
    q<{ id: number; body: string; created_at: Date }>("SELECT id, body, created_at FROM request_notes WHERE request_id=$1 ORDER BY id DESC", [id]),
  ]);
  const proof = await q1<{ id: string }>("SELECT id FROM files WHERE request_id=$1 AND kind='payment_proof' ORDER BY created_at DESC LIMIT 1", [id]).catch(() => null);
  const iso = (v: unknown) => (v ? new Date(v as Date).toISOString() : null);
  const country = countryOptions("fr").find((c) => c.code === r.country)?.name ?? String(r.country);
  const rows: [string, string][] = [["Nom", String(r.name)], ["E-mail", String(r.email)], ["Pays", country], ["Entreprise", String(r.company) || "—"], ["Service", String(r.service)], ["Budget", [r.budget, r.currency].filter(Boolean).join(" ") || "—"], ["Délai souhaité", String(r.deadline) || "—"], ["Langue", String(r.lang)], ["Reçue le", new Date(r.created_at as Date).toLocaleString("fr-FR")]];
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/requests" className="text-sm font-semibold text-electric">← Toutes les demandes</Link>
      <h1 className="mt-2 text-2xl font-extrabold">Demande {String(r.reference)}</h1>
      <div className="card-light mt-5 p-6">
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-xs font-bold uppercase tracking-wider text-slate-soft">{k}</dt><dd className="break-words font-semibold">{k === "E-mail" ? <a className="text-electric underline" href={`mailto:${v}`}>{v}</a> : v}</dd></div>)}</dl>
        <h2 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-soft">Description du projet</h2>
        <p className="mt-2 whitespace-pre-wrap leading-relaxed">{String(r.description)}</p>
        {files.length > 0 && <><h2 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-soft">Pièces jointes</h2>
          <ul className="mt-2 space-y-1.5">{files.map((f) => <li key={f.id}><a href={`/api/admin/files/${f.id}`} className="inline-flex items-center gap-2 font-semibold text-electric underline"><Paperclip className="h-4 w-4" aria-hidden="true" />{f.original_name} <span className="font-normal text-slate-soft">({Math.round(f.size / 1024)} Ko)</span></a></li>)}</ul></>}
      </div>
      <QuotePanel csrf={session.csrf} id={id} amount={r.quote_amount == null ? null : String(r.quote_amount)} currency={String(r.quote_currency)} message={String(r.quote_message)} sentAt={iso(r.quote_sent_at)} decision={String(r.quote_decision)} paymentStatus={String(r.payment_status)} payer={String(r.payer_name)} txid={String(r.payer_txid)} method={String(r.payment_method)} declaredAt={iso(r.payment_declared_at)} confirmedAt={iso(r.payment_confirmed_at)} proofId={proof?.id ?? null} />
      <RequestActions csrf={session.csrf} id={id} status={String(r.status)} notes={notes.map((n) => ({ id: n.id, body: n.body, at: new Date(n.created_at).toLocaleString("fr-FR") }))} />
    </div>
  );
}

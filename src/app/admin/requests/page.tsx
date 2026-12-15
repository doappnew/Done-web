import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { REQUEST_STATUSES } from "@/lib/admin-resources";

type Row = { id: number; reference: string; name: string; email: string; service: string; status: string; created_at: Date; country: string };

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const status = REQUEST_STATUSES.some((s) => s.value === sp.status) ? sp.status! : "";
  const term = (sp.q ?? "").trim().slice(0, 80);
  const rows = await q<Row>(
    `SELECT id, reference, name, email, service, status, created_at, country FROM quote_requests
      WHERE ($1 = '' OR status = $1) AND ($2 = '' OR name ILIKE '%'||$2||'%' OR email ILIKE '%'||$2||'%' OR reference ILIKE '%'||$2||'%' OR company ILIKE '%'||$2||'%' OR description ILIKE '%'||$2||'%')
      ORDER BY created_at DESC LIMIT 300`, [status, term]);
  const label = (v: string) => REQUEST_STATUSES.find((s) => s.value === v);
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-extrabold">Demandes de devis</h1>
      <form className="mt-5 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={term} placeholder="Rechercher (nom, e-mail, référence…)" className="field max-w-sm" />
        <select name="status" defaultValue={status} className="field max-w-[220px]"><option value="">Tous les statuts</option>{REQUEST_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        <button className="btn btn-dark !min-h-11">Filtrer</button>
      </form>
      <div className="card-light mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[#e6edf8] text-slate-soft"><tr><th className="p-3">Référence</th><th>Client</th><th>Service</th><th>Pays</th><th>Statut</th><th>Date</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-soft">Aucune demande.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-[#eef2fa] hover:bg-mist">
                <td className="p-3 font-bold"><Link href={`/admin/requests/${r.id}`} className="text-electric underline">{r.reference}</Link></td>
                <td><div className="font-semibold">{r.name}</div><div className="text-xs text-slate-soft">{r.email}</div></td>
                <td>{r.service}</td><td>{r.country}</td>
                <td><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${label(r.status)?.color}`}>{label(r.status)?.label}</span></td>
                <td className="text-slate-soft">{new Date(r.created_at).toLocaleDateString("fr-FR")}</td>
              </tr>))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

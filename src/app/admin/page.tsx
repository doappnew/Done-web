import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { REQUEST_STATUSES } from "@/lib/admin-resources";
import { smtpConfigured } from "@/lib/mailer";

export default async function Dashboard() {
  await requireAdminPage();
  const [counts, activity, msgs, outbox, visits] = await Promise.all([
    q<{ status: string; n: string }>("SELECT status, count(*)::text n FROM quote_requests GROUP BY status"),
    q<{ text: string; created_at: Date }>("SELECT text, created_at FROM activity ORDER BY id DESC LIMIT 12"),
    q<{ n: string }>("SELECT count(*)::text n FROM contact_messages WHERE read=false"),
    q<{ n: string }>("SELECT count(*)::text n FROM outbox WHERE status IN ('failed','not_configured')"),
    q<{ n: string }>("SELECT count(DISTINCT visitor)::text n FROM page_views WHERE day = (now() at time zone 'Africa/Porto-Novo')::date"),
  ]);
  const by = Object.fromEntries(counts.map((c) => [c.status, Number(c.n)]));
  const total = Object.values(by).reduce((a, b) => a + b, 0);
  const cards = [
    ["Demandes reçues", total, ""], ["Nouvelles", by.new ?? 0, "new"], ["À étudier / en attente", (by.to_review ?? 0) + (by.negotiating ?? 0), "to_review"],
    ["Devis envoyés", by.quote_sent ?? 0, "quote_sent"], ["Projets acceptés", by.accepted ?? 0, "accepted"], ["Projets en cours", by.in_progress ?? 0, "in_progress"], ["Projets terminés", by.done ?? 0, "done"],
  ] as const;
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-extrabold">Tableau de bord</h1>
      {!smtpConfigured() && <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><strong>E-mails non configurés.</strong> Les notifications et accusés de réception sont enregistrés mais pas envoyés ({outbox[0]?.n ?? 0} en attente). Renseignez les variables SMTP_* (voir la documentation de déploiement).</div>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, n, st]) => (
          <Link key={label} href={st ? `/admin/requests?status=${st}` : "/admin/requests"} className="card-light p-5 transition hover:-translate-y-0.5"><p className="text-sm font-semibold text-slate-soft">{label}</p><p className="mt-1 text-4xl font-extrabold text-electric">{n}</p></Link>
        ))}
        <Link href="/admin/stats" className="card-light p-5"><p className="text-sm font-semibold text-slate-soft">Visiteurs aujourd'hui</p><p className="mt-1 text-4xl font-extrabold text-electric">{visits[0]?.n ?? 0}</p></Link>
        <Link href="/admin/messages" className="card-light p-5"><p className="text-sm font-semibold text-slate-soft">Messages non lus</p><p className="mt-1 text-4xl font-extrabold text-electric">{msgs[0]?.n ?? 0}</p></Link>
      </div>
      <h2 className="mt-10 text-lg font-extrabold">Dernières activités</h2>
      <ul className="card-light mt-3 divide-y divide-[#e6edf8]">
        {activity.length === 0 && <li className="p-4 text-slate-soft">Aucune activité pour le moment.</li>}
        {activity.map((a, i) => <li key={i} className="flex justify-between gap-4 p-3.5 text-sm"><span>{a.text}</span><time className="shrink-0 text-slate-soft">{new Date(a.created_at).toLocaleString("fr-FR")}</time></li>)}
      </ul>
      <p className="mt-6 text-xs text-slate-soft">Statuts disponibles : {REQUEST_STATUSES.map((s) => s.label).join(" · ")}</p>
    </div>
  );
}

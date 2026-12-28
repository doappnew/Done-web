import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { NoTrackToggle } from "@/components/admin/NoTrackToggle";

const TODAY = "(now() at time zone 'Africa/Porto-Novo')::date";

type Sum = { views: string; visitors: string };
type Count = { label: string; visitors: string };

async function summary(days: number) {
  const r = await q<Sum>(`SELECT count(*)::text AS views, count(DISTINCT (day, visitor))::text AS visitors FROM page_views WHERE day > ${TODAY} - ${days}`);
  return { views: Number(r[0]?.views ?? 0), visitors: Number(r[0]?.visitors ?? 0) };
}

function Bars({ rows, total }: { rows: Count[]; total: number }) {
  if (!rows.length) return <p className="p-4 text-sm text-slate-soft">Pas encore de données.</p>;
  return (
    <ul className="divide-y divide-[#e6edf8]">
      {rows.map((r) => {
        const n = Number(r.visitors);
        const pct = total ? Math.round((n / total) * 100) : 0;
        return (
          <li key={r.label} className="p-3.5 text-sm">
            <div className="flex justify-between gap-3"><span className="font-semibold capitalize">{r.label}</span><span className="text-slate-soft">{n} · {pct} %</span></div>
            <div className="mt-1.5 h-1.5 rounded-full bg-[#e6edf8]"><div className="h-1.5 rounded-full bg-electric" style={{ width: `${pct}%` }} /></div>
          </li>
        );
      })}
    </ul>
  );
}

export default async function Page() {
  await requireAdminPage();
  const [today, week, month, series, pages, langs, devices, sources, since] = await Promise.all([
    summary(1), summary(7), summary(30),
    q<{ d: string; label: string; visitors: string; views: string }>(
      `SELECT to_char(g::date, 'YYYY-MM-DD') AS d, to_char(g::date, 'DD/MM') AS label,
              coalesce(count(DISTINCT p.visitor),0)::text AS visitors, count(p.id)::text AS views
         FROM generate_series(${TODAY} - 29, ${TODAY}, interval '1 day') g
         LEFT JOIN page_views p ON p.day = g::date GROUP BY g ORDER BY g`
    ),
    q<{ path: string; views: string; visitors: string }>(
      `SELECT path, count(*)::text AS views, count(DISTINCT (day, visitor))::text AS visitors FROM page_views
        WHERE day > ${TODAY} - 30 GROUP BY path ORDER BY count(*) DESC LIMIT 12`
    ),
    q<Count>(`SELECT CASE lang WHEN 'en' THEN 'Anglais' ELSE 'Français' END AS label, count(DISTINCT (day, visitor))::text AS visitors FROM page_views WHERE day > ${TODAY} - 30 GROUP BY lang ORDER BY 2 DESC`),
    q<Count>(`SELECT device AS label, count(DISTINCT (day, visitor))::text AS visitors FROM page_views WHERE day > ${TODAY} - 30 GROUP BY device ORDER BY 2 DESC`),
    q<Count>(`SELECT source AS label, count(*)::text AS visitors FROM (
                SELECT DISTINCT ON (day, visitor) source FROM page_views WHERE day > ${TODAY} - 30 AND source <> 'internal' ORDER BY day, visitor, id
              ) s GROUP BY source ORDER BY count(*) DESC`),
    q<{ d: string | null }>(`SELECT to_char(min(day), 'DD/MM/YYYY') AS d FROM page_views`),
  ]);
  const max = Math.max(1, ...series.map((s) => Number(s.visitors)));
  const total30 = month.visitors;
  const cards = [["Aujourd'hui", today], ["7 derniers jours", week], ["30 derniers jours", month]] as const;
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-extrabold">Statistiques de visites</h1>
      <p className="mt-1 text-sm text-slate-soft">
        Compteur interne, sans cookie et anonyme.{since[0]?.d ? ` Comptage commencé le ${since[0].d}.` : " Les premières visites apparaîtront ici."} « Visiteurs » = personnes différentes par jour (une personne qui revient un autre jour est recomptée).
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map(([label, s]) => (
          <div key={label} className="card-light p-5">
            <p className="text-sm font-semibold text-slate-soft">{label}</p>
            <p className="mt-1 text-4xl font-extrabold text-electric">{s.visitors}</p>
            <p className="text-sm text-slate-soft">visiteur{s.visitors > 1 ? "s" : ""} · {s.views} page{s.views > 1 ? "s" : ""} vue{s.views > 1 ? "s" : ""}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-10 text-lg font-extrabold">Visiteurs par jour (30 jours)</h2>
      <div className="card-light mt-3 p-4">
        <div className="flex h-44 items-end gap-1" role="img" aria-label="Visiteurs par jour sur 30 jours">
          {series.map((s) => (
            <div key={s.d} className="flex h-full flex-1 flex-col justify-end" title={`${s.label} : ${s.visitors} visiteurs, ${s.views} pages vues`}>
              <div className="rounded-t bg-electric" style={{ height: `${Math.max(Number(s.visitors) ? 4 : 0, (Number(s.visitors) / max) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-soft"><span>{series[0]?.label}</span><span>{series[series.length - 1]?.label}</span></div>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-extrabold">Pages les plus vues (30 jours)</h2>
          <ul className="card-light mt-3 divide-y divide-[#e6edf8]">
            {pages.length === 0 && <li className="p-4 text-sm text-slate-soft">Pas encore de données.</li>}
            {pages.map((p) => (
              <li key={p.path} className="flex justify-between gap-3 p-3.5 text-sm"><span className="break-all font-semibold">{p.path}</span><span className="shrink-0 text-slate-soft">{p.views} vue{Number(p.views) > 1 ? "s" : ""} · {p.visitors} visiteur{Number(p.visitors) > 1 ? "s" : ""}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-extrabold">D'où viennent les visiteurs ? (30 jours)</h2>
          <div className="card-light mt-3"><Bars rows={sources} total={sources.reduce((a, b) => a + Number(b.visitors), 0)} /></div>
          <p className="mt-2 text-xs text-slate-soft">« direct » = lien tapé, favori, ou application (WhatsApp, etc.) qui ne transmet pas l'origine. Astuce : partagez vos liens avec <code>?src=whatsapp-statut</code> à la fin pour suivre un partage précis.</p>
        </div>
        <div>
          <h2 className="text-lg font-extrabold">Appareils (30 jours)</h2>
          <div className="card-light mt-3"><Bars rows={devices} total={total30} /></div>
        </div>
        <div>
          <h2 className="text-lg font-extrabold">Langues (30 jours)</h2>
          <div className="card-light mt-3"><Bars rows={langs} total={total30} /></div>
        </div>
      </div>
      <NoTrackToggle />
    </div>
  );
}

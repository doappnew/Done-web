import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { AccountLogin } from "@/components/AccountLogin";
import { AccountLogout } from "@/components/AccountLogout";
import { buildMetadata } from "@/lib/metadata";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";
import { pagePath } from "@/lib/routes";
import { ready, q } from "@/lib/db";
import { getCustomer } from "@/lib/customer";
import { REQUEST_STATUSES } from "@/lib/admin-resources";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  const meta = buildMetadata(lang, "account", await getDict(lang), { noindex: true });
  return { ...meta, robots: { index: false, follow: false } };
}

type Row = { reference: string; service: string; description: string; status: string; created_at: string };

export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ e?: string }>;
}) {
  const { lang, dict, contact } = await pageContext(params);
  const sp = await searchParams;
  const d = dict.accountPage;
  const cats = dict.quotePage.categories as Record<string, string>;
  await ready();
  const customer = await getCustomer();
  let rows: Row[] = [];
  if (customer) {
    rows = await q<Row>(
      "SELECT reference, service, description, status, created_at FROM quote_requests WHERE customer_id = $1 ORDER BY created_at DESC",
      [customer.id]
    );
  }
  const statusLabel = (s: string) => (d.statuses as Record<string, string>)[s] ?? REQUEST_STATUSES.find((x) => x.value === s)?.label ?? s;
  const fmt = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long", timeZone: "Africa/Porto-Novo" });

  return (
    <>
      <PageHero eyebrow={d.eyebrow} title={d.title} intro={d.intro} />
      <div className="bg-white text-night">
        <div className="container-x max-w-3xl py-12 sm:py-16">
          {customer ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-mist px-5 py-4 text-sm">
                <p>{d.signedAs} <strong className="break-all">{customer.email}</strong></p>
                <AccountLogout label={d.logout} />
              </div>
              {rows.length === 0 ? (
                <div className="mt-8 text-center">
                  <p className="text-slate-soft">{d.noRequest}</p>
                  <Link href={pagePath(lang, "quote")} className="btn btn-primary mt-5">{d.newRequest}</Link>
                </div>
              ) : (
                <ul className="mt-8 space-y-5">
                  {rows.map((r) => (
                    <li key={r.reference} className="card-light p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-soft">{d.reference}</p>
                          <p className="text-xl font-extrabold tracking-wider text-electric">{r.reference}</p>
                        </div>
                        <span className="rounded-full bg-sky-100 px-3.5 py-1.5 text-sm font-bold text-sky-800">{statusLabel(r.status)}</span>
                      </div>
                      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                        <div><dt className="font-semibold text-slate-soft">{d.sentOn}</dt><dd>{fmt.format(new Date(r.created_at))}</dd></div>
                        <div><dt className="font-semibold text-slate-soft">{d.service}</dt><dd>{cats[r.service] ?? r.service}</dd></div>
                      </dl>
                      <div className="mt-4 text-sm">
                        <p className="font-semibold text-slate-soft">{d.project}</p>
                        <p className="mt-1 whitespace-pre-line leading-relaxed">{r.description}</p>
                      </div>
                      {r.status === "new" || r.status === "to_review" ? (
                        <p className="mt-4 rounded-xl bg-mist p-4 text-sm text-slate-soft">{d.next}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
              {contact.whatsappUrl && (
                <p className="mt-8 text-center text-sm">
                  <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-electric hover:underline">{d.contactUs}</a>
                </p>
              )}
            </>
          ) : (
            <div className="card-light mx-auto max-w-md p-7">
              {sp.e === "link" && <p role="alert" className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{d.errLink}</p>}
              <h2 className="text-xl font-extrabold">{d.loginTitle}</h2>
              <p className="mt-2 text-sm text-slate-soft">{d.loginText}</p>
              <AccountLogin lang={lang} t={d} />
              <p className="mt-6 text-center text-sm text-slate-soft">
                <Link href={pagePath(lang, "quote")} className="font-semibold text-electric hover:underline">{d.newRequest}</Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

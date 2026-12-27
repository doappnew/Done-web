import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { AccountLogin } from "@/components/AccountLogin";
import { AccountLogout } from "@/components/AccountLogout";
import { QuoteResponse } from "@/components/QuoteResponse";
import { PaymentProof } from "@/components/PaymentProof";
import { formatAmount } from "@/lib/receipt-format";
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

type Row = {
  reference: string; service: string; description: string; status: string; created_at: string;
  quote_amount: string | null; quote_currency: string; quote_message: string; quote_sent_at: string | null;
  quote_decision: string; id: number; quote_deposit_percent: number;
  pays: Pay[];
};
type Pay = { tranche: "deposit" | "balance"; amount: string; currency: string; status: string };

export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ e?: string }>;
}) {
  const { lang, dict, contact, settings } = await pageContext(params);
  const sp = await searchParams;
  const d = dict.accountPage;
  const cats = dict.quotePage.categories as Record<string, string>;
  await ready();
  const customer = await getCustomer();
  let rows: Row[] = [];
  if (customer) {
    rows = await q<Row>(
      "SELECT id, reference, service, description, status, created_at, quote_amount, quote_currency, quote_message, quote_sent_at, quote_decision, quote_deposit_percent FROM quote_requests WHERE customer_id = $1 ORDER BY created_at DESC",
      [customer.id]
    );
    for (const r of rows) r.pays = await q<Pay>("SELECT tranche, amount, currency, status FROM request_payments WHERE request_id = $1 ORDER BY id", [r.id]);
  }
  const methods = [
    { id: "mtn", label: "MTN MoMo", number: (settings.pay_mtn ?? "").trim() },
    { id: "moov", label: "Moov Money", number: (settings.pay_moov ?? "").trim() },
  ].filter((m) => m.number);
  const holder = (settings.pay_holder ?? "").trim();
  const payNote = (settings.pay_note ?? "").trim();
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
                      {r.quote_sent_at && r.quote_amount && (
                        <div className="mt-5 rounded-2xl border border-electric/30 bg-white p-5">
                          <h3 className="text-lg font-extrabold">{d.quoteTitle}</h3>
                          <p className="mt-2 text-sm font-semibold text-slate-soft">{d.quoteAmount}</p>
                          <p className="text-3xl font-extrabold text-electric">{formatAmount(r.quote_amount)} {r.quote_currency}</p>
                          {r.quote_message && (<><p className="mt-4 text-sm font-semibold text-slate-soft">{d.quoteMessage}</p><p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{r.quote_message}</p></>)}
                          {r.quote_decision === "" && (
                            <p className="mt-4 rounded-xl bg-mist p-4 text-sm text-slate-soft">{d.twoInstalments} <Link href={pagePath(lang, "guarantees")} className="font-semibold text-electric underline">{d.seeGuarantees}</Link></p>
                          )}
                          {r.quote_decision === "" && <QuoteResponse reference={r.reference} t={d} />}
                          {r.quote_decision === "declined" && <p className="mt-4 rounded-xl bg-mist p-4 text-sm text-slate-soft">{d.declinedMsg}</p>}
                          {r.quote_decision === "accepted" && (
                            <div className="mt-5 border-t border-[#dbe5f6] pt-5">
                              <p className="text-sm text-slate-soft">{d.acceptedMsg}</p>
                              {(() => {
                                const dep = r.pays.find((x) => x.tranche === "deposit");
                                const bal = r.pays.find((x) => x.tranche === "balance");
                                const done = dep?.status === "confirmed" && (bal ? bal.status === "confirmed" : r.quote_deposit_percent >= 100);
                                return (
                                  <>
                                    {[dep, bal].filter(Boolean).map((x) => {
                                      const p = x as Pay;
                                      const name = p.tranche === "deposit" ? d.trancheDeposit : d.trancheBalance;
                                      return (
                                        <div key={p.tranche} className="mt-4 rounded-xl border border-[#dbe5f6] p-4">
                                          <h3 className="text-lg font-extrabold">{name} : {formatAmount(p.amount)} {p.currency}</h3>
                                          {p.status === "confirmed" ? (
                                            <div className="mt-3 rounded-xl bg-emerald-50 p-4">
                                              <p className="font-extrabold text-emerald-800">{d.confirmedTitle}</p>
                                              <a href={`/api/client/requests/${r.reference}/receipt?t=${p.tranche}`} className="btn btn-primary mt-3">{d.receiptConfirmed}</a>
                                            </div>
                                          ) : p.status === "declared" ? (
                                            <div className="mt-3 rounded-xl bg-amber-50 p-4">
                                              <p className="font-extrabold text-amber-800">{d.declaredTitle}</p>
                                              <p className="mt-1 text-sm text-amber-900">{d.declaredHelp}</p>
                                              <a href={`/api/client/requests/${r.reference}/receipt?t=${p.tranche}`} className="btn mt-3 border border-[#c9d6ee] bg-white text-night">{d.receiptDeclared}</a>
                                            </div>
                                          ) : (
                                            <>
                                              {p.status === "rejected" && <p role="alert" className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">{d.rejectedMsg}</p>}
                                              <p className="mt-2 text-sm text-slate-soft">{d.payIntro}</p>
                                              {methods.length > 0 ? (
                                                <ul className="mt-3 space-y-2">
                                                  {methods.map((m) => (
                                                    <li key={m.id} className="rounded-xl bg-mist px-4 py-3 text-sm"><span className="font-semibold">{m.label}</span> — {d.payTo} <strong className="select-all">{m.number}</strong></li>
                                                  ))}
                                                </ul>
                                              ) : null}
                                              {holder && <p className="mt-2 text-sm"><span className="font-semibold text-slate-soft">{d.payHolder} : </span>{holder}</p>}
                                              {payNote && <p className="mt-2 text-sm text-slate-soft">{payNote}</p>}
                                              <p className="mt-2 text-sm text-slate-soft">{d.payMotif.replace("{ref}", r.reference)}</p>
                                              <p className="mt-4 text-sm font-semibold">{d.payAfter}</p>
                                              <PaymentProof reference={r.reference} tranche={p.tranche} methods={methods} t={d} />
                                            </>
                                          )}
                                        </div>
                                      );
                                    })}
                                    {dep?.status === "confirmed" && !bal && r.quote_deposit_percent < 100 && (
                                      <p className="mt-4 rounded-xl bg-mist p-4 text-sm text-slate-soft">{d.balanceLater}</p>
                                    )}
                                    {done && (
                                      <a href={`/api/client/requests/${r.reference}/receipt?t=final`} className="btn btn-primary mt-4">{d.receiptFinal}</a>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      )}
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

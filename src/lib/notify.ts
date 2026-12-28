import "server-only";
import { emailLayout, sendMail } from "./mailer";
import { escapeHtml } from "./security";
import { en } from "./dictionaries/en";
import { fr } from "./dictionaries/fr";
import { getSettings } from "./i18n";
import { absoluteUrl } from "./site";
import type { Lang } from "./routes";

export async function ownerEmail(): Promise<string> {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  return (process.env.NOTIFY_EMAIL || s.contact_email || "").trim();
}

const row = (k: string, v: string) =>
  `<tr><td style="padding:6px 12px 6px 0;color:#5b6b88;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:6px 0">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`;

export async function notifyQuote(q: {
  reference: string; name: string; email: string; country: string; company: string; service: string;
  description: string; budget: string; deadline: string; lang: Lang; files: number; accessUrl?: string;
}) {
  const owner = await ownerEmail();
  if (owner) {
    const html = emailLayout(`Nouvelle demande de devis ${q.reference}`, `<table style="font-size:14px">${[
      row("Référence", q.reference), row("Nom", q.name), row("E-mail", q.email), row("Pays", q.country),
      row("Entreprise", q.company || "—"), row("Service", q.service), row("Budget", q.budget || "—"),
      row("Délai", q.deadline || "—"), row("Langue", q.lang), row("Pièces jointes", String(q.files)), row("Description", q.description),
    ].join("")}</table><p style="margin-top:18px"><a href="${absoluteUrl("/admin/requests")}" style="background:#087BFF;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:bold">Ouvrir l'administration</a></p>`);
    await sendMail({ to: owner, subject: `[DONEVA WEB] Nouveau devis ${q.reference} — ${q.name}`, html, text: `Nouvelle demande ${q.reference}\n${q.name} <${q.email}>\n${q.service}\n\n${q.description}`, replyTo: q.email });
  }
  const d = (q.lang === "fr" ? fr : en).emails;
  const body = `<p>${escapeHtml(d.ackGreeting.replace("{name}", q.name))}</p><p>${escapeHtml(d.ackBody)}</p>
<p style="background:#F3F6FC;border-radius:10px;padding:14px 18px">${escapeHtml(d.ackRef)} : <strong style="font-size:18px;color:#087BFF">${escapeHtml(q.reference)}</strong></p>
${q.accessUrl ? `<p style="margin:20px 0"><a href="${q.accessUrl}" style="background:#087BFF;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${escapeHtml(d.ackSpace)}</a></p><p style="color:#5b6b88;font-size:13px">${escapeHtml(d.ackSpaceNote)}</p>` : ""}
<p style="color:#5b6b88;font-size:13px">${escapeHtml(d.ackNote)}</p><p>${escapeHtml(d.ackSign)}</p>`;
  await sendMail({ to: q.email, subject: d.ackSubject.replace("{ref}", q.reference), html: emailLayout(d.ackSubject.replace("{ref}", q.reference), body), text: `${d.ackGreeting.replace("{name}", q.name)}\n\n${d.ackBody}\n${d.ackRef}: ${q.reference}\n\n${q.accessUrl ? `${d.ackSpace}: ${q.accessUrl}\n\n` : ""}${d.ackNote}` , replyTo: owner || undefined });
}

export async function notifyContact(m: { name: string; email: string; message: string; lang: Lang }) {
  const owner = await ownerEmail();
  if (owner) {
    await sendMail({
      to: owner, subject: `[DONEVA WEB] Message de ${m.name}`, replyTo: m.email,
      html: emailLayout("Nouveau message de contact", `<table style="font-size:14px">${row("Nom", m.name)}${row("E-mail", m.email)}${row("Message", m.message)}</table>`),
      text: `${m.name} <${m.email}>\n\n${m.message}`,
    });
  }
  const d = (m.lang === "fr" ? fr : en).emails;
  await sendMail({ to: m.email, subject: d.contactAckSubject, html: emailLayout(d.contactAckSubject, `<p>${escapeHtml(d.contactAckBody)}</p><p>${escapeHtml(d.ackSign)}</p>`), text: d.contactAckBody, replyTo: owner || undefined });
}

// ───────── Espace client : devis, décision, paiement ─────────
const SP = {
  fr: {
    quoteSubject: "DONEVA WEB — Votre devis est disponible ({ref})",
    quoteBody: "Bonjour {name}, votre devis pour la demande {ref} est disponible. Montant proposé : {amount}. Ouvrez votre espace pour le consulter, puis l'accepter ou le refuser.",
    quoteBtn: "Consulter mon devis",
    paidSubject: "DONEVA WEB — Paiement reçu en vérification ({ref})",
    paidBody: "Bonjour {name}, nous avons bien reçu votre déclaration de paiement et votre capture d'écran pour la demande {ref}. Le paiement doit être vérifié : vous serez prévenu dès sa confirmation. Un reçu « paiement déclaré » est déjà disponible dans votre espace.",
    paidBtn: "Ouvrir mon espace",
    okSubject: "DONEVA WEB — Paiement confirmé, votre reçu est prêt ({ref})",
    okBody: "Bonjour {name}, votre paiement pour la demande {ref} est confirmé. Votre reçu de paiement confirmé est disponible en téléchargement dans votre espace.",
    okBtn: "Télécharger mon reçu",
    koSubject: "DONEVA WEB — Paiement non retrouvé ({ref})",
    koBody: "Bonjour {name}, nous n'avons pas pu retrouver votre paiement pour la demande {ref}. Vous pouvez renvoyer une capture d'écran depuis votre espace, ou nous contacter.",
    koBtn: "Ouvrir mon espace",
    balSubject: "DONEVA WEB — Votre projet est livré : solde à régler ({ref})",
    balBody: "Bonjour {name}, votre projet {ref} est livré. Il reste à régler le solde, soit {amount} (2e tranche). Ouvrez votre espace pour voir les moyens de paiement et envoyer votre preuve.",
    balBtn: "Régler le solde",
  },
  en: {
    quoteSubject: "DONEVA WEB — Your quote is available ({ref})",
    quoteBody: "Hello {name}, your quote for request {ref} is available. Proposed amount: {amount}. Open your area to review it, then accept or decline it.",
    quoteBtn: "View my quote",
    paidSubject: "DONEVA WEB — Payment received, pending verification ({ref})",
    paidBody: "Hello {name}, we received your payment declaration and screenshot for request {ref}. The payment must be verified: you will be notified once it is confirmed. A \"declared payment\" receipt is already available in your area.",
    paidBtn: "Open my area",
    okSubject: "DONEVA WEB — Payment confirmed, your receipt is ready ({ref})",
    okBody: "Hello {name}, your payment for request {ref} is confirmed. Your confirmed payment receipt is available to download in your area.",
    okBtn: "Download my receipt",
    koSubject: "DONEVA WEB — Payment not found ({ref})",
    koBody: "Hello {name}, we could not find your payment for request {ref}. You can send a new screenshot from your area, or contact us.",
    koBtn: "Open my area",
    balSubject: "DONEVA WEB — Your project is delivered: balance due ({ref})",
    balBody: "Hello {name}, your project {ref} is delivered. The balance remains to be paid: {amount} (2nd instalment). Open your area to see the payment methods and send your proof.",
    balBtn: "Pay the balance",
  },
};

type SpaceMail = { customerId: number; email: string; name: string; reference: string; lang: Lang; amount?: string; tranche?: string };

async function clientMail(kind: "quote" | "paid" | "ok" | "ko" | "bal", m: SpaceMail) {
  const { spaceLink } = await import("./customer");
  const d = SP[m.lang];
  const fill = (s: string) => s.replace("{name}", m.name).replaceAll("{ref}", m.tranche ? `${m.reference} · ${m.tranche}` : m.reference).replace("{amount}", m.amount ?? "");
  const subject = fill(d[`${kind}Subject` as keyof typeof d]);
  const body = fill(d[`${kind}Body` as keyof typeof d]);
  const btn = d[`${kind}Btn` as keyof typeof d];
  const link = await spaceLink(m.customerId, m.lang);
  const owner = await ownerEmail();
  await sendMail({
    to: m.email, subject, replyTo: owner || undefined,
    html: emailLayout(subject, `<p>${escapeHtml(body)}</p><p style="margin:22px 0"><a href="${link}" style="background:#087BFF;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${escapeHtml(btn)}</a></p><p>DONEVA WEB</p>`),
    text: `${body}\n\n${link}`,
  });
}

export const notifyBalanceDue = (m: SpaceMail) => clientMail("bal", m).catch((e) => console.error("[done-web] mail", e));
export const notifyQuoteSent = (m: SpaceMail) => clientMail("quote", m).catch((e) => console.error("[done-web] mail", e));
export const notifyPaymentConfirmed = (m: SpaceMail) => clientMail("ok", m).catch((e) => console.error("[done-web] mail", e));
export const notifyPaymentRejected = (m: SpaceMail) => clientMail("ko", m).catch((e) => console.error("[done-web] mail", e));

export async function notifyPaymentDeclared(m: SpaceMail & { payer: string; txid: string }) {
  await clientMail("paid", m).catch((e) => console.error("[done-web] mail", e));
  const owner = await ownerEmail();
  if (owner) {
    await sendMail({
      to: owner, subject: `[DONEVA WEB] Paiement déclaré ${m.reference} — ${m.name}`, replyTo: m.email,
      html: emailLayout(`Paiement déclaré ${m.reference}`, `<table style="font-size:14px">${row("Client", `${m.name} <${m.email}>`)}${row("Montant", m.amount ?? "")}${row("Payeur", m.payer || "—")}${row("Transaction", m.txid || "—")}</table><p>Vérifiez la réception sur votre compte MoMo/Moov, puis cliquez sur « Paiement confirmé » dans l'administration.</p><p><a href="${absoluteUrl("/admin/requests")}" style="background:#087BFF;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:bold">Ouvrir l'administration</a></p>`),
      text: `Paiement déclaré ${m.reference}\n${m.name} <${m.email}>\nMontant: ${m.amount}\nVérifiez puis confirmez dans l'administration.`,
    }).catch(() => {});
  }
}

export async function notifyDecision(m: { reference: string; name: string; email: string; decision: "accepted" | "declined" }) {
  const owner = await ownerEmail();
  if (!owner) return;
  const label = m.decision === "accepted" ? "ACCEPTÉ" : "REFUSÉ";
  await sendMail({
    to: owner, subject: `[DONEVA WEB] Devis ${label} — ${m.reference} (${m.name})`, replyTo: m.email,
    html: emailLayout(`Devis ${label.toLowerCase()} ${m.reference}`, `<p>${escapeHtml(m.name)} (${escapeHtml(m.email)}) a <strong>${m.decision === "accepted" ? "accepté" : "refusé"}</strong> votre devis.</p>`),
    text: `${m.name} <${m.email}> a ${m.decision === "accepted" ? "accepté" : "refusé"} le devis ${m.reference}.`,
  }).catch(() => {});
}

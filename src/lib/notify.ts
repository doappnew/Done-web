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
    await sendMail({ to: owner, subject: `[DONE WEB] Nouveau devis ${q.reference} — ${q.name}`, html, text: `Nouvelle demande ${q.reference}\n${q.name} <${q.email}>\n${q.service}\n\n${q.description}`, replyTo: q.email });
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
      to: owner, subject: `[DONE WEB] Message de ${m.name}`, replyTo: m.email,
      html: emailLayout("Nouveau message de contact", `<table style="font-size:14px">${row("Nom", m.name)}${row("E-mail", m.email)}${row("Message", m.message)}</table>`),
      text: `${m.name} <${m.email}>\n\n${m.message}`,
    });
  }
  const d = (m.lang === "fr" ? fr : en).emails;
  await sendMail({ to: m.email, subject: d.contactAckSubject, html: emailLayout(d.contactAckSubject, `<p>${escapeHtml(d.contactAckBody)}</p><p>${escapeHtml(d.ackSign)}</p>`), text: d.contactAckBody, replyTo: owner || undefined });
}

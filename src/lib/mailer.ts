import "server-only";
import nodemailer from "nodemailer";
import { q } from "./db";
import { escapeHtml } from "./security";

export type MailStatus = "sent" | "failed" | "not_configured";

export function smtpConfigured(): boolean {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

function transport() {
  const port = Number(process.env.SMTP_PORT ?? 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

/**
 * Enregistre l'e-mail dans la table `outbox` puis tente l'envoi SMTP.
 * Si le SMTP n'est pas configuré, l'e-mail reste consultable dans l'administration
 * (statut « non envoyé ») : aucune notification n'est perdue.
 * N'échoue jamais : la demande du visiteur ne doit pas dépendre de l'e-mail.
 */
export async function sendMail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<MailStatus> {
  let id: number | null = null;
  try {
    const rows = await q<{ id: number }>(
      `INSERT INTO outbox(to_email, subject, html, text_body, reply_to, status)
       VALUES ($1,$2,$3,$4,$5,'pending') RETURNING id`,
      [opts.to, opts.subject, opts.html, opts.text, opts.replyTo ?? ""]
    );
    id = rows[0].id;
  } catch (e) {
    console.error("[done-web] outbox insert failed", e);
  }

  if (!smtpConfigured()) {
    if (id) await q("UPDATE outbox SET status='not_configured' WHERE id=$1", [id]).catch(() => {});
    return "not_configured";
  }

  try {
    await transport().sendMail({
      from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      replyTo: opts.replyTo,
    });
    if (id) await q("UPDATE outbox SET status='sent', sent_at=now() WHERE id=$1", [id]).catch(() => {});
    return "sent";
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[done-web] mail failed:", message);
    if (id) await q("UPDATE outbox SET status='failed', error=$2 WHERE id=$1", [id, message.slice(0, 500)]).catch(() => {});
    return "failed";
  }
}

/** Gabarit d'e-mail aux couleurs de la marque (tables + styles en ligne pour la compatibilité). */
export function emailLayout(title: string, innerHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#F3F6FC;font-family:Arial,Helvetica,sans-serif;color:#06152F">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F6FC;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dbe5f6">
<tr><td style="background:#06152F;padding:22px 28px">
<span style="font-size:22px;font-weight:800;letter-spacing:.5px;color:#ffffff">DONEVA <span style="color:#00BFFF">WEB</span></span>
<div style="font-size:12px;color:#9fb7de;margin-top:2px">Your Vision. Our Digital Expertise.</div></td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:20px;color:#06152F">${escapeHtml(title)}</h1>${innerHtml}</td></tr>
<tr><td style="padding:16px 28px;background:#F3F6FC;font-size:12px;color:#5b6b88">DONEVA WEB — Your Vision. Our Digital Expertise.</td></tr>
</table></td></tr></table></body></html>`;
}

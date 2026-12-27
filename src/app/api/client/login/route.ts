import { NextResponse } from "next/server";
import { z } from "zod";
import { ready } from "@/lib/db";
import { createToken, findCustomer } from "@/lib/customer";
import { ipHash, rateLimit, sameOrigin, sha256 } from "@/lib/security";
import { sendMail, emailLayout, smtpConfigured } from "@/lib/mailer";
import { escapeHtml } from "@/lib/security";
import { en } from "@/lib/dictionaries/en";
import { fr } from "@/lib/dictionaries/fr";
import { isLang } from "@/lib/routes";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(200), lang: z.string().optional() });

/** Demande d'un lien de connexion par e-mail. La réponse est toujours la même (aucune fuite sur les adresses inscrites). */
export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
    await ready();
    const parsed = schema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return NextResponse.json({ ok: false, error: "email" }, { status: 400 });
    const { email } = parsed.data;
    const lang = isLang(parsed.data.lang ?? "") ? (parsed.data.lang as "fr" | "en") : "fr";
    const hash = ipHash(req.headers);
    if (!(await rateLimit("client-login-ip", hash, 10, 3600)) || !(await rateLimit("client-login-mail", sha256(email), 3, 3600))) {
      return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });
    }
    const customer = await findCustomer(email);
    if (customer) {
      const token = await createToken(customer.id, "login");
      const link = `${siteUrl()}/api/client/access?t=${encodeURIComponent(token)}&lang=${lang}`;
      const d = (lang === "fr" ? fr : en).emails;
      const body = `<p>${escapeHtml(d.loginBody)}</p><p style="margin:22px 0"><a href="${link}" style="background:#087BFF;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${escapeHtml(d.loginButton)}</a></p><p style="color:#5b6b88;font-size:13px">${escapeHtml(d.loginNote)}</p>`;
      await sendMail({ to: customer.email, subject: d.loginSubject, html: emailLayout(d.loginSubject, body), text: `${d.loginBody}\n\n${link}\n\n${d.loginNote}` });
    }
    return NextResponse.json({ ok: true, mail: smtpConfigured() });
  } catch (e) {
    console.error("[done-web] client login error", e);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
}

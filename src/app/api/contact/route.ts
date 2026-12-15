import { NextResponse } from "next/server";
import { z } from "zod";
import { q, logActivity, ready } from "@/lib/db";
import { ipHash, rateLimit, sameOrigin, clientIp, verifyTurnstile } from "@/lib/security";
import { notifyContact } from "@/lib/notify";
import { isLang } from "@/lib/routes";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  message: z.string().trim().min(10).max(4000),
  consent: z.literal("true"),
});

const fail = (errors: Record<string, string>, status = 400) => NextResponse.json({ ok: false, errors }, { status });

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return fail({ _form: "spam" }, 403);
    await ready();
    const form = await req.formData();
    const started = Number(form.get("startedAt"));
    if (String(form.get("website") ?? "").length > 0) return fail({ _form: "spam" });
    if (!started || Date.now() - started < 2500) return fail({ _form: "spam" });
    const hash = ipHash(req.headers);
    if (!(await rateLimit("contact-h", hash, 5, 3600))) return fail({ _form: "rate" }, 429);
    if (!(await verifyTurnstile(String(form.get("cf-turnstile-response") ?? "") || null, clientIp(req.headers)))) return fail({ _form: "spam" });
    const parsed = schema.safeParse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const i of parsed.error.issues) { const f = String(i.path[0] ?? "_form"); errors[f] = f === "email" ? "email" : f === "consent" ? "consent" : f === "message" && i.code === "too_small" ? "min" : "required"; }
      return fail(errors);
    }
    const langRaw = String(form.get("lang") ?? "fr");
    const lang = isLang(langRaw) ? langRaw : "fr";
    const d = parsed.data;
    await q("INSERT INTO contact_messages(name,email,message,lang,ip_hash) VALUES ($1,$2,$3,$4,$5)", [d.name, d.email, d.message, lang, hash]);
    await logActivity("contact", `Message de contact — ${d.name}`);
    await notifyContact({ name: d.name, email: d.email, message: d.message, lang }).catch((e) => console.error("[done-web] notify failed", e));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[done-web] contact error", e);
    return fail({ _form: "generic" }, 500);
  }
}

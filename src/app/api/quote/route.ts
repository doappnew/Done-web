import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { pool, q, logActivity, ready } from "@/lib/db";
import { clientIp, ipHash, rateLimit, sameOrigin, verifyTurnstile } from "@/lib/security";
import { MAX_ATTACHMENTS, validateUpload } from "@/lib/files";
import { CURRENCIES, SERVICE_CATEGORIES, countryOptions, isCountryCode } from "@/lib/i18n";
import { notifyQuote } from "@/lib/notify";
import { isLang } from "@/lib/routes";
import { createToken, findOrCreateCustomer, startSession } from "@/lib/customer";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  country: z.string().trim().refine(isCountryCode),
  company: z.string().trim().max(160).optional().default(""),
  service: z.enum(SERVICE_CATEGORIES),
  description: z.string().trim().min(20).max(6000),
  budget: z.string().trim().max(40).optional().default(""),
  currency: z.string().trim().max(5).optional().default(""),
  deadline: z.string().trim().max(120).optional().default(""),
  consent: z.literal("true"),
});

function fail(errors: Record<string, string>, status = 400) {
  return NextResponse.json({ ok: false, errors }, { status });
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeReference(): string {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  let s = "";
  for (let i = 0; i < 5; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `DW-${ymd}-${s}`;
}

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return fail({ _form: "spam" }, 403);
    await ready();
    const form = await req.formData();

    // Anti-spam : champ piège + temps de remplissage minimal
    const started = Number(form.get("startedAt"));
    if (String(form.get("website") ?? "").length > 0) return fail({ _form: "spam" });
    if (!started || Date.now() - started < 3000 || Date.now() - started > 1000 * 60 * 60 * 12) return fail({ _form: "spam" });

    const ip = clientIp(req.headers);
    const hash = ipHash(req.headers);
    if (!(await rateLimit("quote-h", hash, 5, 3600)) || !(await rateLimit("quote-d", hash, 15, 86400))) {
      return fail({ _form: "rate" }, 429);
    }
    if (!(await verifyTurnstile(String(form.get("cf-turnstile-response") ?? "") || null, ip))) return fail({ _form: "spam" });

    const parsed = schema.safeParse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const f = String(issue.path[0] ?? "_form");
        errors[f] = f === "email" ? "email" : f === "description" && issue.code === "too_small" ? "min" : f === "consent" ? "consent" : "required";
      }
      return fail(errors);
    }
    const data = parsed.data;
    if (data.currency && !(CURRENCIES as readonly string[]).includes(data.currency)) data.currency = "";

    const langRaw = String(form.get("lang") ?? "fr");
    const lang = isLang(langRaw) ? langRaw : "fr";

    // Fichiers
    const rawFiles = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    if (rawFiles.length > MAX_ATTACHMENTS) return fail({ files: "fileCount" });
    const files = [];
    for (const f of rawFiles) {
      const v = await validateUpload(f);
      if (!v.ok) return fail({ files: v.error === "size" ? "fileSize" : "fileType" });
      files.push(v.file);
    }

    // Insertion (transaction) avec numéro de référence unique
    const client = await pool().connect();
    let reference = "";
    try {
      await client.query("BEGIN");
      for (let attempt = 0; attempt < 5; attempt++) {
        reference = makeReference();
        const r = await client.query(
          `INSERT INTO quote_requests(reference,name,email,country,company,service,description,budget,currency,deadline,lang,ip_hash)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (reference) DO NOTHING RETURNING id`,
          [reference, data.name, data.email, data.country, data.company, data.service, data.description, data.budget, data.currency, data.deadline, lang, hash]
        );
        if (r.rowCount) {
          for (const f of files) {
            await client.query(
              "INSERT INTO files(kind, original_name, mime, size, data, is_public, request_id) VALUES ('attachment',$1,$2,$3,$4,false,$5)",
              [f.name, f.mime, f.size, f.data, r.rows[0].id]
            );
          }
          await client.query("COMMIT");
          break;
        }
        reference = "";
      }
      if (!reference) throw new Error("reference generation failed");
    } catch (e) {
      await client.query("ROLLBACK").catch(() => {});
      throw e;
    } finally {
      client.release();
    }

    // Espace client créé automatiquement (sans mot de passe) : lien privé + appareil reconnu
    let accessUrl = "";
    try {
      const customer = await findOrCreateCustomer(data.email);
      await q("UPDATE quote_requests SET customer_id = $1 WHERE reference = $2", [customer.id, reference]);
      const token = await createToken(customer.id, "access");
      accessUrl = `${siteUrl()}/api/client/access?t=${encodeURIComponent(token)}&lang=${lang}`;
      await startSession(customer.id);
    } catch (e) {
      console.error("[done-web] customer space failed", e);
    }

    await logActivity("quote", `Nouvelle demande ${reference} — ${data.name}`);
    const countryName = countryOptions("fr").find((c) => c.code === data.country)?.name ?? data.country;
    const budget = [data.budget, data.currency].filter(Boolean).join(" ");
    // e-mails : n'échouent jamais bruyamment
    await notifyQuote({ reference, name: data.name, email: data.email, country: countryName, company: data.company, service: data.service, description: data.description, budget, deadline: data.deadline, lang, files: files.length, accessUrl }).catch((e) => console.error("[done-web] notify failed", e));

    return NextResponse.json({ ok: true, reference, accessUrl });
  } catch (e) {
    console.error("[done-web] quote error", e);
    return fail({ _form: "generic" }, 500);
  }
}
void q;

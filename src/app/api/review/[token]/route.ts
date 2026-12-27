import { NextResponse } from "next/server";
import { z } from "zod";
import { logActivity, pool, q, ready } from "@/lib/db";
import { ipHash, rateLimit, sameOrigin } from "@/lib/security";

export const runtime = "nodejs";

const schema = z.object({
  rating: z.number().int().min(1).max(5),
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().max(120).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  text: z.string().trim().min(20).max(1500),
  consent: z.literal(true),
  website: z.string().optional().default(""),
  startedAt: z.number().optional().default(0),
});

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    const { token } = await ctx.params;
    if (!/^[A-Za-z0-9_-]{16,80}$/.test(token)) return NextResponse.json({ error: "not_found" }, { status: 404 });
    await ready();
    if (!(await rateLimit("review-h", ipHash(req.headers), 8, 3600))) return NextResponse.json({ error: "rate" }, { status: 429 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
    const d = parsed.data;
    if (d.website) return NextResponse.json({ error: "spam" }, { status: 400 });
    if (!d.startedAt || Date.now() - d.startedAt < 8000) return NextResponse.json({ error: "spam" }, { status: 400 });

    const client = await pool().connect();
    try {
      await client.query("BEGIN");
      const inv = (await client.query("SELECT id, lang, status FROM review_invites WHERE token=$1 FOR UPDATE", [token])).rows[0];
      if (!inv) { await client.query("ROLLBACK"); return NextResponse.json({ error: "not_found" }, { status: 404 }); }
      if (inv.status === "submitted") { await client.query("ROLLBACK"); return NextResponse.json({ error: "done" }, { status: 409 }); }
      const fr = inv.lang !== "en";
      const t = (await client.query(
        `INSERT INTO testimonials(author, role, company, quote_fr, quote_en, verified, published, position, rating, invite_id)
         VALUES ($1,$2,$3,$4,$5,true,false,999,$6,$7) RETURNING id`,
        [d.name, d.role, d.company, fr ? d.text : "", fr ? "" : d.text, d.rating, inv.id]
      )).rows[0];
      await client.query("UPDATE review_invites SET status='submitted', submitted_at=now(), testimonial_id=$1 WHERE id=$2", [t.id, inv.id]);
      await client.query("COMMIT");
      await logActivity("review", `Nouvel avis reçu de ${d.name} (${d.rating}/5), en attente de publication`);
      return NextResponse.json({ ok: true });
    } catch (e) {
      await client.query("ROLLBACK").catch(() => {});
      throw e;
    } finally {
      client.release();
    }
  } catch (e) {
    console.error("[done-web] review api error", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

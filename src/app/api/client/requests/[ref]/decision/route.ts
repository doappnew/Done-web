import { NextResponse } from "next/server";
import { ready, q, logActivity } from "@/lib/db";
import { getCustomer } from "@/lib/customer";
import { sameOrigin } from "@/lib/security";
import { notifyDecision } from "@/lib/notify";
import { createDeposit } from "@/lib/payments";

export const runtime = "nodejs";

export async function POST(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
    await ready();
    const customer = await getCustomer();
    if (!customer) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    const { ref } = await ctx.params;
    const body = (await req.json().catch(() => null)) as { decision?: string } | null;
    const decision = body?.decision === "accepted" ? "accepted" : body?.decision === "declined" ? "declined" : "";
    if (!decision) return NextResponse.json({ ok: false }, { status: 400 });
    // Seul le propriétaire de la demande, et seulement si un devis a été envoyé et pas encore tranché
    const rows = await q<{ id: number; reference: string; name: string; email: string }>(
      `UPDATE quote_requests
          SET quote_decision = $1, decided_at = now(), updated_at = now(),
              status = CASE WHEN $1 = 'accepted' THEN 'accepted' ELSE 'refused' END
        WHERE reference = $2 AND customer_id = $3 AND quote_sent_at IS NOT NULL AND quote_decision = ''
        RETURNING id, reference, name, email`,
      [decision, ref, customer.id]
    );
    if (!rows.length) return NextResponse.json({ ok: false, error: "state" }, { status: 409 });
    if (decision === "accepted") await createDeposit(rows[0].id);
    await logActivity("quote", `Devis ${decision === "accepted" ? "accepté" : "refusé"} — ${rows[0].reference}`);
    await notifyDecision({ reference: rows[0].reference, name: rows[0].name, email: rows[0].email, decision });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[done-web] decision error", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

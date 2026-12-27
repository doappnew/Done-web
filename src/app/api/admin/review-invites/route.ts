import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { logActivity, q } from "@/lib/db";
import { randomToken } from "@/lib/security";

export const POST = adminApi(async (req) => {
  const b = (await req.json().catch(() => null)) as { name?: string; phone?: string; company?: string; lang?: string } | null;
  const name = String(b?.name ?? "").trim().slice(0, 120);
  const phone = String(b?.phone ?? "").replace(/[^\d]/g, "").replace(/^00/, "").slice(0, 20);
  const company = String(b?.company ?? "").trim().slice(0, 120);
  const lang = b?.lang === "en" ? "en" : "fr";
  if (name.length < 2) return NextResponse.json({ error: "name_required" }, { status: 422 });
  if (phone && phone.length < 8) return NextResponse.json({ error: "phone_invalid" }, { status: 422 });
  const rows = await q<{ id: number }>(
    "INSERT INTO review_invites(token, name, phone, company, lang) VALUES ($1,$2,$3,$4,$5) RETURNING id",
    [randomToken(18), name, phone, company, lang]);
  await logActivity("admin", `Demande d'avis préparée pour ${name}`);
  return NextResponse.json({ ok: true, id: rows[0].id });
});

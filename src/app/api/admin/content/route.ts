import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { EDITABLE_CONTENT } from "@/lib/i18n";
import { invalidateCache, logActivity, q } from "@/lib/db";

export const PUT = adminApi(async (req) => {
  const body = (await req.json().catch(() => null)) as Record<string, { fr?: string; en?: string }> | null;
  if (!body) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  for (const e of EDITABLE_CONTENT) {
    const v = body[e.key];
    if (!v) continue;
    const fr = String(v.fr ?? "").trim().slice(0, 2000), en = String(v.en ?? "").trim().slice(0, 2000);
    if (!fr && !en) await q("DELETE FROM content WHERE key=$1", [e.key]);
    else await q("INSERT INTO content(key,fr,en) VALUES ($1,$2,$3) ON CONFLICT (key) DO UPDATE SET fr=$2, en=$3", [e.key, fr, en]);
  }
  invalidateCache();
  await logActivity("admin", "Textes du site modifiés");
  return NextResponse.json({ ok: true });
});

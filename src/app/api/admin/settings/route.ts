import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { SETTINGS_DEFAULTS } from "@/lib/seed-data";
import { invalidateCache, logActivity, q } from "@/lib/db";
import { cleanPhone, safeUrl } from "@/lib/site";

const EDITABLE = Object.keys(SETTINGS_DEFAULTS);
export const PUT = adminApi(async (req) => {
  const body = (await req.json().catch(() => null)) as Record<string, string> | null;
  if (!body) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  for (const key of EDITABLE) {
    if (!(key in body)) continue;
    let v = String(body[key] ?? "").trim().slice(0, 300);
    if (key.startsWith("social_")) v = safeUrl(v);
    if (key === "whatsapp") v = cleanPhone(v);
    if (key === "contact_email" && v && !/^\S+@\S+\.\S+$/.test(v)) return NextResponse.json({ error: "email" }, { status: 422 });
    if (key === "founder_photo_id" && v && !/^[0-9a-f-]{36}$/i.test(v)) v = "";
    await q("INSERT INTO settings(key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2", [key, v]);
  }
  invalidateCache();
  await logActivity("admin", "Coordonnées / réglages modifiés");
  return NextResponse.json({ ok: true });
});

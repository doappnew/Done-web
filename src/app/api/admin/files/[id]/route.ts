import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { q1 } from "@/lib/db";

// Téléchargement des pièces jointes : réservé à l'administrateur authentifié.
export const GET = adminApi(async (_req, { params }) => {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const f = await q1<{ original_name: string; mime: string; data: Buffer }>("SELECT original_name, mime, data FROM files WHERE id=$1 AND kind IN ('attachment','payment_proof')", [params.id]);
  if (!f) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return new NextResponse(new Uint8Array(f.data), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(f.original_name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
});

import { NextResponse } from "next/server";
import { q1 } from "@/lib/db";

// Images publiques (portfolio, services, photo du fondateur). Les pièces jointes des clients
// ne passent JAMAIS par cette route : elles ne sont accessibles qu'à l'administrateur.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const file = await q1<{ mime: string; data: Buffer }>(
    "SELECT mime, data FROM files WHERE id = $1 AND is_public = true AND kind = 'image'",
    [id]
  );
  if (!file) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}

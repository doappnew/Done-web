import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { MAX_IMAGE_BYTES, validateUpload } from "@/lib/files";
import { q } from "@/lib/db";

// Téléversement d'images publiques (PNG/JPG/WebP uniquement, signature vérifiée).
export const POST = adminApi(async (req) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "no_file" }, { status: 400 });
  const v = await validateUpload(file, { imagesOnly: true, maxBytes: MAX_IMAGE_BYTES });
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 422 });
  const rows = await q<{ id: string }>("INSERT INTO files(kind, original_name, mime, size, data, is_public) VALUES ('image',$1,$2,$3,$4,true) RETURNING id", [v.file.name, v.file.mime, v.file.size, v.file.data]);
  return NextResponse.json({ ok: true, id: rows[0].id });
});

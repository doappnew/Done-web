import "server-only";

// Validation des fichiers envoyés : extension + signature binaire (magic bytes).
// Les SVG, HTML, scripts et exécutables sont volontairement refusés.

export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;
export const MAX_ATTACHMENTS = 3;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type Kind = "pdf" | "png" | "jpg" | "webp" | "ooxml" | "ole" | "text";

const EXT: Record<string, { kind: Kind; mime: string }> = {
  pdf: { kind: "pdf", mime: "application/pdf" },
  png: { kind: "png", mime: "image/png" },
  jpg: { kind: "jpg", mime: "image/jpeg" },
  jpeg: { kind: "jpg", mime: "image/jpeg" },
  webp: { kind: "webp", mime: "image/webp" },
  docx: { kind: "ooxml", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  xlsx: { kind: "ooxml", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  pptx: { kind: "ooxml", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
  doc: { kind: "ole", mime: "application/msword" },
  xls: { kind: "ole", mime: "application/vnd.ms-excel" },
  ppt: { kind: "ole", mime: "application/vnd.ms-powerpoint" },
  txt: { kind: "text", mime: "text/plain" },
  csv: { kind: "text", mime: "text/csv" },
};

function startsWith(buf: Buffer, bytes: number[], offset = 0): boolean {
  return bytes.every((b, i) => buf[offset + i] === b);
}

function matchesSignature(kind: Kind, buf: Buffer): boolean {
  switch (kind) {
    case "pdf":
      return startsWith(buf, [0x25, 0x50, 0x44, 0x46]);
    case "png":
      return startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "jpg":
      return startsWith(buf, [0xff, 0xd8, 0xff]);
    case "webp":
      return startsWith(buf, [0x52, 0x49, 0x46, 0x46]) && startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8);
    case "ooxml":
      return startsWith(buf, [0x50, 0x4b, 0x03, 0x04]);
    case "ole":
      return startsWith(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case "text":
      return !buf.subarray(0, 4096).includes(0); // pas d'octet nul = texte
  }
}

export type ValidatedFile = { name: string; mime: string; size: number; data: Buffer };
export type FileError = "type" | "size" | "empty";

function cleanName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "fichier";
  return base.replace(/[^\p{L}\p{N} ._()-]/gu, "_").slice(0, 120) || "fichier";
}

export async function validateUpload(
  file: File,
  opts: { imagesOnly?: boolean; maxBytes?: number } = {}
): Promise<{ ok: true; file: ValidatedFile } | { ok: false; error: FileError }> {
  const maxBytes = opts.maxBytes ?? MAX_ATTACHMENT_BYTES;
  if (file.size === 0) return { ok: false, error: "empty" };
  if (file.size > maxBytes) return { ok: false, error: "size" };

  const name = cleanName(file.name);
  const ext = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
  const rule = EXT[ext];
  if (!rule) return { ok: false, error: "type" };
  if (opts.imagesOnly && !["png", "jpg", "webp"].includes(rule.kind)) return { ok: false, error: "type" };

  const data = Buffer.from(await file.arrayBuffer());
  if (data.length > maxBytes) return { ok: false, error: "size" };
  if (!matchesSignature(rule.kind, data)) return { ok: false, error: "type" };

  return { ok: true, file: { name, mime: rule.mime, size: data.length, data } };
}

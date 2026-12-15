import "server-only";
import { RESOURCES, type Field } from "./admin-resources";
import { invalidateCache, logActivity, q, q1 } from "./db";
import { safeUrl } from "./site";

type Result = { status: number; body: Record<string, unknown> };

function slugify(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "item";
}

function coerce(f: Field, v: unknown): unknown {
  switch (f.type) {
    case "checkbox": return v === true || v === "true";
    case "number": { const n = Number(v); return Number.isFinite(n) ? Math.trunc(n) : 0; }
    case "list": return (Array.isArray(v) ? v : String(v ?? "").split("\n")).map((x) => String(x).trim()).filter(Boolean).slice(0, 40).map((x) => x.slice(0, 300));
    case "url": return safeUrl(String(v ?? ""));
    case "image": { const s = String(v ?? ""); return /^[0-9a-f-]{36}$/i.test(s) ? s : null; }
    case "select": { const s = String(v ?? ""); return f.options?.some((o) => o.value === s) ? s : f.options?.[0]?.value ?? ""; }
    default: return String(v ?? "").trim().slice(0, f.max ?? (f.type === "textarea" ? 4000 : 300));
  }
}

export async function saveResource(name: string, id: number | null, body: Record<string, unknown> | null): Promise<Result> {
  const def = RESOURCES[name];
  if (!def || !body) return { status: 400, body: { error: "bad_request" } };
  if (id !== null && !Number.isInteger(id)) return { status: 400, body: { error: "bad_id" } };

  const flat: Record<string, unknown> = {};
  for (const f of def.fields) flat[f.key] = coerce(f, body[f.key]);

  const cols: Record<string, unknown> = {};
  for (const c of def.plain) if (c in flat) cols[c] = flat[c];
  // slug automatique pour projets / services
  if (def.plain.includes("slug")) {
    const base = slugify(String(body.slug || flat.name || flat.fr_title || ""));
    let slug = base, n = 1;
    while (await q1(`SELECT 1 FROM ${def.table} WHERE slug=$1 AND id <> $2`, [slug, id ?? 0])) slug = `${base}-${++n}`;
    if (id !== null) { const cur = await q1<{ slug: string }>(`SELECT slug FROM ${def.table} WHERE id=$1`, [id]); if (cur) slug = body.slug ? slug : cur.slug; }
    cols.slug = slug;
  }
  if (def.jsonKeys.length) {
    for (const lang of ["fr", "en"]) {
      const obj: Record<string, unknown> = {};
      for (const k of def.jsonKeys) obj[k] = flat[`${lang}_${k}`];
      cols[lang] = JSON.stringify(obj);
    }
  }
  if (def.plain.includes("tech")) cols.tech = JSON.stringify(flat.tech ?? []);
  if (name === "projects" && !String(cols.name ?? "")) return { status: 422, body: { error: "name_required" } };
  if (name === "services" && !String((flat as Record<string, string>).fr_title)) return { status: 422, body: { error: "title_required" } };
  if (name === "testimonials" && !String(cols.author ?? "")) return { status: 422, body: { error: "name_required" } };

  const keys = Object.keys(cols);
  let rowId = id;
  if (id === null) {
    const rows = await q<{ id: number }>(
      `INSERT INTO ${def.table}(${keys.join(",")}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(",")}) RETURNING id`,
      keys.map((k) => cols[k])
    );
    rowId = rows[0].id;
  } else {
    const rows = await q(`UPDATE ${def.table} SET ${keys.map((k, i) => `${k}=$${i + 1}`).join(",")} WHERE id=$${keys.length + 1} RETURNING id`, [...keys.map((k) => cols[k]), id]);
    if (!rows.length) return { status: 404, body: { error: "not_found" } };
  }
  invalidateCache();
  await logActivity("admin", `${def.plural} : ${id === null ? "ajout" : "modification"} #${rowId}`);
  return { status: 200, body: { ok: true, id: rowId } };
}

export async function deleteResource(name: string, id: number): Promise<Result> {
  const def = RESOURCES[name];
  if (!def || !Number.isInteger(id)) return { status: 400, body: { error: "bad_request" } };
  await q(`DELETE FROM ${def.table} WHERE id=$1`, [id]);
  invalidateCache();
  await logActivity("admin", `${def.plural} : suppression #${id}`);
  return { status: 200, body: { ok: true } };
}

/** Aplati une ligne de base de données en valeurs de formulaire. */
export function flattenRow(name: string, row: Record<string, unknown>): Record<string, unknown> {
  const def = RESOURCES[name];
  const out: Record<string, unknown> = { id: row.id };
  for (const c of def.plain) out[c] = row[c];
  for (const lang of ["fr", "en"]) {
    const obj = (row[lang] ?? {}) as Record<string, unknown>;
    for (const k of def.jsonKeys) out[`${lang}_${k}`] = obj[k] ?? (def.listKeys.includes(k) ? [] : "");
  }
  return out;
}

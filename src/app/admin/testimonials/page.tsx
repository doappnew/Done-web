import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { RESOURCES } from "@/lib/admin-resources";
import { flattenRow } from "@/lib/admin-save";
import { ResourceManager } from "@/components/admin/ResourceManager";

export default async function Page() {
  const session = await requireAdminPage();
  const def = RESOURCES.testimonials;
  const rows = await q<Record<string, unknown>>("SELECT * FROM testimonials ORDER BY position, id");
  const blank: Record<string, unknown> = {};
  for (const f of def.fields) blank[f.key] = f.type === "checkbox" ? false : f.type === "number" ? rows.length + 1 : f.type === "list" ? [] : f.type === "select" ? f.options![0].value : "";
  return <ResourceManager csrf={session.csrf} resource="testimonials" def={def} items={rows.map((r) => flattenRow("testimonials", r))} blank={blank} />;
}

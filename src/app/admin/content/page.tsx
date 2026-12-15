import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { EDITABLE_CONTENT, defaultContent } from "@/lib/i18n";
import { ContentEditor } from "@/components/admin/ContentEditor";

export default async function ContentPage() {
  const session = await requireAdminPage();
  const rows = await q<{ key: string; fr: string; en: string }>("SELECT key, fr, en FROM content");
  const map = Object.fromEntries(rows.map((r) => [r.key, r]));
  const entries = EDITABLE_CONTENT.map((e) => ({ ...e, defFr: defaultContent("fr", e.key), defEn: defaultContent("en", e.key), fr: map[e.key]?.fr ?? "", en: map[e.key]?.en ?? "" }));
  return <ContentEditor csrf={session.csrf} entries={entries} />;
}

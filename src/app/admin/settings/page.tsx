import { requireAdminPage } from "@/lib/auth";
import { getSettings } from "@/lib/i18n";
import { invalidateCache } from "@/lib/db";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function SettingsPage() {
  const session = await requireAdminPage();
  invalidateCache();
  const settings = await getSettings();
  const clean = Object.fromEntries(Object.entries(settings).filter(([k]) => k !== "seeded_v1"));
  return <SettingsForm csrf={session.csrf} settings={clean} />;
}

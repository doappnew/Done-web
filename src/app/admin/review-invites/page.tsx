import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { getSettings } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { ReviewInvites, type Invite } from "@/components/admin/ReviewInvites";

export default async function Page() {
  const session = await requireAdminPage();
  const settings = await getSettings();
  const rows = await q<Invite>(
    `SELECT i.id, i.token, i.name, i.phone, i.company, i.lang, i.status,
            to_char(i.created_at, 'DD/MM/YYYY') AS created, t.rating, t.published
       FROM review_invites i LEFT JOIN testimonials t ON t.id = i.testimonial_id
      ORDER BY i.id DESC`
  );
  return <ReviewInvites csrf={session.csrf} invites={rows} base={siteUrl()} founder={settings.founder_name || "DONEVA WEB"} />;
}

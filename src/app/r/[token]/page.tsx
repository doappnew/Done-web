import { notFound } from "next/navigation";
import { q1, ready } from "@/lib/db";
import { ReviewForm } from "@/components/ReviewForm";

export const dynamic = "force-dynamic";

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{16,80}$/.test(token)) notFound();
  await ready();
  const inv = await q1<{ name: string; company: string; lang: string; status: string }>(
    "SELECT name, company, lang, status FROM review_invites WHERE token=$1", [token]);
  if (!inv) notFound();
  return (
    <ReviewForm token={token} lang={inv.lang === "en" ? "en" : "fr"} name={inv.name} company={inv.company} done={inv.status === "submitted"} />
  );
}

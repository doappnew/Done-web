import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { buildMetadata } from "@/lib/metadata";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "privacy", await getDict(lang));
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { dict, contact } = await pageContext(params);
  const d = dict.privacyPage;
  return (
    <>
      <PageHero eyebrow={d.eyebrow} title={d.title} intro={d.updated} />
      <div className="bg-white text-night">
        <div className="container-x max-w-3xl space-y-9 py-14 sm:py-20">
          {d.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-extrabold">{s.h}</h2>
              {s.p.map((p) => <p key={p} className="mt-3 leading-relaxed text-slate-soft">{p}</p>)}
            </section>
          ))}
          {contact.email && <p className="font-semibold">{contact.email}</p>}
        </div>
      </div>
    </>
  );
}

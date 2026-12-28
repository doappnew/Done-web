import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { buildMetadata } from "@/lib/metadata";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "legal", await getDict(lang));
}

export default async function LegalPage({ params }: { params: Promise<{ lang: string }> }) {
  const { dict, settings, contact } = await pageContext(params);
  const d = dict.legalPage;
  const name = (settings.founder_name || "DONEVA WEB").trim();
  const fill = (t: string) => t.replaceAll("{name}", name).replaceAll("{email}", contact.email || "—");
  return (
    <>
      <PageHero eyebrow={d.eyebrow} title={d.title} />
      <div className="bg-white text-night">
        <div className="container-x max-w-3xl space-y-9 py-14 sm:py-20">
          {d.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-extrabold">{s.h}</h2>
              {s.p.map((p) => <p key={p} className="mt-3 leading-relaxed text-slate-soft">{fill(p)}</p>)}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

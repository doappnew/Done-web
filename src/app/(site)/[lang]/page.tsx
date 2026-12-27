import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/Marquee";
import { ReviewsMarquee } from "@/components/ReviewsMarquee";
import { TrustBar } from "@/components/home/TrustBar";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { WhyChoose } from "@/components/home/WhyChoose";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { Process } from "@/components/home/Process";
import { CtaBand } from "@/components/ui";
import { buildMetadata } from "@/lib/metadata";
import { getProjects, getServices, getTestimonials } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { pageContext, langOnly } from "@/lib/page-context";
import { pagePath } from "@/lib/routes";
import { TestimonialsStrip } from "@/components/TestimonialsStrip";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "home", await getDict(lang));
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, dict } = await pageContext(params);
  const [services, projects, testimonials] = await Promise.all([
    getServices({ activeOnly: true }),
    getProjects({ publishedOnly: true }),
    getTestimonials(),
  ]);

  return (
    <>
      <Hero lang={lang} dict={dict} />
      {testimonials.length > 0 ? (
        <ReviewsMarquee testimonials={testimonials} lang={lang} label={dict.common.readAllReviews} />
      ) : (
        <Marquee items={services.map((s) => s[lang].title)} />
      )}
      <TrustBar dict={dict} />
      <ServicesGrid lang={lang} dict={dict} services={services} />
      <WhyChoose lang={lang} dict={dict} />
      <ProjectsSection lang={lang} dict={dict} projects={projects} />
      <Process dict={dict} />
      {/* Témoignages : uniquement des avis réels, publiés et vérifiés. Rien n'est affiché sinon. */}
      <TestimonialsStrip lang={lang} title={dict.reviewsPage.title} testimonials={testimonials} buttonLabel={dict.common.readAllReviews} />
      <CtaBand title={dict.finalCta.title} text={dict.finalCta.text} buttonLabel={dict.finalCta.button} href={pagePath(lang, "quote")} />
    </>
  );
}

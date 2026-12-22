import { Reveal } from "../Reveal";
import { SectionTitle } from "../ui";
import type { Dict } from "@/lib/dictionaries/fr";
import { Aurora } from "../Aurora";

export function Process({ dict }: { dict: Dict }) {
  return (
    <section className="relative overflow-hidden bg-night py-16 sm:py-24" aria-labelledby="process-title">
      <Aurora />
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionTitle id="process-title" title={dict.process.title} subtitle={dict.process.subtitle} />
        </Reveal>
        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dict.process.steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <div className="card-dark shine-hover relative h-full rounded-2xl p-6 pt-8 transition duration-300 hover:-translate-y-1 hover:border-sky/60 hover:shadow-[0_18px_44px_-16px_rgba(0,140,255,0.55)]">
                  <span className="absolute -top-5 left-6 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-electric to-sky text-lg font-extrabold text-white shadow-[0_0_22px_rgba(0,191,255,0.55)]">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-white/75">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

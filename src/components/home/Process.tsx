import { Reveal } from "../Reveal";
import { SectionTitle } from "../ui";
import type { Dict } from "@/lib/dictionaries/fr";
import { Aurora } from "../Aurora";
import { CircuitArt } from "../Art";

/** Méthode de travail : chronologie verticale (mobile) / alternée (grand écran). */
export function Process({ dict }: { dict: Dict }) {
  return (
    <section className="relative overflow-hidden bg-night py-16 sm:py-24" aria-labelledby="process-title">
      <Aurora />
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <CircuitArt className="absolute -left-24 top-1/3 hidden w-[520px] opacity-30 lg:block" />
      <CircuitArt className="absolute -right-24 bottom-10 hidden w-[520px] -scale-x-100 opacity-30 lg:block" />
      <div className="container-x relative">
        <Reveal>
          <SectionTitle id="process-title" title={dict.process.title} subtitle={dict.process.subtitle} />
        </Reveal>
        <ol className="relative mx-auto mt-14 max-w-5xl">
          <span className="absolute bottom-3 left-[21px] top-3 w-0.5 bg-gradient-to-b from-electric via-sky to-electric/20 shadow-[0_0_14px_rgba(0,191,255,0.7)] lg:left-1/2 lg:-translate-x-1/2" aria-hidden="true" />
          {dict.process.steps.map((step, i) => {
            const left = i % 2 === 0;
            return (
              <li key={step.title} className="relative pb-8 pl-14 last:pb-0 lg:grid lg:grid-cols-2 lg:gap-16 lg:pl-0">
                <span className="absolute left-0 top-1 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-electric to-sky text-lg font-extrabold text-white shadow-[0_0_24px_rgba(0,191,255,0.65)] ring-4 ring-night lg:left-1/2 lg:-translate-x-1/2" aria-hidden="true">
                  {i + 1}
                </span>
                <Reveal delay={60} className={`${left ? "lg:col-start-1 lg:text-right" : "lg:col-start-2"}`}>
                  <div className="card-dark shine-hover rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-sky/60 sm:p-6">
                    <h3 className="text-lg font-bold text-white"><span className="sr-only">{i + 1}. </span>{step.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-white/75">{step.text}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

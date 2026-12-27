import { Reveal } from "../Reveal";
import { SectionTitle } from "../ui";
import type { Dict } from "@/lib/dictionaries/fr";
import { CircuitArt } from "../Art";

/** Méthode de travail : chronologie verticale (mobile) / alternée (grand écran). */
export function Process({ dict }: { dict: Dict }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-night-3 via-[#1d4ed8] to-electric py-16 sm:py-24" aria-labelledby="process-title">
      <span className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-violet/30 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-24 -left-16 h-96 w-96 rounded-full bg-sky/30 blur-3xl" aria-hidden="true" />
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <CircuitArt className="absolute -left-24 top-1/3 hidden w-[520px] opacity-30 lg:block" />
      <CircuitArt className="absolute -right-24 bottom-10 hidden w-[520px] -scale-x-100 opacity-30 lg:block" />
      <div className="container-x relative">
        <Reveal>
          <SectionTitle id="process-title" title={dict.process.title} subtitle={dict.process.subtitle} />
        </Reveal>
        <ol className="relative mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {dict.process.steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <div className="glass shine-hover group relative h-full overflow-hidden rounded-[1.75rem] p-7 transition duration-300 hover:-translate-y-1.5">
                  <span className="font-display outline-text [-webkit-text-stroke-color:rgba(255,255,255,0.6)] block text-[5rem] font-extrabold leading-none" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-white"><span className="sr-only">{i + 1}. </span>{step.title}</h3>
                  <p className="mt-2 text-[0.97rem] leading-relaxed text-white/75">{step.text}</p>
                  <span className="absolute inset-x-7 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-electric via-sky to-transparent opacity-60 transition group-hover:opacity-100" aria-hidden="true" />
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

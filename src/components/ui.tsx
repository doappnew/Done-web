import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { ProjectStatus } from "@/lib/data";
import { Aurora } from "./Aurora";
import { CircuitArt, Gem } from "./Art";

export function SectionTitle({
  title,
  subtitle,
  dark = true,
  lines = true,
  align = "center",
  id,
}: {
  title: ReactNode;
  subtitle?: string;
  dark?: boolean;
  lines?: boolean;
  align?: "center" | "left";
  id?: string;
}) {
  const center = align === "center";
  return (
    <div className={center ? "text-center" : "text-left"}>
      <div className={`flex items-center gap-4 ${center ? "justify-center" : ""}`}>
        {center && lines && <span className="hidden h-px w-24 bg-gradient-to-r from-transparent to-electric shadow-[0_0_12px_rgba(0,191,255,0.9)] sm:block" aria-hidden="true" />}
        <h2
          id={id}
          className={`text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.6rem] ${dark ? "text-white [text-shadow:0_0_42px_rgba(0,191,255,0.45)]" : "text-night"}`}
        >
          {title}
        </h2>
        {center && lines && <span className="hidden h-px w-24 bg-gradient-to-l from-transparent to-electric shadow-[0_0_12px_rgba(0,191,255,0.9)] sm:block" aria-hidden="true" />}
      </div>
      {center && lines && (
        <div className="mt-4 flex items-center justify-center gap-2" aria-hidden="true">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-sky/70" />
          <Gem />
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-sky/70" />
        </div>
      )}
      {subtitle && (
        <p className={`mt-3 text-base sm:text-lg ${center ? "mx-auto max-w-2xl" : "max-w-2xl"} ${dark ? "text-white/80" : "text-slate-soft"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function ArrowCircle({ className = "" }: { className?: string }) {
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sky/70 text-sky transition duration-300 group-hover:bg-sky group-hover:text-night group-hover:shadow-[0_0_18px_rgba(0,191,255,0.7)] ${className}`}
      aria-hidden="true"
    >
      <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-0.5" />
    </span>
  );
}

const STATUS_STYLES: Record<ProjectStatus, string> = {
  finished: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/40",
  in_development: "bg-amber-400/15 text-amber-300 ring-amber-400/40",
  prototype: "bg-violet-400/15 text-violet-200 ring-violet-400/40",
};

export function StatusBadge({ status, label }: { status: ProjectStatus; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 backdrop-blur ${STATUS_STYLES[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-hero relative overflow-hidden pt-[92px] lg:pt-[108px]">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <Aurora />
      <CircuitArt className="absolute -right-10 top-10 hidden w-[560px] opacity-60 md:block" />
      <div className="container-x relative py-16 sm:py-20 lg:py-24">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-5 max-w-4xl text-[2.1rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">{title}</h1>
        {intro && <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/80">{intro}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function CtaBand({
  title,
  text,
  buttonLabel,
  href,
}: {
  title: string;
  text?: string;
  buttonLabel: string;
  href: string;
}) {
  return (
    <section className="bg-night py-16 sm:py-20">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2rem] border border-sky/30 bg-gradient-to-br from-[#0B3A8F] via-[#0A2A6A] to-[#06152F] px-6 py-12 text-center shadow-[0_30px_80px_-30px_rgba(8,123,255,0.6)] sm:px-12 sm:py-16">
          <Aurora />
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <CircuitArt className="absolute -left-16 bottom-0 w-[420px] opacity-40" />
          <CircuitArt className="absolute -right-16 top-0 w-[420px] -scale-x-100 opacity-40" />
          <h2 className="relative mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h2>
          {text && <p className="relative mx-auto mt-4 max-w-2xl text-lg text-white/80">{text}</p>}
          <Link href={href} className="btn btn-primary relative mt-8 !min-h-14 !px-8 text-base">
            {buttonLabel}
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

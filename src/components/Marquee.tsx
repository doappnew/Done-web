/** Bandeau défilant (décoratif) : répète une liste de mots. */
export function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={`${t}-${i}`} className="flex items-center gap-10 whitespace-nowrap text-lg font-bold uppercase tracking-[0.18em] text-white/90 sm:text-xl">
          {t}
          <span className="h-2 w-2 rotate-45 bg-sky shadow-[0_0_12px_#00bfff]" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee relative overflow-hidden border-y border-sky/25 bg-gradient-to-r from-[#0a2a63] via-[#0b3a8f] to-[#0a2a63] py-5">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
}

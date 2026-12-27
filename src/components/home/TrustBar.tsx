import { Gem, Globe, Headset, MessagesSquare, Puzzle } from "lucide-react";
import type { Dict } from "@/lib/dictionaries/fr";

const ICONS = [Gem, Puzzle, MessagesSquare, Headset, Globe];

export function TrustBar({ dict }: { dict: Dict }) {
  return (
    <section aria-label={dict.trust.label} className="relative bg-white">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky/70 to-transparent" aria-hidden="true" />
      <span className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-electric/60 to-transparent" aria-hidden="true" />
      <div className="container-x">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 py-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-0 lg:py-5">
          {dict.trust.items.map((label, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li
                key={label}
                className="flex items-center gap-3 lg:justify-center lg:border-l lg:border-line lg:first:border-l-0"
              >
                <Icon className="h-8 w-8 shrink-0 text-electric" strokeWidth={1.6} aria-hidden="true" />
                <span className="text-sm font-semibold leading-snug text-night sm:text-[0.95rem]">{label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

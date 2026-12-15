import { useId } from "react";

// Icônes de services au trait dégradé bleu, cohérentes avec la direction artistique.
export type ServiceIconName = "web" | "app" | "ai" | "web3" | "design" | "maintenance" | string;

export function ServiceIcon({ name, className = "h-14 w-14" }: { name: ServiceIconName; className?: string }) {
  const id = useId().replace(/:/g, "");
  const stroke = `url(#${id})`;
  const common = { fill: "none", stroke, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  let body;
  switch (name) {
    case "web":
      body = (
        <g {...common}>
          <circle cx="32" cy="32" r="21" />
          <ellipse cx="32" cy="32" rx="9" ry="21" />
          <path d="M11 32h42M14 20h36M14 44h36" />
        </g>
      );
      break;
    case "app":
      body = (
        <g {...common}>
          <path d="M22 18 8 32l14 14M42 18l14 14-14 14M36 14 28 50" />
        </g>
      );
      break;
    case "ai":
      body = (
        <g {...common}>
          <rect x="14" y="14" width="36" height="36" rx="7" />
          <path d="M24 14V6M32 14V6M40 14V6M24 58v-8M32 58v-8M40 58v-8M14 24H6M14 32H6M14 40H6M58 24h-8M58 32h-8M58 40h-8" />
          <path d="M23 41V25l4.5 0M23 33h4" strokeWidth="3" />
          <path d="M33 41l4.5-16 4.5 16M34.6 36h5.8" strokeWidth="3" />
        </g>
      );
      break;
    case "web3":
      body = (
        <g {...common}>
          <path d="M32 7 54 19.5v25L32 57 10 44.5v-25Z" />
          <path d="M10 19.5 32 32l22-12.5M32 32v25" />
        </g>
      );
      break;
    case "design":
      body = (
        <g {...common}>
          <path d="M32 8C18 8 8 18 8 31c0 12 9 22 21 22 5 0 6-3 5-6s-1-6 3-6h7c7 0 12-4 12-11C56 18 46 8 32 8Z" />
          <circle cx="22" cy="28" r="3" fill={stroke} />
          <circle cx="32" cy="20" r="3" fill={stroke} />
          <circle cx="43" cy="26" r="3" fill={stroke} />
        </g>
      );
      break;
    case "maintenance":
      body = (
        <g {...common}>
          <circle cx="32" cy="32" r="9" />
          <path d="M28 6h8l1.6 7.2a19 19 0 0 1 5 2.9l7-2.4 4 6.9-5.5 4.9a19 19 0 0 1 0 5.8l5.5 4.9-4 6.9-7-2.4a19 19 0 0 1-5 2.9L36 58h-8l-1.6-7.2a19 19 0 0 1-5-2.9l-7 2.4-4-6.9 5.5-4.9a19 19 0 0 1 0-5.8l-5.5-4.9 4-6.9 7 2.4a19 19 0 0 1 5-2.9Z" />
        </g>
      );
      break;
    default:
      body = (
        <g {...common}>
          <path d="M32 8l6 16 16 6-16 6-6 16-6-16-16-6 16-6Z" />
        </g>
      );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0A6BFF" />
          <stop offset="1" stopColor="#00D2FF" />
        </linearGradient>
      </defs>
      {body}
    </svg>
  );
}

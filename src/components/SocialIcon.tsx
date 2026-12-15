import { GitBranch, MessageCircle } from "lucide-react";

export type SocialKey = "linkedin" | "github" | "x" | "facebook" | "instagram" | "youtube" | "whatsapp";

export function SocialIcon({ name, className = "h-5 w-5" }: { name: SocialKey; className?: string }) {
  const p = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, focusable: false };
  switch (name) {
    case "linkedin":
      return (
        <svg {...p}>
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M8 10.5V16M8 7.8v.1M12 16v-5.5M12 13c0-1.6 1-2.6 2.4-2.6S17 11.3 17 13v3" />
        </svg>
      );
    case "x":
      return (
        <svg {...p}>
          <path d="M4 4l16 16M20 4 4 20" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M13.5 20v-6.5H16l.4-2.7h-2.9V9.2c0-.8.4-1.4 1.5-1.4h1.5V5.4c-.4 0-1.3-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.700v1.100H8v2.700h2.700V20" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...p}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17" cy="7" r=".6" fill="currentColor" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...p}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="m10 9.5 5 2.500-5 2.500Z" fill="currentColor" />
        </svg>
      );
    case "github":
      return <GitBranch className={className} aria-hidden="true" />;
    case "whatsapp":
      return <MessageCircle className={className} aria-hidden="true" />;
  }
}

export const SOCIAL_LABELS: Record<SocialKey, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  x: "X",
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
};

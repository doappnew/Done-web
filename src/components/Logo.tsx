type Props = {
  variant?: "horizontal" | "compact";
  theme?: "dark" | "light"; // dark = pour fond sombre
  className?: string;
  priority?: boolean;
};

const SRC = {
  "horizontal-dark": "/images/logo/logo-horizontal-dark.svg",
  "horizontal-light": "/images/logo/logo-horizontal-light.svg",
  "compact-dark": "/images/logo/logo-compact-dark.svg",
  "compact-light": "/images/logo/logo-compact-light.svg",
} as const;

export function Logo({ variant = "horizontal", theme = "dark", className = "h-12 w-auto", priority }: Props) {
  const key = `${variant}-${theme}` as keyof typeof SRC;
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={SRC[key]}
      alt="DONEVA WEB — Your Vision. Our Digital Expertise."
      className={className}
      width={variant === "horizontal" ? 542 : 542}
      height={100}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}

import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "DONEVA WEB",
  robots: { index: false, follow: false },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

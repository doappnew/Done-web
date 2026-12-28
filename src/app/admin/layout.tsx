import type { Metadata } from "next";
import "../globals.css";
import { getSession } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { RegisterSW } from "@/components/admin/RegisterSW";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Administration — DONEVA WEB", robots: { index: false, follow: false },
  manifest: "/admin/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "DONEVA WEB Admin", statusBarStyle: "black-translucent" },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <html lang="fr">
      <body className="!bg-[#EEF3FB] !text-ink">
        <RegisterSW />
        <div className="flex min-h-screen flex-col lg:flex-row">
          {session && <AdminNav csrf={session.csrf} email={session.email} />}
          <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}

"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { adminFetch } from "./client";

const LINKS = [
  ["/admin", "Tableau de bord"], ["/admin/stats", "Statistiques"], ["/admin/requests", "Demandes de devis"], ["/admin/messages", "Messages"],
  ["/admin/portfolio", "Réalisations"], ["/admin/services", "Prestations"], ["/admin/review-invites", "Demander un avis"], ["/admin/testimonials", "Avis"],
  ["/admin/content", "Textes du site"], ["/admin/settings", "Coordonnées & réglages"],
];

export function AdminNav({ csrf, email }: { csrf: string; email: string }) {
  const path = usePathname();
  const router = useRouter();
  // Les visites de l'administrateur ne sont pas comptées sur cet appareil.
  useEffect(() => { try { localStorage.setItem("dw-notrack", "1"); localStorage.setItem("dw-admin", "1"); } catch {} }, []);
  return (
    <aside className="flex shrink-0 flex-col bg-night p-4 text-white lg:min-h-screen lg:w-64">
      <div className="mb-4 px-2 pt-2"><p className="text-lg font-extrabold">DONE <span className="text-sky">WEB</span></p><p className="text-xs text-white/60">Administration</p></div>
      <nav aria-label="Administration" className="flex gap-1 overflow-x-auto lg:flex-col">
        {LINKS.map(([href, label]) => {
          const active = href === "/admin" ? path === href : path.startsWith(href);
          return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-sky/15 text-sky" : "text-white/80 hover:bg-white/10"}`}>{label}</Link>;
        })}
      </nav>
      <div className="mt-4 border-t border-white/10 pt-4 text-xs lg:mt-auto">
        <p className="truncate text-white/60">{email}</p>
        <div className="mt-2 flex gap-3"><Link href="/fr" target="_blank" className="font-semibold text-sky">Voir le site</Link>
          <button className="font-semibold text-white/80 hover:text-white" onClick={async () => { await adminFetch(csrf, "/api/admin/logout", "POST", {}); router.push("/admin/login"); router.refresh(); }}>Déconnexion</button></div>
      </div>
    </aside>
  );
}

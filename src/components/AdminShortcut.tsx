"use client";

import { useEffect, useState } from "react";
import { Settings } from "lucide-react";

/** Raccourci « Administration » : visible uniquement sur les appareils où le propriétaire s'est déjà connecté à l'administration. */
export function AdminShortcut() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      setShow(localStorage.getItem("dw-admin") === "1" || localStorage.getItem("dw-notrack") === "1");
    } catch {}
  }, []);
  if (!show) return null;
  return (
    <a
      href="/admin"
      className="fixed bottom-4 left-4 z-[70] inline-flex min-h-12 items-center gap-2 rounded-full border border-sky/50 bg-night/90 px-5 py-3 text-sm font-bold text-white shadow-[0_12px_30px_-8px_rgba(0,0,0,0.6)] backdrop-blur transition hover:bg-electric"
    >
      <Settings className="h-4 w-4 text-sky" aria-hidden="true" />
      Administration
    </a>
  );
}

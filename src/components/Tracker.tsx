"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let last = { path: "", t: 0 };

/** Compteur de visites anonyme (sans cookie). Ignoré sur les appareils marqués « ne pas compter » (ex. celui de l'administrateur). */
export function Tracker() {
  const path = usePathname();
  useEffect(() => {
    try {
      if (localStorage.getItem("dw-notrack") === "1") return;
    } catch {}
    const now = Date.now();
    if (last.path === path && now - last.t < 3000) return; // évite le double comptage (rechargement rapide, mode développement)
    last = { path, t: now };
    const params = new URLSearchParams(window.location.search);
    fetch("/api/track", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, ref: document.referrer, src: params.get("src") ?? "" }),
    }).catch(() => {});
  }, [path]);
  return null;
}

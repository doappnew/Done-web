"use client";
import { useEffect, useState } from "react";

export function NoTrackToggle() {
  const [off, setOff] = useState(false);
  useEffect(() => { try { setOff(localStorage.getItem("dw-notrack") === "1"); } catch {} }, []);
  function toggle() {
    const next = !off;
    try { if (next) localStorage.setItem("dw-notrack", "1"); else localStorage.removeItem("dw-notrack"); } catch {}
    setOff(next);
  }
  return (
    <div className="card-light mt-6 flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
      <p className="max-w-xl text-slate-soft">
        {off ? "Vos visites ne sont pas comptées sur cet appareil." : "Vos visites sont comptées sur cet appareil."} Cet appareil est exclu automatiquement dès que vous ouvrez l'administration.
      </p>
      <button type="button" onClick={toggle} className="rounded-lg border border-electric px-4 py-2 font-semibold text-electric hover:bg-electric hover:text-white">
        {off ? "Recommencer à compter mes visites" : "Ne pas compter mes visites ici"}
      </button>
    </div>
  );
}

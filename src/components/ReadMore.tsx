"use client";

import { useState } from "react";

/** Texte long : le premier paragraphe est visible, la suite se déplie avec « Lire plus ». */
export function ReadMore({ text, more, less, className = "" }: { text: string; more: string; less: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const parts = text.split(/\n{2,}/);
  const first = parts[0];
  const rest = parts.slice(1);
  return (
    <div className={className}>
      <p className="whitespace-pre-line">{first}</p>
      {rest.length > 0 && (
        <>
          <div id="readmore-body" hidden={!open} className="mt-3 space-y-3">
            {rest.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          </div>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="readmore-body" className="mt-3 text-sm font-bold text-electric underline underline-offset-4">
            {open ? less : more}
          </button>
        </>
      )}
    </div>
  );
}

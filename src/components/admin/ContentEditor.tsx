"use client";
import { useState } from "react";
import { adminFetch } from "./client";

type Entry = { key: string; label: string; group: string; multiline?: boolean; defFr: string; defEn: string; fr: string; en: string };
export function ContentEditor({ csrf, entries }: { csrf: string; entries: Entry[] }) {
  const [vals, setVals] = useState(() => Object.fromEntries(entries.map((e) => [e.key, { fr: e.fr, en: e.en }])));
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const groups = Array.from(new Set(entries.map((e) => e.group)));
  async function save() { setBusy(true); const r = await adminFetch(csrf, "/api/admin/content", "PUT", vals); setBusy(false); setMsg(r.ok ? "Textes enregistrés — visibles sur le site sous quelques secondes." : "Erreur d'enregistrement."); }
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-extrabold">Textes du site</h1>
      <p className="mt-2 text-slate-soft">Laissez un champ vide pour utiliser le texte par défaut. Les deux langues se gèrent séparément.</p>
      {groups.map((g) => (
        <section key={g} className="mt-8"><h2 className="text-sm font-bold uppercase tracking-wider text-electric">{g}</h2>
          <div className="mt-3 space-y-5">{entries.filter((e) => e.group === g).map((e) => (
            <div key={e.key} className="card-light p-5"><p className="font-bold">{e.label}</p>
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {(["fr", "en"] as const).map((l) => <div key={l}><label className="label" htmlFor={`${e.key}-${l}`}>{l === "fr" ? "Français" : "English"}</label>
                  <textarea id={`${e.key}-${l}`} rows={e.multiline ? 4 : 2} className="field" placeholder={l === "fr" ? e.defFr : e.defEn} value={vals[e.key][l]} onChange={(ev) => setVals({ ...vals, [e.key]: { ...vals[e.key], [l]: ev.target.value } })} /></div>)}
              </div></div>))}</div></section>))}
      <div className="sticky bottom-4 mt-8 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-lg"><button disabled={busy} onClick={save} className="btn btn-primary !min-h-11 text-sm">{busy ? "Enregistrement…" : "Enregistrer les textes"}</button>{msg && <p role="status" className="text-sm font-semibold">{msg}</p>}</div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, uploadImage } from "./client";
import type { Field, ResourceDef } from "@/lib/admin-resources";

type Item = Record<string, unknown>;

export function ResourceManager({ csrf, resource, def, items, blank }: { csrf: string; resource: string; def: ResourceDef; items: Item[]; blank: Item }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Item | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: string, v: unknown) => setEditing((e) => (e ? { ...e, [k]: v } : e));
  const groups = editing ? Array.from(new Set(def.fields.map((f) => f.group ?? "Général"))) : [];

  async function save() {
    if (!editing) return;
    setBusy(true); setMsg(null);
    const id = editing.id as number | undefined;
    const r = await adminFetch(csrf, id ? `/api/admin/${resource}/${id}` : `/api/admin/${resource}`, id ? "PUT" : "POST", editing);
    setBusy(false);
    if (r.ok) { setMsg({ ok: true, text: "Enregistré." }); setEditing(null); router.refresh(); }
    else setMsg({ ok: false, text: r.json.error === "name_required" || r.json.error === "title_required" ? "Le nom / titre est obligatoire." : "Erreur d'enregistrement." });
  }
  async function remove(id: number) {
    if (!confirm("Supprimer définitivement cet élément ?")) return;
    const r = await adminFetch(csrf, `/api/admin/${resource}/${id}`, "DELETE");
    if (r.ok) router.refresh();
  }
  async function quickToggle(item: Item, key: string) {
    const r = await adminFetch(csrf, `/api/admin/${resource}/${item.id}`, "PUT", { ...item, [key]: !item[key] });
    if (r.ok) router.refresh();
  }
  const toggleKey = def.plain.includes("published") ? "published" : def.plain.includes("active") ? "active" : null;

  function renderField(f: Field) {
    const v = editing![f.key];
    const id = `f-${f.key}`;
    if (f.type === "checkbox") return <label key={f.key} className="flex items-center gap-3 sm:col-span-2"><input type="checkbox" checked={!!v} onChange={(e) => set(f.key, e.target.checked)} className="h-5 w-5 accent-[#087BFF]" /><span className="font-semibold">{f.label}</span>{f.help && <span className="text-sm text-slate-soft">— {f.help}</span>}</label>;
    const wide = f.type === "textarea" || f.type === "list" || f.type === "image";
    return (
      <div key={f.key} className={wide ? "sm:col-span-2" : ""}>
        <label className="label" htmlFor={id}>{f.label}</label>
        {f.type === "textarea" && <textarea id={id} rows={3} className="field" value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} />}
        {f.type === "list" && <textarea id={id} rows={4} className="field" value={(Array.isArray(v) ? v : []).join("\n")} onChange={(e) => set(f.key, e.target.value.split("\n"))} />}
        {(f.type === "text" || f.type === "url") && <input id={id} className="field" value={String(v ?? "")} maxLength={f.max ?? 300} onChange={(e) => set(f.key, e.target.value)} />}
        {f.type === "number" && <input id={id} type="number" className="field" value={Number(v ?? 0)} onChange={(e) => set(f.key, Number(e.target.value))} />}
        {f.type === "select" && <select id={id} className="field" value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>}
        {f.type === "image" && (
          <div className="flex flex-wrap items-center gap-4">
            {v ? <img src={`/media/${v}`} alt="" className="h-20 w-28 rounded-lg border object-cover" /> : <span className="text-sm text-slate-soft">Aucune image personnalisée</span>}
            <input id={id} type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const up = await uploadImage(csrf, file); if (up) set(f.key, up); else setMsg({ ok: false, text: "Image refusée (PNG, JPG ou WebP, 5 Mo max)." }); }} />
            {v ? <button type="button" className="text-sm font-semibold text-red-600 underline" onClick={() => set(f.key, "")}>Retirer</button> : null}
          </div>
        )}
        {f.help && <p className="mt-1 text-sm text-slate-soft">{f.help}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between gap-4"><h1 className="text-2xl font-extrabold">{def.plural}</h1>
        {!editing && <button className="btn btn-primary !min-h-11 text-sm" onClick={() => { setEditing({ ...blank }); setMsg(null); }}>+ Ajouter</button>}</div>
      {msg && <p role="status" className={`mt-3 text-sm font-semibold ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</p>}

      {editing ? (
        <div className="card-light mt-5 p-6">
          <h2 className="text-lg font-extrabold">{editing.id ? "Modifier" : "Ajouter"} {def.singular}</h2>
          {groups.map((g) => (
            <fieldset key={g} className="mt-5"><legend className="mb-3 text-sm font-bold uppercase tracking-wider text-electric">{g}</legend>
              <div className="grid gap-4 sm:grid-cols-2">{def.fields.filter((f) => (f.group ?? "Général") === g).map(renderField)}</div></fieldset>))}
          <div className="mt-6 flex gap-3"><button disabled={busy} onClick={save} className="btn btn-primary !min-h-11 text-sm">{busy ? "Enregistrement…" : "Enregistrer"}</button><button onClick={() => setEditing(null)} className="btn border border-[#c9d6ee] !min-h-11 text-sm">Annuler</button></div>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {items.length === 0 && <li className="card-light p-6 text-slate-soft">Rien pour le moment.</li>}
          {items.map((it) => (
            <li key={String(it.id)} className="card-light flex flex-wrap items-center justify-between gap-3 p-4">
              <div><p className="font-bold">{String(it[def.titleKey] ?? "")}</p>
                <p className="text-sm text-slate-soft">{toggleKey ? (it[toggleKey] ? "✔ Visible sur le site" : "✖ Non visible") : ""}{it.status ? ` · ${String(it.status)}` : ""}{"verified" in it ? (it.verified ? " · vérifié" : " · non vérifié") : ""}</p></div>
              <div className="flex gap-3 text-sm font-semibold">
                {toggleKey && <button className="text-electric underline" onClick={() => quickToggle(it, toggleKey)}>{it[toggleKey] ? "Dépublier / désactiver" : "Publier / activer"}</button>}
                <button className="text-electric underline" onClick={() => { setEditing(it); setMsg(null); window.scrollTo({ top: 0 }); }}>Modifier</button>
                <button className="text-red-600 underline" onClick={() => remove(it.id as number)}>Supprimer</button>
              </div>
            </li>))}
        </ul>
      )}
    </div>
  );
}

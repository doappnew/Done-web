"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "./client";
import { REQUEST_STATUSES } from "@/lib/admin-resources";

export function RequestActions({ csrf, id, status, notes }: { csrf: string; id: number; status: string; notes: { id: number; body: string; at: string }[] }) {
  const router = useRouter();
  const [st, setSt] = useState(status); const [note, setNote] = useState(""); const [msg, setMsg] = useState("");
  async function save(next: string) { setSt(next); const r = await adminFetch(csrf, `/api/admin/requests/${id}`, "PATCH", { status: next }); setMsg(r.ok ? "Statut enregistré." : "Erreur d'enregistrement."); router.refresh(); }
  async function addNote() { if (!note.trim()) return; const r = await adminFetch(csrf, `/api/admin/requests/${id}/notes`, "POST", { body: note }); if (r.ok) { setNote(""); router.refresh(); } else setMsg("Erreur d'enregistrement."); }
  async function del() { if (!confirm("Supprimer définitivement cette demande et ses pièces jointes ?")) return; const r = await adminFetch(csrf, `/api/admin/requests/${id}`, "DELETE"); if (r.ok) { router.push("/admin/requests"); router.refresh(); } }
  return (
    <>
      <div className="card-light mt-5 p-6">
        <label className="label" htmlFor="status">Statut</label>
        <select id="status" value={st} onChange={(e) => save(e.target.value)} className="field max-w-xs">{REQUEST_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        {msg && <p role="status" className="mt-2 text-sm font-semibold text-emerald-700">{msg}</p>}
      </div>
      <div className="card-light mt-5 p-6">
        <h2 className="text-lg font-extrabold">Notes internes (privées)</h2>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="field mt-3" placeholder="Ajouter une note…" aria-label="Nouvelle note" />
        <button onClick={addNote} className="btn btn-dark mt-3 !min-h-10 text-sm">Ajouter la note</button>
        <ul className="mt-4 space-y-3">{notes.map((n) => <li key={n.id} className="rounded-lg bg-mist p-3 text-sm"><p className="whitespace-pre-wrap">{n.body}</p><p className="mt-1 text-xs text-slate-soft">{n.at}</p></li>)}</ul>
      </div>
      <button onClick={del} className="mt-6 text-sm font-semibold text-red-600 underline">Supprimer cette demande</button>
    </>
  );
}

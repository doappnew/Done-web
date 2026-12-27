"use client";
import { useState } from "react";
import { adminFetch, uploadImage } from "./client";

const FIELDS: [string, string, string][] = [
  ["contact_email", "E-mail professionnel public", "contact@votredomaine.com"], ["whatsapp", "Numéro WhatsApp (format international)", "22901234567"],
  ["social_linkedin", "LinkedIn (URL)", "https://linkedin.com/…"], ["social_github", "GitHub (URL)", ""], ["social_x", "X (URL)", ""], ["social_facebook", "Facebook (URL)", ""], ["social_instagram", "Instagram (URL)", ""], ["social_youtube", "YouTube (URL)", ""],
  ["timezone_label", "Fuseau horaire affiché", "WAT (UTC+1)"], ["hours_fr", "Horaires de disponibilité (FR)", "Lun–Ven, 9 h–18 h"], ["hours_en", "Availability hours (EN)", "Mon–Fri, 9 am–6 pm"],
  ["pay_mtn", "Paiement : numéro MTN MoMo", "+229 …"], ["pay_moov", "Paiement : numéro Moov Money", "+229 …"], ["pay_holder", "Paiement : nom du titulaire (affiché au client)", ""], ["pay_note", "Paiement : consigne supplémentaire (optionnel)", "Ex. : transfert depuis un autre pays, nous contacter"],
  ["founder_name", "Nom du fondateur (affiché sur À propos)", ""], ["founder_title_fr", "Fonction (FR)", ""], ["founder_title_en", "Title (EN)", ""],
];

export function SettingsForm({ csrf, settings }: { csrf: string; settings: Record<string, string> }) {
  const [v, setV] = useState(settings); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [pw, setPw] = useState({ current: "", next: "" }); const [pwMsg, setPwMsg] = useState("");
  async function save() { const r = await adminFetch(csrf, "/api/admin/settings", "PUT", v); setMsg({ ok: r.ok, t: r.ok ? "Réglages enregistrés." : r.json.error === "email" ? "Adresse e-mail invalide." : "Erreur d'enregistrement." }); }
  async function changePw() { const r = await adminFetch(csrf, "/api/admin/password", "POST", pw); setPwMsg(r.ok ? "Mot de passe modifié." : r.status === 403 ? "Mot de passe actuel incorrect." : "Le nouveau mot de passe doit comporter 12 caractères minimum."); if (r.ok) setPw({ current: "", next: "" }); }
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-extrabold">Coordonnées &amp; réglages</h1>
      <p className="mt-2 text-slate-soft">Aucune coordonnée n&apos;est affichée tant qu&apos;elle n&apos;est pas renseignée ici.</p>
      <div className="card-light mt-6 grid gap-4 p-6 sm:grid-cols-2">
        {FIELDS.map(([k, label, ph]) => <div key={k}><label className="label" htmlFor={k}>{label}</label><input id={k} className="field" placeholder={ph} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></div>)}
        <div className="sm:col-span-2"><p className="label">Photo du fondateur</p>
          <div className="flex flex-wrap items-center gap-4">{v.founder_photo_id ? <img src={`/media/${v.founder_photo_id}`} alt="" className="h-24 w-24 rounded-xl object-cover" /> : <span className="text-sm text-slate-soft">Aucune photo (un emplacement de marque est affiché).</span>}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const id = await uploadImage(csrf, f); if (id) setV({ ...v, founder_photo_id: id }); else setMsg({ ok: false, t: "Image refusée (PNG, JPG ou WebP, 5 Mo max)." }); }} />
            {v.founder_photo_id && <button className="text-sm font-semibold text-red-600 underline" onClick={() => setV({ ...v, founder_photo_id: "" })}>Retirer</button>}</div></div>
      </div>
      <div className="mt-4 flex items-center gap-4"><button onClick={save} className="btn btn-primary !min-h-11 text-sm">Enregistrer</button>{msg && <p role="status" className={`text-sm font-semibold ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.t}</p>}</div>

      <h2 className="mt-12 text-lg font-extrabold">Changer le mot de passe</h2>
      <div className="card-light mt-3 grid gap-4 p-6 sm:grid-cols-2">
        <div><label className="label" htmlFor="cur">Mot de passe actuel</label><input id="cur" type="password" autoComplete="current-password" className="field" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></div>
        <div><label className="label" htmlFor="new">Nouveau mot de passe (12 caractères min.)</label><input id="new" type="password" autoComplete="new-password" className="field" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></div>
        <div className="flex items-center gap-4 sm:col-span-2"><button onClick={changePw} className="btn btn-dark !min-h-11 text-sm">Modifier</button>{pwMsg && <p role="status" className="text-sm font-semibold">{pwMsg}</p>}</div>
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "./client";

export type Invite = { id: number; token: string; name: string; phone: string; company: string; lang: string; status: string; created: string; rating: number | null; published: boolean | null };

const STATUS: Record<string, { label: string; cls: string }> = {
  created: { label: "Préparée", cls: "bg-slate-100 text-slate-700" },
  sent: { label: "Envoyée", cls: "bg-indigo-100 text-indigo-800" },
  submitted: { label: "Avis reçu", cls: "bg-emerald-100 text-emerald-800" },
};

function message(lang: string, name: string, founder: string, link: string) {
  const first = name.split(" ")[0];
  const boss = founder && founder !== "DONEVA WEB" ? founder : "Donatien G. AGOSSOU";
  return lang === "en"
    ? `Hello ${first},\nThis is the developer, Mr. ${boss}, director of DONEVA WEB.\n\nThank you again for your trust. Could you share a short review of our work together? It will only take a minute.\n\nThank you in advance for your feedback! :\n${link}`
    : `Bonjour ${first},\nC'est le développeur, M. ${boss}, directeur de DONEVA WEB.\n\nMerci encore pour votre confiance. Pourriez-vous partager un court avis sur notre collaboration ? Cela ne vous prendra qu'une minute.\n\nMerci d'avance pour votre retour ! :\n${link}`;
}

export function ReviewInvites({ csrf, invites, base, founder }: { csrf: string; invites: Invite[]; base: string; founder: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [lang, setLang] = useState("fr");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await adminFetch(csrf, "/api/admin/review-invites", "POST", { name, phone, company, lang });
    setBusy(false);
    if (!r.ok) return setErr(r.json.error === "phone_invalid" ? "Numéro invalide : indiquez-le avec l'indicatif du pays (ex. 229 xx xx xx xx)." : "Indiquez au moins le nom du client.");
    setName(""); setPhone(""); setCompany(""); router.refresh();
  }
  const link = (i: Invite) => `${base}/r/${i.token}`;
  function whatsapp(i: Invite) {
    const text = encodeURIComponent(message(i.lang, i.name, founder, link(i)));
    window.open(`https://wa.me/${i.phone}?text=${text}`, "_blank", "noopener");
    adminFetch(csrf, `/api/admin/review-invites/${i.id}`, "PATCH").then(() => router.refresh());
  }
  async function copy(i: Invite) {
    try { await navigator.clipboard.writeText(link(i)); setCopied(i.id); setTimeout(() => setCopied(null), 2000); } catch { window.prompt("Copiez ce lien :", link(i)); }
  }
  async function remove(i: Invite) {
    if (!window.confirm(`Supprimer la demande pour ${i.name} ?`)) return;
    await adminFetch(csrf, `/api/admin/review-invites/${i.id}`, "DELETE"); router.refresh();
  }
  const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-electric focus:ring-2 focus:ring-electric/20";

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-extrabold text-night">Demander un avis à un client</h1>
      <p className="mt-2 max-w-3xl text-sm text-slate-600">Ajoutez un ancien client, puis cliquez sur « WhatsApp » : WhatsApp s'ouvre avec un message prêt à envoyer, qui contient un lien personnel vers un petit formulaire. L'avis reçu arrive dans <a className="font-semibold text-electric underline" href="/admin/testimonials">Avis</a>, <strong>non publié</strong> : vous le relisez et vous le publiez vous-même.</p>

      <form onSubmit={add} className="mt-6 grid gap-3 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_1fr_auto_auto] lg:items-end">
        <label className="text-sm font-semibold">Nom du client<input className={input} value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} /></label>
        <label className="text-sm font-semibold">Numéro WhatsApp<input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="229 xx xx xx xx" /></label>
        <label className="text-sm font-semibold">Entreprise (facultatif)<input className={input} value={company} onChange={(e) => setCompany(e.target.value)} maxLength={120} /></label>
        <label className="text-sm font-semibold">Langue du message
          <select className={input} value={lang} onChange={(e) => setLang(e.target.value)}><option value="fr">Français</option><option value="en">English</option></select>
        </label>
        <button disabled={busy} className="rounded-lg bg-electric px-5 py-2.5 text-sm font-bold text-white hover:brightness-110 disabled:opacity-60">Ajouter</button>
        {err && <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-2 lg:col-span-5">{err}</p>}
      </form>
      <p className="mt-2 text-xs text-slate-500">Numéro avec l'indicatif du pays, sans « + » (ex. 229 pour le Bénin). Sans numéro, WhatsApp vous laissera choisir le contact.</p>

      <ul className="mt-6 space-y-3">
        {invites.length === 0 && <li className="rounded-2xl bg-white p-6 text-center text-sm text-slate-500">Aucune demande pour le moment.</li>}
        {invites.map((i) => {
          const st = STATUS[i.status] ?? STATUS.created;
          return (
            <li key={i.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-bold text-night">{i.name}{i.company ? <span className="font-normal text-slate-500"> · {i.company}</span> : null}</p>
                <p className="mt-0.5 text-xs text-slate-500">{i.phone ? `+${i.phone}` : "Sans numéro"} · {i.lang === "en" ? "Anglais" : "Français"} · créée le {i.created}</p>
                <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${st.cls}`}>{st.label}</span>
                {i.status === "submitted" && <span className="ml-2 text-xs font-semibold text-slate-700">{i.rating ? `${i.rating}/5` : ""} · {i.published ? "publié" : "à relire et publier dans « Avis »"}</span>}
              </div>
              {i.status !== "submitted" ? (
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => whatsapp(i)} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">{i.status === "sent" ? "Renvoyer par WhatsApp" : "WhatsApp"}</button>
                  <button onClick={() => copy(i)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">{copied === i.id ? "Lien copié" : "Copier le lien"}</button>
                  <button onClick={() => remove(i)} className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Supprimer</button>
                </div>
              ) : (
                <a href="/admin/testimonials" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Voir l'avis</a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

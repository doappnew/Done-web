"use client";
import { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";

const T = {
  fr: {
    title: "Votre avis nous aide à progresser",
    intro: "Merci d'avoir travaillé avec DONEVA WEB. Quelques lignes suffisent : cela prend une minute.",
    rating: "Votre note", name: "Votre nom", role: "Votre fonction (facultatif)", company: "Votre entreprise (facultatif)",
    text: "Votre avis", textHelp: "Racontez simplement ce que nous avons fait ensemble et ce que vous en pensez.",
    consent: "J'autorise DONEVA WEB à publier mon avis, avec mon nom, sur son site.",
    send: "Envoyer mon avis", sending: "Envoi…",
    errRating: "Choisissez une note.", errText: "Écrivez au moins 20 caractères.", errName: "Indiquez votre nom.", errConsent: "Cochez l'autorisation pour envoyer votre avis.", errGeneric: "L'envoi a échoué. Réessayez dans un instant.",
    thanksTitle: "Merci pour votre avis !", thanks: "Votre message a bien été reçu. Il sera lu avant toute publication.",
    already: "Vous avez déjà envoyé votre avis. Merci !",
  },
  en: {
    title: "Your feedback helps us improve",
    intro: "Thank you for working with DONEVA WEB. A few lines are enough: it takes one minute.",
    rating: "Your rating", name: "Your name", role: "Your role (optional)", company: "Your company (optional)",
    text: "Your review", textHelp: "Simply tell us what we did together and what you think of it.",
    consent: "I allow DONEVA WEB to publish my review, with my name, on its website.",
    send: "Send my review", sending: "Sending…",
    errRating: "Please choose a rating.", errText: "Please write at least 20 characters.", errName: "Please enter your name.", errConsent: "Please tick the permission to send your review.", errGeneric: "Sending failed. Please try again in a moment.",
    thanksTitle: "Thank you for your review!", thanks: "Your message was received. It will be read before any publication.",
    already: "You have already sent your review. Thank you!",
  },
} as const;

export function ReviewForm({ token, lang, name: initialName, company: initialCompany, done }: { token: string; lang: "fr" | "en"; name: string; company: string; done: boolean }) {
  const t = T[lang];
  const [rating, setRating] = useState(0);
  const [name, setName] = useState(initialName);
  const [role, setRole] = useState("");
  const [company, setCompany] = useState(initialCompany);
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [started] = useState(() => Date.now());
  const [state, setState] = useState<"idle" | "sending" | "ok">(done ? "ok" : "idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!rating) return setError(t.errRating);
    if (name.trim().length < 2) return setError(t.errName);
    if (text.trim().length < 20) return setError(t.errText);
    if (!consent) return setError(t.errConsent);
    setState("sending");
    try {
      const res = await fetch(`/api/review/${token}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, name, role, company, text, consent, website: trap, startedAt: started }),
      });
      if (res.ok) return setState("ok");
      if (res.status === 409) return setState("ok");
      setError(t.errGeneric);
    } catch { setError(t.errGeneric); }
    setState("idle");
  }

  const field = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-night outline-none transition focus:border-electric focus:ring-4 focus:ring-electric/20";

  return (
    <main className="min-h-screen bg-gradient-to-b from-night to-[#173b70] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <p className="text-center text-2xl font-extrabold text-white">DONEVA <span className="text-sky">WEB</span></p>
        <div className="mt-6 rounded-3xl bg-white p-6 text-night shadow-[0_30px_80px_-30px_rgba(37,99,235,0.7)] sm:p-9">
          {state === "ok" ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" aria-hidden="true" />
              <h1 className="mt-4 text-2xl font-extrabold">{done ? t.already : t.thanksTitle}</h1>
              {!done && <p className="mt-3 text-slate-600">{t.thanks}</p>}
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h1 className="text-2xl font-extrabold leading-tight">{t.title}</h1>
              <p className="mt-2 text-slate-600">{t.intro}</p>

              <fieldset className="mt-6">
                <legend className="text-sm font-bold">{t.rating}</legend>
                <div className="mt-2 flex gap-1" role="radiogroup" aria-label={t.rating}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n}/5`} onClick={() => setRating(n)} className="rounded-lg p-1 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric">
                      <Star className={`h-9 w-9 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="mt-5 block text-sm font-bold">{t.name}
                <input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" />
              </label>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-bold">{t.role}
                  <input className={field} value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} />
                </label>
                <label className="block text-sm font-bold">{t.company}
                  <input className={field} value={company} onChange={(e) => setCompany(e.target.value)} maxLength={120} autoComplete="organization" />
                </label>
              </div>
              <label className="mt-4 block text-sm font-bold">{t.text}
                <textarea className={`${field} min-h-[150px]`} value={text} onChange={(e) => setText(e.target.value)} maxLength={1500} />
                <span className="mt-1 block text-xs font-normal text-slate-500">{t.textHelp}</span>
              </label>

              <div className="absolute -left-[9999px]" aria-hidden="true">
                <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
              </div>

              <label className="mt-5 flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-1 h-5 w-5 accent-electric" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>{t.consent}</span>
              </label>

              {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

              <button type="submit" disabled={state === "sending"} className="mt-6 w-full rounded-full bg-gradient-to-r from-electric to-sky px-6 py-4 text-base font-extrabold text-white shadow-[0_12px_30px_-8px_rgba(37,99,235,0.8)] transition hover:brightness-110 disabled:opacity-60">
                {state === "sending" ? t.sending : t.send}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Turnstile } from "./Turnstile";
import type { Dict } from "@/lib/dictionaries/fr";
import { pagePath, type Lang } from "@/lib/routes";

export function ContactForm({ lang, dict }: { lang: Lang; dict: Dict }) {
  const f = dict.contactPage.form;
  const err = dict.quotePage.errors as Record<string, string>;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const started = useRef(Date.now());
  const msg = (c?: string) => (c ? (err[c] ?? err.generic) : "");

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const local: Record<string, string> = {};
    if (String(fd.get("name") ?? "").trim().length < 2) local.name = "required";
    if (!/^\S+@\S+\.\S+$/.test(String(fd.get("email") ?? "").trim())) local.email = "email";
    if (String(fd.get("message") ?? "").trim().length < 10) local.message = "required";
    if (!fd.get("consent")) local.consent = "consent";
    if (Object.keys(local).length) return setErrors(local);
    setErrors({});
    setBusy(true);
    fd.set("consent", "true"); fd.set("lang", lang); fd.set("startedAt", String(started.current));
    try {
      const res = await fetch("/api/contact", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) { setDone(true); form.reset(); } else setErrors(json?.errors ?? { _form: "generic" });
    } catch { setErrors({ _form: "network" }); } finally { setBusy(false); }
  }

  if (done) return <div role="status" className="card-light flex items-start gap-3 p-6 text-night"><CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-500" aria-hidden="true" /><p className="font-semibold">{f.success}</p></div>;
  const E = ({ n }: { n: string }) => errors[n] ? <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-600"><AlertCircle className="h-4 w-4" aria-hidden="true" />{msg(errors[n])}</p> : null;
  return (
    <form onSubmit={submit} noValidate className="card-light space-y-4 p-6 text-night sm:p-8" aria-busy={busy}>
      <h2 className="text-xl font-extrabold">{f.title}</h2>
      {errors._form && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{msg(errors._form)}</div>}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label className="label" htmlFor="c-name">{f.name}</label><input id="c-name" name="name" className="field" autoComplete="name" maxLength={120} aria-invalid={errors.name ? true : undefined} /><E n="name" /></div>
      <div><label className="label" htmlFor="c-email">{f.email}</label><input id="c-email" name="email" type="email" className="field" autoComplete="email" maxLength={200} aria-invalid={errors.email ? true : undefined} /><E n="email" /></div>
      <div><label className="label" htmlFor="c-message">{f.message}</label><textarea id="c-message" name="message" rows={5} maxLength={4000} className="field resize-y" aria-invalid={errors.message ? true : undefined} /><E n="message" /></div>
      <div><label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" value="true" className="mt-1 h-5 w-5 shrink-0 accent-[#087BFF]" /><span>{f.consent} <Link href={pagePath(lang, "privacy")} target="_blank" className="font-semibold text-electric underline">{dict.footer.privacy.toLowerCase()}</Link>.</span></label><E n="consent" /></div>
      <Turnstile />
      <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-70">{busy ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />{dict.common.sending}</> : f.submit}</button>
    </form>
  );
}

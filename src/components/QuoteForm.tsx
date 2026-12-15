"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CheckCircle2, Loader2, Paperclip, X, AlertCircle } from "lucide-react";
import { Turnstile } from "./Turnstile";
import type { Dict } from "@/lib/dictionaries/fr";
import { pagePath, type Lang } from "@/lib/routes";

type Props = {
  lang: Lang;
  dict: Dict;
  countries: { code: string; name: string }[];
  currencies: readonly string[];
  initialService?: string;
};

const EXT = ["pdf", "png", "jpg", "jpeg", "webp", "docx", "xlsx", "pptx", "doc", "xls", "ppt", "txt", "csv"];
const MAX = 8 * 1024 * 1024;

export function QuoteForm({ lang, dict, countries, currencies, initialService }: Props) {
  const f = dict.quotePage.form;
  const err = dict.quotePage.errors;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const cats = dict.quotePage.categories as Record<string, string>;
  const msg = (code?: string) => (code ? ((err as Record<string, string>)[code] ?? err.generic) : "");

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    const e: Record<string, string> = {};
    for (const file of Array.from(list)) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!EXT.includes(ext)) e.files = "fileType";
      else if (file.size > MAX) e.files = "fileSize";
      else if (next.length >= 3) e.files = "fileCount";
      else next.push(file);
    }
    setFiles(next);
    setErrors((p) => ({ ...p, files: e.files ?? "" }));
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const local: Record<string, string> = {};
    if (String(fd.get("name") ?? "").trim().length < 2) local.name = "required";
    if (!/^\S+@\S+\.\S+$/.test(String(fd.get("email") ?? "").trim())) local.email = "email";
    if (!fd.get("country")) local.country = "required";
    if (!fd.get("service")) local.service = "required";
    if (String(fd.get("description") ?? "").trim().length < 20) local.description = "min";
    if (!fd.get("consent")) local.consent = "consent";
    if (Object.keys(local).length) {
      setErrors(local);
      form.querySelector<HTMLElement>(`[name="${Object.keys(local)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setBusy(true);
    fd.set("consent", "true");
    fd.set("lang", lang);
    fd.set("startedAt", String(startedAt.current));
    fd.delete("files");
    files.forEach((file) => fd.append("files", file));
    try {
      const res = await fetch("/api/quote", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        setReference(json.reference);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErrors(json?.errors ?? { _form: "generic" });
      }
    } catch {
      setErrors({ _form: "network" });
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    const s = dict.quotePage.success;
    return (
      <div role="status" className="card-light p-8 text-center sm:p-12">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" aria-hidden="true" />
        <h2 className="mt-5 text-2xl font-extrabold text-night sm:text-3xl">{s.title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-soft">{s.text}</p>
        <div className="mx-auto mt-7 max-w-sm rounded-2xl bg-mist p-5">
          <p className="text-sm font-semibold text-slate-soft">{s.reference}</p>
          <p className="mt-1 select-all text-3xl font-extrabold tracking-wider text-electric" data-testid="reference">{reference}</p>
        </div>
        <p className="mx-auto mt-4 max-w-md text-sm text-slate-soft">{s.referenceHelp} {s.emailNote}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={pagePath(lang, "home")} className="btn btn-dark">{dict.common.backHome}</Link>
          <button type="button" className="btn border border-[#c9d6ee] text-night" onClick={() => { setReference(null); setFiles([]); startedAt.current = Date.now(); }}>{s.newRequest}</button>
        </div>
      </div>
    );
  }

  const E = ({ name }: { name: string }) =>
    errors[name] ? <p id={`${name}-err`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-600"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{msg(errors[name])}</p> : null;
  const inv = (n: string) => ({ "aria-invalid": errors[n] ? true : undefined, "aria-describedby": errors[n] ? `${n}-err` : undefined });
  const opt = <span className="font-normal text-slate-soft"> ({dict.common.optional})</span>;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="card-light space-y-5 p-6 text-night sm:p-9" aria-busy={busy}>
      {errors._form && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{msg(errors._form)}</div>
      )}
      {/* champ piège (invisible pour les humains) */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">{f.name} *</label><input id="name" name="name" className="field" autoComplete="name" maxLength={120} {...inv("name")} /><E name="name" /></div>
        <div><label className="label" htmlFor="email">{f.email} *</label><input id="email" name="email" type="email" className="field" autoComplete="email" maxLength={200} {...inv("email")} /><E name="email" /></div>
        <div><label className="label" htmlFor="country">{f.country} *</label>
          <select id="country" name="country" defaultValue="" className="field" autoComplete="country" {...inv("country")}>
            <option value="" disabled>{f.countryPlaceholder}</option>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select><E name="country" /></div>
        <div><label className="label" htmlFor="company">{f.company}{opt}</label><input id="company" name="company" className="field" autoComplete="organization" maxLength={160} /></div>
      </div>
      <div><label className="label" htmlFor="service">{f.service} *</label>
        <select id="service" name="service" defaultValue={initialService && initialService in cats ? initialService : ""} className="field" {...inv("service")}>
          <option value="" disabled>{f.servicePlaceholder}</option>
          {Object.entries(cats).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select><E name="service" /></div>
      <div><label className="label" htmlFor="description">{f.description} *</label>
        <textarea id="description" name="description" rows={6} maxLength={6000} className="field resize-y" {...inv("description")} />
        <p className="mt-1.5 text-sm text-slate-soft">{f.descriptionHelp}</p><E name="description" /></div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="sm:col-span-1"><label className="label" htmlFor="budget">{f.budget}{opt}</label><input id="budget" name="budget" inputMode="decimal" maxLength={40} placeholder={f.budgetPlaceholder} className="field" /></div>
        <div><label className="label" htmlFor="currency">{f.currency}</label>
          <select id="currency" name="currency" defaultValue={lang === "fr" ? "EUR" : "USD"} className="field">{currencies.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="deadline">{f.deadline}{opt}</label><input id="deadline" name="deadline" maxLength={120} placeholder={f.deadlinePlaceholder} className="field" /></div>
      </div>
      <div>
        <label className="label" htmlFor="files">{f.attachment}{opt}</label>
        <input id="files" type="file" multiple accept={EXT.map((e) => "." + e).join(",")} className="field file:mr-4 file:rounded-full file:border-0 file:bg-electric file:px-4 file:py-2 file:font-semibold file:text-white" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} {...inv("files")} />
        <p className="mt-1.5 text-sm text-slate-soft">{f.attachmentHelp}</p><E name="files" />
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((file, i) => (
              <li key={file.name + i} className="flex items-center justify-between gap-3 rounded-lg bg-mist px-3 py-2 text-sm"><span className="flex min-w-0 items-center gap-2"><Paperclip className="h-4 w-4 shrink-0 text-electric" aria-hidden="true" /><span className="truncate">{file.name}</span></span>
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="flex shrink-0 items-center gap-1 font-semibold text-red-600"><X className="h-4 w-4" aria-hidden="true" />{f.removeFile}</button></li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" value="true" className="mt-1 h-5 w-5 shrink-0 accent-[#087BFF]" {...inv("consent")} />
          <span>{f.privacy} <Link href={pagePath(lang, "privacy")} target="_blank" className="font-semibold text-electric underline">{f.privacyLink}</Link> *</span></label>
        <E name="consent" />
      </div>
      <Turnstile />
      <button type="submit" disabled={busy} className="btn btn-primary w-full !min-h-14 text-base disabled:opacity-70">
        {busy ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />{f.submitting}</> : f.submit}
      </button>
    </form>
  );
}

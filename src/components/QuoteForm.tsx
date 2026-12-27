"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Paperclip, X, AlertCircle, ArrowLeft, ArrowRight, Check } from "lucide-react";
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
const STORE = "doneweb-quote-draft";
const FIELDS = ["name", "email", "country", "company", "service", "description", "budget", "currency", "deadline"] as const;
const STEP_FIELDS: string[][] = [["name", "email", "country"], ["service", "description"], ["consent"]];

export function QuoteForm({ lang, dict, countries, currencies, initialService }: Props) {
  const f = dict.quotePage.form;
  const err = dict.quotePage.errors;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [accessUrl, setAccessUrl] = useState("");
  const [step, setStep] = useState(0);
  const [recap, setRecap] = useState<Record<string, string>>({});
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const cats = dict.quotePage.categories as Record<string, string>;
  const msg = (code?: string) => (code ? ((err as Record<string, string>)[code] ?? err.generic) : "");

  function readValues(): Record<string, string> {
    const form = formRef.current;
    const out: Record<string, string> = {};
    if (!form) return out;
    for (const k of FIELDS) out[k] = String((form.elements.namedItem(k) as HTMLInputElement | null)?.value ?? "");
    return out;
  }

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORE);
      if (!raw || !formRef.current) return;
      const d = JSON.parse(raw) as Record<string, string>;
      for (const k of FIELDS) {
        const el = formRef.current.elements.namedItem(k) as HTMLInputElement | null;
        if (el && d[k] && !(k === "service" && initialService)) el.value = d[k];
      }
    } catch {}
  }, [initialService]);

  function saveDraft() {
    try { sessionStorage.setItem(STORE, JSON.stringify(readValues())); } catch {}
  }

  function validate(n: number): Record<string, string> {
    const v = readValues();
    const local: Record<string, string> = {};
    if (n === 0) {
      if (v.name.trim().length < 2) local.name = "required";
      if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) local.email = "email";
      if (!v.country) local.country = "required";
    }
    if (n === 1) {
      if (!v.service) local.service = "required";
      if (v.description.trim().length < 20) local.description = "min";
    }
    if (n === 2) {
      const c = formRef.current?.elements.namedItem("consent") as HTMLInputElement | null;
      if (!c?.checked) local.consent = "consent";
    }
    return local;
  }

  function go(to: number) {
    if (to > step) {
      const local = validate(step);
      if (Object.keys(local).length) {
        setErrors(local);
        formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(local)[0]}"]`)?.focus();
        return;
      }
    }
    setErrors({});
    saveDraft();
    if (to === 2) setRecap(readValues());
    setStep(to);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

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
    if (step < 2) { go(step + 1); return; }
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const local: Record<string, string> = { ...validate(0), ...validate(1), ...validate(2) };
    if (Object.keys(local).length) {
      setErrors(local);
      const first = Object.keys(local)[0];
      setStep(STEP_FIELDS.findIndex((g) => g.includes(first)));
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
        setAccessUrl(typeof json.accessUrl === "string" ? json.accessUrl : "");
        try { sessionStorage.removeItem(STORE); } catch {}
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
        {accessUrl && (
          <div className="mx-auto mt-6 max-w-md rounded-2xl border border-electric/30 bg-white p-5">
            <a href={accessUrl} className="btn btn-primary w-full">{s.space}</a>
            <p className="mt-3 text-sm text-slate-soft">{s.spaceHelp}</p>
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={pagePath(lang, "home")} className="btn btn-dark">{dict.common.backHome}</Link>
          <button type="button" className="btn border border-[#c9d6ee] text-night" onClick={() => { setReference(null); setFiles([]); setStep(0); startedAt.current = Date.now(); }}>{s.newRequest}</button>
        </div>
      </div>
    );
  }

  const E = ({ name }: { name: string }) =>
    errors[name] ? <p id={`${name}-err`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-600"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{msg(errors[name])}</p> : null;
  const inv = (n: string) => ({ "aria-invalid": errors[n] ? true : undefined, "aria-describedby": errors[n] ? `${n}-err` : undefined });
  const opt = <span className="font-normal text-slate-soft"> ({dict.common.optional})</span>;

  const StepBar = () => (
    <div aria-label={f.steps.label}>
      <ol className="flex items-center gap-2">
        {f.steps.titles.map((t, i) => (
          <li key={t} className="flex flex-1 items-center gap-2" aria-current={i === step ? "step" : undefined}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i < step ? "bg-emerald-500 text-white" : i === step ? "bg-gradient-to-br from-electric to-sky text-white shadow-[0_0_16px_rgba(8,123,255,0.5)]" : "bg-mist text-slate-soft"}`}>
              {i < step ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className={`hidden text-sm font-semibold sm:block ${i === step ? "text-night" : "text-slate-soft"}`}>{t}</span>
            {i < 2 && <span className={`h-0.5 flex-1 rounded ${i < step ? "bg-emerald-500" : "bg-[#dbe5f6]"}`} aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e3ebf8]" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
        <div className="h-full rounded-full bg-gradient-to-r from-electric to-sky transition-all duration-500" style={{ width: `${((step + 1) / 3) * 100}%` }} />
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-soft sm:hidden">{f.steps.stepOf.replace("{n}", String(step + 1)).replace("{total}", "3")} — {f.steps.titles[step]}</p>
    </div>
  );

  const Recap = () => {
    const rows: [string, string][] = [
      [f.name, recap.name],
      [f.email, recap.email],
      [f.country, countries.find((c) => c.code === recap.country)?.name ?? ""],
      [f.company, recap.company],
      [f.service, cats[recap.service] ?? ""],
      [f.description, recap.description],
      [f.budget, recap.budget ? `${recap.budget} ${recap.currency ?? ""}` : ""],
      [f.deadline, recap.deadline],
      [f.steps.files, files.map((x) => x.name).join(", ")],
    ];
    return (
      <div className="rounded-2xl border border-[#dbe5f6] bg-mist p-5">
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="font-extrabold">{f.steps.recapTitle}</h3><p className="mt-1 text-sm text-slate-soft">{f.steps.recapHelp}</p></div>
          <button type="button" onClick={() => go(0)} className="shrink-0 text-sm font-bold text-electric underline">{f.steps.edit}</button>
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className={k === f.description ? "sm:col-span-2" : ""}>
              <dt className="text-xs font-bold uppercase tracking-wide text-slate-soft">{k}</dt>
              <dd className="mt-0.5 line-clamp-4 whitespace-pre-line break-words text-[0.95rem] font-medium">{v || <span className="text-slate-soft">{f.steps.none}</span>}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} onChange={saveDraft} noValidate className="card-light space-y-5 p-6 text-night sm:p-9" aria-busy={busy}>
      {errors._form && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{msg(errors._form)}</div>
      )}
      {/* champ piège (invisible pour les humains) */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <StepBar />
      <div className={step === 0 ? "space-y-5" : "hidden"}>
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
      </div>
      <div className={step === 1 ? "space-y-5" : "hidden"}>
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
      </div>
      <div className={step === 2 ? "space-y-5" : "hidden"}>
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
      <Recap />
      <div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" value="true" className="mt-1 h-5 w-5 shrink-0 accent-[#087BFF]" {...inv("consent")} />
          <span>{f.privacy} <Link href={pagePath(lang, "privacy")} target="_blank" className="font-semibold text-electric underline">{f.privacyLink}</Link> *</span></label>
        <E name="consent" />
      </div>
      <Turnstile />
      </div>
      <p className="text-xs text-slate-soft">{f.steps.saved}</p>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className="btn border border-[#c9d6ee] text-night"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{f.steps.back}</button>
        ) : <span />}
        {step < 2 ? (
          <button type="button" onClick={() => go(step + 1)} className="btn btn-primary !min-h-14 !px-8">{f.steps.next}<ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
        ) : (
          <button type="submit" disabled={busy} className="btn btn-primary !min-h-14 !px-8 text-base disabled:opacity-70">
            {busy ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />{f.submitting}</> : f.submit}
          </button>
        )}
      </div>
    </form>
  );
}

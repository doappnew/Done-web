"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

type T = {
  email: string; send: string; sending: string; sent: string; mailOff: string;
  errEmail: string; errRate: string; errGeneric: string;
};

export function AccountLogin({ lang, t }: { lang: string; t: T }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/client/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lang }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) setMsg({ kind: "ok", text: json.mail ? t.sent : t.mailOff });
      else setMsg({ kind: "err", text: json?.error === "email" ? t.errEmail : json?.error === "rate" ? t.errRate : t.errGeneric });
    } catch {
      setMsg({ kind: "err", text: t.errGeneric });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
      <div>
        <label htmlFor="acc-email" className="block text-sm font-semibold text-night">{t.email}</label>
        <div className="relative mt-2">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-soft" aria-hidden="true" />
          <input id="acc-email" name="email" type="email" required autoComplete="email" inputMode="email" className="field pl-10" />
        </div>
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">{busy ? t.sending : t.send}</button>
      {msg && (
        <p role="status" className={`rounded-xl px-4 py-3 text-sm ${msg.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>
      )}
    </form>
  );
}

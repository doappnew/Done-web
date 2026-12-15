"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }) });
    setBusy(false);
    if (res.ok) { router.push("/admin"); router.refresh(); }
    else setError(res.status === 429 ? "Trop de tentatives. Réessayez dans quelques minutes." : "Identifiants incorrects.");
  }
  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div><label className="label" htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" required autoComplete="username" className="field" /></div>
      <div><label className="label" htmlFor="password">Mot de passe</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
      {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
      <button disabled={busy} className="btn btn-primary w-full">{busy ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}

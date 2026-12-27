"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function QuoteResponse({ reference, t }: { reference: string; t: { accept: string; decline: string; confirmDecline: string; errState: string } }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function send(decision: "accepted" | "declined") {
    if (decision === "declined" && !confirm(t.confirmDecline)) return;
    setBusy(true); setErr("");
    const res = await fetch(`/api/client/requests/${encodeURIComponent(reference)}/decision`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ decision }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) router.refresh(); else setErr(t.errState);
  }
  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => send("accepted")} className="btn btn-primary disabled:opacity-60">{t.accept}</button>
        <button type="button" disabled={busy} onClick={() => send("declined")} className="btn border border-[#c9d6ee] text-night disabled:opacity-60">{t.decline}</button>
      </div>
      {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
    </div>
  );
}

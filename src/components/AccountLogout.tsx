"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AccountLogout({ label }: { label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="text-sm font-semibold text-electric underline-offset-4 hover:underline"
      onClick={async () => {
        setBusy(true);
        await fetch("/api/client/logout", { method: "POST" }).catch(() => {});
        router.refresh();
        setBusy(false);
      }}
    >
      {label}
    </button>
  );
}

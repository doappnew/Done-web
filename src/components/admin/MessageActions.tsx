"use client";
import { useRouter } from "next/navigation";
import { adminFetch } from "./client";
export function MessageActions({ csrf, id, read }: { csrf: string; id: number; read: boolean }) {
  const router = useRouter();
  return (
    <div className="mt-3 flex gap-4 text-sm font-semibold">
      <button className="text-electric underline" onClick={async () => { await adminFetch(csrf, `/api/admin/messages/${id}`, "PATCH", { read: !read }); router.refresh(); }}>{read ? "Marquer non lu" : "Marquer comme lu"}</button>
      <button className="text-red-600 underline" onClick={async () => { if (confirm("Supprimer ce message ?")) { await adminFetch(csrf, `/api/admin/messages/${id}`, "DELETE"); router.refresh(); } }}>Supprimer</button>
    </div>
  );
}

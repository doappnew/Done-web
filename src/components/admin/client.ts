"use client";
export async function adminFetch(csrf: string, url: string, method: string, body?: unknown): Promise<{ ok: boolean; status: number; json: Record<string, unknown> }> {
  try {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json", "x-csrf-token": csrf }, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, json };
  } catch {
    return { ok: false, status: 0, json: {} };
  }
}
export async function uploadImage(csrf: string, file: File): Promise<string | null> {
  const fd = new FormData(); fd.set("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", headers: { "x-csrf-token": csrf }, body: fd });
  const json = await res.json().catch(() => ({}));
  return res.ok ? (json.id as string) : null;
}

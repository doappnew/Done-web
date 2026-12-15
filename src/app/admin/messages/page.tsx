import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { MessageActions } from "@/components/admin/MessageActions";

export default async function MessagesPage() {
  const session = await requireAdminPage();
  const rows = await q<{ id: number; name: string; email: string; message: string; read: boolean; created_at: Date }>("SELECT id,name,email,message,read,created_at FROM contact_messages ORDER BY created_at DESC LIMIT 200");
  return (
    <div className="mx-auto max-w-4xl"><h1 className="text-2xl font-extrabold">Messages de contact</h1>
      <ul className="mt-5 space-y-3">
        {rows.length === 0 && <li className="card-light p-6 text-slate-soft">Aucun message.</li>}
        {rows.map((m) => (
          <li key={m.id} className={`card-light p-5 ${m.read ? "" : "border-electric ring-1 ring-electric/30"}`}>
            <div className="flex flex-wrap justify-between gap-2"><p className="font-bold">{m.name} <a className="font-normal text-electric underline" href={`mailto:${m.email}`}>{m.email}</a></p><time className="text-sm text-slate-soft">{new Date(m.created_at).toLocaleString("fr-FR")}</time></div>
            <p className="mt-2 whitespace-pre-wrap">{m.message}</p>
            <MessageActions csrf={session.csrf} id={m.id} read={m.read} />
          </li>))}
      </ul></div>
  );
}

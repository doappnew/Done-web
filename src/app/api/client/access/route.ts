import { ready } from "@/lib/db";
import { consumeToken, startSession } from "@/lib/customer";
import { isLang, pagePath } from "@/lib/routes";

export const runtime = "nodejs";

/** Lien privé reçu par le client : ouvre son espace sans mot de passe. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const langRaw = url.searchParams.get("lang") ?? "fr";
  const lang = isLang(langRaw) ? langRaw : "fr";
  // Redirection relative : fonctionne derrière n'importe quel proxy ou domaine
  const go = (path: string) => new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
  try {
    await ready();
    const customer = await consumeToken(url.searchParams.get("t") ?? "");
    if (!customer) return go(`${pagePath(lang, "account")}?e=link`);
    await startSession(customer.id);
    return go(pagePath(lang, "account"));
  } catch (e) {
    console.error("[done-web] client access error", e);
    return go(`${pagePath(lang, "account")}?e=link`);
  }
}

import { NextResponse } from "next/server";
import { q, ready } from "@/lib/db";
import { clientIp, sameOrigin, sha256 } from "@/lib/security";

export const runtime = "nodejs";

// Compteur de visites sans cookie : aucune donnée personnelle n'est stockée.
// Le « visiteur » est une empreinte irréversible (sel + jour + IP + navigateur) qui change chaque jour.

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|skype|curl|wget|python|java\/|go-http|headless|lighthouse|pingdom|uptime|monitor|render|bingpreview|embedly|vkshare|quora|pinterest|discord|slack|twitter/i;

// Limiteur en mémoire (évite d'écrire en base à chaque requête).
const hits = new Map<string, { n: number; t: number }>();
function allowed(key: string): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.t > 3600_000) {
    hits.set(key, { n: 1, t: now });
    if (hits.size > 5000) for (const [k, v] of hits) if (now - v.t > 3600_000) hits.delete(k);
    return true;
  }
  h.n += 1;
  return h.n <= 200;
}

function classify(ref: string, own: string, src: string): string {
  if (src) return src;
  if (!ref) return "direct";
  let host = "";
  try { host = new URL(ref).host.toLowerCase(); } catch { return "direct"; }
  if (host === own) return "internal";
  if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(host)) return "whatsapp";
  if (/(^|\.)google\./.test(host)) return "google";
  if (/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|qwant\.com)$/.test(host)) return "moteur de recherche";
  if (/(^|\.)(facebook\.com|fb\.com|fb\.me|l\.facebook\.com|m\.facebook\.com)$/.test(host)) return "facebook";
  if (/(^|\.)(instagram\.com|l\.instagram\.com)$/.test(host)) return "instagram";
  if (/(^|\.)(t\.co|twitter\.com|x\.com)$/.test(host)) return "x / twitter";
  if (/(^|\.)linkedin\.com$/.test(host) || host === "lnkd.in") return "linkedin";
  if (/(^|\.)(tiktok\.com)$/.test(host)) return "tiktok";
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return "youtube";
  if (/(^|\.)(t\.me|telegram\.org)$/.test(host)) return "telegram";
  return "autre site";
}

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return new NextResponse(null, { status: 204 });
    const ua = req.headers.get("user-agent") ?? "";
    if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
    const ip = clientIp(req.headers);
    if (!allowed(ip)) return new NextResponse(null, { status: 204 });
    const body = (await req.json().catch(() => null)) as { path?: string; ref?: string; src?: string } | null;
    const path = String(body?.path ?? "").split("?")[0].split("#")[0].slice(0, 200);
    if (!/^\/(fr|en)(\/[A-Za-z0-9\-_/]*)?$/.test(path)) return new NextResponse(null, { status: 204 });
    const own = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
    const src = String(body?.src ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
    const source = classify(String(body?.ref ?? "").slice(0, 500), own, src);
    const device = /ipad|tablet/i.test(ua) ? "tablette" : /mobi|android|iphone/i.test(ua) ? "téléphone" : "ordinateur";
    const lang = path.startsWith("/en") ? "en" : "fr";
    await ready();
    const salt = process.env.IP_HASH_SALT ?? "done-web-default-salt";
    const day = (await q<{ d: string }>("SELECT to_char((now() at time zone 'Africa/Porto-Novo')::date, 'YYYY-MM-DD') AS d"))[0].d;
    const visitor = sha256(`${salt}:${day}:${ip}:${ua}`).slice(0, 24);
    await q("INSERT INTO page_views(day, visitor, path, lang, source, device) VALUES ($1,$2,$3,$4,$5,$6)", [day, visitor, path, lang, source, device]);
    if (Math.random() < 0.01) await q("DELETE FROM page_views WHERE day < (now() at time zone 'Africa/Porto-Novo')::date - 400");
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("[done-web] track error", e);
    return new NextResponse(null, { status: 204 });
  }
}

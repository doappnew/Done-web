// Manifeste dédié à l'application d'administration (installable sur téléphone).
export const dynamic = "force-static";

export function GET() {
  const manifest = {
    name: "DONEVA WEB — Administration",
    short_name: "DONEVA WEB Admin",
    description: "Espace administrateur DONEVA WEB",
    id: "/admin",
    start_url: "/admin",
    scope: "/admin",
    display: "standalone",
    orientation: "portrait",
    background_color: "#06152F",
    theme_color: "#06152F",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(manifest), { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } });
}

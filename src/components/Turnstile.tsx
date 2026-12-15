"use client";
import Script from "next/script";

/** Anti-spam optionnel (Cloudflare Turnstile) : rendu uniquement si la clé publique est configurée. */
export function Turnstile() {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!key) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
      <div className="cf-turnstile" data-sitekey={key} />
    </>
  );
}

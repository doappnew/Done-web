"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Globe, Menu, Settings, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { pagePath, resolveSlug, type Lang, type PageId } from "@/lib/routes";

type Props = {
  lang: Lang;
  nav: {
    home: string;
    services: string;
    portfolio: string;
    about: string;
    reviews: string;
    contact: string;
    quote: string;
    account: string;
    menu: string;
    closeMenu: string;
    language: string;
    mainNavigation: string;
  };
};

const ITEMS: PageId[] = ["home", "services", "portfolio", "about", "reviews", "contact"];

export function Header({ lang, nav }: Props) {
  const pathname = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  // page courante (identifiant interne)
  const segment = pathname.split("/").filter(Boolean)[1];
  const current: PageId = segment ? (resolveSlug(lang, segment)?.page ?? "home") : "home";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setLangOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setLangOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const labels: Record<string, string> = {
    home: nav.home,
    services: nav.services,
    portfolio: nav.portfolio,
    about: nav.about,
    reviews: nav.reviews,
    contact: nav.contact,
  };
  const other: Lang = lang === "fr" ? "en" : "fr";
  const switchHref = pagePath(other, current);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-4 sm:pt-3"
    >
      <div
        className={`mx-auto flex h-[64px] max-w-[1360px] items-center justify-between gap-4 rounded-full border px-4 transition-all duration-300 sm:px-6 lg:h-[76px] ${
          scrolled || open
            ? "border-sky/30 bg-night/80 shadow-[0_18px_50px_-18px_rgba(37,99,235,0.55)] backdrop-blur-2xl"
            : "border-white/10 bg-white/[0.04] backdrop-blur-md"
        }`}
      >
        <Link href={pagePath(lang, "home")} aria-label="DONE WEB" className="shrink-0">
          <Logo className="h-9 w-auto sm:h-10 lg:h-[3.2rem]" priority />
        </Link>

        <nav aria-label={nav.mainNavigation} className="hidden items-center gap-1 xl:flex">
          {ITEMS.map((id) => {
            const active = current === id;
            return (
              <Link
                key={id}
                href={pagePath(lang, id)}
                aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap px-3 py-2 text-[0.95rem] xl:px-4 font-semibold transition-colors ${
                  active ? "text-sky" : "text-white/90 hover:text-white"
                }`}
              >
                {labels[id]}
                <span
                  className={`absolute inset-x-4 -bottom-1 h-[2px] rounded-full bg-sky shadow-[0_0_10px_#00BFFF] transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Sélecteur de langue */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={langOpen}
              aria-label={nav.language}
              className="flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Globe className="h-4 w-4 text-sky" aria-hidden="true" />
              {lang.toUpperCase()}
              <ChevronDown className={`h-4 w-4 transition ${langOpen ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {langOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-40 overflow-hidden rounded-xl border border-white/10 bg-night-2 p-1 shadow-2xl"
              >
                {(["fr", "en"] as Lang[]).map((l) => (
                  <Link
                    key={l}
                    role="menuitem"
                    href={pagePath(l, current)}
                    hrefLang={l}
                    lang={l}
                    className={`block rounded-lg px-3 py-2.5 text-sm font-semibold transition hover:bg-white/10 ${
                      l === lang ? "text-sky" : "text-white"
                    }`}
                  >
                    {l === "fr" ? "Français" : "English"}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href={pagePath(lang, "account")}
            aria-label={nav.account}
            title={nav.account}
            className="hidden h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3.5 text-sm font-semibold text-white transition hover:bg-white/10 lg:inline-flex"
          >
            <User className="h-4 w-4 text-sky" aria-hidden="true" />
            <span className="hidden 2xl:inline">{nav.account}</span>
          </Link>

          <Link href={pagePath(lang, "quote")} className="btn btn-primary hidden !min-h-11 whitespace-nowrap !px-5 text-sm lg:inline-flex">
            {nav.quote}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.closeMenu : nav.menu}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="mx-auto mt-2 max-h-[calc(100dvh-90px)] max-w-[1360px] overflow-y-auto rounded-3xl border border-sky/25 bg-night/95 backdrop-blur-2xl xl:hidden"
      >
        <nav aria-label={nav.mainNavigation} className="container-x flex flex-col gap-1 py-5">
          {ITEMS.map((id) => (
            <Link
              key={id}
              href={pagePath(lang, id)}
              aria-current={current === id ? "page" : undefined}
              className={`rounded-xl px-4 py-3.5 text-lg font-semibold transition ${
                current === id ? "bg-sky/10 text-sky" : "text-white hover:bg-white/5"
              }`}
            >
              {labels[id]}
            </Link>
          ))}
          <Link
            href={pagePath(lang, "account")}
            className="mt-1 flex items-center gap-2 rounded-xl px-4 py-3.5 text-lg font-semibold text-white hover:bg-white/5"
          >
            <User className="h-5 w-5 text-sky" aria-hidden="true" />
            {nav.account}
          </Link>
          <Link href={pagePath(lang, "quote")} className="btn btn-primary mt-3 w-full">
            {nav.quote}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href={switchHref}
            hrefLang={other}
            lang={other}
            className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-white/90"
          >
            <Globe className="h-4 w-4 text-sky" aria-hidden="true" />
            {other === "fr" ? "Passer en français" : "Switch to English"}
          </Link>
          {/* Accès propriétaire : mène à la page de connexion (identifiant + mot de passe), utilisable depuis n'importe quel téléphone. */}
          <a href="/admin" className="mt-3 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white/55 hover:text-white">
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            Administration
          </a>
        </nav>
      </div>
    </header>
  );
}


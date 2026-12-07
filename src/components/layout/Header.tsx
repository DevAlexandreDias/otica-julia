"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Menu, X } from "lucide-react";
import { Wordmark } from "./Wordmark";
import { DemoBar } from "./DemoBar";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { useFavorites } from "@/components/providers/AppProviders";
import { business, site } from "@/data/business";
import { generalMessage } from "@/lib/whatsapp";

const NAV = [
  { href: "/colecao/", label: "Coleção" },
  { href: "/#grifes", label: "Grifes" },
  { href: "/#estilo", label: "Seu estilo" },
  { href: "/#showroom", label: "Experimente" },
  ...(site.features.tryOnInNavigation ? [{ href: "/provador/", label: "Provador" }] : []),
  { href: "/#sobre", label: "A loja" },
  { href: "/#visita", label: "Visite" },
];

export function Header() {
  const pathname = usePathname();
  const overlay = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [darkBehind, setDarkBehind] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { favorites, ready } = useFavorites();
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      // Na narrativa da home, o fundo continua escuro por várias telas
      const story = document.getElementById("inicio");
      const inStory = !!story && window.scrollY < story.offsetTop + story.offsetHeight - 80;
      setDarkBehind(inStory && document.documentElement.dataset.heroTone === "dark");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("oj:hero-tone", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("oj:hero-tone", onScroll);
    };
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    document.documentElement.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  const transparent = overlay && !menuOpen && (!scrolled || darkBehind);
  const light = transparent;

  return (
    <header className="fixed inset-x-0 top-0 z-[60]">
      <DemoBar />
      <div
        className={`transition-[background-color,box-shadow,color] duration-500 ${
          transparent ? `text-branco ${scrolled ? "bg-noite/55 backdrop-blur-md" : "bg-transparent"}` : "bg-marfim/92 text-noite shadow-[0_1px_0_rgb(14_27_53/0.08)] backdrop-blur-md"
        }`}
      >
        <nav aria-label="Principal" className="container-lux flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" className={`-my-2 shrink-0 rounded-md py-2 ${light ? "on-dark" : ""}`}>
            <Wordmark tone={light ? "light" : "dark"} size="sm" />
            <span className="sr-only">, página inicial</span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active = item.href === "/colecao/" && pathname?.startsWith("/colecao");
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-3.5 py-2 text-[0.95rem] transition-colors ${light ? "on-dark hover:bg-branco/10" : "hover:bg-noite/5"} ${active ? "underline decoration-champanhe decoration-2 underline-offset-8" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1.5">
            <Link
              href="/colecao/?favoritos=1"
              className={`btn btn-ghost relative size-11 rounded-full p-0 ${light ? "on-dark" : ""}`}
              aria-label={ready && favorites.length ? `Favoritos (${favorites.length})` : "Favoritos"}
            >
              <Heart aria-hidden className="size-5" />
              {ready && favorites.length ? (
                <span aria-hidden className="absolute right-1 top-1 grid min-w-5 place-items-center rounded-full bg-champanhe px-1 text-[0.7rem] font-semibold leading-5 text-noite">
                  {favorites.length}
                </span>
              ) : null}
            </Link>
            <WhatsAppButton
              message={generalMessage()}
              context="header"
              className={`btn hidden min-h-11 px-5 text-sm md:inline-flex ${light ? "btn-light on-dark" : "btn-primary"}`}
            >
              Falar com a equipe
            </WhatsAppButton>
            <button
              ref={menuButton}
              type="button"
              className={`btn btn-ghost size-11 rounded-full p-0 lg:hidden ${light ? "on-dark" : ""}`}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            >
              {menuOpen ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Menu mobile */}
      <div
        id="menu-mobile"
        hidden={!menuOpen}
        className="on-dark fixed inset-x-0 bottom-0 top-[calc(var(--header-h)+var(--demo-bar-h))] overflow-y-auto bg-noite text-branco lg:hidden"
      >
        <div className="container-lux flex min-h-full flex-col justify-between gap-10 py-10 pb-safe">
          <ul className="space-y-1">
            {NAV.map((item, i) => (
              <li key={item.href} className="animate-fade-up" style={{ animationDelay: `${60 + i * 45}ms` }}>
                <Link
                  ref={i === 0 ? firstLink : undefined}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 font-display text-[2.1rem] leading-tight"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="space-y-4 border-t border-branco/15 pt-6 text-branco/80">
            <p className="text-sm">{business.address.venue}, {business.address.district}, {business.address.city}</p>
            <WhatsAppButton message={generalMessage()} context="menu-mobile" className="btn btn-light w-full">
              Falar com a equipe
            </WhatsAppButton>
            <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="link-lux block text-sm">
              Instagram {business.instagram.handle}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

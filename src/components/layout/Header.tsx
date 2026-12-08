"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Heart, Menu, Search, X } from "lucide-react";
import { Wordmark } from "./Wordmark";
import { DemoBar } from "./DemoBar";
import { CollectionMenu, SHOP_LINKS } from "./CollectionMenu";
import { SiteSearch } from "./SiteSearch";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { useFavorites } from "@/components/providers/AppProviders";
import { business, site } from "@/data/business";
import { brands } from "@/data/brands";
import { generalMessage } from "@/lib/whatsapp";

/** Seções da home ligadas ao menu (o item da seção visível fica marcado). */
const SECTIONS = [
  { id: "grifes", label: "Grifes" },
  { id: "estilo", label: "Seu estilo" },
  { id: "showroom", label: "Experimente" },
  ...(site.features.tryOnInNavigation ? [{ id: "provador", label: "Provador" }] : []),
  { id: "sobre", label: "A loja" },
  { id: "visita", label: "Visite" },
];

/** Qual seção da home cruza a linha de leitura (40% da altura da tela). */
function useCurrentSection(enabled: boolean) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrent(null);
      return;
    }
    const ids = ["grifes", "colecao", "editorial", "showroom", "estilo", "sobre", "visita"];
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      const hit = ids.find((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r ? r.top <= line && r.bottom > line : false;
      });
      setCurrent(hit ?? null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled]);
  return current;
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [darkBehind, setDarkBehind] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileCollection, setMobileCollection] = useState(false);
  const { favorites, ready } = useFavorites();
  const menuButton = useRef<HTMLButtonElement>(null);
  const megaButton = useRef<HTMLButtonElement>(null);
  const megaWrap = useRef<HTMLDivElement>(null);
  const firstMobile = useRef<HTMLButtonElement>(null);
  const firstMegaLink = useRef<HTMLAnchorElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const current = useCurrentSection(isHome);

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

  // Fecha os menus ao trocar de página
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setMegaOpen(false);
    setMenuOpen(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [pathname]);

  // Atalho de teclado: "/" abre a busca
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    document.documentElement.style.overflow = "hidden";
    firstMobile.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  // Painel "Coleção": Esc devolve o foco ao botão; clique fora fecha
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        megaButton.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (megaWrap.current && !megaWrap.current.contains(e.target as Node)) setMegaOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [megaOpen]);

  // No desktop o painel também abre ao passar o mouse (com pequeno atraso para não piscar)
  const openOnHover = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setMegaOpen(true), 120);
  };
  const closeOnLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setMegaOpen(false), 220);
  };

  const transparent = isHome && !menuOpen && !megaOpen && (!scrolled || darkBehind);
  const light = transparent;
  const onCollection = pathname?.startsWith("/colecao") || pathname?.startsWith("/produto");
  const linkBase = `rounded-full px-3.5 py-2 text-[0.95rem] transition-colors ${light ? "on-dark hover:bg-branco/10" : "hover:bg-noite/5"}`;
  const activeMark = "underline decoration-champanhe decoration-2 underline-offset-8";

  return (
    <header className="fixed inset-x-0 top-0 z-[60]">
      <DemoBar />
      <div
        ref={megaWrap}
        onPointerLeave={closeOnLeave}
        onPointerEnter={() => clearTimeout(hoverTimer.current)}
        className={`transition-[background-color,box-shadow,color] duration-500 ${
          transparent ? `text-branco ${scrolled ? "bg-noite/55 backdrop-blur-md" : "bg-transparent"}` : "bg-marfim/95 text-noite shadow-[0_1px_0_rgb(14_27_53/0.08)] backdrop-blur-md"
        }`}
      >
        <nav aria-label="Principal" className="container-lux flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" className={`-my-2 shrink-0 rounded-md py-2 ${light ? "on-dark" : ""}`}>
            <Wordmark tone={light ? "light" : "dark"} size="sm" />
            <span className="sr-only">, página inicial</span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            <li onPointerEnter={openOnHover}>
              <button
                ref={megaButton}
                type="button"
                aria-expanded={megaOpen}
                aria-controls="menu-colecao"
                onClick={() => {
                  const next = !megaOpen;
                  setMegaOpen(next);
                  if (next) setTimeout(() => firstMegaLink.current?.focus(), 40);
                }}
                className={`${linkBase} inline-flex items-center gap-1 ${onCollection ? activeMark : ""}`}
              >
                Coleção
                <ChevronDown aria-hidden className={`size-4 transition-transform duration-300 ${megaOpen ? "rotate-180" : ""}`} />
              </button>
            </li>
            {SECTIONS.map((s) => {
              const here = isHome && current === s.id;
              return (
                <li key={s.id}>
                  <Link href={`/#${s.id}`} aria-current={here ? "location" : undefined} className={`${linkBase} ${here ? activeMark : ""}`}>
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`btn btn-ghost size-11 rounded-full p-0 ${light ? "on-dark" : ""}`}
              aria-label="Buscar na coleção"
              aria-haspopup="dialog"
              title="Buscar (atalho: /)"
            >
              <Search aria-hidden className="size-5" />
            </button>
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
              className={`btn ml-1 hidden min-h-11 px-5 text-sm md:inline-flex ${light ? "btn-light on-dark" : "btn-primary"}`}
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

        {/* Painel "Coleção" (desktop) */}
        <div
          id="menu-colecao"
          hidden={!megaOpen}
          className="hidden border-t border-linha bg-marfim text-noite shadow-[0_24px_40px_-24px_rgb(14_27_53/0.35)] lg:[&:not([hidden])]:block"
        >
          <CollectionMenu onNavigate={() => setMegaOpen(false)} firstRef={firstMegaLink} />
        </div>
      </div>

      {/* Menu mobile */}
      <div
        id="menu-mobile"
        hidden={!menuOpen}
        className="on-dark fixed inset-x-0 bottom-0 top-[calc(var(--header-h)+var(--demo-bar-h))] overflow-y-auto bg-noite text-branco lg:hidden"
      >
        <div className="container-lux flex min-h-full flex-col justify-between gap-10 py-8 pb-safe">
          <div>
            <button
              ref={firstMobile}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-full bg-branco/10 px-5 text-left text-branco/80"
            >
              <Search aria-hidden className="size-5" />
              Buscar marca, modelo ou formato
            </button>

            <ul className="mt-6 space-y-1">
              <li>
                <button
                  type="button"
                  aria-expanded={mobileCollection}
                  aria-controls="menu-mobile-colecao"
                  onClick={() => setMobileCollection((v) => !v)}
                  className="flex w-full items-center justify-between py-2.5 text-left font-display text-[2.1rem] leading-tight"
                >
                  Coleção
                  <ChevronDown aria-hidden className={`size-6 transition-transform ${mobileCollection ? "rotate-180" : ""}`} />
                </button>
                <div id="menu-mobile-colecao" hidden={!mobileCollection} className="pb-4">
                  <ul className="grid grid-cols-2 gap-2">
                    {SHOP_LINKS.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={() => setMenuOpen(false)} className="flex min-h-12 items-center rounded-xl bg-branco/10 px-4 text-[0.95rem]">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-sm text-branco/60">Grifes</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {brands.map((b) => (
                      <li key={b.slug}>
                        <Link href={`/colecao/?marca=${b.slug}`} onClick={() => setMenuOpen(false)} className="chip border-branco/25 bg-transparent text-branco">
                          {b.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
              {SECTIONS.map((s, i) => (
                <li key={s.id} className="animate-fade-up" style={{ animationDelay: `${60 + i * 45}ms` }}>
                  <Link
                    href={`/#${s.id}`}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isHome && current === s.id ? "location" : undefined}
                    className="block py-2.5 font-display text-[2.1rem] leading-tight aria-[current=location]:text-champanhe-claro"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4 border-t border-branco/15 pt-6 text-branco/80">
            <p className="text-sm">
              {business.address.venue}, {business.address.district}, {business.address.city}
            </p>
            <WhatsAppButton message={generalMessage()} context="menu-mobile" className="btn btn-light w-full">
              Falar com a equipe
            </WhatsAppButton>
            <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="link-lux block text-sm">
              Instagram {business.instagram.handle}
            </a>
          </div>
        </div>
      </div>

      <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import { getProduct } from "@/data/products";
import { brandName } from "@/data/brands";
import { asset } from "@/lib/paths";
import { track } from "@/lib/analytics";
import type { AnchorKey } from "@/components/three/StoryScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const StoryScene = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

const HERO_PRODUCT = getProduct("ralph-lauren-gatinho-acetato")!;
const TEASER = ["ray-ban-quadrado-acetato", "mormaii-retangular-esportivo", "vogue-oval-translucido"].map((s) => getProduct(s)!).filter(Boolean);

/**
 * Anotações da cena 2. Os rótulos ficam em colunas fixas (slot = posição em
 * fração da tela); um fio liga cada rótulo ao ponto correspondente da armação.
 */
const NOTES: { key: AnchorKey; title: string; text: string; side: "left" | "right"; slot: { x: number; y: number }; mobile: { x: number; y: number } | null }[] = [
  { key: "finish", title: "Acabamento", text: "Cor, brilho e textura do material.", side: "right", slot: { x: 0.74, y: 0.3 }, mobile: { x: 0.6, y: 0.36 } },
  { key: "temple", title: "Hastes", text: "Levam o desenho da frente até a orelha.", side: "right", slot: { x: 0.74, y: 0.45 }, mobile: null },
  { key: "lens", title: "Lentes", text: "A escolha certa depende da sua receita e do seu uso.", side: "right", slot: { x: 0.74, y: 0.6 }, mobile: { x: 0.56, y: 0.7 } },
  { key: "bridge", title: "Ponte", text: "Define como a armação assenta no nariz.", side: "left", slot: { x: 0.07, y: 0.58 }, mobile: { x: 0.06, y: 0.74 } },
  { key: "silhouette", title: "Silhueta", text: "O formato que muda a expressão do rosto.", side: "left", slot: { x: 0.07, y: 0.74 }, mobile: null },
];
const LABEL_W = 216;

const SCENES = ["Primeiro olhar", "Desenho", "Transformação", "Coleção"];

export function StoryStage() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const pins = useRef<Partial<Record<AnchorKey, HTMLElement | null>>>({});
  const lines = useRef<Partial<Record<AnchorKey, SVGLineElement | null>>>({});

  const onProject = (key: AnchorKey, x: number, y: number, visible: boolean, w: number, h: number) => {
    const note = NOTES.find((n) => n.key === key)!;
    const slot = w < 768 ? note.mobile : note.slot;
    const pin = pins.current[key];
    const line = lines.current[key];
    const show = visible && !!slot;
    if (pin) {
      pin.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      pin.style.opacity = show ? "1" : "0";
    }
    if (line && slot) {
      const lx = note.side === "right" ? slot.x * w - 10 : slot.x * w + Math.min(LABEL_W, w * 0.4) + 10;
      const ly = slot.y * h + 9;
      line.setAttribute("x1", x.toFixed(1));
      line.setAttribute("y1", y.toFixed(1));
      line.setAttribute("x2", lx.toFixed(1));
      line.setAttribute("y2", ly.toFixed(1));
    }
    if (line) line.style.opacity = show ? "1" : "0";
  };
  const [full, setFull] = useState(false);
  const [inView, setInView] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);
  const [scene, setScene] = useState(-1);

  useEffect(() => {
    const decide = () => setFull(document.documentElement.dataset.experience === "full" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    decide();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", decide);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      mq.removeEventListener("change", decide);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (!full) return;
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: q("[data-track]")[0], start: "top top", end: "bottom bottom", scrub: 0.7 },
      });
      tl.eventCallback("onUpdate", () => {
        const p = tl.progress();
        progress.current = p;
        // Avisa o cabeçalho se o fundo atrás dele é escuro ou claro
        const tone = p < 0.585 ? "dark" : "light";
        if (document.documentElement.dataset.heroTone !== tone) {
          document.documentElement.dataset.heroTone = tone;
          window.dispatchEvent(new Event("oj:hero-tone"));
        }
        const s = p < 0.12 ? -1 : p < 0.34 ? 0 : p < 0.56 ? 1 : p < 0.8 ? 2 : 3;
        setScene((prev) => (prev === s ? prev : s));
      });
      tl.to(q("[data-hero-copy]"), { autoAlpha: 0, y: -48, duration: 0.07 }, 0.05)
        .to(q("[data-cue]"), { autoAlpha: 0, duration: 0.03 }, 0.01)
        .fromTo(q("[data-scene='1']"), { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.15)
        .to(q("[data-scene='1']"), { autoAlpha: 0, y: -36, duration: 0.05 }, 0.3)
        .fromTo(q("[data-scene='2']"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.38)
        .to(q("[data-scene='2']"), { autoAlpha: 0, duration: 0.04 }, 0.54)
        .fromTo(q("[data-day]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 0.56)
        .fromTo(q("[data-scene='3']"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.6)
        .fromTo(q("[data-scene3-photo]"), { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", duration: 0.09, ease: "power2.out" }, 0.6)
        .fromTo(q("[data-scene3-copy]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.64)
        .to(q("[data-scene='3']"), { autoAlpha: 0, y: -40, duration: 0.05 }, 0.78)
        .fromTo(q("[data-scene='4']"), { autoAlpha: 0, y: 56 }, { autoAlpha: 1, y: 0, duration: 0.07 }, 0.84)
        .fromTo(q("[data-teaser]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.015, duration: 0.05 }, 0.87)
        .to({}, { duration: 0.001 }, 0.999);
      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
        delete document.documentElement.dataset.heroTone;
      };
    },
    { scope: root, dependencies: [full] },
  );

  const goToScene = (i: number) => {
    const track = root.current?.querySelector<HTMLElement>("[data-track]");
    if (!track) return;
    const stops = [0.24, 0.46, 0.7, 0.95];
    const top = track.offsetTop + (track.offsetHeight - window.innerHeight) * stops[i]!;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section ref={root} id="inicio" aria-label="Apresentação" className="on-dark relative bg-noite text-branco">
      <div data-track className="relative h-[540svh] lite:h-auto">
        <div className="sticky top-0 h-svh overflow-hidden lite:static lite:h-auto lite:overflow-visible">
          {/* Fundo: estúdio noturno que vira luz do dia */}
          <div aria-hidden className="absolute inset-0 animate-[fade-up_1.2s_var(--ease-lux)_both] bg-[radial-gradient(120%_80%_at_70%_40%,#1d3c78_0%,#142546_38%,#0e1b35_72%)] lite:hidden" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-noite/50 to-transparent lite:hidden" />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_70%_at_30%_45%,#f6efe4_0%,#e7ddcf_55%,#d8cab6_100%)] opacity-0 lite:hidden" data-day />

          {full ? (
            <div className={`absolute inset-0 transition-opacity duration-1000 ${canvasReady ? "opacity-100" : "opacity-0"}`}>
              <StoryScene product={HERO_PRODUCT} progress={progress} pointer={pointer} onProject={onProject} active={inView} onReady={() => setCanvasReady(true)} />
            </div>
          ) : null}

          {/* CENA 0: abertura */}
          <div className="relative z-10 flex h-full items-center [@media(max-aspect-ratio:29/20)]:items-start [@media(max-aspect-ratio:29/20)]:pt-[calc(var(--header-h)+var(--demo-bar-h)+1.75rem)] lite:min-h-svh lite:bg-[radial-gradient(120%_80%_at_70%_40%,#1d3c78_0%,#142546_38%,#0e1b35_72%)] lite:pb-16 lite:pt-32">
            <div className="container-lux grid w-full items-center gap-10 lite:md:grid-cols-[1.1fr_1fr]">
              <div data-hero-copy className="max-w-[56rem] [@media(min-aspect-ratio:29/20)]:pt-[var(--header-h)] lite:pt-0">
                <h1 className="text-[clamp(2.5rem,5.6vw,5.2rem)] leading-[0.98] text-branco lite:text-[clamp(2.5rem,4.8vw,4.4rem)]">
                  <span className="block overflow-hidden pb-[0.08em]">
                    <span className="block animate-[rise_1s_var(--ease-lux)_0.35s_both]">Seu olhar merece</span>
                  </span>
                  <span className="block overflow-hidden pb-[0.08em]">
                    <span className="block animate-[rise_1s_var(--ease-lux)_0.5s_both]">algo extraordinário.</span>
                  </span>
                </h1>
                <p className="mt-6 max-w-[28rem] animate-[fade-up_0.9s_var(--ease-lux)_0.85s_both] text-[1.0625rem] leading-relaxed text-branco/80 md:text-lg">
                  Descubra uma nova forma de explorar armações que combinam com a sua personalidade.
                </p>
                <div className="mt-9 flex flex-wrap gap-3">
                  <Link href="/colecao/" className="btn btn-light animate-[fade-up_0.8s_var(--ease-lux)_1.15s_both]" onClick={() => track("cta_click", { cta: "hero-colecao" })}>
                    Explorar coleção
                  </Link>
                  <Link href="/#estilo" className="btn btn-outline animate-[fade-up_0.8s_var(--ease-lux)_1.28s_both] text-branco" onClick={() => track("cta_click", { cta: "hero-estilo" })}>
                    Encontrar meu estilo
                  </Link>
                </div>
              </div>
              {/* Imagem estática na experiência leve */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/editorial/hero.webp")} alt="Armação gatinho em acetato tartaruga, imagem ilustrativa" width={1800} height={1200} className="hidden w-full lite:block" fetchPriority="high" />
            </div>
          </div>

          <button
            type="button"
            data-cue
            onClick={() => goToScene(0)}
            className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-10 flex -translate-x-1/2 animate-[fade-up_0.8s_var(--ease-lux)_1.6s_both] flex-col items-center gap-2 text-xs text-branco/75 max-md:hidden lite:hidden"
          >
            Role para descobrir
            <ArrowDown aria-hidden className="size-4 animate-bounce" />
          </button>

          {/* CENA 1 */}
          <div data-scene="1" className="pointer-events-none absolute inset-x-0 top-[16%] z-10 opacity-0 lite:pointer-events-auto lite:static lite:bg-noite lite:py-24 lite:opacity-100">
            <div className="container-lux text-center">
              <p className="mx-auto max-w-[16ch] font-display text-[clamp(2.4rem,6vw,5rem)] leading-[1.02] text-branco">Cada detalhe faz a diferença.</p>
            </div>
          </div>

          {/* CENA 2: anotações editoriais presas à armação 3D */}
          <div data-scene="2" className="pointer-events-none absolute inset-0 z-10 opacity-0 lite:pointer-events-auto lite:static lite:bg-noite lite:pb-24 lite:opacity-100">
            <div className="container-lux absolute left-0 right-0 top-[calc(var(--header-h)+var(--demo-bar-h)+1.5rem)] lite:static">
              <h2 className="max-w-[12ch] text-[clamp(2rem,4.2vw,3.4rem)] text-branco">Desenhado em cada linha.</h2>
              <p className="mt-3 max-w-xs text-sm text-branco/70">Anotações sobre o modelo demonstrativo, sem especificações técnicas.</p>
            </div>
            <div className="lite:container-lux lite:mt-10 lite:grid lite:gap-8 lite:md:grid-cols-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/editorial/detalhe.webp")} alt="Detalhe da dobradiça e da haste de uma armação em acetato tartaruga" className="hidden w-full rounded-3xl bg-noite-2 lite:block" loading="lazy" width={1400} height={1400} />
              {/* Fios e pontos (só na experiência completa) */}
              <svg aria-hidden className="absolute inset-0 size-full lite:hidden">
                {NOTES.map((n) => (
                  <line
                    key={n.key}
                    ref={(el) => {
                      lines.current[n.key] = el;
                    }}
                    stroke="#c6a87e"
                    strokeOpacity="0.7"
                    strokeWidth="1"
                    style={{ opacity: 0 }}
                  />
                ))}
              </svg>
              {NOTES.map((n) => (
                <span
                  key={n.key}
                  aria-hidden
                  ref={(el) => {
                    pins.current[n.key] = el;
                  }}
                  className="absolute left-0 top-0 -ml-[5px] -mt-[5px] block size-2.5 rounded-full bg-champanhe opacity-0 ring-4 ring-champanhe/25 lite:hidden"
                />
              ))}
              <ul className="lite:space-y-5 lite:self-center">
                {NOTES.map((n) => (
                  <li
                    key={n.key}
                    style={{ ["--x" as string]: `${n.slot.x * 100}%`, ["--y" as string]: `${n.slot.y * 100}%`, ["--mx" as string]: `${(n.mobile?.x ?? 0) * 100}%`, ["--my" as string]: `${(n.mobile?.y ?? 0) * 100}%` }}
                    className={`absolute left-[var(--x)] top-[var(--y)] w-[13.5rem] border-t border-champanhe/70 pt-2 max-md:left-[var(--mx)] max-md:top-[var(--my)] max-md:w-auto ${n.mobile ? "" : "max-md:hidden"} ${n.side === "left" ? "text-left" : ""} lite:static lite:block lite:w-auto lite:border-0 lite:pt-0`}
                  >
                    <span className="block font-sans text-sm font-semibold text-champanhe-claro">{n.title}</span>
                    <span className="mt-0.5 block text-[0.85rem] leading-snug text-branco/80 max-md:hidden lite:max-md:block">{n.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* CENA 3: do estúdio para o mundo real */}
          <div data-scene="3" className="absolute inset-0 z-10 opacity-0 lite:static lite:bg-areia lite:py-24 lite:opacity-100">
            <div className="container-lux grid h-full items-center gap-8 md:grid-cols-2 lite:h-auto">
              <div className="hidden md:block lite:hidden" />
              <div className="flex flex-col items-center pt-[31svh] md:pt-[calc(var(--header-h)+var(--demo-bar-h))] lite:pt-0">
                <div data-scene3-photo className="aspect-square w-[min(54vw,25rem)] overflow-hidden rounded-full bg-[radial-gradient(70%_70%_at_35%_30%,#fbf6ee_0%,#e7ddcf_60%,#cdb99e_100%)] shadow-[0_30px_80px_-40px_rgba(58,36,16,0.55)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset("/editorial/still-areia-vermelha.webp")} alt="Armação redonda vinho com lente rosé degradê, à luz do dia" className="size-full object-contain p-[6%]" loading="lazy" width={1600} height={1600} />
                </div>
                <div data-scene3-copy className="mt-8 max-w-[28rem] text-center text-noite">
                  <h2 className="text-[clamp(2rem,3.8vw,3.1rem)]">Do estúdio para a sua rotina.</h2>
                  <p className="mx-auto mt-3 max-w-sm text-[0.95rem] text-cinza">Armações que acompanham quem você é, no trabalho, na praia e à noite.</p>
                </div>
              </div>
            </div>
          </div>

          {/* CENA 4: vitrine */}
          <div data-scene="4" className="absolute inset-x-0 bottom-0 z-10 pb-[max(2rem,env(safe-area-inset-bottom))] opacity-0 lite:static lite:bg-marfim lite:py-20 lite:opacity-100">
            <div className="container-lux text-noite">
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
                <h2 className="max-w-[14ch] text-[clamp(2.1rem,4.4vw,3.6rem)]">Descubra sua próxima armação.</h2>
                <Link href="/#colecao" className="btn btn-primary" onClick={() => track("cta_click", { cta: "story-colecao" })}>
                  Ver a coleção
                </Link>
              </div>
              <ul className="mt-8 grid grid-cols-3 gap-3 md:gap-5">
                {TEASER.map((p) => (
                  <li key={p.slug} data-teaser>
                    <Link href={`/produto/${p.slug}/`} className="group block rounded-2xl bg-branco/80 p-2 shadow-[var(--shadow-soft)] backdrop-blur transition hover:-translate-y-1 md:p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(p.variants[0]!.images.front)} alt="" className="aspect-[4/3] w-full object-contain" loading="lazy" width={1600} height={1200} />
                      <span className="mt-1 block truncate px-1 text-[0.7rem] font-semibold text-bronze md:text-xs">{brandName(p.brand)}</span>
                      <span className="block truncate px-1 font-display text-base md:text-xl">{p.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Atalho para quem quer ir direto à vitrine */}
          <a
            href="#grifes"
            className={`absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[var(--gutter)] z-20 inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium backdrop-blur transition-opacity md:left-[var(--gutter)] md:right-auto lite:hidden ${
              scene >= 2 ? "bg-noite/10 text-noite hover:bg-noite/15" : "bg-branco/10 text-branco hover:bg-branco/20"
            } ${scene === 3 ? "pointer-events-none opacity-0" : "opacity-100"}`}
            onClick={() => track("cta_click", { cta: "pular-apresentacao" })}
          >
            Pular apresentação
          </a>

          {/* Indicador de cenas (sequência real da narrativa) */}
          <nav aria-label="Cenas da apresentação" className="absolute right-[clamp(1rem,3vw,2.5rem)] top-1/2 z-20 hidden -translate-y-1/2 lg:block lite:hidden">
            <ol className="space-y-3">
              {SCENES.map((label, i) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => goToScene(i)}
                    aria-current={scene === i ? "step" : undefined}
                    className={`group flex items-center gap-3 text-right text-xs transition-colors ${scene >= 2 ? "text-noite/60 aria-[current=step]:text-noite" : "text-branco/55 aria-[current=step]:text-branco"}`}
                  >
                    <span className="w-28 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-[current=step]:opacity-100">{label}</span>
                    <span className="font-display text-sm tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    </section>
  );
}


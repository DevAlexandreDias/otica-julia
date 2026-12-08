"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, RotateCw, Undo2 } from "lucide-react";
import { fullName, getProduct } from "@/data/products";
import { brandName } from "@/data/brands";
import { categoryLabel, materialLabel, shapeLabel } from "@/data/labels";
import { asset } from "@/lib/paths";
import { productMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { Swatches } from "@/components/catalog/Swatches";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import type { ShowroomHandle } from "@/components/three/ShowroomScene";

const ShowroomScene = dynamic(() => import("@/components/three/ShowroomScene"), { ssr: false });

const MODELS = ["ralph-lauren-gatinho-acetato", "ray-ban-aviador-metal", "mormaii-ponte-dupla", "vogue-gatinho-oversized", "ray-ban-redondo-metal"].map((s) => getProduct(s)!);

export function Showroom() {
  const [index, setIndex] = useState(0);
  const product = MODELS[index]!;
  const [variantId, setVariantId] = useState(product.variants[0]!.id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]!;
  const sceneRef = useRef<ShowroomHandle>(null);
  const box = useRef<HTMLDivElement>(null);
  const [mount, setMount] = useState(false);
  const [full, setFull] = useState(false);
  const [view, setView] = useState<"front" | "angle">("front");
  const touched = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFull(document.documentElement.dataset.experience === "full");
    const el = box.current;
    if (!el) return;
    // Carrega a cena 3D só quando a seção se aproxima da tela
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setMount(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const select = (i: number) => {
    setIndex(i);
    setVariantId(MODELS[i]!.variants[0]!.id);
    track("showroom_interact", { action: "model", slug: MODELS[i]!.slug });
  };
  const interact = (action: string) => {
    if (!touched.current) {
      touched.current = true;
      track("showroom_interact", { action });
    }
  };

  const ctrl = "grid size-11 place-items-center rounded-full bg-branco/10 text-branco ring-1 ring-branco/20 backdrop-blur transition hover:bg-branco/20";

  return (
    <section id="showroom" aria-labelledby="showroom-titulo" className="on-dark relative overflow-hidden bg-noite py-section text-branco">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_30%_50%,rgba(42,80,150,0.45),transparent_70%)]" />
      <div className="container-lux relative">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="showroom-titulo" className="text-[clamp(2.6rem,6vw,5rem)] leading-[1]">
            Experimente o design.
          </h2>
          <p className="max-w-sm text-branco/75">Gire, aproxime e troque as cores. Cada armação pode ser vista de todos os ângulos.</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
          <div ref={box} className="relative aspect-[4/3] min-w-0 overflow-hidden rounded-[2rem] bg-[radial-gradient(70%_70%_at_50%_45%,#1d3c78_0%,#142546_55%,#0e1b35_100%)] ring-1 ring-branco/10 max-sm:aspect-square">
            {full && mount ? (
              <ShowroomScene ref={sceneRef} product={product} variant={variant} onInteract={() => interact("drag")} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset(view === "front" ? variant.images.front : variant.images.angle)} alt={`${fullName(product)}, ${variant.name} (imagem ilustrativa)`} className="size-full object-contain p-[8%]" loading="lazy" width={1600} height={1200} />
            )}

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
              {full ? (
                <>
                  <p className="hidden text-xs text-branco/70 sm:block">Arraste para girar</p>
                  <div className="flex gap-2" role="group" aria-label="Controles da visualização 3D">
                    <button type="button" className={ctrl} onClick={() => { sceneRef.current?.rotate(-0.5); interact("rotate"); }} aria-label="Girar para a esquerda">
                      <RotateCcw aria-hidden className="size-[1.1rem]" />
                    </button>
                    <button type="button" className={ctrl} onClick={() => { sceneRef.current?.rotate(0.5); interact("rotate"); }} aria-label="Girar para a direita">
                      <RotateCw aria-hidden className="size-[1.1rem]" />
                    </button>
                    <button type="button" className={ctrl} onClick={() => { sceneRef.current?.zoom(0.82); interact("zoom"); }} aria-label="Aproximar">
                      <Plus aria-hidden className="size-[1.1rem]" />
                    </button>
                    <button type="button" className={ctrl} onClick={() => { sceneRef.current?.zoom(1.2); interact("zoom"); }} aria-label="Afastar">
                      <Minus aria-hidden className="size-[1.1rem]" />
                    </button>
                    <button type="button" className={ctrl} onClick={() => sceneRef.current?.reset()} aria-label="Voltar à posição inicial">
                      <Undo2 aria-hidden className="size-[1.1rem]" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex gap-2" role="group" aria-label="Escolher vista">
                  {(["front", "angle"] as const).map((v) => (
                    <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="chip border-branco/25 bg-transparent text-branco aria-pressed:border-branco aria-pressed:bg-branco aria-pressed:text-noite">
                      {v === "front" ? "Frente" : "Lateral"}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-col">
            <div role="tablist" aria-label="Modelos do showroom" className="-mx-1 flex gap-1 overflow-x-auto pb-2 scrollbar-none">
              {MODELS.map((m, i) => (
                <button
                  key={m.slug}
                  role="tab"
                  type="button"
                  aria-selected={i === index}
                  aria-controls="showroom-detalhes"
                  onClick={() => select(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      const next = (i + (e.key === "ArrowRight" ? 1 : -1) + MODELS.length) % MODELS.length;
                      select(next);
                      (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
                    }
                  }}
                  tabIndex={i === index ? 0 : -1}
                  className="shrink-0 rounded-full px-4 py-2.5 text-sm text-branco/70 transition hover:text-branco aria-selected:bg-branco aria-selected:text-noite"
                >
                  {fullName(m)}
                </button>
              ))}
            </div>

            <div id="showroom-detalhes" role="tabpanel" aria-live="polite" className="mt-6 flex flex-1 flex-col">
              <span className="demo-tag w-fit">Modelo ilustrativo</span>
              <p className="mt-4 font-sans text-sm font-semibold tracking-[0.03em] text-champanhe-claro">{brandName(product.brand)}</p>
              <h3 className="mt-1 text-[2.6rem] leading-tight">{product.name}</h3>
              <p className="mt-1 text-sm text-branco/60">Ref. {product.reference}</p>
              <p className="mt-4 leading-relaxed text-branco/80">{product.description}</p>
              <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-branco/12 py-5 text-sm">
                <div>
                  <dt className="text-branco/55">Indicação</dt>
                  <dd className="mt-0.5">{categoryLabel[product.category].replace("Óculos de ", "")}</dd>
                </div>
                <div>
                  <dt className="text-branco/55">Formato</dt>
                  <dd className="mt-0.5">{shapeLabel[product.shape]}</dd>
                </div>
                <div>
                  <dt className="text-branco/55">Material</dt>
                  <dd className="mt-0.5">{materialLabel[product.material]}</dd>
                </div>
              </dl>
              <Swatches product={product} value={variant.id} onChange={setVariantId} size="lg" showLabel tone="dark" className="mt-6" />
              <div className="mt-auto flex flex-wrap gap-3 pt-8">
                <Link href={`/produto/${product.slug}/?cor=${variant.id}`} className="btn btn-light">
                  Ver detalhes
                </Link>
                <WhatsAppButton message={productMessage(product, variant)} context="showroom" className="btn btn-outline text-branco">
                  Consultar
                </WhatsAppButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

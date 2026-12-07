"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Info } from "lucide-react";
import { fullName, getProduct, getVariant, products } from "@/data/products";
import { brandName } from "@/data/brands";
import { site } from "@/data/business";
import { asset } from "@/lib/paths";
import { productMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { Swatches } from "@/components/catalog/Swatches";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { FaceIllustration } from "./FaceIllustration";

const CameraTryOn = dynamic(() => import("./CameraTryOn").then((m) => m.CameraTryOn), { ssr: false });

export function TryOn() {
  const params = useSearchParams();
  const cameraEnabled = site.features.tryOnCamera || params.get("beta") === "camera";
  const initial = getProduct(params.get("p") ?? "") ?? getProduct("ralph-lauren-gatinho-acetato")!;
  const [slug, setSlug] = useState(initial.slug);
  const product = getProduct(slug)!;
  const [variantId, setVariantId] = useState(getVariant(initial, params.get("cor")).id);
  const variant = getVariant(product, variantId);
  const [mode, setMode] = useState<"ilustrado" | "camera">("ilustrado");
  const [size, setSize] = useState(100);
  const [offsetY, setOffsetY] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    track("tryon_start", { mode: "ilustrado" });
  }, []);

  const choose = (s: string) => {
    setSlug(s);
    setVariantId(getProduct(s)!.variants[0]!.id);
  };

  // Arrastar para posicionar (com alternativa por controles deslizantes)
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const box = stage.current?.getBoundingClientRect();
    if (!d || !box) return;
    setOffsetX(Math.max(-15, Math.min(15, d.ox + ((e.clientX - d.x) / box.width) * 100)));
    setOffsetY(Math.max(-15, Math.min(15, d.oy + ((e.clientY - d.y) / box.height) * 100)));
  };

  return (
    <div className="container-lux pb-24 pt-[calc(var(--header-h)+var(--demo-bar-h)+3rem)]">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2.8rem,6vw,5rem)] leading-none text-noite">Veja como fica em você.</h1>
        <p className="mt-5 text-lg leading-relaxed text-cinza">Escolha um modelo e uma cor e veja a armação sobre um rosto ilustrado.{cameraEnabled ? " Se preferir, teste com a sua câmera." : ""}</p>
      </div>

      <p role="note" className="mt-6 flex max-w-2xl items-start gap-3 rounded-2xl border border-champanhe/50 bg-champanhe/10 p-4 text-sm text-bronze">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
        Simulação aproximada. Ela não mede o ajuste, o tamanho real da armação nem medidas ópticas, e não substitui a prova na loja.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          {cameraEnabled ? (
            <div className="mb-4 flex gap-2" role="group" aria-label="Modo do provador">
              <button type="button" className="chip" aria-pressed={mode === "ilustrado"} onClick={() => setMode("ilustrado")}>
                Rosto ilustrado
              </button>
              <button type="button" className="chip" aria-pressed={mode === "camera"} onClick={() => setMode("camera")}>
                Minha câmera <span className="ml-1 rounded-full bg-champanhe/30 px-1.5 text-[0.7rem]">beta</span>
              </button>
            </div>
          ) : null}

          {mode === "ilustrado" ? (
            <>
              <div ref={stage} className="relative mx-auto aspect-square w-full max-w-xl touch-none select-none">
                <FaceIllustration className="absolute inset-0 size-full rounded-full" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={variant.images.tryOn}
                  src={asset(variant.images.tryOn)}
                  alt={`Armação ${fullName(product)}, ${variant.name}, posicionada sobre o rosto ilustrado`}
                  width={1200}
                  height={460}
                  draggable={false}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={() => (drag.current = null)}
                  className="absolute left-1/2 top-[40.5%] cursor-grab animate-[fade-in_0.35s_ease_both] active:cursor-grabbing"
                  style={{ width: `${46 * (size / 100)}%`, transform: `translate(calc(-50% + ${offsetX}%), calc(-50% + ${offsetY * 2.6}%))` }}
                />
              </div>
              <div className="mx-auto mt-6 grid max-w-xl gap-5 sm:grid-cols-3">
                <label className="text-sm text-cinza">
                  Tamanho
                  <input type="range" min={80} max={120} value={size} onChange={(e) => setSize(Number(e.target.value))} className="mt-2 w-full accent-[#1d3c78]" />
                </label>
                <label className="text-sm text-cinza">
                  Altura
                  <input type="range" min={-15} max={15} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="mt-2 w-full accent-[#1d3c78]" />
                </label>
                <div className="flex items-end">
                  <button
                    type="button"
                    className="btn btn-ghost min-h-11 w-full text-sm text-noite"
                    onClick={() => {
                      setSize(100);
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                  >
                    Centralizar
                  </button>
                </div>
              </div>
              <p className="mx-auto mt-3 max-w-xl text-center text-xs text-cinza">Arraste a armação ou use os controles para ajustar.</p>
            </>
          ) : (
            <CameraTryOn overlaySrc={variant.images.tryOn} productName={fullName(product)} onStop={() => setMode("ilustrado")} />
          )}
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold text-noite">Modelos</h2>
          <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {products.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  aria-pressed={p.slug === slug}
                  onClick={() => choose(p.slug)}
                  className="w-full rounded-2xl bg-branco p-2 text-left ring-1 ring-linha transition hover:ring-mocha aria-pressed:ring-2 aria-pressed:ring-noite"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(p.variants[0]!.images.front)} alt="" className="aspect-[4/3] w-full object-contain" loading="lazy" width={1600} height={1200} />
                  <span className="mt-1 block truncate text-[0.7rem] font-semibold text-bronze">{brandName(p.brand)}</span>
                  <span className="block truncate text-xs text-noite">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-3xl bg-branco p-6 shadow-[var(--shadow-soft)]">
            <span className="demo-tag">Modelo ilustrativo</span>
            <p className="mt-4 font-sans text-sm font-semibold tracking-[0.03em] text-bronze">{brandName(product.brand)}</p>
            <h2 className="mt-1 text-4xl text-noite">{product.name}</h2>
            <p className="mt-2 text-sm text-cinza">{product.description}</p>
            <Swatches product={product} value={variant.id} onChange={setVariantId} size="lg" showLabel className="mt-6" />
            <div className="mt-6 flex flex-col gap-3">
              <WhatsAppButton message={productMessage(product, variant)} context="provador">
                Consultar disponibilidade
              </WhatsAppButton>
              <Link href={`/produto/${product.slug}/?cor=${variant.id}`} className="btn btn-outline text-noite">
                Ver detalhes da armação
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

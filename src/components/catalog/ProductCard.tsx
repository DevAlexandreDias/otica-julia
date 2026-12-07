"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye } from "lucide-react";
import type { Product } from "@/types/catalog";
import { categoryShort, shapeLabel } from "@/data/labels";
import { brandName } from "@/data/brands";
import { fullName } from "@/data/products";
import { asset } from "@/lib/paths";
import { productMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { FavoriteButton } from "./FavoriteButton";
import { Swatches } from "./Swatches";
import { QuickView } from "./QuickView";

interface Props {
  product: Product;
  initialVariant?: string;
  size?: "default" | "wide";
  headingLevel?: "h2" | "h3";
}

export function ProductCard({ product, initialVariant, size = "default", headingLevel = "h3" }: Props) {
  const [variantId, setVariantId] = useState(initialVariant ?? product.variants[0]!.id);
  const [quick, setQuick] = useState(false);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]!;
  const href = `/produto/${product.slug}/${variant.id !== product.variants[0]!.id ? `?cor=${variant.id}` : ""}`;
  const H = headingLevel;

  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative overflow-hidden rounded-[1.75rem] bg-[radial-gradient(90%_80%_at_50%_35%,#fffdf9_0%,#efe7db_70%,#e7ddcf_100%)] ${size === "wide" ? "aspect-[4/3] md:aspect-[16/9]" : "aspect-[4/3]"}`}>
        <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0" onClick={() => track("product_view", { slug: product.slug, from: "card-image" })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(variant.images.front)}
            alt=""
            width={1600}
            height={1200}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-contain p-[6%] transition-[opacity,transform] duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.04] group-hover:opacity-0"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(variant.images.angle)}
            alt=""
            width={1600}
            height={1200}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full scale-[0.98] object-contain p-[6%] opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-lux)] group-hover:scale-100 group-hover:opacity-100"
          />
        </Link>
        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-1.5">
          {product.isNew ? <span className="rounded-full bg-noite px-2.5 py-1 text-xs font-medium text-branco">Novidade</span> : null}
          {product.demo ? <span className="demo-tag">Ilustrativo</span> : null}
        </div>
        <FavoriteButton slug={product.slug} name={fullName(product)} className="absolute right-3 top-3" />
        <button
          type="button"
          onClick={() => {
            setQuick(true);
            track("quick_view", { slug: product.slug });
          }}
          className="absolute bottom-3 right-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-branco/90 px-3.5 text-sm text-noite shadow-[var(--shadow-soft)] backdrop-blur transition hover:bg-branco md:translate-y-2 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100"
          aria-haspopup="dialog"
        >
          <Eye aria-hidden className="size-4" />
          <span>
            Visualização rápida<span className="sr-only"> de {fullName(product)}</span>
          </span>
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col px-1">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <H className="leading-tight text-noite">
              <Link href={href} className="group/title rounded-sm" onClick={() => track("product_view", { slug: product.slug, from: "card-title" })}>
                <span className="block font-sans text-[0.82rem] font-semibold tracking-[0.03em] text-bronze">{brandName(product.brand)}</span>{" "}
                <span className="mt-0.5 block font-display text-[1.6rem] group-hover/title:underline group-hover/title:decoration-1 group-hover/title:underline-offset-4">{product.name}</span>
              </Link>
            </H>
            <p className="mt-1 text-sm text-cinza">
              {categoryShort[product.category]}, {shapeLabel[product.shape].toLowerCase()}
              <span className="mx-2 text-linha" aria-hidden>
                |
              </span>
              <span className="sr-only">Referência </span>
              {product.reference}
            </p>
          </div>
        </div>
        <Swatches product={product} value={variant.id} onChange={setVariantId} size="sm" className="mt-3" />
        <p className="sr-only" aria-live="polite">
          Cor selecionada: {variant.name}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link href={href} className="btn btn-outline min-h-11 px-4 text-sm text-noite">
            Ver detalhes<span className="sr-only"> de {fullName(product)}</span>
          </Link>
          <WhatsAppButton message={productMessage(product, variant)} context="card" className="btn btn-ghost min-h-11 px-3 text-sm text-marinho">
            Consultar pelo WhatsApp<span className="sr-only"> sobre {fullName(product)}</span>
          </WhatsAppButton>
        </div>
      </div>

      <QuickView product={product} variantId={variant.id} onVariant={setVariantId} open={quick} onClose={() => setQuick(false)} />
    </article>
  );
}

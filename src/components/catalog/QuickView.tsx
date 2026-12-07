"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/types/catalog";
import { Dialog } from "@/components/ui/Dialog";
import { asset } from "@/lib/paths";
import { categoryLabel, materialLabel, shapeLabel } from "@/data/labels";
import { brandName } from "@/data/brands";
import { fullName } from "@/data/products";
import { productMessage } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { FavoriteButton } from "./FavoriteButton";
import { Swatches } from "./Swatches";

interface Props {
  product: Product;
  variantId: string;
  onVariant: (id: string) => void;
  open: boolean;
  onClose: () => void;
}

export function QuickView({ product, variantId, onVariant, open, onClose }: Props) {
  const [view, setView] = useState<"front" | "angle">("front");
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]!;
  return (
    <Dialog open={open} onClose={onClose} title={fullName(product)} hideTitle description={`Visualização rápida de ${fullName(product)}`}>
      {open ? (
        <div className="grid gap-6 p-4 sm:p-6 md:grid-cols-[1.25fr_1fr] md:gap-10">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[radial-gradient(90%_80%_at_50%_35%,#fffdf9_0%,#efe7db_70%,#e7ddcf_100%)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset(view === "front" ? variant.images.front : variant.images.angle)}
                alt={`${fullName(product)}, ${variant.name}, vista ${view === "front" ? "frontal" : "lateral"} (imagem ilustrativa)`}
                className="size-full object-contain p-[5%]"
                width={1600}
                height={1200}
              />
            </div>
            <div className="mt-3 flex gap-2" role="group" aria-label="Escolher vista">
              {(["front", "angle"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="chip">
                  {v === "front" ? "Frente" : "Lateral"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col pb-2 md:pt-6">
            {product.demo ? <span className="demo-tag w-fit">Imagem ilustrativa</span> : null}
            <p className="mt-4 font-sans text-sm font-semibold tracking-[0.03em] text-bronze">{brandName(product.brand)}</p>
            <h3 className="mt-1 text-[2.4rem] text-noite">{product.name}</h3>
            <p className="mt-1 text-sm text-cinza">Ref. {product.reference}</p>
            <p className="mt-4 text-[0.98rem] leading-relaxed">{product.description}</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-cinza">Indicação</dt>
                <dd className="font-medium text-noite">{categoryLabel[product.category]}</dd>
              </div>
              <div>
                <dt className="text-cinza">Formato</dt>
                <dd className="font-medium text-noite">{shapeLabel[product.shape]}</dd>
              </div>
              <div>
                <dt className="text-cinza">Material</dt>
                <dd className="font-medium text-noite">{materialLabel[product.material]}</dd>
              </div>
              <div>
                <dt className="text-cinza">Valor</dt>
                <dd className="font-medium text-noite">Consulte a equipe</dd>
              </div>
            </dl>
            <Swatches product={product} value={variant.id} onChange={onVariant} size="lg" showLabel className="mt-6" />
            <div className="mt-7 flex flex-col gap-3">
              <WhatsAppButton message={productMessage(product, variant)} context="quick-view" className="btn btn-primary">
                Consultar disponibilidade no WhatsApp
              </WhatsAppButton>
              <div className="flex gap-3">
                <Link href={`/produto/${product.slug}/?cor=${variant.id}`} className="btn btn-outline flex-1 text-noite">
                  Ver página completa
                </Link>
                <FavoriteButton slug={product.slug} name={fullName(product)} className="shadow-none ring-1 ring-linha" />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

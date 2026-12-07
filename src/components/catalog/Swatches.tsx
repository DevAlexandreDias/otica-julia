"use client";

import { useId } from "react";
import type { Product } from "@/types/catalog";
import { track } from "@/lib/analytics";

interface Props {
  product: Product;
  value: string;
  onChange: (id: string) => void;
  size?: "sm" | "lg";
  className?: string;
  showLabel?: boolean;
  tone?: "light" | "dark";
}

/** Seletor de cor (grupo de rádio nativo: setas do teclado funcionam). */
export function Swatches({ product, value, onChange, size = "sm", className = "", showLabel = false, tone = "light" }: Props) {
  const name = useId();
  const current = product.variants.find((v) => v.id === value);
  if (product.variants.length < 2 && !showLabel) return null;
  return (
    <fieldset className={className}>
      <legend className={showLabel ? `mb-3 text-sm ${tone === "dark" ? "text-branco/70" : "text-cinza"}` : "sr-only"}>
        {showLabel ? (
          <>
            Cor: <span className={`font-medium ${tone === "dark" ? "text-branco" : "text-noite"}`}>{current?.name}</span>
          </>
        ) : (
          `Cores de ${product.name}`
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {product.variants.map((v) => (
          <label key={v.id} className="relative cursor-pointer" title={v.name}>
            <input
              type="radio"
              name={name}
              value={v.id}
              checked={v.id === value}
              onChange={() => {
                onChange(v.id);
                track("variant_select", { slug: product.slug, variant: v.id });
              }}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={`block rounded-full ring-1 ring-offset-2 transition peer-checked:ring-2 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 ${
                tone === "dark"
                  ? "ring-branco/25 ring-offset-noite peer-checked:ring-branco peer-focus-visible:outline-champanhe-claro"
                  : "ring-noite/15 ring-offset-branco peer-checked:ring-noite peer-focus-visible:outline-marinho-2"
              } ${size === "lg" ? "size-9" : "size-6"}`}
              style={{
                background: v.swatchAccent ? `linear-gradient(135deg, ${v.swatch} 0 50%, ${v.swatchAccent} 50% 100%)` : v.swatch,
              }}
            />
            <span className="sr-only">{v.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

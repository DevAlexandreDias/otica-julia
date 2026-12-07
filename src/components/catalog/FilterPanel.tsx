"use client";

import type { CatalogFilters } from "@/lib/catalog";
import { availableOptions } from "@/lib/catalog";
import { products } from "@/data/products";
import { audienceLabel, categoryLabel, colorFamilyLabel, colorFamilySwatch, materialLabel, shapeLabel } from "@/data/labels";
import { formatBRL } from "@/lib/text";
import { brandName } from "@/data/brands";
import { ShapeIcon } from "@/components/style-quiz/ShapeIcon";

type ListKey = "marca" | "categoria" | "publico" | "formato" | "material" | "cor";

interface Props {
  filters: CatalogFilters;
  onChange: (next: CatalogFilters) => void;
  idPrefix: string;
}

const opts = availableOptions(products);
const prices = products.map((p) => p.price).filter((p): p is number => typeof p === "number");

export function FilterPanel({ filters, onChange, idPrefix }: Props) {
  const toggle = <K extends ListKey>(key: K, value: CatalogFilters[K][number]) => {
    const list = filters[key] as string[];
    const next = list.includes(value as string) ? list.filter((v) => v !== value) : [...list, value as string];
    onChange({ ...filters, [key]: next });
  };

  const checkChip =
    "chip cursor-pointer has-[:checked]:border-noite has-[:checked]:bg-noite has-[:checked]:text-branco has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-marinho-2";

  const group = (title: string, children: React.ReactNode) => (
    <fieldset className="border-t border-linha py-6 first:border-t-0 first:pt-0">
      <legend className="float-left mb-4 w-full font-sans text-sm font-semibold text-noite">{title}</legend>
      <div className="clear-left flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );

  return (
    <div>
      {group(
        "Marca",
        opts.marca.map((m) => (
          <label key={m} className={checkChip}>
            <input type="checkbox" className="sr-only" checked={filters.marca.includes(m)} onChange={() => toggle("marca", m)} />
            {brandName(m)}
          </label>
        )),
      )}
      {group(
        "Categoria",
        opts.categoria.map((c) => (
          <label key={c} className={checkChip}>
            <input type="checkbox" className="sr-only" checked={filters.categoria.includes(c)} onChange={() => toggle("categoria", c)} />
            {categoryLabel[c]}
          </label>
        )),
      )}
      {group(
        "Público",
        opts.publico.map((a) => (
          <label key={a} className={checkChip}>
            <input type="checkbox" className="sr-only" checked={filters.publico.includes(a)} onChange={() => toggle("publico", a)} />
            {audienceLabel[a]}
          </label>
        )),
      )}
      {group(
        "Formato",
        opts.formato.map((s) => (
          <label key={s} className={`${checkChip} !rounded-2xl !px-3 !py-2`}>
            <input type="checkbox" className="sr-only" checked={filters.formato.includes(s)} onChange={() => toggle("formato", s)} />
            <ShapeIcon shape={s} className="h-4 w-11" />
            {shapeLabel[s]}
          </label>
        )),
      )}
      {group(
        "Material",
        opts.material.map((m) => (
          <label key={m} className={checkChip}>
            <input type="checkbox" className="sr-only" checked={filters.material.includes(m)} onChange={() => toggle("material", m)} />
            {materialLabel[m]}
          </label>
        )),
      )}
      {group(
        "Cor",
        opts.cor.map((c) => (
          <label key={c} className={checkChip}>
            <input type="checkbox" className="sr-only" checked={filters.cor.includes(c)} onChange={() => toggle("cor", c)} />
            <span aria-hidden className="size-4 rounded-full ring-1 ring-noite/20" style={{ background: colorFamilySwatch[c] }} />
            {colorFamilyLabel[c]}
          </label>
        )),
      )}
      {opts.novidades
        ? group(
            "Destaques",
            <label className={checkChip}>
              <input type="checkbox" className="sr-only" checked={filters.novidades} onChange={() => onChange({ ...filters, novidades: !filters.novidades })} />
              Somente novidades
            </label>,
          )
        : null}
      {opts.preco && prices.length
        ? group(
            "Faixa de preço",
            <div className="grid w-full grid-cols-2 gap-3">
              <label className="text-sm" htmlFor={`${idPrefix}-min`}>
                Mínimo
                <input
                  id={`${idPrefix}-min`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder={formatBRL(Math.min(...prices))}
                  value={filters.precoMin ?? ""}
                  onChange={(e) => onChange({ ...filters, precoMin: e.target.value === "" ? null : Number(e.target.value) })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-linha bg-branco px-3"
                />
              </label>
              <label className="text-sm" htmlFor={`${idPrefix}-max`}>
                Máximo
                <input
                  id={`${idPrefix}-max`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder={formatBRL(Math.max(...prices))}
                  value={filters.precoMax ?? ""}
                  onChange={(e) => onChange({ ...filters, precoMax: e.target.value === "" ? null : Number(e.target.value) })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-linha bg-branco px-3"
                />
              </label>
            </div>,
          )
        : null}
    </div>
  );
}

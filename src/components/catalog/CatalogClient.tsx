"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { products } from "@/data/products";
import { collections } from "@/data/collections";
import { audienceLabel, categoryLabel, colorFamilyLabel, materialLabel, shapeLabel } from "@/data/labels";
import { brandName, getBrand } from "@/data/brands";
import { activeFilterCount, emptyFilters, filterProducts, parseFilters, preferredVariantId, serializeFilters, type CatalogFilters, type SortKey } from "@/lib/catalog";
import { track } from "@/lib/analytics";
import { useFavorites } from "@/components/providers/AppProviders";
import { Dialog } from "@/components/ui/Dialog";
import { ProductCard } from "./ProductCard";
import { FilterPanel } from "./FilterPanel";

const SORT_LABEL: Record<SortKey, string> = {
  destaques: "Destaques",
  novidades: "Novidades primeiro",
  marca: "Marca (A a Z)",
  nome: "Nome (A a Z)",
  "menor-preco": "Menor preço",
  "maior-preco": "Maior preço",
};

export function CatalogClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { favorites, ready } = useFavorites();
  const filters = useMemo(() => parseFilters(new URLSearchParams(params.toString())), [params]);
  const [query, setQuery] = useState(filters.q);
  const [sheet, setSheet] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hasPrices = products.some((p) => typeof p.price === "number");

  const apply = (next: CatalogFilters) => {
    const qs = serializeFilters(next);
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    track("filter_change", { filters: qs || "nenhum" });
  };

  useEffect(() => {
    // Mantém o campo de busca sincronizado com a URL (voltar/avançar do navegador)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(filters.q);
  }, [filters.q]);

  const onSearch = (value: string) => {
    setQuery(value);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      apply({ ...filters, q: value });
      if (value.trim()) track("search", { q: value.trim().slice(0, 40) });
    }, 300);
  };

  const results = filterProducts(products, filters, favorites);
  const count = activeFilterCount(filters);
  const vitrine = collections.find((c) => c.id === filters.vitrine);
  const singleBrand = filters.marca.length === 1 ? getBrand(filters.marca[0]) : undefined;

  const chips: { label: string; remove: CatalogFilters }[] = [
    ...filters.marca.map((m) => ({ label: brandName(m), remove: { ...filters, marca: filters.marca.filter((x) => x !== m) } })),
    ...filters.categoria.map((c) => ({ label: categoryLabel[c], remove: { ...filters, categoria: filters.categoria.filter((x) => x !== c) } })),
    ...filters.publico.map((a) => ({ label: audienceLabel[a], remove: { ...filters, publico: filters.publico.filter((x) => x !== a) } })),
    ...filters.formato.map((s) => ({ label: shapeLabel[s], remove: { ...filters, formato: filters.formato.filter((x) => x !== s) } })),
    ...filters.material.map((m) => ({ label: materialLabel[m], remove: { ...filters, material: filters.material.filter((x) => x !== m) } })),
    ...filters.cor.map((c) => ({ label: colorFamilyLabel[c], remove: { ...filters, cor: filters.cor.filter((x) => x !== c) } })),
    ...(filters.novidades ? [{ label: "Novidades", remove: { ...filters, novidades: false } }] : []),
    ...(vitrine ? [{ label: `Vitrine: ${vitrine.title}`, remove: { ...filters, vitrine: null } }] : []),
    ...(filters.favoritos ? [{ label: "Meus favoritos", remove: { ...filters, favoritos: false } }] : []),
  ];

  const clearAll = () => {
    setQuery("");
    apply({ ...emptyFilters, ordem: filters.ordem });
  };

  return (
    <div className="container-lux pb-24 pt-[calc(var(--header-h)+var(--demo-bar-h)+3rem)]">
      <div className="flex flex-col gap-6 border-b border-linha pb-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[clamp(2.8rem,6vw,5rem)] leading-none text-noite">{filters.favoritos ? "Seus favoritos" : vitrine ? vitrine.title : singleBrand ? singleBrand.name : "Coleção"}</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-cinza">
            {filters.favoritos
              ? "As armações que você salvou ficam guardadas só neste aparelho."
              : vitrine
                ? vitrine.description
                : singleBrand
                  ? `${singleBrand.note}. Modelos da grife na vitrine da Ótica Júlia.`
                  : "Óculos de sol e armações de grau de várias grifes. Filtre por marca, formato, material e cor, ou busque pelo nome."}
          </p>
          <p className="mt-3 text-sm text-cinza">
            <span className="demo-tag mr-2 align-middle">Demonstração</span>
            Imagens e modelos ilustrativos, organizados por grife. Sem preço ou estoque reais.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
          <div className="relative min-w-0 flex-1 lg:w-80">
            <label htmlFor="busca" className="sr-only">
              Buscar por marca, modelo ou referência
            </label>
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cinza" />
            <input
              id="busca"
              type="search"
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Buscar marca ou modelo"
              autoComplete="off"
              className="min-h-12 w-full rounded-full border border-linha bg-branco pl-11 pr-4 text-base outline-none placeholder:text-cinza focus-visible:border-marinho"
            />
          </div>
          <label className="sr-only" htmlFor="ordem">
            Ordenar por
          </label>
          <select
            id="ordem"
            value={filters.ordem}
            onChange={(e) => apply({ ...filters, ordem: e.target.value as SortKey })}
            className="min-h-12 rounded-full border border-linha bg-branco px-4 text-base"
          >
            {(Object.keys(SORT_LABEL) as SortKey[])
              .filter((k) => hasPrices || !k.includes("preco"))
              .map((k) => (
                <option key={k} value={k}>
                  Ordenar: {SORT_LABEL[k]}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[17rem_1fr]">
        <aside aria-label="Filtros" className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+var(--demo-bar-h)+1.5rem)] max-h-[calc(100svh-var(--header-h)-var(--demo-bar-h)-3rem)] overflow-y-auto pr-2">
            <FilterPanel filters={filters} onChange={apply} idPrefix="lateral" />
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-outline min-h-11 px-4 text-sm text-noite lg:hidden" onClick={() => setSheet(true)} aria-haspopup="dialog">
              <SlidersHorizontal aria-hidden className="size-4" />
              Filtros{count ? ` (${count})` : ""}
            </button>
            <p className="mr-auto text-sm text-cinza" aria-live="polite">
              {results.length === 1 ? "1 modelo" : `${results.length} modelos`}
              {filters.q ? ` para "${filters.q}"` : ""}
            </p>
            {chips.length ? (
              <ul className="flex w-full flex-wrap gap-2 pt-2 lg:w-auto lg:pt-0" aria-label="Filtros ativos">
                {chips.map((c) => (
                  <li key={c.label}>
                    <button type="button" className="chip min-h-9 gap-1.5 bg-areia/60 text-sm" onClick={() => apply(c.remove)}>
                      {c.label}
                      <X aria-hidden className="size-3.5" />
                      <span className="sr-only">(remover filtro)</span>
                    </button>
                  </li>
                ))}
                <li>
                  <button type="button" className="link-lux min-h-9 px-2 text-sm text-marinho" onClick={clearAll}>
                    Limpar filtros
                  </button>
                </li>
              </ul>
            ) : null}
          </div>

          {filters.favoritos && !ready ? null : results.length ? (
            <ul className="mt-8 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} initialVariant={preferredVariantId(p, filters)} headingLevel="h2" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-10 rounded-[2rem] bg-areia/50 p-10 text-center">
              <h2 className="text-3xl text-noite">{filters.favoritos ? "Você ainda não salvou armações" : "Nenhum modelo com esses filtros"}</h2>
              <p className="mx-auto mt-3 max-w-md text-cinza">
                {filters.favoritos
                  ? "Toque no coração de uma armação para guardá-la aqui."
                  : "Tente remover algum filtro ou buscar por outro nome. A busca ignora acentos."}
              </p>
              <button type="button" className="btn btn-primary mt-6" onClick={clearAll}>
                {filters.favoritos ? "Ver a coleção" : "Limpar filtros"}
              </button>
            </div>
          )}
        </div>
      </div>

      <Dialog open={sheet} onClose={() => setSheet(false)} title="Filtros" variant="sheet">
        <div className="px-6 pb-4 pt-4">
          <FilterPanel filters={filters} onChange={apply} idPrefix="folha" />
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-linha bg-branco px-6 py-4 pb-safe">
          <button type="button" className="btn btn-ghost text-noite" onClick={clearAll} disabled={!count}>
            Limpar
          </button>
          <button type="button" className="btn btn-primary flex-1" onClick={() => setSheet(false)}>
            Ver {results.length === 1 ? "1 resultado" : `${results.length} resultados`}
          </button>
        </div>
      </Dialog>
    </div>
  );
}

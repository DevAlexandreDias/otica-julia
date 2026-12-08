import type { Audience, Category, ColorFamily, FrameShape, Material, Product } from "@/types/catalog";
import { matchesQuery } from "@/lib/text";
import { collections } from "@/data/collections";
import { brands, brandName } from "@/data/brands";

export type SortKey = "destaques" | "novidades" | "marca" | "nome" | "menor-preco" | "maior-preco";

export interface CatalogFilters {
  q: string;
  marca: string[];
  categoria: Category[];
  publico: Audience[];
  formato: FrameShape[];
  material: Material[];
  cor: ColorFamily[];
  novidades: boolean;
  /** Vitrine editorial (id de collections.ts). */
  vitrine: string | null;
  /** Mostrar só os favoritos salvos no aparelho. */
  favoritos: boolean;
  precoMin: number | null;
  precoMax: number | null;
  ordem: SortKey;
}

export const emptyFilters: CatalogFilters = {
  q: "",
  marca: [],
  categoria: [],
  publico: [],
  formato: [],
  material: [],
  cor: [],
  novidades: false,
  vitrine: null,
  favoritos: false,
  precoMin: null,
  precoMax: null,
  ordem: "destaques",
};

const CATEGORIES: Category[] = ["grau", "sol"];
const AUDIENCES: Audience[] = ["feminino", "masculino", "unissex"];
const SHAPES: FrameShape[] = ["redondo", "quadrado", "retangular", "gatinho", "aviador", "oval"];
const MATERIALS: Material[] = ["acetato", "metal", "misto"];
const COLORS: ColorFamily[] = ["preto", "tartaruga", "dourado", "prateado", "grafite", "azul", "vinho", "verde", "cristal", "rose"];
const SORTS: SortKey[] = ["destaques", "novidades", "marca", "nome", "menor-preco", "maior-preco"];

function pickList<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) return [];
  const set = new Set(raw.split(",").map((s) => s.trim()));
  return allowed.filter((a) => set.has(a));
}

function pickNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Lê filtros da URL aceitando apenas valores conhecidos (allowlist). */
export function parseFilters(params: URLSearchParams): CatalogFilters {
  const ordem = params.get("ordem");
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    marca: pickList(params.get("marca"), brands.map((b) => b.slug)),
    categoria: pickList(params.get("categoria"), CATEGORIES),
    publico: pickList(params.get("publico"), AUDIENCES),
    formato: pickList(params.get("formato"), SHAPES),
    material: pickList(params.get("material"), MATERIALS),
    cor: pickList(params.get("cor"), COLORS),
    novidades: params.get("novidades") === "1",
    vitrine: collections.some((c) => c.id === params.get("vitrine")) ? params.get("vitrine") : null,
    favoritos: params.get("favoritos") === "1",
    precoMin: pickNumber(params.get("precoMin")),
    precoMax: pickNumber(params.get("precoMax")),
    ordem: SORTS.includes(ordem as SortKey) ? (ordem as SortKey) : "destaques",
  };
}

export function serializeFilters(f: CatalogFilters): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.marca.length) p.set("marca", f.marca.join(","));
  if (f.categoria.length) p.set("categoria", f.categoria.join(","));
  if (f.publico.length) p.set("publico", f.publico.join(","));
  if (f.formato.length) p.set("formato", f.formato.join(","));
  if (f.material.length) p.set("material", f.material.join(","));
  if (f.cor.length) p.set("cor", f.cor.join(","));
  if (f.novidades) p.set("novidades", "1");
  if (f.vitrine) p.set("vitrine", f.vitrine);
  if (f.favoritos) p.set("favoritos", "1");
  if (f.precoMin !== null) p.set("precoMin", String(f.precoMin));
  if (f.precoMax !== null) p.set("precoMax", String(f.precoMax));
  if (f.ordem !== "destaques") p.set("ordem", f.ordem);
  return p.toString();
}

export function searchText(p: Product): string {
  return [brandName(p.brand), p.name, p.reference, p.shape, p.material, p.category === "sol" ? "oculos de sol solar" : "oculos de grau receituario armacao", p.audience, ...p.variants.map((v) => v.name)].join(" ");
}

export function matchesFilters(p: Product, f: CatalogFilters, favorites: string[] = []): boolean {
  if (f.vitrine && !collections.find((c) => c.id === f.vitrine)?.productSlugs.includes(p.slug)) return false;
  if (f.favoritos && !favorites.includes(p.slug)) return false;
  if (f.q && !matchesQuery(searchText(p), f.q)) return false;
  if (f.marca.length && !(p.brand && f.marca.includes(p.brand))) return false;
  if (f.categoria.length && !f.categoria.includes(p.category)) return false;
  // Armações unissex aparecem também nos filtros feminino e masculino.
  if (f.publico.length && !f.publico.includes(p.audience) && !(p.audience === "unissex" && f.publico.some((a) => a !== "unissex"))) return false;
  if (f.formato.length && !f.formato.includes(p.shape)) return false;
  if (f.material.length && !f.material.includes(p.material)) return false;
  if (f.cor.length && !p.variants.some((v) => f.cor.includes(v.family))) return false;
  if (f.novidades && !p.isNew) return false;
  if (f.precoMin !== null || f.precoMax !== null) {
    if (typeof p.price !== "number") return false;
    if (f.precoMin !== null && p.price < f.precoMin) return false;
    if (f.precoMax !== null && p.price > f.precoMax) return false;
  }
  return true;
}

export function sortProducts(list: Product[], ordem: SortKey): Product[] {
  const copy = [...list];
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name, "pt-BR");
  switch (ordem) {
    case "nome":
      return copy.sort(byName);
    case "marca":
      return copy.sort((a, b) => brandName(a.brand).localeCompare(brandName(b.brand), "pt-BR") || byName(a, b));
    case "novidades":
      return copy.sort((a, b) => Number(b.isNew) - Number(a.isNew) || byName(a, b));
    case "menor-preco":
      return copy.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    case "maior-preco":
      return copy.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    default:
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.isNew) - Number(a.isNew));
  }
}

export function filterProducts(list: Product[], f: CatalogFilters, favorites: string[] = []): Product[] {
  return sortProducts(list.filter((p) => matchesFilters(p, f, favorites)), f.ordem);
}

/** Primeira variante que corresponde ao filtro de cor (para mostrar a foto certa no card). */
export function preferredVariantId(p: Product, f: Pick<CatalogFilters, "cor">): string {
  if (f.cor.length) {
    const v = p.variants.find((x) => f.cor.includes(x.family));
    if (v) return v.id;
  }
  return p.variants[0]!.id;
}

export function activeFilterCount(f: CatalogFilters): number {
  return (
    f.marca.length +
    f.categoria.length +
    f.publico.length +
    f.formato.length +
    f.material.length +
    f.cor.length +
    (f.novidades ? 1 : 0) +
    (f.vitrine ? 1 : 0) +
    (f.favoritos ? 1 : 0) +
    (f.precoMin !== null || f.precoMax !== null ? 1 : 0)
  );
}

/** Opções que existem no catálogo atual (filtros nunca mostram opções vazias). */
export function availableOptions(list: Product[]) {
  const uniq = <T,>(arr: T[]) => [...new Set(arr)];
  return {
    marca: brands.map((b) => b.slug).filter((slug) => list.some((p) => p.brand === slug)),
    categoria: CATEGORIES.filter((c) => list.some((p) => p.category === c)),
    publico: AUDIENCES.filter((a) => list.some((p) => p.audience === a)),
    formato: SHAPES.filter((s) => list.some((p) => p.shape === s)),
    material: MATERIALS.filter((m) => list.some((p) => p.material === m)),
    cor: COLORS.filter((c) => uniq(list.flatMap((p) => p.variants.map((v) => v.family))).includes(c)),
    preco: list.some((p) => typeof p.price === "number"),
    novidades: list.some((p) => p.isNew),
  };
}

export function relatedProducts(product: Product, list: Product[], count = 3): Product[] {
  const score = (p: Product) =>
    (p.brand && p.brand === product.brand ? 2 : 0) +
    (p.category === product.category ? 3 : 0) +
    (p.shape === product.shape ? 2 : 0) +
    p.style.filter((s) => product.style.includes(s)).length +
    (p.material === product.material ? 1 : 0);
  return list
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || a.p.name.localeCompare(b.p.name, "pt-BR"))
    .slice(0, count)
    .map((x) => x.p);
}

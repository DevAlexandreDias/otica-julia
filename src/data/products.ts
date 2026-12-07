import type { ColorVariant, Product, ProductImageSet } from "@/types/catalog";

/**
 * CATÁLOGO DEMONSTRATIVO
 * ----------------------
 * Todos os modelos abaixo são conceituais, criados pela KODEX para a demonstração.
 * Não representam produtos, marcas, preços ou estoque da Ótica Júlia.
 * Os nomes homenageiam lugares de João Pessoa e arredores.
 *
 * Para cadastrar um produto real:
 *  1. defina demo: false, brand e reference verificados;
 *  2. troque as imagens em /public/produtos/<slug>/ pelas fotos reais;
 *  3. opcionalmente troque model por { kind: "gltf", src: "/modelos/<slug>.glb" };
 *  4. preencha price, dimensions e availability apenas com dados da loja.
 */

const images = (slug: string, variant: string): ProductImageSet => ({
  front: `/produtos/${slug}/${variant}-frente.webp`,
  angle: `/produtos/${slug}/${variant}-angulo.webp`,
  tryOn: `/produtos/${slug}/${variant}-provador.webp`,
});

const CLEAR = { tint: "#f4f6f8", density: 0.05 } as const;

type VariantInput = Omit<ColorVariant, "images">;
const variants = (slug: string, list: VariantInput[]): ColorVariant[] =>
  list.map((v) => ({ ...v, images: images(slug, v.id) }));

const demoDetails = (items: [string, string][]) => items.map(([label, value]) => ({ label, value }));

export const products: Product[] = [
  {
    slug: "cabo-branco",
    name: "Cabo Branco",
    reference: "DEMO-CB01",
    demo: true,
    brand: null,
    category: "grau",
    audience: "unissex",
    shape: "redondo",
    material: "metal",
    style: ["classico", "minimalista"],
    presence: ["leve", "discreta"],
    isNew: false,
    featured: true,
    description:
      "Aro redondo e fino, com ponte delicada. Um desenho leve, que acompanha o rosto sem disputar atenção.",
    details: demoDetails([
      ["Formato", "Redondo"],
      ["Construção", "Aro metálico fino"],
      ["Indicação", "Óculos de grau"],
    ]),
    variants: variants("cabo-branco", [
      { id: "dourado", name: "Dourado", family: "dourado", swatch: "#cfae76", frame: { kind: "metal", color: "#d4b27a" }, lens: CLEAR },
      { id: "prateado", name: "Prateado", family: "prateado", swatch: "#c7cad0", frame: { kind: "metal", color: "#cfd2d7" }, lens: CLEAR },
    ]),
    model: { kind: "procedural", geometry: { shape: "redondo", lensWidth: 0.48, lensHeight: 0.46, bridge: 0.2, rim: 0.013, depth: 0.02, construction: "metal" } },
  },
  {
    slug: "tambau",
    name: "Tambaú",
    reference: "DEMO-TB02",
    demo: true,
    brand: null,
    category: "sol",
    audience: "unissex",
    shape: "aviador",
    material: "metal",
    style: ["classico", "ousado"],
    presence: ["leve", "marcante"],
    isNew: false,
    featured: true,
    description:
      "A gota clássica do aviador, com ponte dupla e lentes amplas. Feito para dias longos de sol à beira-mar.",
    details: demoDetails([
      ["Formato", "Aviador"],
      ["Construção", "Metal com ponte dupla"],
      ["Indicação", "Óculos de sol"],
    ]),
    variants: variants("tambau", [
      { id: "dourado-verde", name: "Dourado com lente verde", family: "dourado", swatch: "#cfae76", swatchAccent: "#3c4a33", frame: { kind: "metal", color: "#d4b27a" }, lens: { tint: "#33442c", density: 0.86 } },
      { id: "prateado-cinza", name: "Prateado com lente cinza degradê", family: "prateado", swatch: "#c7cad0", swatchAccent: "#3a3d42", frame: { kind: "metal", color: "#cfd2d7" }, lens: { tint: "#2c2f34", density: 0.85, gradient: true } },
    ]),
    model: { kind: "procedural", geometry: { shape: "aviador", lensWidth: 0.58, lensHeight: 0.5, bridge: 0.16, rim: 0.013, depth: 0.02, construction: "metal", browBar: true } },
  },
  {
    slug: "manaira",
    name: "Manaíra",
    reference: "DEMO-MN03",
    demo: true,
    brand: null,
    category: "grau",
    audience: "feminino",
    shape: "gatinho",
    material: "acetato",
    style: ["moderno", "ousado"],
    presence: ["marcante", "estruturada"],
    isNew: true,
    featured: true,
    description:
      "O gatinho com o canto superior marcado e aro encorpado. Uma armação que define o olhar logo à primeira vista.",
    details: demoDetails([
      ["Formato", "Gatinho"],
      ["Construção", "Acetato encorpado"],
      ["Indicação", "Óculos de grau"],
    ]),
    variants: variants("manaira", [
      { id: "preto", name: "Preto brilhante", family: "preto", swatch: "#151517", frame: { kind: "acetato", color: "#121214", metal: "#c9ccd1" }, lens: CLEAR },
      { id: "tartaruga", name: "Tartaruga", family: "tartaruga", swatch: "#6b3a1e", swatchAccent: "#24120a", frame: { kind: "tartaruga", color: "#7a4321", secondary: "#24120a", metal: "#d4b27a" }, lens: CLEAR },
      { id: "vinho", name: "Vinho", family: "vinho", swatch: "#5e1424", frame: { kind: "acetato", color: "#5a1222", metal: "#d4b27a" }, lens: CLEAR },
    ]),
    model: { kind: "procedural", geometry: { shape: "gatinho", lensWidth: 0.53, lensHeight: 0.41, bridge: 0.17, rim: 0.04, depth: 0.058, construction: "acetato" } },
  },
  {
    slug: "seixas",
    name: "Seixas",
    reference: "DEMO-SX04",
    demo: true,
    brand: null,
    category: "grau",
    audience: "masculino",
    shape: "retangular",
    material: "acetato",
    style: ["minimalista", "moderno"],
    presence: ["estruturada", "discreta"],
    isNew: false,
    featured: false,
    description:
      "Retangular de linhas retas e cantos suaves. Sóbrio no dia a dia, preciso nos detalhes.",
    details: demoDetails([
      ["Formato", "Retangular"],
      ["Construção", "Acetato"],
      ["Indicação", "Óculos de grau"],
    ]),
    variants: variants("seixas", [
      { id: "preto-fosco", name: "Preto fosco", family: "preto", swatch: "#1d1d20", frame: { kind: "acetato", color: "#1a1a1d", matte: true, metal: "#9a9da3" }, lens: CLEAR },
      { id: "marinho", name: "Azul-marinho", family: "azul", swatch: "#1b2a4a", frame: { kind: "acetato", color: "#1a2948", metal: "#c9ccd1" }, lens: CLEAR },
      { id: "tartaruga-escuro", name: "Tartaruga escuro", family: "tartaruga", swatch: "#3e2212", swatchAccent: "#120804", frame: { kind: "tartaruga", color: "#4a2814", secondary: "#120804", metal: "#c9ccd1" }, lens: CLEAR },
    ]),
    model: { kind: "procedural", geometry: { shape: "retangular", lensWidth: 0.55, lensHeight: 0.35, bridge: 0.18, rim: 0.045, depth: 0.052, construction: "acetato" } },
  },
  {
    slug: "bessa",
    name: "Bessa",
    reference: "DEMO-BS05",
    demo: true,
    brand: null,
    category: "sol",
    audience: "feminino",
    shape: "gatinho",
    material: "acetato",
    style: ["ousado"],
    presence: ["marcante"],
    isNew: true,
    featured: true,
    description:
      "Gatinho em proporção generosa, com lentes amplas. Para quem gosta de ser notada antes mesmo de falar.",
    details: demoDetails([
      ["Formato", "Gatinho"],
      ["Construção", "Acetato encorpado"],
      ["Indicação", "Óculos de sol"],
    ]),
    variants: variants("bessa", [
      { id: "tartaruga-marrom", name: "Tartaruga com lente marrom degradê", family: "tartaruga", swatch: "#6b3a1e", swatchAccent: "#4a2e1c", frame: { kind: "tartaruga", color: "#7a4321", secondary: "#24120a", metal: "#d4b27a" }, lens: { tint: "#4a2c19", density: 0.85, gradient: true } },
      { id: "preto-cinza", name: "Preto com lente cinza", family: "preto", swatch: "#151517", swatchAccent: "#2c2f34", frame: { kind: "acetato", color: "#121214", metal: "#d4b27a" }, lens: { tint: "#25282c", density: 0.88 } },
    ]),
    model: { kind: "procedural", geometry: { shape: "gatinho", lensWidth: 0.6, lensHeight: 0.47, bridge: 0.17, rim: 0.058, depth: 0.064, construction: "acetato" } },
  },
  {
    slug: "jacuma",
    name: "Jacumã",
    reference: "DEMO-JC06",
    demo: true,
    brand: null,
    category: "sol",
    audience: "unissex",
    shape: "quadrado",
    material: "acetato",
    style: ["moderno", "ousado"],
    presence: ["estruturada", "marcante"],
    isNew: false,
    featured: false,
    description:
      "Quadrado de aro espesso e presença firme. O tipo de óculos que vira parte do seu jeito de vestir.",
    details: demoDetails([
      ["Formato", "Quadrado"],
      ["Construção", "Acetato encorpado"],
      ["Indicação", "Óculos de sol"],
    ]),
    variants: variants("jacuma", [
      { id: "oliva-verde", name: "Cristal oliva com lente verde", family: "verde", swatch: "#6f7350", swatchAccent: "#3a452c", frame: { kind: "cristal", color: "#6c7148", metal: "#d4b27a" }, lens: { tint: "#34402a", density: 0.86 } },
      { id: "preto-cinza", name: "Preto com lente cinza", family: "preto", swatch: "#151517", swatchAccent: "#2c2f34", frame: { kind: "acetato", color: "#121214", metal: "#c9ccd1" }, lens: { tint: "#25282c", density: 0.88 } },
    ]),
    model: { kind: "procedural", geometry: { shape: "quadrado", lensWidth: 0.54, lensHeight: 0.47, bridge: 0.19, rim: 0.06, depth: 0.066, construction: "acetato" } },
  },
  {
    slug: "picaozinho",
    name: "Picãozinho",
    reference: "DEMO-PC07",
    demo: true,
    brand: null,
    category: "grau",
    audience: "unissex",
    shape: "oval",
    material: "acetato",
    style: ["minimalista"],
    presence: ["leve", "discreta"],
    isNew: false,
    featured: false,
    description:
      "Oval translúcido, quase sem peso visual. A armação que deixa o rosto em primeiro plano.",
    details: demoDetails([
      ["Formato", "Oval"],
      ["Construção", "Acetato translúcido"],
      ["Indicação", "Óculos de grau"],
    ]),
    variants: variants("picaozinho", [
      { id: "cristal", name: "Cristal", family: "cristal", swatch: "#e6e1d6", frame: { kind: "cristal", color: "#ebe6db", metal: "#c9ccd1" }, lens: CLEAR },
      { id: "rose", name: "Rosé cristal", family: "rose", swatch: "#e4bcb4", frame: { kind: "cristal", color: "#e6b9b0", metal: "#d9a68e" }, lens: CLEAR },
    ]),
    model: { kind: "procedural", geometry: { shape: "oval", lensWidth: 0.5, lensHeight: 0.37, bridge: 0.18, rim: 0.04, depth: 0.05, construction: "acetato" } },
  },
  {
    slug: "areia-vermelha",
    name: "Areia Vermelha",
    reference: "DEMO-AV08",
    demo: true,
    brand: null,
    category: "sol",
    audience: "feminino",
    shape: "redondo",
    material: "acetato",
    style: ["ousado", "moderno"],
    presence: ["marcante"],
    isNew: true,
    featured: true,
    description:
      "Redondo amplo, com cor profunda e lente degradê. Um acessório de verão que pede para ser usado.",
    details: demoDetails([
      ["Formato", "Redondo"],
      ["Construção", "Acetato encorpado"],
      ["Indicação", "Óculos de sol"],
    ]),
    variants: variants("areia-vermelha", [
      { id: "vinho-rose", name: "Vinho com lente rosé degradê", family: "vinho", swatch: "#5e1424", swatchAccent: "#a0525e", frame: { kind: "acetato", color: "#5a1222", metal: "#d4b27a" }, lens: { tint: "#8f3f4c", density: 0.78, gradient: true } },
      { id: "mel-ambar", name: "Tartaruga mel com lente âmbar", family: "tartaruga", swatch: "#b5732e", swatchAccent: "#8a5a24", frame: { kind: "tartaruga", color: "#b9772f", secondary: "#4a2410", metal: "#d4b27a" }, lens: { tint: "#7a4c1c", density: 0.74 } },
    ]),
    model: { kind: "procedural", geometry: { shape: "redondo", lensWidth: 0.56, lensHeight: 0.53, bridge: 0.19, rim: 0.055, depth: 0.06, construction: "acetato" } },
  },
  {
    slug: "penha",
    name: "Penha",
    reference: "DEMO-PN09",
    demo: true,
    brand: null,
    category: "grau",
    audience: "masculino",
    shape: "quadrado",
    material: "misto",
    style: ["classico", "moderno"],
    presence: ["estruturada"],
    isNew: false,
    featured: false,
    description:
      "Frente em acetato com ponte e hastes em metal. O encontro de dois materiais em um desenho equilibrado.",
    details: demoDetails([
      ["Formato", "Quadrado"],
      ["Construção", "Acetato e metal"],
      ["Indicação", "Óculos de grau"],
    ]),
    variants: variants("penha", [
      { id: "preto-dourado", name: "Preto e dourado", family: "preto", swatch: "#151517", swatchAccent: "#cfae76", frame: { kind: "acetato", color: "#121214", metal: "#d4b27a" }, lens: CLEAR },
      { id: "tartaruga-prata", name: "Tartaruga e prateado", family: "tartaruga", swatch: "#6b3a1e", swatchAccent: "#c7cad0", frame: { kind: "tartaruga", color: "#7a4321", secondary: "#24120a", metal: "#cfd2d7" }, lens: CLEAR },
    ]),
    model: { kind: "procedural", geometry: { shape: "quadrado", lensWidth: 0.53, lensHeight: 0.42, bridge: 0.19, rim: 0.045, depth: 0.05, construction: "misto" } },
  },
  {
    slug: "altiplano",
    name: "Altiplano",
    reference: "DEMO-AL10",
    demo: true,
    brand: null,
    category: "grau",
    audience: "feminino",
    shape: "redondo",
    material: "metal",
    style: ["minimalista", "classico"],
    presence: ["leve", "discreta"],
    isNew: false,
    featured: false,
    description:
      "Metal finíssimo em tom rosé, com aro redondo. Delicado, mas com a precisão de uma joia.",
    details: demoDetails([
      ["Formato", "Redondo"],
      ["Construção", "Aro metálico fino"],
      ["Indicação", "Óculos de grau"],
    ]),
    variants: variants("altiplano", [
      { id: "rose-gold", name: "Rosé gold", family: "rose", swatch: "#d9a68e", frame: { kind: "metal", color: "#dcab92" }, lens: CLEAR },
      { id: "dourado", name: "Dourado", family: "dourado", swatch: "#cfae76", frame: { kind: "metal", color: "#d4b27a" }, lens: CLEAR },
    ]),
    model: { kind: "procedural", geometry: { shape: "redondo", lensWidth: 0.47, lensHeight: 0.45, bridge: 0.19, rim: 0.01, depth: 0.018, construction: "metal" } },
  },
  {
    slug: "miramar",
    name: "Miramar",
    reference: "DEMO-MR11",
    demo: true,
    brand: null,
    category: "sol",
    audience: "masculino",
    shape: "retangular",
    material: "acetato",
    style: ["moderno"],
    presence: ["estruturada", "marcante"],
    isNew: false,
    featured: false,
    description:
      "Retangular largo, de traço firme. Lentes amplas para quem vive a cidade entre o sol e o mar.",
    details: demoDetails([
      ["Formato", "Retangular"],
      ["Construção", "Acetato"],
      ["Indicação", "Óculos de sol"],
    ]),
    variants: variants("miramar", [
      { id: "preto-cinza", name: "Preto com lente cinza", family: "preto", swatch: "#151517", swatchAccent: "#2c2f34", frame: { kind: "acetato", color: "#121214", metal: "#c9ccd1" }, lens: { tint: "#25282c", density: 0.88 } },
      { id: "marinho-azul", name: "Azul-marinho com lente azul espelhada", family: "azul", swatch: "#1b2a4a", swatchAccent: "#3f6fb0", frame: { kind: "acetato", color: "#1a2948", metal: "#c9ccd1" }, lens: { tint: "#1f3d6e", density: 0.86, mirror: true } },
    ]),
    model: { kind: "procedural", geometry: { shape: "retangular", lensWidth: 0.58, lensHeight: 0.39, bridge: 0.17, rim: 0.05, depth: 0.055, construction: "acetato" } },
  },
  {
    slug: "lucena",
    name: "Lucena",
    reference: "DEMO-LC12",
    demo: true,
    brand: null,
    category: "grau",
    audience: "unissex",
    shape: "quadrado",
    material: "metal",
    style: ["minimalista", "moderno"],
    presence: ["leve"],
    isNew: false,
    featured: false,
    description:
      "Quadrado em metal fino, de cantos arredondados. Contemporâneo sem esforço.",
    details: demoDetails([
      ["Formato", "Quadrado"],
      ["Construção", "Aro metálico fino"],
      ["Indicação", "Óculos de grau"],
    ]),
    variants: variants("lucena", [
      { id: "prateado", name: "Prateado", family: "prateado", swatch: "#c7cad0", frame: { kind: "metal", color: "#cfd2d7" }, lens: CLEAR },
      { id: "grafite", name: "Grafite", family: "grafite", swatch: "#4a4d52", frame: { kind: "metal", color: "#55585e" }, lens: CLEAR },
    ]),
    model: { kind: "procedural", geometry: { shape: "quadrado", lensWidth: 0.52, lensHeight: 0.44, bridge: 0.18, rim: 0.012, depth: 0.02, construction: "metal" } },
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getVariant(product: Product, variantId?: string | null): ColorVariant {
  const found = variantId ? product.variants.find((v) => v.id === variantId) : undefined;
  return found ?? product.variants[0]!;
}

export const hasAnyPrice = products.some((p) => typeof p.price === "number");

/**
 * Tipos do catálogo. Estruturados para migrar para Supabase/PostgreSQL:
 * cada interface corresponde a uma tabela (products, product_variants, collections).
 */

export type FrameShape = "redondo" | "quadrado" | "retangular" | "gatinho" | "aviador" | "oval";
export type Category = "grau" | "sol";
export type Audience = "feminino" | "masculino" | "unissex";
export type Material = "acetato" | "metal" | "misto";
export type StyleTag = "minimalista" | "classico" | "moderno" | "ousado";
export type Presence = "discreta" | "marcante" | "leve" | "estruturada";
export type ColorFamily =
  | "preto"
  | "tartaruga"
  | "dourado"
  | "prateado"
  | "grafite"
  | "azul"
  | "vinho"
  | "verde"
  | "cristal"
  | "rose";

/** Acabamento da armação usado pelo modelo 3D procedural e pelos renders. */
export interface FrameFinish {
  kind: "acetato" | "tartaruga" | "cristal" | "metal";
  /** Cor base da armação. */
  color: string;
  /** Segunda cor (manchas do tartaruga). */
  secondary?: string;
  /** Cor do metal (ponte, hastes e dobradiças em armações mistas, dobradiças no acetato). */
  metal?: string;
  /** Acabamento fosco. */
  matte?: boolean;
}

export interface LensFinish {
  /** Cor da lente. Lentes de grau usam incolor. */
  tint: string;
  /** 0 = transparente, 1 = opaca. */
  density: number;
  gradient?: boolean;
  mirror?: boolean;
}

/** Parâmetros geométricos da armação procedural (1 unidade = 100 mm). */
export interface FrameGeometry {
  shape: FrameShape;
  lensWidth: number;
  lensHeight: number;
  bridge: number;
  /** Espessura do aro visto de frente. */
  rim: number;
  /** Profundidade do aro. */
  depth: number;
  construction: Material;
  /** Ponte dupla (aviador). */
  browBar?: boolean;
}

export type ModelSource =
  | { kind: "procedural"; geometry: FrameGeometry }
  | { kind: "gltf"; src: string; scale?: number };

export interface ProductImageSet {
  front: string;
  angle: string;
  /** Vista frontal ortográfica com fundo transparente, usada no provador. */
  tryOn: string;
}

export interface ColorVariant {
  id: string;
  name: string;
  family: ColorFamily;
  /** Cor exibida na amostra. */
  swatch: string;
  /** Segunda cor da amostra (lente ou detalhe). */
  swatchAccent?: string;
  frame: FrameFinish;
  lens: LensFinish;
  images: ProductImageSet;
}

export interface ProductDimensions {
  lens: number;
  bridge: number;
  temple: number;
}

export interface Product {
  slug: string;
  name: string;
  reference: string;
  /** true = dado fictício para a demonstração; nunca exibir como estoque real. */
  demo: boolean;
  /** Marca verificada. null quando o produto é demonstrativo. */
  brand: string | null;
  category: Category;
  audience: Audience;
  shape: FrameShape;
  material: Material;
  style: StyleTag[];
  presence: Presence[];
  isNew: boolean;
  featured: boolean;
  description: string;
  /** Características cadastradas pela loja. */
  details: { label: string; value: string }[];
  dimensions?: ProductDimensions;
  /** Preço em reais, somente quando cadastrado pela loja. */
  price?: number;
  availability?: "disponivel" | "sob-encomenda" | "consultar";
  variants: ColorVariant[];
  model: ModelSource;
}

export interface Collection {
  id: string;
  index: string;
  title: string;
  lede: string;
  description: string;
  productSlugs: string[];
}

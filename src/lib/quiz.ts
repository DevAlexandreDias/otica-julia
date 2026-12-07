import type { ColorFamily, FrameShape, Presence, Product, StyleTag } from "@/types/catalog";

/**
 * Guia de estilo por regras transparentes (sem IA, sem análise facial).
 * Cada resposta soma pontos aos produtos com a característica correspondente.
 */

export type Purpose = "grau" | "sol" | "ambos";

export interface QuizAnswers {
  style: StyleTag | null;
  presence: Presence | null;
  colors: ColorFamily[];
  purpose: Purpose | null;
  shape: FrameShape | "indiferente" | null;
}

export const emptyAnswers: QuizAnswers = { style: null, presence: null, colors: [], purpose: null, shape: null };

export const WEIGHTS = { style: 3, presence: 2, color: 2, shape: 3 } as const;

export interface QuizResult {
  product: Product;
  variantId: string;
  score: number;
  reasons: string[];
}

const STYLE_PHRASE: Record<StyleTag, string> = {
  minimalista: "linhas limpas",
  classico: "formas atemporais",
  moderno: "linhas modernas",
  ousado: "muita personalidade",
};

const PRESENCE_PHRASE: Record<Presence, string> = {
  discreta: "armações discretas",
  marcante: "armações marcantes",
  leve: "armações leves",
  estruturada: "armações estruturadas",
};

const TONE: Record<ColorFamily, "neutros" | "quentes" | "profundos" | "claros"> = {
  preto: "neutros",
  grafite: "neutros",
  prateado: "neutros",
  tartaruga: "quentes",
  dourado: "quentes",
  vinho: "profundos",
  azul: "profundos",
  verde: "profundos",
  cristal: "claros",
  rose: "claros",
};

const TONE_PHRASE = {
  neutros: "cores neutras",
  quentes: "tons quentes",
  profundos: "cores profundas",
  claros: "tons claros e translúcidos",
} as const;

export function dominantTone(colors: ColorFamily[]): keyof typeof TONE_PHRASE | null {
  if (!colors.length) return null;
  const counts = new Map<keyof typeof TONE_PHRASE, number>();
  for (const c of colors) counts.set(TONE[c], (counts.get(TONE[c]) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]![0];
}

export function summarize(a: QuizAnswers): string {
  const parts: string[] = [];
  if (a.presence) parts.push(PRESENCE_PHRASE[a.presence]);
  if (a.style) parts.push(STYLE_PHRASE[a.style]);
  const tone = dominantTone(a.colors);
  if (tone) parts.push(TONE_PHRASE[tone]);
  if (!parts.length) return "Seu estilo está aberto a descobertas.";
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;
  return `Seu estilo combina com ${list}.`;
}

export function scoreProduct(p: Product, a: QuizAnswers): QuizResult {
  let score = 0;
  const reasons: string[] = [];
  if (a.style && p.style.includes(a.style)) {
    score += WEIGHTS.style;
    reasons.push("estilo");
  }
  if (a.presence && p.presence.includes(a.presence)) {
    score += WEIGHTS.presence;
    reasons.push("presença");
  }
  let variantId = p.variants[0]!.id;
  if (a.colors.length) {
    const v = p.variants.find((x) => a.colors.includes(x.family));
    if (v) {
      score += WEIGHTS.color;
      variantId = v.id;
      reasons.push("cor");
    }
  }
  if (a.shape && a.shape !== "indiferente" && p.shape === a.shape) {
    score += WEIGHTS.shape;
    reasons.push("formato");
  }
  return { product: p, variantId, score, reasons };
}

/**
 * Recomenda até `count` produtos. A finalidade (grau/sol) filtra; se sobrar
 * pouco, completa com os mais próximos da outra finalidade.
 */
export function recommend(list: Product[], a: QuizAnswers, count = 3): QuizResult[] {
  const ranked = list
    .map((p) => scoreProduct(p, a))
    .sort((x, y) => y.score - x.score || Number(y.product.featured) - Number(x.product.featured) || x.product.name.localeCompare(y.product.name, "pt-BR"));
  if (!a.purpose || a.purpose === "ambos") return ranked.slice(0, count);
  const primary = ranked.filter((r) => r.product.category === a.purpose);
  const rest = ranked.filter((r) => r.product.category !== a.purpose);
  return [...primary, ...rest].slice(0, count);
}

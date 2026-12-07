import type { Collection } from "@/types/catalog";

/**
 * Vitrines editoriais (conceituais). Ajuste os produtos ao estoque real da loja.
 */
export const collections: Collection[] = [
  {
    id: "elegancia-atemporal",
    index: "01",
    title: "Elegância Atemporal",
    lede: "Linhas clássicas, composição leve.",
    description:
      "Aros finos e formatos que atravessam décadas. Peças que acompanham o rosto com discrição e funcionam em qualquer ocasião.",
    productSlugs: ["ray-ban-redondo-metal", "guess-redondo-fino", "vogue-oval-translucido", "max-co-quadrado-metal"],
  },
  {
    id: "personalidade",
    index: "02",
    title: "Personalidade em Cada Detalhe",
    lede: "Cor, volume e presença.",
    description:
      "Armações encorpadas, cantos marcados e cores profundas, para quem usa óculos como parte do próprio estilo.",
    productSlugs: ["ralph-lauren-gatinho-acetato", "vogue-gatinho-oversized", "versace-redondo-oversized", "colcci-quadrado-encorpado"],
  },
  {
    id: "novas-perspectivas",
    index: "03",
    title: "Novas Perspectivas",
    lede: "Luz, textura e contraste.",
    description:
      "Formas contemporâneas, materiais combinados e lentes que transformam a luz do dia em parte do visual.",
    productSlugs: ["ray-ban-aviador-metal", "mormaii-retangular-esportivo", "mormaii-ponte-dupla", "ralph-lauren-quadrado-classico"],
  },
];

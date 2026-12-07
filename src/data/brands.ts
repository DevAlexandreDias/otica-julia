import type { Verification } from "./business-types";

/**
 * GRIFES DA VITRINE (multimarcas)
 * Os nomes aparecem como texto, sem reproduzir logotipos das marcas.
 * Para usar logos e fotos oficiais, a loja deve pedir o material de divulgação
 * às marcas ou distribuidores com quem trabalha.
 */
export interface Brand {
  slug: string;
  name: string;
  /** Linha curta exibida no diretório de grifes. */
  note: string;
  source: string;
  status: Verification;
}

export const brands: Brand[] = [
  { slug: "ray-ban", name: "Ray-Ban", note: "Clássicos de sol e de grau", source: "Destaque do Instagram", status: "verificado" },
  { slug: "mormaii", name: "Mormaii", note: "Estilo esportivo e de praia", source: "Incluída pela KODEX na demonstração", status: "a-confirmar" },
  { slug: "ralph-lauren", name: "Ralph Lauren", note: "Elegância de inspiração clássica", source: "Incluída pela KODEX na demonstração", status: "a-confirmar" },
  { slug: "vogue-eyewear", name: "Vogue Eyewear", note: "Moda e cor no dia a dia", source: "Destaque do Instagram", status: "verificado" },
  { slug: "versace", name: "Versace", note: "Presença e sofisticação", source: "Destaque do Instagram", status: "verificado" },
  { slug: "guess", name: "Guess", note: "Detalhes delicados em metal", source: "Destaque do Instagram", status: "verificado" },
  { slug: "max-co", name: "Max&Co.", note: "Contemporâneo e leve", source: "Destaque do Instagram", status: "verificado" },
  { slug: "colcci", name: "Colcci", note: "Moda brasileira", source: "Post do Instagram", status: "verificado" },
];

export function getBrand(slug: string | null | undefined): Brand | undefined {
  return slug ? brands.find((b) => b.slug === slug) : undefined;
}

export function brandName(slug: string | null | undefined): string {
  return getBrand(slug)?.name ?? "";
}

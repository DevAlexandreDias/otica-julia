/**
 * DADOS DA ÓTICA JÚLIA: fonte única para contato, endereço e marcas.
 *
 * Cada informação traz a origem. Itens marcados como `null` ainda não foram
 * confirmados com a loja e aparecem no site como "a confirmar".
 * Levantamento feito em 07/12/2026 a partir do perfil público @oticajuliajp.
 */

export type Verification = "verificado" | "parcial" | "a-confirmar";

export const business = {
  name: "Ótica Júlia",
  shortName: "Ótica Júlia",
  /** Texto da bio do Instagram. */
  tagline: "Óculos solar e receituário das melhores grifes.",
  city: "João Pessoa",
  state: "PB",

  instagram: {
    handle: "@oticajuliajp",
    url: "https://www.instagram.com/oticajuliajp/",
    source: "Perfil público",
    status: "verificado" as Verification,
  },

  phone: {
    display: "(83) 98880-6111",
    tel: "+5583988806111",
    source: "Bio do Instagram",
    status: "verificado" as Verification,
  },

  email: {
    address: "oticajuliajp@gmail.com",
    source: "Bio do Instagram",
    status: "verificado" as Verification,
  },

  /**
   * WhatsApp. O número é o telefone da bio do Instagram, que ainda não foi
   * confirmado como WhatsApp de atendimento.
   * Para ativar os botões: mude `active` para true depois da confirmação da loja.
   */
  whatsapp: {
    number: "5583988806111",
    active: false,
    inactiveNotice:
      "Contato não ativo nesta demonstração. Na versão oficial, este botão abre o WhatsApp da Ótica Júlia com a mensagem pronta.",
  },

  address: {
    venue: "Pirâmide Shopping Tambaú",
    street: "Av. Antônio Lira, 300",
    district: "Tambaú",
    city: "João Pessoa",
    state: "PB",
    postalCode: "58039-050",
    /** Andar e número da loja dentro do shopping. */
    unit: null as string | null,
    source: "Link de localização da bio do Instagram (Google Maps)",
    status: "parcial" as Verification,
  },

  mapsUrl: "https://maps.app.goo.gl/evgEGN3wNxmAtUYc9",
  geo: { lat: -7.1147014, lng: -34.823821 },

  /** Horário de funcionamento: a confirmar com a loja. Formato: [{ days: "Seg a sáb", hours: "10h às 22h" }] */
  hours: null as { days: string; hours: string }[] | null,

  /** Formas de pagamento: a confirmar com a loja. */
  paymentMethods: null as string[] | null,

  /** Marcas que aparecem nos destaques e posts do Instagram. */
  brands: [
    { name: "Ray-Ban", source: "Destaque do Instagram" },
    { name: "Vogue Eyewear", source: "Destaque do Instagram" },
    { name: "Guess", source: "Destaque do Instagram" },
    { name: "Max&Co.", source: "Destaque do Instagram" },
    { name: "Versace", source: "Destaque do Instagram" },
    { name: "Colcci", source: "Post do Instagram" },
  ],
  lensBrands: [{ name: "Hoya", source: "Posts do Instagram" }],
} as const;

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://devalexandredias.github.io/otica-julia",
  locale: "pt_BR",
  /** Recursos que dependem de validação antes de aparecer no menu público. */
  features: {
    /** Link "Provador" no menu principal (o provador ilustrado já funciona). */
    tryOnInNavigation: false,
    /**
     * Modo câmera do provador (beta). Fica oculto até ser testado em celulares reais.
     * Para testar antes de liberar, abra /provador/?beta=camera
     */
    tryOnCamera: false,
  },
  agency: { name: "KODEX", url: "https://devalexandredias.github.io/kodex-/" },
} as const;

export function fullAddress(): string {
  const a = business.address;
  return `${a.venue}${a.unit ? `, ${a.unit}` : ""}, ${a.street}, ${a.district}, ${a.city} - ${a.state}, ${a.postalCode}`;
}

import { assistantCopy, intents, starterReplies, type IntentId } from "@/data/assistant";
import { business, fullAddress } from "@/data/business";
import { shapeLabel } from "@/data/labels";
import { brands, type Brand } from "@/data/brands";
import { fullName } from "@/data/products";
import type { FrameShape, Product } from "@/types/catalog";
import { normalize } from "@/lib/text";
import { generalMessage, priceMessage, productMessage, visitMessage } from "@/lib/whatsapp";

export type AssistantAction =
  | { kind: "reply"; label: string; text: string }
  | { kind: "link"; label: string; href: string }
  | { kind: "external"; label: string; href: string }
  | { kind: "whatsapp"; label: string; message: string }
  | { kind: "tel"; label: string; href: string };

export interface BotReply {
  intent: IntentId | "formato" | "produto" | "marca" | "fallback";
  text: string;
  products?: { slug: string; variantId?: string }[];
  actions?: AssistantAction[];
}

/** Ordem de desempate: intenções mais específicas primeiro. */
const PRIORITY: IntentId[] = [
  "atendente",
  "saude",
  "pagamento",
  "horario",
  "localizacao",
  "preco",
  "lentes",
  "provador",
  "marcas",
  "sol",
  "grau",
  "escolher",
  "modelos",
  "agradecimento",
  "saudacao",
];

const SHAPE_WORDS: Record<FrameShape, string[]> = {
  redondo: ["redondo", "redonda", "redondos", "redondas"],
  quadrado: ["quadrado", "quadrada", "quadrados", "quadradas"],
  retangular: ["retangular", "retangulares"],
  gatinho: ["gatinho", "gatinhos", "cat eye", "cateye"],
  aviador: ["aviador", "aviadores"],
  oval: ["oval", "ovais"],
};

function hasTerm(text: string, term: string): boolean {
  return ` ${text} `.includes(` ${term} `);
}

export function detectIntent(raw: string): IntentId | null {
  const text = normalize(raw);
  if (!text) return null;
  let best: { id: IntentId; hits: number } | null = null;
  for (const id of PRIORITY) {
    const def = intents.find((i) => i.id === id);
    if (!def) continue;
    const hits = def.keywords.filter((k) => hasTerm(text, normalize(k))).length;
    if (hits > 0 && (!best || hits > best.hits)) best = { id, hits };
  }
  return best?.id ?? null;
}

export function detectShape(raw: string): FrameShape | null {
  const text = normalize(raw);
  for (const [shape, words] of Object.entries(SHAPE_WORDS) as [FrameShape, string[]][]) {
    if (words.some((w) => hasTerm(text, w))) return shape;
  }
  return null;
}

export function detectProducts(raw: string, catalog: Product[]): Product[] {
  const text = normalize(raw);
  return catalog.filter((p) => hasTerm(text, normalize(fullName(p))) || hasTerm(text, normalize(p.name)) || hasTerm(text, normalize(p.reference)));
}

const BRAND_ALIASES: Record<string, string[]> = {
  "ray-ban": ["ray ban", "rayban", "ray-ban", "rai ban", "raiban"],
  mormaii: ["mormaii", "mormai", "mormay"],
  "ralph-lauren": ["ralph lauren", "ralph", "polo ralph"],
  "vogue-eyewear": ["vogue"],
  versace: ["versace"],
  guess: ["guess"],
  "max-co": ["max&co", "max co", "maxco", "max e co", "max and co"],
  colcci: ["colcci", "colci"],
};

export function detectBrand(raw: string): Brand | undefined {
  const text = normalize(raw);
  return brands.find((b) => (BRAND_ALIASES[b.slug] ?? [normalize(b.name)]).some((alias) => hasTerm(text, normalize(alias))));
}

const starter = (): AssistantAction[] =>
  starterReplies.map((id) => {
    const label = intents.find((i) => i.id === id)?.quickReply ?? id;
    return { kind: "reply" as const, label, text: label };
  });

const contactActions = (message = generalMessage()): AssistantAction[] => [
  { kind: "whatsapp", label: "Falar pelo WhatsApp", message },
  { kind: "tel", label: `Ligar ${business.phone.display}`, href: `tel:${business.phone.tel}` },
];

const cards = (list: Product[], max = 4) => list.slice(0, max).map((p) => ({ slug: p.slug }));

export function greeting(): BotReply {
  return { intent: "saudacao", text: assistantCopy.welcome, actions: starter() };
}

export function respond(raw: string, catalog: Product[]): BotReply {
  const intent = detectIntent(raw);
  const mentioned = detectProducts(raw, catalog);
  const shape = detectShape(raw);
  const brand = detectBrand(raw);

  // Pergunta sobre uma grife específica
  if (brand && !mentioned.length && (!intent || ["marcas", "modelos", "sol", "grau", "saudacao", "preco", "escolher"].includes(intent))) {
    let list = catalog.filter((p) => p.brand === brand.slug);
    const text = normalize(raw);
    const wantsSun = ["sol", "solar", "solares"].some((w) => hasTerm(text, w));
    const wantsRx = ["grau", "receituario", "receita"].some((w) => hasTerm(text, w));
    if (wantsSun !== wantsRx) list = list.filter((p) => p.category === (wantsSun ? "sol" : "grau"));
    if (shape) list = list.filter((p) => p.shape === shape);
    return {
      intent: "marca",
      text: list.length
        ? `Na vitrine do site, estes são modelos ${brand.name}. As imagens são ilustrativas e a disponibilidade de cada modelo é confirmada pela equipe.`
        : `Não encontrei modelos ${brand.name} com esse filtro na vitrine do site. A equipe pode informar o que há na loja.`,
      products: list.length ? cards(list) : undefined,
      actions: [
        { kind: "link", label: `Ver tudo de ${brand.name}`, href: `/colecao/?marca=${brand.slug}` },
        { kind: "whatsapp", label: `Perguntar sobre ${brand.name}`, message: `Olá! Gostaria de saber quais modelos ${brand.name} vocês têm disponíveis.` },
      ],
    };
  }

  // Pergunta de preço sobre um modelo específico.
  if (intent === "preco" && mentioned[0]) {
    const p = mentioned[0];
    return {
      intent: "preco",
      text: `Os valores ainda não estão publicados no site. Posso preparar uma mensagem para a equipe pedindo o valor do modelo ${fullName(p)}.`,
      products: [{ slug: p.slug }],
      actions: [{ kind: "whatsapp", label: "Pedir valor pelo WhatsApp", message: priceMessage(p) }],
    };
  }

  // Modelo citado sem outra intenção clara.
  if (mentioned.length && (!intent || intent === "modelos" || intent === "saudacao" || intent === "sol" || intent === "grau")) {
    const p = mentioned[0]!;
    return {
      intent: "produto",
      text: mentioned.length > 1 ? "Encontrei estes modelos:" : `Este é o modelo ${fullName(p)}. A imagem é ilustrativa; a disponibilidade é confirmada pela equipe.`,
      products: cards(mentioned),
      actions: [
        { kind: "link", label: `Ver detalhes de ${fullName(p)}`, href: `/produto/${p.slug}/` },
        { kind: "whatsapp", label: "Consultar disponibilidade", message: productMessage(p) },
      ],
    };
  }

  if (shape && (!intent || intent === "escolher" || intent === "modelos" || intent === "sol" || intent === "grau")) {
    let list = catalog.filter((p) => p.shape === shape);
    if (intent === "sol" || intent === "grau") list = list.filter((p) => p.category === intent);
    const label = shapeLabel[shape].toLowerCase();
    if (!list.length) {
      return {
        intent: "formato",
        text: `Não encontrei armações no formato ${label} com esse filtro na coleção demonstrativa. Quer ver todos os formatos?`,
        actions: [{ kind: "link", label: "Ver a coleção", href: "/colecao/" }],
      };
    }
    return {
      intent: "formato",
      text: `Armações no formato ${label}:`,
      products: cards(list),
      actions: [{ kind: "link", label: `Ver todas no formato ${label}`, href: `/colecao/?formato=${shape}` }],
    };
  }

  switch (intent) {
    case "saudacao":
      return { intent, text: "Olá! Como posso ajudar você hoje?", actions: starter() };

    case "escolher":
      return {
        intent,
        text: "Posso ajudar de dois jeitos: pelo guia de estilo, com cinco perguntas rápidas, ou mostrando armações por formato.",
        actions: [
          { kind: "link", label: "Fazer o guia de estilo", href: "/#estilo" },
          { kind: "reply", label: "Armações redondas", text: "Quero ver armações redondas" },
          { kind: "reply", label: "Armações gatinho", text: "Quero ver armações gatinho" },
          { kind: "reply", label: "Armações quadradas", text: "Quero ver armações quadradas" },
        ],
      };

    case "modelos": {
      const featured = catalog.filter((p) => p.featured);
      return {
        intent,
        text: "Estes são alguns destaques da vitrine multimarcas. Nesta demonstração, as imagens dos modelos são ilustrativas.",
        products: cards(featured),
        actions: [{ kind: "link", label: "Ver a coleção completa", href: "/colecao/" }],
      };
    }

    case "sol": {
      const list = catalog.filter((p) => p.category === "sol");
      return {
        intent,
        text: "Sim. A Ótica Júlia trabalha com óculos solares, como diz o próprio perfil da loja. Veja alguns modelos da demonstração:",
        products: cards(list),
        actions: [{ kind: "link", label: "Ver todos os óculos de sol", href: "/colecao/?categoria=sol" }],
      };
    }

    case "grau": {
      const list = catalog.filter((p) => p.category === "grau");
      return {
        intent,
        text: "A loja trabalha com armações de receituário. Veja alguns modelos da demonstração. Para dúvidas sobre lentes e receita, fale com a equipe.",
        products: cards(list),
        actions: [
          { kind: "link", label: "Ver todos os óculos de grau", href: "/colecao/?categoria=grau" },
          { kind: "whatsapp", label: "Falar com a equipe", message: generalMessage() },
        ],
      };
    }

    case "preco":
      return {
        intent,
        text: "Os valores ainda não estão publicados no site. Me diga qual modelo te interessou ou peça um orçamento direto à equipe.",
        actions: [
          { kind: "whatsapp", label: "Pedir orçamento", message: "Olá! Vi o site da Ótica Júlia e gostaria de solicitar um orçamento." },
          { kind: "link", label: "Escolher um modelo", href: "/colecao/" },
        ],
      };

    case "localizacao":
      return {
        intent,
        text: `A Ótica Júlia fica no ${fullAddress()}.${business.address.unit ? "" : " O andar e o número da loja serão confirmados em breve."}`,
        actions: [
          { kind: "external", label: "Abrir no Google Maps", href: business.mapsUrl },
          { kind: "link", label: "Planejar a visita", href: "/#visita" },
        ],
      };

    case "horario":
      if (business.hours?.length) {
        return {
          intent,
          text: `Horário de atendimento: ${business.hours.map((h) => `${h.days}, ${h.hours}`).join("; ")}.`,
          actions: [{ kind: "external", label: "Abrir no Google Maps", href: business.mapsUrl }],
        };
      }
      return {
        intent,
        text: "O horário de atendimento ainda não foi publicado no site. A equipe confirma para você.",
        actions: contactActions(visitMessage()),
      };

    case "pagamento":
      if (business.paymentMethods?.length) {
        return { intent, text: `Formas de pagamento aceitas: ${business.paymentMethods.join(", ")}.`, actions: contactActions() };
      }
      return {
        intent,
        text: "As formas de pagamento ainda não foram cadastradas no site. A equipe informa as condições atualizadas.",
        actions: [{ kind: "whatsapp", label: "Perguntar à equipe", message: "Olá! Quais são as formas de pagamento aceitas na Ótica Júlia?" }],
      };

    case "atendente":
      return {
        intent,
        text: "Claro. Você pode falar com a equipe pelo WhatsApp, por telefone ou por e-mail.",
        actions: [
          ...contactActions(),
          { kind: "external", label: "Enviar e-mail", href: `mailto:${business.email.address}` },
        ],
      };

    case "lentes":
      return {
        intent,
        text: "Nos posts do Instagram, a Ótica Júlia divulga lentes Hoya. Para escolher a lente certa para a sua receita, fale com a equipe.",
        actions: [{ kind: "whatsapp", label: "Perguntar sobre lentes", message: "Olá! Gostaria de tirar dúvidas sobre lentes." }],
      };

    case "saude":
      return {
        intent,
        text: "Não consigo orientar sobre exames ou saúde ocular por aqui. Para isso, procure um oftalmologista. Sobre armações e a loja, posso ajudar.",
        actions: starter().slice(0, 3),
      };

    case "marcas":
      return {
        intent,
        text: `A vitrine do site reúne ${business.brands.map((b) => b.name).join(", ")}. A disponibilidade de cada marca e modelo é confirmada pela equipe.`,
        actions: [
          ...business.brands.slice(0, 4).map((b) => ({ kind: "reply" as const, label: b.name, text: `Quero ver ${b.name}` })),
          { kind: "link", label: "Ver todas as grifes", href: "/#grifes" },
        ],
      };

    case "provador":
      return {
        intent,
        text: "Você pode testar o provador demonstrativo: veja armações sobre um rosto ilustrado ou, se quiser, com a sua câmera. A imagem é processada só no seu aparelho.",
        actions: [{ kind: "link", label: "Abrir o provador", href: "/provador/" }],
      };

    case "agradecimento":
      return { intent, text: "Por nada! Se precisar de algo, é só chamar.", actions: starter().slice(0, 3) };

    default:
      return {
        intent: "fallback",
        text: assistantCopy.fallback,
        actions: [{ kind: "whatsapp", label: "Falar com a equipe", message: generalMessage() }, ...starter().slice(0, 2)],
      };
  }
}

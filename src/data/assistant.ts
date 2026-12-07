/**
 * Respostas prontas do Assistente Ótica Júlia.
 * Edite os textos aqui. Respostas que dependem de dados não confirmados
 * (horário, pagamento) encaminham para a equipe até a loja preencher business.ts.
 */

export type IntentId =
  | "saudacao"
  | "escolher"
  | "modelos"
  | "sol"
  | "grau"
  | "preco"
  | "localizacao"
  | "horario"
  | "pagamento"
  | "atendente"
  | "lentes"
  | "saude"
  | "marcas"
  | "provador"
  | "agradecimento";

export interface IntentDefinition {
  id: IntentId;
  /** Palavras ou expressões (sem acento, minúsculas). */
  keywords: string[];
  /** Rótulo usado nas sugestões rápidas. */
  quickReply?: string;
}

export const intents: IntentDefinition[] = [
  { id: "saudacao", keywords: ["oi", "ola", "bom dia", "boa tarde", "boa noite", "hello", "eai", "e ai"] },
  { id: "escolher", keywords: ["escolher", "escolha", "qual armacao", "qual oculos", "combina", "meu estilo", "ajuda para escolher", "indicar", "indica", "sugestao", "sugere", "formato do rosto", "formato de rosto"], quickReply: "Quero escolher uma armação" },
  { id: "modelos", keywords: ["modelos", "modelo", "catalogo", "colecao", "armacoes", "disponiveis", "ver oculos", "novidades", "lancamentos", "vitrine"], quickReply: "Quero conhecer os modelos" },
  { id: "sol", keywords: ["sol", "solar", "solares", "escuro", "praia"], quickReply: "Vocês têm óculos de sol?" },
  { id: "grau", keywords: ["grau", "receituario", "receita", "armacao de grau", "oculos de grau", "miopia", "leitura"] },
  { id: "preco", keywords: ["preco", "precos", "valor", "valores", "quanto custa", "quanto e", "orcamento", "custa", "barato", "caro"], quickReply: "Como solicito um orçamento?" },
  { id: "localizacao", keywords: ["onde fica", "endereco", "localizacao", "como chegar", "loja fisica", "shopping", "piramide", "tambau", "mapa", "rota"], quickReply: "Onde fica a loja?" },
  { id: "horario", keywords: ["horario", "horarios", "abre", "fecha", "funcionamento", "aberto", "domingo", "sabado", "feriado"] },
  { id: "pagamento", keywords: ["pagamento", "pagar", "pix", "cartao", "credito", "debito", "parcela", "parcelar", "parcelamento", "boleto", "dinheiro", "formas de pagamento"], quickReply: "Quais formas de pagamento são aceitas?" },
  { id: "atendente", keywords: ["atendente", "humano", "pessoa", "falar com", "whatsapp", "zap", "contato", "telefone", "ligar", "email", "e-mail", "equipe", "vendedor"], quickReply: "Quero falar com um atendente" },
  { id: "lentes", keywords: ["lente", "lentes", "hoya", "multifocal", "antirreflexo", "anti reflexo", "filtro azul", "luz azul", "fotossensivel", "transitions"] },
  { id: "saude", keywords: ["exame", "oftalmo", "oftalmologista", "consulta", "medir grau", "dor", "vista cansada", "diagnostico", "tratamento"] },
  { id: "marcas", keywords: ["marca", "marcas", "grife", "grifes", "multimarcas", "ray ban", "rayban", "ray-ban", "mormaii", "ralph", "vogue", "guess", "versace", "max&co", "max co", "maxco", "colcci"], quickReply: "Quais marcas vocês têm?" },
  { id: "provador", keywords: ["provador", "experimentar", "provar", "camera", "como fica", "virtual"] },
  { id: "agradecimento", keywords: ["obrigado", "obrigada", "valeu", "agradeco", "perfeito", "otimo"] },
];

export const assistantCopy = {
  name: "Assistente Ótica Júlia",
  welcome:
    "Olá! Seja bem-vindo à Ótica Júlia. Posso ajudar você a encontrar uma armação, conhecer nossos modelos ou falar com nossa equipe.",
  demoNote: "Assistente com respostas prontas, sem inteligência artificial. Os modelos mostrados são demonstrativos.",
  fallback:
    "Ainda não tenho essa resposta por aqui. Posso encaminhar você para a equipe da Ótica Júlia, que responde com segurança.",
  inputPlaceholder: "Escreva sua dúvida",
} as const;

export const starterReplies: IntentId[] = ["escolher", "marcas", "sol", "localizacao", "atendente"];

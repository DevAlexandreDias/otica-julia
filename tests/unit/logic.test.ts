import { describe, expect, it } from "vitest";
import { products, getProduct, getVariant } from "@/data/products";
import { normalize, matchesQuery } from "@/lib/text";
import { buildWhatsAppLink, productMessage, quizMessage, whatsappUrl } from "@/lib/whatsapp";
import {
  emptyFilters,
  filterProducts,
  parseFilters,
  serializeFilters,
  availableOptions,
  relatedProducts,
  preferredVariantId,
} from "@/lib/catalog";
import { recommend, summarize, emptyAnswers } from "@/lib/quiz";
import { detectIntent, respond } from "@/lib/assistant";
import { business } from "@/data/business";

describe("texto", () => {
  it("ignora acentos e caixa", () => {
    expect(normalize("Óculos de SOL")).toBe("oculos de sol");
    expect(matchesQuery("Manaíra Tartaruga", "manaira")).toBe(true);
    expect(matchesQuery("Manaíra", "bessa")).toBe(false);
  });
});

describe("catálogo de dados", () => {
  it("tem slugs e referências únicas", () => {
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.reference)).size).toBe(products.length);
  });
  it("marca todos os produtos como demonstrativos e sem preço inventado", () => {
    for (const p of products) {
      expect(p.demo).toBe(true);
      expect(p.brand).toBeNull();
      expect(p.price).toBeUndefined();
      expect(p.variants.length).toBeGreaterThan(0);
    }
  });
  it("retorna a variante pedida ou a primeira", () => {
    const p = getProduct("manaira")!;
    expect(getVariant(p, "vinho").id).toBe("vinho");
    expect(getVariant(p, "inexistente").id).toBe(p.variants[0]!.id);
  });
});

describe("WhatsApp", () => {
  it("monta link wa.me com mensagem codificada", () => {
    const link = buildWhatsAppLink("+55 (83) 98880-6111", "Olá & tudo bem?");
    expect(link).toBe("https://wa.me/5583988806111?text=Ol%C3%A1%20%26%20tudo%20bem%3F");
  });
  it("rejeita números fora do padrão brasileiro", () => {
    expect(buildWhatsAppLink("123", "oi")).toBeNull();
    expect(buildWhatsAppLink("1-800-555-0000", "oi")).toBeNull();
  });
  it("não gera link enquanto o contato estiver desativado", () => {
    expect(business.whatsapp.active).toBe(false);
    expect(whatsappUrl("oi")).toBeNull();
  });
  it("mensagem de produto inclui nome, referência e cor", () => {
    const p = getProduct("bessa")!;
    const msg = productMessage(p, p.variants[1]);
    expect(msg).toContain("Bessa");
    expect(msg).toContain("DEMO-BS05");
    expect(msg).toContain("Preto com lente cinza");
  });
  it("mensagem do guia lista os modelos", () => {
    expect(quizMessage("Seu estilo combina com X.", [getProduct("tambau")!])).toContain("Tambaú");
  });
});

describe("filtros", () => {
  it("lê apenas valores permitidos da URL", () => {
    const f = parseFilters(new URLSearchParams("categoria=sol,hack&formato=gatinho&cor=vinho&ordem=xyz&q=<script>"));
    expect(f.categoria).toEqual(["sol"]);
    expect(f.formato).toEqual(["gatinho"]);
    expect(f.cor).toEqual(["vinho"]);
    expect(f.ordem).toBe("destaques");
  });
  it("filtra por vitrine e favoritos", () => {
    const f = parseFilters(new URLSearchParams("vitrine=personalidade&favoritos=1"));
    expect(f.vitrine).toBe("personalidade");
    expect(filterProducts(products, f, ["bessa", "cabo-branco"]).map((p) => p.slug)).toEqual(["bessa"]);
    expect(parseFilters(new URLSearchParams("vitrine=invalida")).vitrine).toBeNull();
  });
  it("serializa e lê de volta", () => {
    const f = { ...emptyFilters, q: "redondo", categoria: ["grau" as const], novidades: true };
    expect(parseFilters(new URLSearchParams(serializeFilters(f)))).toEqual(f);
  });
  it("filtra por categoria, formato e cor", () => {
    const res = filterProducts(products, { ...emptyFilters, categoria: ["sol"], formato: ["gatinho"] });
    expect(res.map((p) => p.slug)).toEqual(["bessa"]);
    const vinho = filterProducts(products, { ...emptyFilters, cor: ["vinho"] });
    expect(vinho.map((p) => p.slug).sort()).toEqual(["areia-vermelha", "manaira"]);
  });
  it("busca por nome e referência sem acento", () => {
    expect(filterProducts(products, { ...emptyFilters, q: "picaozinho" }).map((p) => p.slug)).toEqual(["picaozinho"]);
    expect(filterProducts(products, { ...emptyFilters, q: "demo-lc12" }).map((p) => p.slug)).toEqual(["lucena"]);
  });
  it("inclui unissex ao filtrar feminino", () => {
    const res = filterProducts(products, { ...emptyFilters, publico: ["feminino"] });
    expect(res.some((p) => p.audience === "unissex")).toBe(true);
    expect(res.some((p) => p.audience === "masculino")).toBe(false);
  });
  it("faixa de preço não retorna produtos sem preço cadastrado", () => {
    expect(filterProducts(products, { ...emptyFilters, precoMin: 0 })).toHaveLength(0);
    expect(availableOptions(products).preco).toBe(false);
  });
  it("escolhe a variante que corresponde à cor filtrada", () => {
    expect(preferredVariantId(getProduct("manaira")!, { cor: ["vinho"] })).toBe("vinho");
  });
  it("relacionados não incluem o próprio produto", () => {
    const p = getProduct("seixas")!;
    const rel = relatedProducts(p, products);
    expect(rel).toHaveLength(3);
    expect(rel.find((r) => r.slug === p.slug)).toBeUndefined();
  });
});

describe("guia de estilo", () => {
  it("gera resumo legível", () => {
    expect(summarize({ ...emptyAnswers, style: "moderno", presence: "marcante", colors: ["tartaruga", "dourado"] })).toBe(
      "Seu estilo combina com armações marcantes, linhas modernas e tons quentes.",
    );
    expect(summarize(emptyAnswers)).toBe("Seu estilo está aberto a descobertas.");
  });
  it("prioriza a finalidade escolhida e o formato", () => {
    const res = recommend(products, { style: "ousado", presence: "marcante", colors: ["vinho"], purpose: "sol", shape: "redondo" });
    expect(res).toHaveLength(3);
    expect(res[0]!.product.slug).toBe("areia-vermelha");
    expect(res[0]!.variantId).toBe("vinho-rose");
    expect(res.every((r) => r.product.category === "sol")).toBe(true);
  });
});

describe("assistente", () => {
  it("reconhece as intenções pedidas no briefing", () => {
    expect(detectIntent("Quero escolher uma armação")).toBe("escolher");
    expect(detectIntent("Quero conhecer os modelos disponíveis")).toBe("modelos");
    expect(detectIntent("Vocês têm óculos de sol?")).toBe("sol");
    expect(detectIntent("Como solicito um orçamento?")).toBe("preco");
    expect(detectIntent("Onde fica a loja?")).toBe("localizacao");
    expect(detectIntent("Quero falar com um atendente")).toBe("atendente");
    expect(detectIntent("Quais formas de pagamento são aceitas?")).toBe("pagamento");
  });
  it("não confunde 'solicito' com 'sol'", () => {
    expect(detectIntent("solicito ajuda")).not.toBe("sol");
  });
  it("não inventa pagamento nem horário", () => {
    expect(respond("aceita pix?", products).text).toContain("ainda não foram cadastradas");
    expect(respond("que horas abre?", products).text).toContain("ainda não foi publicado");
  });
  it("mostra o modelo citado ao perguntar preço", () => {
    const r = respond("quanto custa a Manaíra?", products);
    expect(r.products?.[0]?.slug).toBe("manaira");
    expect(r.actions?.[0]?.kind).toBe("whatsapp");
  });
  it("encaminha para atendimento quando não sabe", () => {
    const r = respond("qual a previsão do tempo?", products);
    expect(r.intent).toBe("fallback");
    expect(r.actions?.some((a) => a.kind === "whatsapp")).toBe(true);
  });
  it("não dá orientação de saúde", () => {
    expect(respond("preciso fazer exame de vista", products).intent).toBe("saude");
  });
  it("responde por formato", () => {
    const r = respond("quero ver armações gatinho", products);
    expect(r.intent).toBe("formato");
    expect(r.products?.length).toBeGreaterThan(0);
  });
});

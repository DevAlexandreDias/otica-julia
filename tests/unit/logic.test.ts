import { describe, expect, it } from "vitest";
import { products, getProduct, getVariant, fullName } from "@/data/products";
import { brands } from "@/data/brands";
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
    expect(matchesQuery("Gatinho Acetato Tartaruga", "acetato tartaruga")).toBe(true);
    expect(matchesQuery("Translúcido", "translucido")).toBe(true);
    expect(matchesQuery("Ray-Ban", "versace")).toBe(false);
  });
});

describe("catálogo de dados", () => {
  it("tem slugs e referências únicas", () => {
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.reference)).size).toBe(products.length);
  });
  it("marca todos os produtos como ilustrativos, com grife cadastrada e sem preço inventado", () => {
    const slugs = brands.map((b) => b.slug);
    for (const p of products) {
      expect(p.demo).toBe(true);
      expect(slugs).toContain(p.brand);
      expect(p.reference.startsWith("DEMO-")).toBe(true);
      expect(p.price).toBeUndefined();
      expect(p.variants.length).toBeGreaterThan(0);
    }
  });
  it("tem modelos de todas as grifes da vitrine", () => {
    for (const b of brands) expect(products.some((p) => p.brand === b.slug)).toBe(true);
  });
  it("monta o nome completo com a grife", () => {
    expect(fullName(getProduct("ray-ban-aviador-metal")!)).toBe("Ray-Ban Aviador Metal");
  });
  it("retorna a variante pedida ou a primeira", () => {
    const p = getProduct("ralph-lauren-gatinho-acetato")!;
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
    const p = getProduct("vogue-gatinho-oversized")!;
    const msg = productMessage(p, p.variants[1]);
    expect(msg).toContain("Vogue Eyewear Gatinho Oversized");
    expect(msg).toContain("DEMO-VO01");
    expect(msg).toContain("Preto com lente cinza");
  });
  it("mensagem do guia lista os modelos", () => {
    expect(quizMessage("Seu estilo combina com X.", [getProduct("ray-ban-aviador-metal")!])).toContain("Ray-Ban Aviador Metal");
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
    expect(filterProducts(products, f, ["vogue-gatinho-oversized", "ray-ban-redondo-metal"]).map((p) => p.slug)).toEqual(["vogue-gatinho-oversized"]);
    expect(parseFilters(new URLSearchParams("vitrine=invalida")).vitrine).toBeNull();
  });
  it("serializa e lê de volta", () => {
    const f = { ...emptyFilters, q: "redondo", categoria: ["grau" as const], novidades: true };
    expect(parseFilters(new URLSearchParams(serializeFilters(f)))).toEqual(f);
  });
  it("filtra por categoria, formato e cor", () => {
    const res = filterProducts(products, { ...emptyFilters, categoria: ["sol"], formato: ["gatinho"] });
    expect(res.map((p) => p.slug)).toEqual(["vogue-gatinho-oversized"]);
    const vinho = filterProducts(products, { ...emptyFilters, cor: ["vinho"] });
    expect(vinho.map((p) => p.slug).sort()).toEqual(["ralph-lauren-gatinho-acetato", "versace-redondo-oversized"]);
  });
  it("filtra por grife e aceita só grifes cadastradas na URL", () => {
    const f = parseFilters(new URLSearchParams("marca=ray-ban,mormaii,marca-falsa"));
    expect(f.marca).toEqual(["ray-ban", "mormaii"]);
    const res = filterProducts(products, f);
    expect(res.length).toBe(6);
    expect(res.every((p) => p.brand === "ray-ban" || p.brand === "mormaii")).toBe(true);
  });
  it("busca por nome e referência sem acento", () => {
    expect(filterProducts(products, { ...emptyFilters, q: "translucido" }).map((p) => p.slug)).toEqual(["vogue-oval-translucido"]);
    expect(filterProducts(products, { ...emptyFilters, q: "demo-mx01" }).map((p) => p.slug)).toEqual(["max-co-quadrado-metal"]);
    expect(filterProducts(products, { ...emptyFilters, q: "ralph lauren" }).every((p) => p.brand === "ralph-lauren")).toBe(true);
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
    expect(preferredVariantId(getProduct("ralph-lauren-gatinho-acetato")!, { cor: ["vinho"] })).toBe("vinho");
  });
  it("relacionados não incluem o próprio produto", () => {
    const p = getProduct("mormaii-retangular-acetato")!;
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
    expect(res[0]!.product.slug).toBe("versace-redondo-oversized");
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
    const r = respond("quanto custa o Ralph Lauren Gatinho Acetato?", products);
    expect(r.products?.[0]?.slug).toBe("ralph-lauren-gatinho-acetato");
    expect(r.actions?.[0]?.kind).toBe("whatsapp");
    expect(respond("quanto custa o Aviador Metal?", products).products?.[0]?.slug).toBe("ray-ban-aviador-metal");
  });
  it("encaminha para atendimento quando não sabe", () => {
    const r = respond("qual a previsão do tempo?", products);
    expect(r.intent).toBe("fallback");
    expect(r.actions?.some((a) => a.kind === "whatsapp")).toBe(true);
  });
  it("não dá orientação de saúde", () => {
    expect(respond("preciso fazer exame de vista", products).intent).toBe("saude");
  });
  it("mostra os modelos da grife citada", () => {
    const r = respond("vocês têm Ray Ban?", products);
    expect(r.intent).toBe("marca");
    expect(r.products?.every((x) => getProduct(x.slug)?.brand === "ray-ban")).toBe(true);
    expect(respond("tem mormaii de sol?", products).products?.every((x) => getProduct(x.slug)?.category === "sol")).toBe(true);
    expect(respond("quais marcas vocês trabalham?", products).intent).toBe("marcas");
  });
  it("responde por formato", () => {
    const r = respond("quero ver armações gatinho", products);
    expect(r.intent).toBe("formato");
    expect(r.products?.length).toBeGreaterThan(0);
  });
});

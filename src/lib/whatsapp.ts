import { business } from "@/data/business";
import type { ColorVariant, Product } from "@/types/catalog";
import { fullName } from "@/data/products";

const MAX_MESSAGE = 1000;

/** Monta um link wa.me com a mensagem codificada. Retorna null para números inválidos. */
export function buildWhatsAppLink(number: string, message: string): string | null {
  const digits = number.replace(/\D/g, "");
  // Brasil: 55 + DDD + 8 ou 9 dígitos
  if (!/^55\d{10,11}$/.test(digits)) return null;
  const text = message.trim().slice(0, MAX_MESSAGE);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Link do WhatsApp da loja. Retorna null enquanto o contato não estiver ativo. */
export function whatsappUrl(message: string): string | null {
  if (!business.whatsapp.active) return null;
  return buildWhatsAppLink(business.whatsapp.number, message);
}

export function productMessage(product: Product, variant?: ColorVariant): string {
  const color = variant ? `, na cor ${variant.name}` : "";
  return `Olá! Conheci a Ótica Júlia pelo site e gostaria de saber mais sobre a armação ${fullName(product)} (ref. ${product.reference})${color}. Poderiam me informar a disponibilidade?`;
}

export function quizMessage(summary: string, picks: Product[]): string {
  const names = picks.map((p) => fullName(p)).join(", ");
  const list = names ? ` Gostei destes modelos: ${names}.` : "";
  return `Olá! Fiz o guia de estilo no site da Ótica Júlia. ${summary}${list} Podem me ajudar a escolher minha armação?`;
}

export function generalMessage(): string {
  return "Olá! Conheci a Ótica Júlia pelo site e gostaria de falar com a equipe.";
}

export function visitMessage(): string {
  return "Olá! Vi o site da Ótica Júlia e gostaria de visitar a loja. Podem me informar o horário de atendimento?";
}

export function priceMessage(product: Product): string {
  return `Olá! Gostaria de saber o valor da armação ${fullName(product)} (ref. ${product.reference}).`;
}

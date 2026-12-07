/**
 * Eventos de interação. Sem scripts de terceiros: os eventos vão para
 * window.dataLayer (compatível com Google Tag Manager) e para um CustomEvent.
 * Ao ligar uma ferramenta de analytics, adicione banner de consentimento (LGPD).
 */
export type AnalyticsEvent =
  | "cta_click"
  | "whatsapp_intent"
  | "product_view"
  | "variant_select"
  | "favorite_toggle"
  | "quick_view"
  | "filter_change"
  | "search"
  | "quiz_start"
  | "quiz_complete"
  | "assistant_open"
  | "assistant_intent"
  | "showroom_interact"
  | "tryon_start"
  | "tryon_capture"
  | "directions_click";

type Props = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: AnalyticsEvent, props: Props = {}): void {
  if (typeof window === "undefined") return;
  const payload = { event, ...props, ts: Date.now() };
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(payload);
  window.dispatchEvent(new CustomEvent("oj:analytics", { detail: payload }));
  if (process.env.NODE_ENV !== "production") console.debug("[analytics]", payload);
}

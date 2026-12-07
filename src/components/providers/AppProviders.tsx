"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { business } from "@/data/business";
import { whatsappUrl } from "@/lib/whatsapp";
import { readJSON, writeJSON, isStringArray } from "@/lib/storage";
import { track } from "@/lib/analytics";
import { Dialog } from "@/components/ui/Dialog";

/* ---------- Avisos (toast) ---------- */
interface ToastCtx {
  notify: (text: string) => void;
}
const ToastContext = createContext<ToastCtx>({ notify: () => {} });
export const useToast = () => useContext(ToastContext);

/* ---------- Favoritos ---------- */
interface FavoritesCtx {
  favorites: string[];
  isFavorite: (slug: string) => boolean;
  toggle: (slug: string, name: string) => void;
  ready: boolean;
}
const FavoritesContext = createContext<FavoritesCtx>({ favorites: [], isFavorite: () => false, toggle: () => {}, ready: false });
export const useFavorites = () => useContext(FavoritesContext);

/* ---------- WhatsApp ---------- */
interface WhatsAppCtx {
  open: (message: string, context: string) => void;
}
const WhatsAppContext = createContext<WhatsAppCtx>({ open: () => {} });
export const useWhatsApp = () => useContext(WhatsAppContext);

/* ---------- Assistente ---------- */
interface AssistantCtx {
  isOpen: boolean;
  setOpen: (v: boolean) => void;
}
const AssistantContext = createContext<AssistantCtx>({ isOpen: false, setOpen: () => {} });
export const useAssistant = () => useContext(AssistantContext);

const FAV_KEY = "oj:favoritos";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notify = useCallback((text: string) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text });
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Lê os favoritos salvos no aparelho depois de montar (evita divergência com o HTML estático)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFavorites(readJSON(FAV_KEY, [], isStringArray));
    setReady(true);
  }, []);
  const toggle = useCallback(
    (slug: string, name: string) => {
      setFavorites((prev) => {
        const has = prev.includes(slug);
        const next = has ? prev.filter((s) => s !== slug) : [...prev, slug];
        writeJSON(FAV_KEY, next);
        notify(has ? `${name} saiu dos favoritos` : `${name} foi salvo nos favoritos`);
        track("favorite_toggle", { slug, state: has ? "off" : "on" });
        return next;
      });
    },
    [notify],
  );
  const favValue = useMemo(() => ({ favorites, isFavorite: (s: string) => favorites.includes(s), toggle, ready }), [favorites, toggle, ready]);

  const [preview, setPreview] = useState<{ message: string; context: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const openWhatsApp = useCallback((message: string, context: string) => {
    track("whatsapp_intent", { context, active: business.whatsapp.active });
    const url = whatsappUrl(message);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    setCopied(false);
    setPreview({ message, context });
  }, []);

  const [assistantOpen, setAssistantOpen] = useState(false);

  const copy = async () => {
    if (!preview) return;
    try {
      await navigator.clipboard.writeText(preview.message);
      setCopied(true);
    } catch {
      notify("Não foi possível copiar. Selecione o texto e copie manualmente.");
    }
  };

  return (
    <ToastContext.Provider value={{ notify }}>
      <FavoritesContext.Provider value={favValue}>
        <WhatsAppContext.Provider value={{ open: openWhatsApp }}>
          <AssistantContext.Provider value={{ isOpen: assistantOpen, setOpen: setAssistantOpen }}>
            {children}

            <Dialog
              open={preview !== null}
              onClose={() => setPreview(null)}
              title="Sua mensagem para a Ótica Júlia"
              description="Prévia do atendimento pelo WhatsApp"
              variant="sheet"
            >
              <div className="space-y-5 px-6 pb-6 pt-4">
                <div className="relative rounded-2xl rounded-tl-sm bg-[#e8f3e6] p-4 text-[0.95rem] leading-relaxed text-[#1f2b1d]">
                  <MessageCircle aria-hidden className="mb-2 size-4 text-[#3c7a44]" />
                  <p className="select-all whitespace-pre-wrap">{preview?.message}</p>
                </div>
                <p role="note" className="rounded-xl border border-champanhe/50 bg-champanhe/10 p-3 text-sm text-bronze">
                  {business.whatsapp.inactiveNotice}
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button type="button" className="btn btn-primary flex-1" onClick={copy}>
                    {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                    {copied ? "Mensagem copiada" : "Copiar mensagem"}
                  </button>
                  <button type="button" className="btn btn-outline flex-1 text-noite" disabled aria-disabled="true" title="Contato não ativo nesta demonstração">
                    Abrir no WhatsApp
                  </button>
                </div>
              </div>
            </Dialog>

            <div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 md:bottom-8">
              {toast ? (
                <p key={toast.id} className="animate-fade-up rounded-full bg-noite px-5 py-3 text-sm text-branco shadow-[var(--shadow-float)]">
                  {toast.text}
                </p>
              ) : null}
            </div>
          </AssistantContext.Provider>
        </WhatsAppContext.Provider>
      </FavoritesContext.Provider>
    </ToastContext.Provider>
  );
}

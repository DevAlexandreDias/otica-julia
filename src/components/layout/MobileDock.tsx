"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useAssistant, useWhatsApp } from "@/components/providers/AppProviders";
import { generalMessage } from "@/lib/whatsapp";
import { GlassesMark } from "@/components/ui/GlassesMark";

/** Barra de atendimento no celular: fica na zona do polegar e não cobre o conteúdo. */
export function MobileDock() {
  const revealAfterHero = usePathname() === "/";
  const { isOpen, setOpen } = useAssistant();
  const { open } = useWhatsApp();
  const [visible, setVisible] = useState(!revealAfterHero);

  useEffect(() => {
    if (!revealAfterHero) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
      return;
    }
    // Na home, aparece depois da narrativa de abertura (não cobre as cenas)
    const onScroll = () => {
      const story = document.getElementById("inicio");
      const end = story ? story.offsetTop + story.offsetHeight - window.innerHeight * 0.6 : window.innerHeight * 0.5;
      setVisible(window.scrollY > end);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [revealAfterHero]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-[55] flex justify-center px-4 pb-safe transition-[transform,opacity] duration-500 md:hidden ${
        visible && !isOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
      aria-hidden={!visible || isOpen}
    >
      <div className="on-dark flex w-full max-w-sm items-center gap-1 rounded-full bg-noite/95 p-1.5 text-branco shadow-[var(--shadow-float)] backdrop-blur">
        <button type="button" className="btn btn-ghost min-h-12 flex-1 gap-2 rounded-full text-[0.92rem]" onClick={() => setOpen(true)} tabIndex={visible ? 0 : -1} aria-controls="assistente" aria-expanded={isOpen}>
          <GlassesMark className="w-6 text-champanhe-claro" />
          Assistente
        </button>
        <button type="button" className="btn btn-light min-h-12 flex-1 gap-2 rounded-full text-[0.92rem]" onClick={() => open(generalMessage(), "dock-mobile")} tabIndex={visible ? 0 : -1}>
          <MessageCircle aria-hidden className="size-4" />
          WhatsApp
        </button>
      </div>
    </div>
  );
}

"use client";

import { MessageCircle } from "lucide-react";
import { useWhatsApp } from "@/components/providers/AppProviders";
import { business } from "@/data/business";

interface Props {
  message: string;
  context: string;
  children: React.ReactNode;
  className?: string;
  icon?: boolean;
  ariaLabel?: string;
}

/** Botão de atendimento: abre o WhatsApp com a mensagem pronta (ou a prévia, enquanto o contato não estiver ativo). */
export function WhatsAppButton({ message, context, children, className = "btn btn-primary", icon = true, ariaLabel }: Props) {
  const { open } = useWhatsApp();
  return (
    <button type="button" className={className} onClick={() => open(message, context)} aria-label={ariaLabel} aria-haspopup={business.whatsapp.active ? undefined : "dialog"}>
      {icon ? <MessageCircle aria-hidden className="size-[1.1em] shrink-0" /> : null}
      {children}
    </button>
  );
}

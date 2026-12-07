"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Esconde visualmente o título (continua para leitores de tela). */
  hideTitle?: boolean;
  description?: string;
  children: React.ReactNode;
  variant?: "center" | "sheet" | "side";
  className?: string;
  labelClose?: string;
}

/**
 * Diálogo acessível baseado no <dialog> nativo: foco preso, Esc fecha,
 * fundo inerte e foco devolvido ao elemento de origem.
 */
export function Dialog({ open, onClose, title, hideTitle, description, children, variant = "center", className = "", labelClose = "Fechar" }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const titleId = `${uid}-titulo`;
  const descId = `${uid}-descricao`;
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      el.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleClose = () => {
      document.documentElement.style.overflow = "";
      returnFocus.current?.focus?.();
      if (open) onClose();
    };
    el.addEventListener("close", handleClose);
    return () => el.removeEventListener("close", handleClose);
  }, [open, onClose]);

  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    [],
  );

  const placement =
    variant === "sheet"
      ? "mt-auto mb-0 w-full max-w-none rounded-t-3xl sm:mb-auto sm:mt-auto sm:max-w-lg sm:rounded-3xl"
      : variant === "side"
        ? "ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md rounded-none"
        : "m-auto w-[min(100%-2rem,56rem)] rounded-3xl";

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className={`oj-dialog max-h-[92dvh] bg-branco p-0 text-grafite shadow-[var(--shadow-float)] backdrop:bg-noite/55 backdrop:backdrop-blur-[2px] ${placement} ${className}`}
      onClick={(e) => {
        // Clique fora do conteúdo (no fundo) fecha
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[inherit] flex-col">
        <div className={`flex items-start justify-between gap-4 px-6 pt-6 ${hideTitle ? "absolute right-0 top-0 z-10" : ""}`}>
          <div className={hideTitle ? "sr-only" : ""}>
            <h2 id={titleId} className="font-display text-2xl text-noite">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="mt-1 text-sm text-cinza">
                {description}
              </p>
            ) : null}
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost -mr-2 -mt-1 size-11 shrink-0 rounded-full bg-branco/80 p-0" aria-label={labelClose}>
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </dialog>
  );
}

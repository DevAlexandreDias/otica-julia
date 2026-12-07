"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

const KEYS = ["oj:favoritos", "oj:assistente", "oj:aviso-demo"];

export function ClearLocalData() {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        className="btn btn-outline text-noite"
        onClick={() => {
          try {
            KEYS.forEach((k) => {
              window.localStorage.removeItem(k);
              window.sessionStorage.removeItem(k);
            });
          } catch {
            /* armazenamento indisponível */
          }
          setDone(true);
        }}
      >
        <Trash2 aria-hidden className="size-4" />
        Apagar dados salvos neste aparelho
      </button>
      <p role="status" className="text-sm text-sucesso">
        {done ? "Pronto. Favoritos e conversa foram apagados. Recarregue a página para ver o efeito." : ""}
      </p>
    </div>
  );
}

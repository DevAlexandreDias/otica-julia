"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { business } from "@/data/business";

const KEY = "oj:aviso-demo";

/** Faixa que identifica a demonstração e explica o que é real e o que é ilustrativo. */
export function DemoBar() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (window.sessionStorage.getItem(KEY) === "1") setHidden(true);
    } catch {
      /* sem armazenamento */
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--demo-bar-h", hidden ? "0px" : "2.25rem");
  }, [hidden]);

  if (hidden) return null;
  return (
    <div className="on-dark relative z-10 bg-marinho text-branco">
      <div className="container-lux flex h-9 items-center justify-center gap-3 pr-12 text-[0.8125rem] sm:pr-[clamp(1.25rem,4vw,3.5rem)]">
        <p className="truncate">
          <span className="font-medium">Demonstração KODEX.</span>{" "}
          <span className="text-branco/85 max-sm:hidden">Modelos e imagens são ilustrativos.</span>
          <span className="text-branco/85 sm:hidden">Conteúdo ilustrativo.</span>
        </p>
        <button type="button" onClick={() => setOpen(true)} className="link-lux shrink-0 font-medium" aria-haspopup="dialog">
          Entenda
        </button>
        <button
          type="button"
          className="absolute right-2 grid size-8 place-items-center rounded-full hover:bg-branco/10"
          aria-label="Ocultar aviso de demonstração"
          onClick={() => {
            setHidden(true);
            try {
              window.sessionStorage.setItem(KEY, "1");
            } catch {
              /* ignora */
            }
          }}
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Sobre esta demonstração" description="O que já vem da Ótica Júlia e o que é ilustrativo">
        <div className="grid gap-6 px-6 pb-7 pt-4 text-[0.95rem] sm:grid-cols-2">
          <section>
            <h3 className="font-sans text-base font-semibold text-noite">Dados da loja (perfil público)</h3>
            <ul className="mt-3 space-y-2 text-cinza">
              <li>Nome, bio e Instagram {business.instagram.handle}</li>
              <li>Telefone {business.phone.display} e e-mail</li>
              <li>Localização: {business.address.venue}</li>
              <li>Grifes do Instagram: {business.brands.filter((b) => b.status === "verificado").map((b) => b.name).join(", ")}</li>
            </ul>
          </section>
          <section>
            <h3 className="font-sans text-base font-semibold text-noite">Ilustrativo nesta versão</h3>
            <ul className="mt-3 space-y-2 text-cinza">
              <li>Os modelos de cada grife: desenhos 3D ilustrativos, sem fotos, logos ou referências oficiais das marcas</li>
              <li>{business.brands.filter((b) => b.status !== "verificado").map((b) => b.name).join(" e ")}: incluídas na vitrine, a confirmar com a loja</li>
              <li>Logotipo redesenhado em fonte parecida, até receber o arquivo oficial</li>
              <li>Botões de WhatsApp mostram a mensagem, mas não enviam</li>
              <li>Horários, formas de pagamento e preços: ainda não informados</li>
            </ul>
          </section>
          <p className="text-sm text-cinza sm:col-span-2">
            Nenhuma informação comercial foi inventada. Os campos marcados como a confirmar são preenchidos com a loja antes da publicação oficial.
          </p>
        </div>
      </Dialog>
    </div>
  );
}

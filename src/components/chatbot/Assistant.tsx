"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowUp, ExternalLink, MessageCircle, Phone, X } from "lucide-react";
import { useAssistant, useWhatsApp } from "@/components/providers/AppProviders";
import { assistantCopy } from "@/data/assistant";
import { getProduct } from "@/data/products";
import { categoryShort, shapeLabel } from "@/data/labels";
import { brandName } from "@/data/brands";
import { greeting, respond, type AssistantAction, type BotReply } from "@/lib/assistant";
import { products } from "@/data/products";
import { readJSON, writeJSON } from "@/lib/storage";
import { asset } from "@/lib/paths";
import { track } from "@/lib/analytics";
import { GlassesMark } from "@/components/ui/GlassesMark";

type Msg = { id: string; from: "user" } & { text: string } | ({ id: string; from: "bot" } & BotReply);

const KEY = "oj:assistente";
const isMsgs = (v: unknown): v is Msg[] => Array.isArray(v) && v.every((m) => m && typeof m === "object" && "from" in m && "text" in m);

export function Assistant() {
  const { isOpen, setOpen } = useAssistant();
  const { open: openWhatsApp } = useWhatsApp();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const saved = readJSON<Msg[]>(KEY, [], isMsgs, "session");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMsgs(saved.length ? saved : [{ id: "boas-vindas", from: "bot", ...greeting() }]);
  }, []);

  useEffect(() => {
    if (msgs.length) writeJSON(KEY, msgs.slice(-40), "session");
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => {
    if (!isOpen) return;
    track("assistant_open");
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, setOpen]);

  const send = useCallback((text: string) => {
    const clean = text.trim().slice(0, 300);
    if (!clean) return;
    setMsgs((m) => [...m, { id: `u${Date.now()}`, from: "user", text: clean }]);
    setInput("");
    setTyping(true);
    window.setTimeout(() => {
      const reply = respond(clean, products);
      track("assistant_intent", { intent: reply.intent });
      setMsgs((m) => [...m, { id: `b${Date.now()}`, from: "bot", ...reply }]);
      setTyping(false);
    }, 420);
  }, []);

  const runAction = (a: AssistantAction) => {
    if (a.kind === "reply") send(a.text);
    if (a.kind === "whatsapp") openWhatsApp(a.message, "assistente");
  };

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  return (
    <>
      {/* Botão flutuante (desktop). No celular, o acesso fica na barra inferior. */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="assistente"
        className={`group fixed bottom-6 right-6 z-[60] hidden items-center gap-3 rounded-full bg-noite py-2 pl-2 pr-5 text-branco shadow-[var(--shadow-float)] transition-transform duration-300 hover:-translate-y-0.5 md:flex ${isOpen ? "pointer-events-none opacity-0" : ""}`}
      >
        <span className="grid size-10 place-items-center rounded-full bg-marinho">
          <GlassesMark className="w-6 text-champanhe-claro" />
        </span>
        <span className="text-sm font-medium">Assistente</span>
      </button>

      <section
        id="assistente"
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        hidden={!isOpen}
        className="fixed inset-0 z-[65] flex flex-col bg-marfim md:inset-auto md:bottom-6 md:right-6 md:h-[min(40rem,calc(100dvh-7rem))] md:w-[25rem] md:overflow-hidden md:rounded-3xl md:shadow-[var(--shadow-float)]"
      >
        <header className="on-dark flex items-center gap-3 bg-noite px-5 py-4 text-branco">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-marinho">
            <GlassesMark className="w-6 text-champanhe-claro" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-sans text-base font-semibold">{assistantCopy.name}</h2>
            <p className="truncate text-xs text-branco/70">Respostas prontas, sem inteligência artificial</p>
          </div>
          <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full hover:bg-branco/10" aria-label="Fechar assistente">
            <X aria-hidden className="size-5" />
          </button>
        </header>

        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5" aria-live="polite" aria-relevant="additions">
          {msgs.map((m) =>
            m.from === "user" ? (
              <p key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-marinho px-4 py-2.5 text-[0.95rem] text-branco">
                <span className="sr-only">Você: </span>
                {m.text}
              </p>
            ) : (
              <div key={m.id} className="max-w-[92%] space-y-3">
                <p className="w-fit rounded-2xl rounded-bl-sm bg-branco px-4 py-3 text-[0.95rem] leading-relaxed shadow-[var(--shadow-soft)]">
                  <span className="sr-only">Assistente: </span>
                  {m.text}
                </p>
                {m.products?.length ? (
                  <ul className="flex snap-x gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                    {m.products.map(({ slug, variantId }) => {
                      const p = getProduct(slug);
                      if (!p) return null;
                      const v = p.variants.find((x) => x.id === variantId) ?? p.variants[0]!;
                      return (
                        <li key={slug} className="w-40 shrink-0 snap-start">
                          <Link href={`/produto/${p.slug}/`} onClick={() => setOpen(false)} className="block rounded-2xl bg-branco p-2 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5">
                            <span className="block aspect-[4/3] rounded-xl bg-areia/60">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={asset(v.images.front)} alt="" className="size-full object-contain" loading="lazy" decoding="async" />
                            </span>
                            <span className="mt-2 block px-1 text-[0.7rem] font-semibold text-bronze">{brandName(p.brand)}</span>
                            <span className="block px-1 font-display text-lg leading-tight text-noite">{p.name}</span>
                            <span className="block px-1 pb-1 text-xs text-cinza">
                              {categoryShort[p.category]}, {shapeLabel[p.shape].toLowerCase()}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                {m.actions?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {m.actions.map((a) => {
                      const cls = "chip min-h-10 text-[0.85rem]";
                      if (a.kind === "link")
                        return (
                          <Link key={a.label} href={a.href} className={cls} onClick={() => setOpen(false)}>
                            {a.label}
                          </Link>
                        );
                      if (a.kind === "external")
                        return (
                          <a key={a.label} href={a.href} target="_blank" rel="noopener noreferrer" className={cls}>
                            {a.label}
                            <ExternalLink aria-hidden className="size-3.5" />
                            <span className="sr-only">(abre em nova aba)</span>
                          </a>
                        );
                      if (a.kind === "tel")
                        return (
                          <a key={a.label} href={a.href} className={cls}>
                            <Phone aria-hidden className="size-3.5" />
                            {a.label}
                          </a>
                        );
                      return (
                        <button key={a.label} type="button" className={`${cls} ${a.kind === "whatsapp" ? "border-marinho text-marinho" : ""}`} onClick={() => runAction(a)}>
                          {a.kind === "whatsapp" ? <MessageCircle aria-hidden className="size-3.5" /> : null}
                          {a.label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ),
          )}
          {typing ? (
            <p className="flex w-fit items-center gap-1 rounded-2xl bg-branco px-4 py-3" aria-label="Assistente digitando">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-pulse rounded-full bg-mocha" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </p>
          ) : null}
        </div>

        <form
          className="flex items-center gap-2 border-t border-linha bg-branco px-3 py-3 pb-safe"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <label htmlFor="assistente-campo" className="sr-only">
            Sua pergunta
          </label>
          <input
            ref={inputRef}
            id="assistente-campo"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={300}
            autoComplete="off"
            placeholder={assistantCopy.inputPlaceholder}
            className="min-h-12 flex-1 rounded-full border border-linha bg-marfim px-4 text-base outline-none focus-visible:border-marinho"
          />
          <button type="submit" className="btn btn-primary size-12 rounded-full p-0" aria-label="Enviar pergunta" disabled={!input.trim()}>
            <ArrowUp aria-hidden className="size-5" />
          </button>
        </form>
        <p className="bg-branco px-5 pb-3 text-[0.72rem] leading-snug text-cinza">{assistantCopy.demoNote}</p>
      </section>
    </>
  );
}

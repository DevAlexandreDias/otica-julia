"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, RefreshCw } from "lucide-react";
import type { ColorFamily, FrameShape, Presence, StyleTag } from "@/types/catalog";
import { products } from "@/data/products";
import { brandName } from "@/data/brands";
import { colorFamilyLabel, colorFamilySwatch, shapeLabel } from "@/data/labels";
import { emptyAnswers, recommend, summarize, type Purpose, type QuizAnswers } from "@/lib/quiz";
import { quizMessage } from "@/lib/whatsapp";
import { asset } from "@/lib/paths";
import { track } from "@/lib/analytics";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { ShapeIcon } from "./ShapeIcon";

const STYLE_OPTIONS: { value: StyleTag; label: string; hint: string }[] = [
  { value: "minimalista", label: "Minimalista", hint: "Menos é mais." },
  { value: "classico", label: "Clássico", hint: "Peças que atravessam o tempo." },
  { value: "moderno", label: "Moderno", hint: "Atual, com linhas limpas." },
  { value: "ousado", label: "Ousado", hint: "Gosto de ser notado." },
];
const PRESENCE_OPTIONS: { value: Presence; label: string; hint: string }[] = [
  { value: "discreta", label: "Discreta", hint: "Quase some no rosto." },
  { value: "marcante", label: "Marcante", hint: "Presença forte, sem medo." },
  { value: "leve", label: "Leve", hint: "Fina e delicada." },
  { value: "estruturada", label: "Estruturada", hint: "Linhas firmes e definidas." },
];
const COLOR_OPTIONS: ColorFamily[] = ["preto", "tartaruga", "dourado", "prateado", "azul", "vinho", "verde", "cristal", "rose", "grafite"];
const PURPOSE_OPTIONS: { value: Purpose; label: string; hint: string }[] = [
  { value: "grau", label: "Óculos de grau", hint: "Para usar com a sua receita." },
  { value: "sol", label: "Óculos de sol", hint: "Para os dias claros de João Pessoa." },
  { value: "ambos", label: "Quero explorar os dois", hint: "Mostre tudo o que combina." },
];
const SHAPE_OPTIONS: FrameShape[] = ["redondo", "quadrado", "retangular", "gatinho", "aviador", "oval"];

const STEPS = [
  "Qual estilo representa você?",
  "Qual tipo de armação você prefere?",
  "Quais cores fazem parte do seu estilo?",
  "O que você procura?",
  "Qual formato chama mais a sua atenção?",
] as const;

const MAX_COLORS = 3;

export function StyleQuiz() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<QuizAnswers>(emptyAnswers);
  const [done, setDone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  // Move o foco para a pergunta só depois de uma ação do visitante (nunca ao carregar a página)
  const moveFocus = useRef(false);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step, done]);

  const answered = [!!a.style, !!a.presence, true, !!a.purpose, !!a.shape][step];
  const results = done ? recommend(products, a, 3) : [];
  const summary = summarize(a);

  const update = (patch: Partial<QuizAnswers>) => {
    if (!started.current) {
      started.current = true;
      track("quiz_start");
    }
    setA((prev) => ({ ...prev, ...patch }));
  };

  const next = () => {
    moveFocus.current = true;
    if (step < STEPS.length - 1) setStep(step + 1);
    else {
      setDone(true);
      track("quiz_complete", { style: a.style ?? "", presence: a.presence ?? "", purpose: a.purpose ?? "", shape: a.shape ?? "" });
    }
  };

  const restart = () => {
    moveFocus.current = true;
    setA(emptyAnswers);
    setStep(0);
    setDone(false);
    started.current = false;
  };

  const catalogLink = () => {
    const p = new URLSearchParams();
    if (a.purpose && a.purpose !== "ambos") p.set("categoria", a.purpose);
    if (a.shape && a.shape !== "indiferente") p.set("formato", a.shape);
    if (a.colors.length) p.set("cor", a.colors.join(","));
    return `/colecao/${p.toString() ? `?${p}` : ""}`;
  };

  const tile =
    "relative flex h-full cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-linha bg-branco p-5 text-left transition hover:border-mocha has-[:checked]:border-noite has-[:checked]:bg-noite has-[:checked]:text-branco has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-marinho-2";

  return (
    <section id="estilo" aria-labelledby="estilo-titulo" className="bg-areia py-[clamp(5rem,10vw,8rem)]">
      <div className="container-lux">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <h2 id="estilo-titulo" className="text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-noite">
              Qual óculos combina com você?
            </h2>
            <p className="mt-5 max-w-sm leading-relaxed text-cinza">
              Cinco perguntas rápidas sobre o seu gosto. As sugestões seguem regras simples de estilo, sem análise do rosto e sem avaliação de saúde.
            </p>
            {!done ? (
              <ol className="mt-8 hidden space-y-2 text-sm lg:block" aria-label="Etapas">
                {STEPS.map((s, i) => (
                  <li key={s} className={`flex items-center gap-3 ${i === step ? "text-noite" : "text-cinza"}`} aria-current={i === step ? "step" : undefined}>
                    <span className={`grid size-7 place-items-center rounded-full border text-xs ${i < step ? "border-noite bg-noite text-branco" : i === step ? "border-noite" : "border-linha"}`}>
                      {i < step ? <Check aria-hidden className="size-3.5" /> : i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            ) : null}
          </div>

          <div className="rounded-[2rem] bg-marfim p-6 shadow-[var(--shadow-soft)] sm:p-10">
            {!done ? (
              <form
                key={step}
                className="animate-[fade-up_0.5s_var(--ease-lux)_both]"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (answered) next();
                }}
              >
                <div className="mb-6 flex items-center justify-between gap-4 text-sm text-cinza">
                  <span>
                    Etapa {step + 1} de {STEPS.length}
                  </span>
                  <span aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-linha">
                    <span className="block h-full rounded-full bg-noite transition-[width] duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
                  </span>
                </div>
                <fieldset>
                  <legend className="w-full">
                    <h3 ref={heading} tabIndex={-1} className="text-[clamp(1.8rem,3.4vw,2.6rem)] text-noite outline-none">
                      {STEPS[step]}
                    </h3>
                    {step === 2 ? <span className="mt-2 block text-sm text-cinza">Escolha até três cores. Esta etapa é opcional.</span> : null}
                  </legend>

                  <div className="mt-7">
                    {step === 0 ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {STYLE_OPTIONS.map((o) => (
                          <label key={o.value} className={tile}>
                            <input type="radio" name="style" className="sr-only" checked={a.style === o.value} onChange={() => update({ style: o.value })} />
                            <span className="font-display text-2xl">{o.label}</span>
                            <span className="text-sm opacity-75">{o.hint}</span>
                          </label>
                        ))}
                      </div>
                    ) : null}

                    {step === 1 ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {PRESENCE_OPTIONS.map((o) => (
                          <label key={o.value} className={tile}>
                            <input type="radio" name="presence" className="sr-only" checked={a.presence === o.value} onChange={() => update({ presence: o.value })} />
                            <span className="font-display text-2xl">{o.label}</span>
                            <span className="text-sm opacity-75">{o.hint}</span>
                          </label>
                        ))}
                      </div>
                    ) : null}

                    {step === 2 ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                        {COLOR_OPTIONS.map((c) => {
                          const checked = a.colors.includes(c);
                          const disabled = !checked && a.colors.length >= MAX_COLORS;
                          return (
                            <label key={c} className={`${tile} items-center !justify-start p-4 text-center ${disabled ? "cursor-not-allowed opacity-45" : ""}`}>
                              <input
                                type="checkbox"
                                className="sr-only"
                                checked={checked}
                                disabled={disabled}
                                onChange={() => update({ colors: checked ? a.colors.filter((x) => x !== c) : [...a.colors, c] })}
                              />
                              <span aria-hidden className="size-10 rounded-full ring-1 ring-noite/15" style={{ background: colorFamilySwatch[c] }} />
                              <span className="text-sm font-medium">{colorFamilyLabel[c]}</span>
                            </label>
                          );
                        })}
                      </div>
                    ) : null}

                    {step === 3 ? (
                      <div className="grid gap-3 sm:grid-cols-3">
                        {PURPOSE_OPTIONS.map((o) => (
                          <label key={o.value} className={tile}>
                            <input type="radio" name="purpose" className="sr-only" checked={a.purpose === o.value} onChange={() => update({ purpose: o.value })} />
                            <span className="font-display text-2xl">{o.label}</span>
                            <span className="text-sm opacity-75">{o.hint}</span>
                          </label>
                        ))}
                      </div>
                    ) : null}

                    {step === 4 ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {SHAPE_OPTIONS.map((s) => (
                          <label key={s} className={`${tile} items-center text-center`}>
                            <input type="radio" name="shape" className="sr-only" checked={a.shape === s} onChange={() => update({ shape: s })} />
                            <ShapeIcon shape={s} className="h-10 w-full max-w-[8.5rem]" />
                            <span className="text-[0.95rem] font-medium">{shapeLabel[s]}</span>
                          </label>
                        ))}
                        <label className={`${tile} col-span-2 items-center text-center sm:col-span-3`}>
                          <input type="radio" name="shape" className="sr-only" checked={a.shape === "indiferente"} onChange={() => update({ shape: "indiferente" })} />
                          <span className="text-[0.95rem] font-medium">Ainda não sei, quero ver opções</span>
                        </label>
                      </div>
                    ) : null}
                  </div>
                </fieldset>

                <div className="mt-8 flex items-center justify-between gap-3">
                  {step > 0 ? (
                    <button
                      type="button"
                      className="btn btn-ghost text-noite"
                      onClick={() => {
                        moveFocus.current = true;
                        setStep(step - 1);
                      }}
                    >
                      <ArrowLeft aria-hidden className="size-4" />
                      Voltar
                    </button>
                  ) : (
                    <span />
                  )}
                  <button type="submit" className="btn btn-primary min-w-40" disabled={!answered}>
                    {step === STEPS.length - 1 ? "Ver sugestões" : step === 2 && !a.colors.length ? "Pular esta etapa" : "Continuar"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="animate-[fade-up_0.6s_var(--ease-lux)_both]">
                <h3 ref={heading} tabIndex={-1} className="text-[clamp(1.8rem,3.4vw,2.6rem)] text-noite outline-none">
                  {summary}
                </h3>
                <p className="mt-3 text-sm text-cinza">Sugestões com base nas suas respostas. Os modelos desta versão são demonstrativos.</p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-3">
                  {results.map((r) => {
                    const v = r.product.variants.find((x) => x.id === r.variantId) ?? r.product.variants[0]!;
                    return (
                      <li key={r.product.slug}>
                        <Link href={`/produto/${r.product.slug}/?cor=${v.id}`} className="group block rounded-2xl bg-branco p-3 shadow-[var(--shadow-soft)] transition hover:-translate-y-1">
                          <span className="block aspect-[4/3] rounded-xl bg-[radial-gradient(90%_80%_at_50%_35%,#fffdf9_0%,#efe7db_70%,#e7ddcf_100%)]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={asset(v.images.front)} alt="" className="size-full object-contain p-2" loading="lazy" width={1600} height={1200} />
                          </span>
                          <span className="mt-3 block px-1 text-xs font-semibold tracking-[0.03em] text-bronze">{brandName(r.product.brand)}</span>
                          <span className="block px-1 font-display text-2xl text-noite">{r.product.name}</span>
                          <span className="block px-1 pb-1 text-xs text-cinza">
                            {r.reasons.length ? `Combina em ${r.reasons.join(", ")}` : "Uma boa opção para começar"}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <WhatsAppButton message={quizMessage(summary, results.map((r) => r.product))} context="guia-estilo" className="btn btn-primary">
                    Quero ajuda para escolher minha armação
                  </WhatsAppButton>
                  <Link href={catalogLink()} className="btn btn-outline text-noite">
                    Ver mais opções na coleção
                  </Link>
                  <button type="button" className="btn btn-ghost text-noite" onClick={restart}>
                    <RefreshCw aria-hidden className="size-4" />
                    Refazer o guia
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

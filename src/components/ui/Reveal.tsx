"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Revelação por máscara ao entrar na tela (uma vez).
 * Sem efeito para quem prefere movimento reduzido.
 */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-shown={shown}
      className={`transition-[clip-path,transform,opacity] duration-[1400ms] ease-[var(--ease-lux)] [clip-path:inset(12%_8%_12%_8%_round_2rem)] [transform:scale(1.04)] data-[shown=true]:[clip-path:inset(0_0_0_0_round_0)] data-[shown=true]:[transform:none] lite:[clip-path:none] lite:[transform:none] ${className}`}
    >
      {children}
    </div>
  );
}

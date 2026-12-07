/** Pequeno sinal gráfico de óculos (usado em botões e no favicon). */
export function GlassesMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden className={className}>
      <circle cx="12" cy="11" r="7.5" />
      <circle cx="36" cy="11" r="7.5" />
      <path d="M19.5 9.5c2.6-2.2 6.4-2.2 9 0" />
      <path d="M4.5 9 1.5 6.5M43.5 9l3-2.5" />
    </svg>
  );
}

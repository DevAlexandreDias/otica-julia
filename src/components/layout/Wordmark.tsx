/**
 * Assinatura tipográfica PROVISÓRIA inspirada no logotipo do Instagram
 * ("Ótica" sobre "Júlia" em letra cursiva). Substituir pelo arquivo vetorial
 * oficial quando a loja enviar.
 */
export function Wordmark({ tone = "dark", size = "md", className = "" }: { tone?: "dark" | "light"; size?: "sm" | "md" | "lg"; className?: string }) {
  const color = tone === "light" ? "text-branco" : "text-marinho";
  const scale = size === "lg" ? "text-[3.6rem]" : size === "sm" ? "text-[1.75rem]" : "text-[2.15rem]";
  return (
    <span className={`inline-flex flex-col items-center leading-none ${color} ${className}`}>
      <span className="font-sans text-[0.62em] font-medium tracking-[0.06em]" style={{ fontSize: size === "lg" ? "1.05rem" : size === "sm" ? "0.62rem" : "0.72rem" }}>
        Ótica
      </span>{" "}
      <span className={`font-script ${scale} -mt-[0.12em] leading-[0.9]`}>Júlia</span>
    </span>
  );
}

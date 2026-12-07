import Link from "next/link";
import { Wordmark } from "@/components/layout/Wordmark";

export default function NotFound() {
  return (
    <main className="on-dark flex min-h-svh flex-col items-center justify-center bg-noite px-6 text-center text-branco">
      <Link href="/">
        <Wordmark tone="light" size="md" />
        <span className="sr-only">, página inicial</span>
      </Link>
      <h1 className="mt-12 max-w-[16ch] text-[clamp(2.4rem,6vw,4.2rem)] leading-none">Esta página saiu de foco.</h1>
      <p className="mt-5 max-w-md text-branco/75">O endereço pode ter mudado. Que tal voltar para a coleção ou para a página inicial?</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/colecao/" className="btn btn-light">Ver a coleção</Link>
        <Link href="/" className="btn btn-outline text-branco">Ir para o início</Link>
      </div>
    </main>
  );
}

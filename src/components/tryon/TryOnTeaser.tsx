import Link from "next/link";
import { asset } from "@/lib/paths";
import { getProduct } from "@/data/products";
import { FaceIllustration } from "./FaceIllustration";

const SAMPLE = getProduct("versace-redondo-oversized")!;

/** Chamada para o provador demonstrativo. */
export function TryOnTeaser() {
  const v = SAMPLE.variants[0]!;
  return (
    <section aria-labelledby="provador-titulo" className="bg-marfim py-[clamp(4rem,8vw,7rem)]">
      <div className="container-lux">
      <div className="grid items-center gap-10 rounded-[2.5rem] bg-branco p-8 shadow-[var(--shadow-soft)] md:grid-cols-2 md:p-14">
        <div className="relative mx-auto aspect-square w-full max-w-sm">
          <FaceIllustration className="absolute inset-0 size-full" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(v.images.tryOn)} alt="" className="absolute left-1/2 top-[40.5%] w-[58%] -translate-x-1/2 -translate-y-1/2" loading="lazy" width={1200} height={460} />
        </div>
        <div>
          <h2 id="provador-titulo" className="text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] text-noite">
            Veja como fica em você.
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-cinza">
            Troque modelos e cores sobre um rosto ilustrado e tenha uma ideia das proporções antes de visitar a loja. A simulação é aproximada e não substitui a prova presencial.
          </p>
          <Link href="/provador/" className="btn btn-primary mt-8">
            Abrir o provador
          </Link>
        </div>
      </div>
      </div>
    </section>
  );
}

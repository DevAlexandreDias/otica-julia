import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { brands } from "@/data/brands";
import { products } from "@/data/products";

/** Diretório de grifes: o coração da vitrine multimarcas. */
export function BrandsSection() {
  return (
    <section id="grifes" aria-labelledby="grifes-titulo" className="bg-marfim pt-[clamp(5rem,10vw,8rem)]">
      <div className="container-lux grid gap-10 lg:grid-cols-[1fr_2.2fr] lg:gap-16">
        <div className="flex flex-col justify-between gap-6">
          <div>
            <h2 id="grifes-titulo" className="text-[clamp(2.6rem,5vw,4.25rem)] text-noite">
              Grifes
            </h2>
            <p className="mt-5 max-w-sm text-[1.0625rem] leading-relaxed text-cinza">
              Óculos de sol e armações de grau das melhores grifes, reunidos em uma só vitrine.
            </p>
          </div>
          <p className="max-w-sm text-sm text-cinza">
            <span className="demo-tag mr-2 align-middle">Demonstração</span>
            Os modelos mostrados são ilustrações em 3D. Fotos e logotipos oficiais entram com o material das marcas.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((b) => {
            const count = products.filter((p) => p.brand === b.slug).length;
            return (
              <li key={b.slug}>
                <Link
                  href={`/colecao/?marca=${b.slug}`}
                  className="group flex h-full min-h-[9.5rem] flex-col justify-between rounded-[1.5rem] bg-branco p-5 shadow-[var(--shadow-soft)] transition-colors duration-300 hover:bg-noite hover:text-branco"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-display text-[clamp(1.45rem,2.2vw,1.85rem)] leading-tight text-noite transition-colors group-hover:text-branco">{b.name}</span>
                    <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-mocha transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-champanhe-claro" />
                  </span>
                  <span className="mt-4 block text-sm leading-snug text-cinza transition-colors group-hover:text-branco/75">
                    {b.note}
                    <span className="mt-1 block text-xs">{count === 1 ? "1 modelo na vitrine" : `${count} modelos na vitrine`}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import Link from "next/link";
import { getProduct, products } from "@/data/products";
import { asset } from "@/lib/paths";
import { ProductCard } from "./ProductCard";

const pick = (slug: string) => getProduct(slug)!;

/** Vitrine da home: composição editorial com cards de tamanhos diferentes. */
export function CollectionShowcase() {
  const brandCount = new Set(products.map((p) => p.brand)).size;
  return (
    <section id="colecao" aria-labelledby="colecao-titulo" className="bg-marfim py-[clamp(5rem,10vw,9rem)]">
      <div className="container-lux grid gap-x-6 gap-y-14 md:grid-cols-6">
        <div className="flex flex-col justify-end md:col-span-2 md:pb-16">
          <h2 id="colecao-titulo" className="text-[clamp(2.6rem,5vw,4.25rem)] text-noite">
            A coleção
          </h2>
          <p className="mt-5 max-w-sm text-[1.0625rem] leading-relaxed text-cinza">
            Armações de grau e óculos de sol de várias grifes, para comparar formatos, cores e materiais lado a lado.
          </p>
          <ul className="mt-7 flex flex-wrap gap-2" aria-label="Atalhos da coleção">
            <li><Link className="chip" href="/colecao/?categoria=grau">Óculos de grau</Link></li>
            <li><Link className="chip" href="/colecao/?categoria=sol">Óculos de sol</Link></li>
            <li><Link className="chip" href="/colecao/?novidades=1">Novidades</Link></li>
          </ul>
          <p className="mt-7 max-w-sm text-sm text-cinza">
            <span className="demo-tag mr-2 align-middle">Demonstração</span>
            Imagens ilustrativas em 3D, organizadas por grife. O catálogo real entra com as fotos e referências da loja.
          </p>
        </div>

        <div className="md:col-span-4">
          <ProductCard product={pick("ray-ban-aviador-metal")} size="wide" />
        </div>

        {["ralph-lauren-gatinho-acetato", "versace-redondo-oversized", "mormaii-retangular-esportivo"].map((slug) => (
          <div key={slug} className="md:col-span-2">
            <ProductCard product={pick(slug)} />
          </div>
        ))}

        <Link
          href="/colecao/"
          className="on-dark group relative isolate flex min-h-[22rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-noite p-8 text-branco md:col-span-4 md:p-10"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset("/editorial/trio.webp")}
            alt=""
            width={2000}
            height={1000}
            loading="lazy"
            className="absolute inset-x-0 bottom-0 -z-10 w-full translate-y-[8%] object-contain opacity-95 transition-transform duration-1000 ease-[var(--ease-lux)] group-hover:translate-y-[4%] group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 -z-20 bg-[radial-gradient(80%_70%_at_50%_100%,#2a5096_0%,#142546_55%,#0e1b35_100%)]" />
          <p className="max-w-md font-display text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.08]">
            {products.length} modelos de {brandCount} grifes, do discreto ao marcante.
          </p>
          <span className="btn btn-light mt-8 w-fit">Ver todos os modelos</span>
        </Link>

        <div className="md:col-span-2">
          <ProductCard product={pick("vogue-gatinho-oversized")} />
        </div>
      </div>
    </section>
  );
}

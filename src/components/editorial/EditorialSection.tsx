import Link from "next/link";
import { collections } from "@/data/collections";
import { fullName, getProduct } from "@/data/products";
import { asset } from "@/lib/paths";
import { Reveal } from "@/components/ui/Reveal";

const productNames = (slugs: string[]) =>
  slugs
    .map((s) => {
      const p = getProduct(s);
      return p ? fullName(p) : undefined;
    })
    .filter(Boolean)
    .join(", ");

/** Seção editorial: três painéis com composições diferentes, mesma identidade. */
export function EditorialSection() {
  const [atemporal, personalidade, perspectivas] = collections as [(typeof collections)[0], (typeof collections)[0], (typeof collections)[0]];
  return (
    <section id="editorial" aria-labelledby="editorial-titulo" className="overflow-hidden bg-marfim pb-[clamp(5rem,10vw,9rem)]">
      <div className="container-lux">
        <h2 id="editorial-titulo" className="max-w-[18ch] text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[1] text-noite">
          Não é apenas uma armação. É uma expressão.
        </h2>
      </div>

      {/* 01: muito espaço, composição leve */}
      <article className="container-lux mt-[clamp(3.5rem,8vw,7rem)] grid items-center gap-10 md:grid-cols-12">
        <div className="md:col-span-4 md:col-start-2">
          <p className="font-display text-2xl text-bronze">{atemporal.index}</p>
          <h3 className="mt-2 text-[clamp(2rem,3.6vw,3rem)] text-noite">{atemporal.title}</h3>
          <p className="mt-3 text-lg text-noite/80">{atemporal.lede}</p>
          <p className="mt-4 max-w-sm leading-relaxed text-cinza">{atemporal.description}</p>
          <p className="mt-5 text-sm text-cinza">Modelos: {productNames(atemporal.productSlugs)}</p>
          <Link href={`/colecao/?vitrine=${atemporal.id}`} className="link-lux mt-6 inline-block font-medium text-marinho">
            Ver a vitrine {atemporal.title}
          </Link>
        </div>
        <Reveal className="md:col-span-6 md:col-start-7">
          <div className="relative aspect-square w-full overflow-hidden rounded-full bg-[radial-gradient(70%_70%_at_40%_35%,#ffffff_0%,#f1ebe1_60%,#e7ddcf_100%)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/editorial/still-cabo-branco.webp")} alt="Armação redonda dourada de metal fino, vista de cima sobre fundo claro" width={1600} height={1600} loading="lazy" className="size-full object-contain p-[8%]" />
          </div>
        </Reveal>
      </article>

      {/* 02: enquadramento próximo, tipografia ousada, fundo escuro */}
      <article className="on-dark relative mt-[clamp(4rem,9vw,8rem)] bg-noite text-branco">
        <div className="container-lux grid items-stretch gap-0 md:grid-cols-12">
          <Reveal className="relative -mx-[clamp(1.25rem,4vw,3.5rem)] min-h-[24rem] overflow-hidden md:col-span-7 md:mx-0 md:-ml-[clamp(1.25rem,4vw,3.5rem)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/editorial/detalhe.webp")} alt="Detalhe aproximado da dobradiça e do acetato tartaruga" width={1400} height={1400} loading="lazy" className="absolute inset-0 size-full scale-125 object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-noite/90 max-md:bg-gradient-to-t" />
          </Reveal>
          <div className="relative py-14 md:col-span-5 md:py-24 md:pl-10">
            <p className="font-display text-2xl text-champanhe">{personalidade.index}</p>
            <h3 className="mt-2 text-[clamp(2.6rem,5.2vw,4.6rem)] leading-[0.98]">{personalidade.title}</h3>
            <p className="mt-5 text-lg text-branco/85">{personalidade.lede}</p>
            <p className="mt-4 max-w-sm leading-relaxed text-branco/70">{personalidade.description}</p>
            <p className="mt-5 text-sm text-branco/60">Modelos: {productNames(personalidade.productSlugs)}</p>
            <Link href={`/colecao/?vitrine=${personalidade.id}`} className="btn btn-light mt-8">
              Ver a vitrine
            </Link>
          </div>
        </div>
      </article>

      {/* 03: luz, textura e contraste */}
      <article className="container-lux mt-[clamp(4rem,9vw,8rem)] grid items-center gap-10 md:grid-cols-12">
        <Reveal className="order-2 md:order-1 md:col-span-7">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-[linear-gradient(115deg,#e7ddcf_0%,#e7ddcf_48%,#d8cab6_48%,#d8cab6_100%)]">
            <div aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.18)_0_2px,transparent_2px_18px)] mix-blend-soft-light" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/editorial/still-tambau.webp")} alt="Óculos aviador dourado com lente verde, sob luz lateral" width={1600} height={1600} loading="lazy" className="relative aspect-[5/4] w-full object-cover" />
          </div>
        </Reveal>
        <div className="order-1 md:order-2 md:col-span-4 md:col-start-9">
          <p className="font-display text-2xl text-bronze">{perspectivas.index}</p>
          <h3 className="mt-2 text-[clamp(2rem,3.6vw,3rem)] text-noite">{perspectivas.title}</h3>
          <p className="mt-3 text-lg text-noite/80">{perspectivas.lede}</p>
          <p className="mt-4 max-w-sm leading-relaxed text-cinza">{perspectivas.description}</p>
          <p className="mt-5 text-sm text-cinza">Modelos: {productNames(perspectivas.productSlugs)}</p>
          <Link href={`/colecao/?vitrine=${perspectivas.id}`} className="link-lux mt-6 inline-block font-medium text-marinho">
            Ver a vitrine {perspectivas.title}
          </Link>
        </div>
      </article>
    </section>
  );
}

"use client";

import Link from "next/link";
import { brands } from "@/data/brands";
import { getProduct, products } from "@/data/products";
import { shapeLabel } from "@/data/labels";
import type { FrameShape } from "@/types/catalog";
import { asset } from "@/lib/paths";
import { ShapeIcon } from "@/components/style-quiz/ShapeIcon";

const SHAPES: FrameShape[] = ["redondo", "quadrado", "retangular", "gatinho", "aviador", "oval"];
const FEATURED = getProduct("ray-ban-aviador-metal")!;

export const SHOP_LINKS = [
  { href: "/colecao/?categoria=sol", label: "Óculos de sol" },
  { href: "/colecao/?categoria=grau", label: "Óculos de grau" },
  { href: "/colecao/?novidades=1", label: "Novidades" },
  { href: "/colecao/?publico=feminino", label: "Femininos" },
  { href: "/colecao/?publico=masculino", label: "Masculinos" },
  { href: "/colecao/", label: "Ver a coleção completa" },
];

/** Painel do menu "Coleção": atalhos por categoria, grife e formato. */
export function CollectionMenu({ onNavigate, firstRef }: { onNavigate: () => void; firstRef?: React.Ref<HTMLAnchorElement> }) {
  const count = (slug: string) => products.filter((p) => p.brand === slug).length;
  return (
    <div className="container-lux grid gap-10 py-9 lg:grid-cols-[1fr_1.4fr_1.1fr_1fr]">
      <div>
        <h2 className="font-sans text-xs font-semibold text-cinza">Comprar por</h2>
        <ul className="mt-4 space-y-1">
          {SHOP_LINKS.map((l, i) => (
            <li key={l.href}>
              <Link ref={i === 0 ? firstRef : undefined} href={l.href} onClick={onNavigate} className="block rounded-lg py-1.5 font-display text-[1.45rem] leading-tight text-noite hover:text-marinho">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="font-sans text-xs font-semibold text-cinza">Grifes</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1">
          {brands.map((b) => (
            <li key={b.slug}>
              <Link href={`/colecao/?marca=${b.slug}`} onClick={onNavigate} className="group flex items-baseline justify-between gap-2 rounded-lg py-1.5 text-[0.98rem] text-noite hover:text-marinho">
                <span className="group-hover:underline group-hover:underline-offset-4">{b.name}</span>
                <span className="text-xs text-cinza">{count(b.slug)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/#grifes" onClick={onNavigate} className="link-lux mt-4 inline-block text-sm text-marinho">
          Conhecer as grifes
        </Link>
      </div>

      <div>
        <h2 className="font-sans text-xs font-semibold text-cinza">Formatos</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {SHAPES.map((s) => (
            <li key={s}>
              <Link
                href={`/colecao/?formato=${s}`}
                onClick={onNavigate}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-linha bg-branco px-2 py-3 text-sm text-noite transition hover:border-noite"
              >
                <ShapeIcon shape={s} className="h-5 w-14" />
                {shapeLabel[s]}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href={`/produto/${FEATURED.slug}/`}
        onClick={onNavigate}
        className="group hidden flex-col justify-between overflow-hidden rounded-2xl bg-[radial-gradient(90%_80%_at_50%_35%,#fffdf9_0%,#efe7db_70%,#e7ddcf_100%)] p-5 lg:flex"
      >
        <span className="text-xs font-semibold text-bronze">Em destaque</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(FEATURED.variants[0]!.images.front)} alt="" className="my-2 w-full object-contain transition duration-700 group-hover:scale-105" loading="lazy" width={1600} height={1200} />
        <span>
          <span className="block text-xs font-semibold text-bronze">Ray-Ban</span>
          <span className="block font-display text-xl text-noite">{FEATURED.name}</span>
        </span>
      </Link>
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Box, ChevronRight, Expand, Minus, Plus, RotateCcw, RotateCw, ScanFace, Undo2 } from "lucide-react";
import type { Product } from "@/types/catalog";
import { fullName, getVariant, products } from "@/data/products";
import { getBrand } from "@/data/brands";
import { audienceLabel, categoryLabel, materialLabel, shapeLabel } from "@/data/labels";
import { relatedProducts } from "@/lib/catalog";
import { asset } from "@/lib/paths";
import { productMessage } from "@/lib/whatsapp";
import { formatBRL } from "@/lib/text";
import { track } from "@/lib/analytics";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { Dialog } from "@/components/ui/Dialog";
import { FavoriteButton } from "./FavoriteButton";
import { Swatches } from "./Swatches";
import { ProductCard } from "./ProductCard";
import type { ShowroomHandle } from "@/components/three/ShowroomScene";

const Viewer3D = dynamic(() => import("@/components/three/ShowroomScene"), {
  ssr: false,
  loading: () => <p className="grid size-full place-items-center text-sm text-cinza">Carregando visualização 3D…</p>,
});

type View = "front" | "angle" | "3d";

export function ProductDetails({ product }: { product: Product }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [variantId, setVariantId] = useState(() => getVariant(product, params.get("cor")).id);
  const variant = getVariant(product, variantId);
  const [view, setView] = useState<View>("front");
  const [zoom, setZoom] = useState(false);
  const [has3D, setHas3D] = useState(false);
  const viewer = useRef<ShowroomHandle>(null);
  const related = relatedProducts(product, products, 3);
  const brand = getBrand(product.brand);

  useEffect(() => {
    track("product_view", { slug: product.slug, from: "page" });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHas3D(document.documentElement.dataset.experience === "full" && product.model.kind === "procedural");
  }, [product]);

  const changeVariant = (id: string) => {
    setVariantId(id);
    const qs = id === product.variants[0]!.id ? "" : `?cor=${id}`;
    router.replace(`${pathname}${qs}`, { scroll: false });
  };

  const img = view === "angle" ? variant.images.angle : variant.images.front;
  const alt = `${fullName(product)}, ${variant.name}, vista ${view === "angle" ? "lateral" : "frontal"} (imagem ilustrativa)`;
  const thumbs: { id: View; label: string; src?: string }[] = [
    { id: "front", label: "Frente", src: variant.images.front },
    { id: "angle", label: "Lateral", src: variant.images.angle },
    ...(has3D ? [{ id: "3d" as const, label: "3D" }] : []),
  ];
  const ctrl = "grid size-11 place-items-center rounded-full bg-branco text-noite shadow-[var(--shadow-soft)] transition hover:bg-marfim";

  return (
    <div className="container-lux pb-24 pt-[calc(var(--header-h)+var(--demo-bar-h)+2rem)]">
      <nav aria-label="Navegação estrutural" className="text-sm text-cinza">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="link-lux">Início</Link></li>
          <li aria-hidden><ChevronRight className="size-3.5" /></li>
          <li><Link href="/colecao/" className="link-lux">Coleção</Link></li>
          <li aria-hidden><ChevronRight className="size-3.5" /></li>
          {brand ? <li><Link href={`/colecao/?marca=${brand.slug}`} className="link-lux">{brand.name}</Link></li> : <li><Link href={`/colecao/?categoria=${product.category}`} className="link-lux">{categoryLabel[product.category]}</Link></li>}
          <li aria-hidden><ChevronRight className="size-3.5" /></li>
          <li aria-current="page" className="text-noite">{product.name}</li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        {/* Galeria */}
        <div className="lg:sticky lg:top-[calc(var(--header-h)+var(--demo-bar-h)+1.5rem)] lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-[radial-gradient(90%_80%_at_50%_35%,#fffdf9_0%,#efe7db_70%,#e7ddcf_100%)]">
            {view === "3d" ? (
              <>
                <Viewer3D ref={viewer} product={product} variant={variant} background="light" />
                <div className="absolute bottom-4 right-4 flex gap-2" role="group" aria-label="Controles da visualização 3D">
                  <button type="button" className={ctrl} onClick={() => viewer.current?.rotate(-0.5)} aria-label="Girar para a esquerda"><RotateCcw aria-hidden className="size-4" /></button>
                  <button type="button" className={ctrl} onClick={() => viewer.current?.rotate(0.5)} aria-label="Girar para a direita"><RotateCw aria-hidden className="size-4" /></button>
                  <button type="button" className={ctrl} onClick={() => viewer.current?.zoom(0.82)} aria-label="Aproximar"><Plus aria-hidden className="size-4" /></button>
                  <button type="button" className={ctrl} onClick={() => viewer.current?.zoom(1.2)} aria-label="Afastar"><Minus aria-hidden className="size-4" /></button>
                  <button type="button" className={ctrl} onClick={() => viewer.current?.reset()} aria-label="Voltar à posição inicial"><Undo2 aria-hidden className="size-4" /></button>
                </div>
                <p className="absolute left-5 top-5 text-xs text-cinza">Arraste para girar</p>
              </>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={img} src={asset(img)} alt={alt} width={1600} height={1200} className="size-full animate-[fade-in_0.5s_ease_both] object-contain p-[5%]" fetchPriority="high" />
                <button type="button" onClick={() => setZoom(true)} className="absolute bottom-4 right-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-branco px-4 text-sm text-noite shadow-[var(--shadow-soft)]" aria-haspopup="dialog">
                  <Expand aria-hidden className="size-4" />
                  Ampliar
                </button>
              </>
            )}
            <div className="pointer-events-none absolute left-5 top-5 flex gap-2">{view !== "3d" && product.demo ? <span className="demo-tag">Imagem ilustrativa em 3D</span> : null}</div>
          </div>
          <div className="mt-4 flex gap-3" role="group" aria-label="Vistas do produto">
            {thumbs.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={view === t.id}
                onClick={() => setView(t.id)}
                className="relative flex aspect-[4/3] w-24 items-center justify-center overflow-hidden rounded-2xl bg-areia/60 ring-1 ring-linha transition aria-pressed:ring-2 aria-pressed:ring-noite sm:w-28"
              >
                {t.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={asset(t.src)} alt="" className="size-full object-contain p-1.5" loading="lazy" width={1600} height={1200} />
                ) : (
                  <Box aria-hidden className="size-6 text-noite" />
                )}
                <span className="absolute inset-x-0 bottom-0 bg-branco/85 py-0.5 text-center text-[0.7rem] text-noite">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Informações */}
        <div>
          <div className="flex flex-wrap gap-2">
            {product.demo ? <span className="demo-tag">Modelo ilustrativo</span> : null}
            {product.isNew ? <span className="rounded-full bg-noite px-2.5 py-1 text-xs font-medium text-branco">Novidade</span> : null}
          </div>
          <h1 className="mt-5 text-noite">
            {brand ? (
              <Link href={`/colecao/?marca=${brand.slug}`} className="block w-fit font-sans text-base font-semibold tracking-[0.03em] text-bronze hover:underline hover:underline-offset-4">
                {brand.name}
              </Link>
            ) : null}{" "}
            <span className="mt-2 block text-[clamp(2.8rem,5.6vw,4.4rem)] leading-none">{product.name}</span>
          </h1>
          <p className="mt-3 text-sm text-cinza">Ref. {product.reference}</p>
          <p className="mt-6 max-w-lg text-lg leading-relaxed">{product.description}</p>

          <Swatches product={product} value={variant.id} onChange={changeVariant} size="lg" showLabel className="mt-8" />

          <WhatsAppButton message={productMessage(product, variant)} context="produto" className="btn btn-primary mt-8 min-h-14 w-full text-base">
            Consultar disponibilidade no WhatsApp
          </WhatsAppButton>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
            <FavoriteButton slug={product.slug} name={fullName(product)} withLabel className="shadow-none ring-1 ring-linha" />
            <Link href={`/provador/?p=${product.slug}&cor=${variant.id}`} className="link-lux inline-flex items-center gap-2 text-sm font-medium text-marinho">
              <ScanFace aria-hidden className="size-4" />
              Ver no provador demonstrativo
            </Link>
          </div>

          <dl className="mt-10 divide-y divide-linha border-y border-linha text-[0.95rem]">
            {[
              ["Marca", brand?.name ?? "A confirmar"],
              ["Indicação", categoryLabel[product.category]],
              ["Formato", shapeLabel[product.shape]],
              ["Material", materialLabel[product.material]],
              ["Público", audienceLabel[product.audience]],
              ...product.details.filter((d) => !["Formato", "Indicação"].includes(d.label)).map((d) => [d.label, d.value]),
              ["Medidas", product.dimensions ? `Lente ${product.dimensions.lens} mm, ponte ${product.dimensions.bridge} mm, haste ${product.dimensions.temple} mm` : "A confirmar com a loja"],
              ["Valor", typeof product.price === "number" ? formatBRL(product.price) : "Consulte a equipe"],
              ["Disponibilidade", product.availability === "disponivel" ? "Disponível na loja" : "Consulte a equipe"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3.5">
                <dt className="text-cinza">{k}</dt>
                <dd className="text-right font-medium text-noite">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-cinza">
            Imagens geradas a partir de um modelo 3D ilustrativo: não são fotos oficiais da marca. A referência real e a disponibilidade são confirmadas pela equipe. A escolha das lentes depende da sua receita.
          </p>
        </div>
      </div>

      <section aria-labelledby="relacionados" className="mt-28">
        <h2 id="relacionados" className="text-[clamp(2rem,4vw,3rem)] text-noite">
          Você também pode gostar
        </h2>
        <ul className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>

      <Dialog open={zoom} onClose={() => setZoom(false)} title={`${fullName(product)} ampliado`} description="Role ou arraste para ver os detalhes" className="!w-[min(100%-1rem,80rem)]">
        <div className="max-h-[78dvh] overflow-auto px-4 pb-6 pt-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(img)} alt={alt} className="w-[180%] max-w-none bg-[radial-gradient(90%_80%_at_50%_35%,#fffdf9_0%,#efe7db_70%,#e7ddcf_100%)] md:w-[150%]" width={1600} height={1200} />
        </div>
      </Dialog>
    </div>
  );
}

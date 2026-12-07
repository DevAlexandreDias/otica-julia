import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fullName, getProduct, products } from "@/data/products";
import { categoryLabel, shapeLabel } from "@/data/labels";
import { ProductDetails } from "@/components/catalog/ProductDetails";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const title = `${fullName(p)}: ${categoryLabel[p.category].toLowerCase()} ${shapeLabel[p.shape].toLowerCase()}`;
  return {
    title,
    description: `${p.description} Consulte a disponibilidade com a Ótica Júlia, em João Pessoa.`,
    alternates: { canonical: `produto/${p.slug}/` },
    openGraph: { title, images: [{ url: p.variants[0]!.images.front.replace(/^\//, ""), width: 1600, height: 1200, alt: fullName(p) }] },
  };
}

export default async function ProdutoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  return (
    <Suspense fallback={<div className="container-lux min-h-svh pt-40 text-cinza">Carregando…</div>}>
      <ProductDetails product={product} />
    </Suspense>
  );
}

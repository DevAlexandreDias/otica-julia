import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/catalog/CatalogClient";

export const metadata: Metadata = {
  title: "Coleção de óculos de sol e de grau",
  description: "Explore armações de grau e óculos de sol por formato, material e cor. Ótica Júlia, Pirâmide Shopping Tambaú, João Pessoa.",
  alternates: { canonical: "colecao/" },
};

export default function ColecaoPage() {
  return (
    <Suspense fallback={<div className="container-lux min-h-svh pt-40 text-cinza">Carregando a coleção…</div>}>
      <CatalogClient />
    </Suspense>
  );
}

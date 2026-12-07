import type { Metadata } from "next";
import { Suspense } from "react";
import { TryOn } from "@/components/tryon/TryOn";

export const metadata: Metadata = {
  title: "Provador demonstrativo",
  description: "Veja armações sobre um rosto ilustrado e troque modelos e cores. Simulação aproximada da Ótica Júlia.",
  alternates: { canonical: "provador/" },
};

export default function ProvadorPage() {
  return (
    <Suspense fallback={<div className="container-lux min-h-svh pt-40 text-cinza">Carregando o provador…</div>}>
      <TryOn />
    </Suspense>
  );
}

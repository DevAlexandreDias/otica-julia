import Link from "next/link";
import { business } from "@/data/business";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { generalMessage } from "@/lib/whatsapp";
import { Wordmark } from "@/components/layout/Wordmark";

/** Seção institucional: só com informações verificadas no perfil público da loja. */
export function BrandStory() {
  return (
    <section id="sobre" aria-labelledby="sobre-titulo" className="bg-marfim py-[clamp(5rem,10vw,9rem)]">
      <div className="container-lux grid items-center gap-12 lg:grid-cols-12">
        <figure className="lg:col-span-5">
          <div className="on-dark relative flex aspect-[4/5] flex-col items-center justify-center overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-[linear-gradient(180deg,#1d3c78_0%,#142546_100%)] p-10 text-center text-branco">
            <div aria-hidden className="absolute inset-x-[12%] bottom-0 top-[38%] rounded-t-[999px] border border-champanhe/30" />
            <div aria-hidden className="absolute inset-x-[24%] bottom-0 top-[52%] rounded-t-[999px] border border-champanhe/20" />
            <Wordmark tone="light" size="lg" className="relative" />
            <p className="relative mt-6 max-w-[16rem] text-sm text-branco/70">{business.address.venue}, {business.address.city}</p>
          </div>
          <figcaption className="mt-3 text-xs text-cinza">Espaço reservado para a fotografia da loja, a ser enviada pela Ótica Júlia.</figcaption>
        </figure>

        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="sobre-titulo" className="max-w-[14ch] text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-noite">
            O seu olhar, a nossa inspiração.
          </h2>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-grafite">
            A Ótica Júlia reúne óculos de sol e armações de grau das melhores grifes no {business.address.venue}, em {business.address.district}, perto da orla de {business.address.city}.
          </p>
          <p className="mt-4 max-w-[34rem] leading-relaxed text-cinza">
            Escolher uma armação é escolher como você quer ser visto. Venha conversar com a equipe sobre o seu estilo, a sua rotina e a sua receita.
          </p>

          <div className="mt-10 border-t border-linha pt-8">
            <h3 className="font-sans text-sm font-semibold text-noite">Grifes da vitrine</h3>
            <ul className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-2 font-display text-[1.65rem] text-noite/85">
              {business.brands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/colecao/?marca=${b.slug}`} className="hover:underline hover:decoration-1 hover:underline-offset-4">
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-cinza">
              {business.brands.filter((b) => b.status === "verificado").map((b) => b.name).join(", ")} aparecem no Instagram da loja;{" "}
              {business.brands.filter((b) => b.status !== "verificado").map((b) => b.name).join(" e ")} foram incluídas nesta demonstração e serão confirmadas. Lentes: o perfil divulga lentes {business.lensBrands.map((l) => l.name).join(", ")}.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <WhatsAppButton message={generalMessage()} context="sobre">
              Falar com a equipe
            </WhatsAppButton>
            <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline text-noite">
              Ver o Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

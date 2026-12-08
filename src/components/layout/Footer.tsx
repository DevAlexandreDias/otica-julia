import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { business, site } from "@/data/business";

export function Footer() {
  const year = 2026;
  return (
    <footer className="on-dark bg-noite pb-28 pt-20 text-branco/80 md:pb-12">
      <div className="container-lux grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <Wordmark tone="light" size="md" />
          <p className="mt-5 text-[0.95rem] leading-relaxed">{business.tagline}</p>
          <p className="mt-3 text-sm text-branco/60">
            {business.address.venue}, {business.address.district}. {business.address.city} ({business.address.state}).
          </p>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="font-sans text-sm font-semibold text-branco">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            <li><Link className="link-lux" href="/colecao/">Coleção</Link></li>
            <li><Link className="link-lux" href="/#grifes">Grifes</Link></li>
            <li><Link className="link-lux" href="/colecao/?categoria=sol">Óculos de sol</Link></li>
            <li><Link className="link-lux" href="/colecao/?categoria=grau">Óculos de grau</Link></li>
            <li><Link className="link-lux" href="/#estilo">Guia de estilo</Link></li>
            <li><Link className="link-lux" href="/provador/">Provador demonstrativo</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-sm font-semibold text-branco">Contato</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            <li><a className="link-lux" href={`tel:${business.phone.tel}`}>{business.phone.display}</a></li>
            <li><a className="link-lux break-all" href={`mailto:${business.email.address}`}>{business.email.address}</a></li>
            <li><a className="link-lux" href={business.instagram.url} target="_blank" rel="noopener noreferrer">Instagram {business.instagram.handle}</a></li>
            <li><a className="link-lux" href={business.mapsUrl} target="_blank" rel="noopener noreferrer">Como chegar</a></li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold text-branco">Informações</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            <li><Link className="link-lux" href="/privacidade/">Privacidade e uso de dados</Link></li>
            <li><Link className="link-lux" href="/privacidade/#demonstracao">Sobre esta demonstração</Link></li>
          </ul>
        </div>
      </div>

      <div className="container-lux mt-16 flex flex-col gap-3 border-t border-branco/12 pt-6 text-[0.8125rem] text-branco/55 md:flex-row md:items-center md:justify-between md:pr-48">
        <p>© {year} {business.name}. Demonstração comercial: modelos, imagens e referências são ilustrativos.</p>
        <a href="#conteudo" className="link-lux w-fit text-branco/80">
          Voltar ao topo
        </a>
        <p>
          Experiência digital por{" "}
          <a className="link-lux text-branco/80" href={site.agency.url} target="_blank" rel="noopener noreferrer">
            {site.agency.name}
          </a>
        </p>
      </div>
    </footer>
  );
}

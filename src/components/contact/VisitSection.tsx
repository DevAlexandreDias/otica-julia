"use client";

import { useState } from "react";
import { AtSign, Clock, MapPin, Phone } from "lucide-react";
import { business } from "@/data/business";
import { visitMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";

/** Visita à loja. O mapa do Google só carrega com o clique do visitante (privacidade). */
export function VisitSection() {
  const [map, setMap] = useState(false);
  const a = business.address;
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(`${a.venue}, ${a.street}, ${a.city} - ${a.state}`)}&output=embed`;

  return (
    <section id="visita" aria-labelledby="visita-titulo" className="on-dark relative overflow-hidden bg-marinho py-[clamp(5rem,10vw,8rem)] text-branco">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full border border-branco/10" />
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-[36rem] rounded-full border border-champanhe/20" />
      <div className="container-lux relative grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 id="visita-titulo" className="max-w-[13ch] text-[clamp(2.6rem,5.6vw,4.6rem)] leading-[1]">
            Venha descobrir seu próximo olhar.
          </h2>
          <p className="mt-6 max-w-md text-lg text-branco/80">Experimente as armações pessoalmente e conte com a equipe para encontrar a sua.</p>

          <dl className="mt-10 space-y-6">
            <div className="flex gap-4">
              <dt><MapPin aria-label="Endereço" className="mt-0.5 size-5 text-champanhe" /></dt>
              <dd>
                <span className="block font-medium">{a.venue}</span>
                <span className="block text-branco/75">
                  {a.street}, {a.district}, {a.city} ({a.state}), CEP {a.postalCode}
                </span>
                {!a.unit ? <span className="mt-1 block text-sm text-champanhe-claro">Andar e número da loja: a confirmar</span> : <span className="block text-branco/75">{a.unit}</span>}
              </dd>
            </div>
            <div className="flex gap-4">
              <dt><Clock aria-label="Horário" className="mt-0.5 size-5 text-champanhe" /></dt>
              <dd>
                {business.hours?.length ? (
                  business.hours.map((h) => (
                    <span key={h.days} className="block">
                      {h.days}: {h.hours}
                    </span>
                  ))
                ) : (
                  <span className="text-branco/75">Horário de atendimento a confirmar com a loja.</span>
                )}
              </dd>
            </div>
            <div className="flex gap-4">
              <dt><Phone aria-label="Telefone" className="mt-0.5 size-5 text-champanhe" /></dt>
              <dd>
                <a className="link-lux" href={`tel:${business.phone.tel}`}>
                  {business.phone.display}
                </a>
              </dd>
            </div>
            <div className="flex gap-4">
              <dt><AtSign aria-label="Instagram" className="mt-0.5 size-5 text-champanhe" /></dt>
              <dd>
                <a className="link-lux" href={business.instagram.url} target="_blank" rel="noopener noreferrer">
                  {business.instagram.handle}
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light" onClick={() => track("directions_click")}>
              <MapPin aria-hidden className="size-4" />
              Como chegar à Ótica Júlia
            </a>
            <WhatsAppButton message={visitMessage()} context="visita" className="btn btn-outline text-branco">
              Falar com a equipe
            </WhatsAppButton>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-noite ring-1 ring-branco/15">
          {map ? (
            <iframe title={`Mapa: ${a.venue}`} src={embed} className="size-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-5 bg-[radial-gradient(60%_60%_at_50%_45%,#2a5096_0%,#142546_70%)] p-8 text-center">
              <svg viewBox="0 0 200 120" aria-hidden className="w-56 text-branco/25">
                <path d="M0 80 C40 70 60 90 100 78 S160 60 200 70" stroke="currentColor" fill="none" strokeWidth="1.2" />
                <path d="M0 40 L200 30 M60 0 L75 120 M140 0 L128 120" stroke="currentColor" strokeWidth="0.8" />
                <circle cx="100" cy="52" r="7" fill="#c6a87e" />
                <circle cx="100" cy="52" r="15" fill="none" stroke="#c6a87e" strokeOpacity=".5" />
              </svg>
              <p className="max-w-xs text-sm text-branco/75">O mapa é carregado do Google apenas se você pedir. Ao carregar, o Google pode coletar dados de navegação.</p>
              <button type="button" className="btn btn-light" onClick={() => setMap(true)}>
                Carregar o mapa
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { brands } from "@/data/brands";
import { fullName, products } from "@/data/products";
import { categoryShort, shapeLabel } from "@/data/labels";
import { searchText } from "@/lib/catalog";
import { matchesQuery } from "@/lib/text";
import { asset } from "@/lib/paths";
import { track } from "@/lib/analytics";

const SUGGESTIONS = ["Ray-Ban", "Óculos de sol", "Gatinho", "Aviador", "Tartaruga", "Mormaii"];

/** Busca do cabeçalho: resultados enquanto digita (grifes e modelos), sem acentos. */
export function SiteSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const inputId = useId();
  const listId = useId();

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQ("");
      const t = setTimeout(() => document.getElementById(inputId)?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [open, inputId]);

  const term = q.trim();
  const brandHits = useMemo(() => (term ? brands.filter((b) => matchesQuery(b.name, term)) : []), [term]);
  const productHits = useMemo(() => (term ? products.filter((p) => matchesQuery(searchText(p), term)).slice(0, 6) : []), [term]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <Dialog open={open} onClose={onClose} title="Buscar na coleção" hideTitle className="!mt-[12vh] !mb-auto">
      <form
        role="search"
        className="px-6 pt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!term) return;
          track("search", { q: term.slice(0, 40), from: "header" });
          go(`/colecao/?q=${encodeURIComponent(term)}`);
        }}
      >
        <label htmlFor={inputId} className="font-display text-2xl text-noite">
          O que você procura?
        </label>
        <div className="relative mt-4">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-cinza" />
          <input
            id={inputId}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Marca, modelo, formato ou cor"
            autoComplete="off"
            aria-controls={listId}
            className="min-h-14 w-full rounded-full border border-linha bg-marfim pl-12 pr-4 text-lg outline-none focus-visible:border-marinho"
          />
        </div>
      </form>

      <div id={listId} className="px-6 pb-7 pt-5" aria-live="polite">
        {!term ? (
          <div>
            <p className="text-sm text-cinza">Sugestões</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button type="button" className="chip" onClick={() => setQ(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : brandHits.length || productHits.length ? (
          <div className="space-y-6">
            {brandHits.length ? (
              <section>
                <h3 className="font-sans text-sm text-cinza">Grifes</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {brandHits.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/colecao/?marca=${b.slug}`} onClick={onClose} className="chip">
                        {b.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {productHits.length ? (
              <section>
                <h3 className="font-sans text-sm text-cinza">Modelos</h3>
                <ul className="mt-2 divide-y divide-linha">
                  {productHits.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/produto/${p.slug}/`} onClick={onClose} className="flex items-center gap-4 rounded-xl py-2.5 hover:bg-marfim">
                        <span className="grid h-12 w-16 shrink-0 place-items-center rounded-lg bg-areia/60">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={asset(p.variants[0]!.images.front)} alt="" className="size-full object-contain" loading="lazy" width={1600} height={1200} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[0.98rem] text-noite">{fullName(p)}</span>
                          <span className="block text-xs text-cinza">
                            {categoryShort[p.category]}, {shapeLabel[p.shape].toLowerCase()}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <button type="button" className="btn btn-primary w-full" onClick={() => go(`/colecao/?q=${encodeURIComponent(term)}`)}>
              Ver todos os resultados para &quot;{term}&quot;
            </button>
          </div>
        ) : (
          <p className="text-cinza">
            Nada encontrado para &quot;{term}&quot;. Tente o nome de uma grife ou um formato, como &quot;redondo&quot;.
          </p>
        )}
      </div>
    </Dialog>
  );
}

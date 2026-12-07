"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/components/providers/AppProviders";

export function FavoriteButton({ slug, name, className = "", withLabel = false }: { slug: string; name: string; className?: string; withLabel?: boolean }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(slug);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => toggle(slug, name)}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-branco/90 text-noite shadow-[var(--shadow-soft)] backdrop-blur transition hover:bg-branco ${withLabel ? "px-4 text-sm" : "size-11"} ${className}`}
    >
      <Heart aria-hidden className={`size-[1.15rem] transition ${active ? "fill-[#a3262f] text-[#a3262f]" : ""}`} />
      {withLabel ? <span>{active ? "Salvo nos favoritos" : "Salvar nos favoritos"}</span> : <span className="sr-only">Favoritar {name}</span>}
    </button>
  );
}

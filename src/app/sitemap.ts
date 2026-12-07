import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { site } from "@/data/business";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");
  const pages = ["", "/colecao/", "/provador/", "/privacidade/"].map((p) => ({ url: `${base}${p || "/"}`, changeFrequency: "weekly" as const }));
  return [...pages, ...products.map((p) => ({ url: `${base}/produto/${p.slug}/`, changeFrequency: "monthly" as const }))];
}

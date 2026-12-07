import type { MetadataRoute } from "next";
import { site } from "@/data/business";

export const dynamic = "force-static";

/** Demonstração: bloqueada para buscadores. Na publicação oficial, troque para allow: "/". */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
    sitemap: `${site.url.replace(/\/$/, "")}/sitemap.xml`,
  };
}

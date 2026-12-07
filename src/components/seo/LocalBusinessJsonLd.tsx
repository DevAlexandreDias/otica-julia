import { business, site } from "@/data/business";

/** Dados estruturados de comércio local, apenas com informações verificadas. */
export function LocalBusinessJsonLd() {
  const a = business.address;
  const data = {
    "@context": "https://schema.org",
    "@type": "Optician",
    name: business.name,
    description: business.tagline,
    url: site.url,
    telephone: business.phone.tel,
    email: business.email.address,
    sameAs: [business.instagram.url],
    address: {
      "@type": "PostalAddress",
      streetAddress: `${a.street}${a.unit ? `, ${a.unit}` : ""}, ${a.venue}`,
      addressLocality: a.city,
      addressRegion: a.state,
      postalCode: a.postalCode,
      addressCountry: "BR",
    },
    geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
    hasMap: business.mapsUrl,
    brand: business.brands.filter((b) => b.status === "verificado").map((b) => ({ "@type": "Brand", name: b.name })),
  };
  // Escapa "<" para impedir fechamento prematuro da tag script
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

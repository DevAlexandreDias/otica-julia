import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { business, site } from "@/data/business";
import { asset } from "@/lib/paths";
import "./globals.css";

const bodoni = localFont({
  src: "../fonts/bodoni-moda.woff2",
  variable: "--font-bodoni",
  display: "swap",
  weight: "400 900",
});

const jost = localFont({
  src: "../fonts/jost.woff2",
  variable: "--font-jost",
  display: "swap",
  weight: "100 900",
});

const yellowtail = localFont({
  src: "../fonts/yellowtail.woff2",
  variable: "--font-yellowtail",
  display: "swap",
  weight: "400",
});

const description =
  "Ótica Júlia, no Pirâmide Shopping Tambaú, em João Pessoa: óculos de sol e armações de grau das melhores grifes. Explore modelos, descubra seu estilo e fale com a equipe.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url.endsWith("/") ? site.url : `${site.url}/`),
  title: {
    default: "Ótica Júlia | Óculos de sol e de grau em João Pessoa",
    template: "%s | Ótica Júlia",
  },
  description,
  applicationName: business.name,
  keywords: ["ótica em João Pessoa", "óculos de sol João Pessoa", "armações de grau", "ótica Tambaú", "Pirâmide Shopping", "Ótica Júlia"],
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: business.name,
    title: "Ótica Júlia | Óculos de sol e de grau em João Pessoa",
    description,
    images: [{ url: "og.jpg", width: 1200, height: 630, alt: "Óculos em estúdio sobre fundo azul-marinho, com o nome Ótica Júlia" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: asset("/favicon.svg") },
  // Demonstração: fora dos buscadores até a aprovação da loja.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0e1b35",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Decide cedo a experiência (completa ou leve) para evitar trocas visuais após carregar.
 * Para demonstrar: ?exp=full força a versão 3D e ?exp=lite a versão leve (vale na sessão).
 */
const experienceScript = `(function(){try{var d=document.documentElement;var q=new URLSearchParams(location.search).get('exp');var s=window.sessionStorage;if(q==='full'||q==='lite'){s.setItem('oj:exp',q);}var forced=s.getItem('oj:exp');if(forced){d.dataset.experience=forced;return;}var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var n=navigator;var low=(n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.deviceMemory&&n.deviceMemory<=2)||(n.connection&&n.connection.saveData);var gl=false;try{var c=document.createElement('canvas');gl=!!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){}d.dataset.experience=(rm||low||!gl)?'lite':'full';}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${bodoni.variable} ${jost.variable} ${yellowtail.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: experienceScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

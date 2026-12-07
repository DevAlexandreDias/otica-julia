import type { NextConfig } from "next";

/**
 * Exportação estática para GitHub Pages.
 * NEXT_PUBLIC_BASE_PATH define o subcaminho do repositório (ex.: "/otica-julia").
 * Em domínio próprio, deixe vazio.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  // A rota /estudio (gerador de imagens dos produtos) só existe em desenvolvimento.
  pageExtensions: isDev ? ["tsx", "ts", "dev.tsx"] : ["tsx", "ts"],
};

export default nextConfig;

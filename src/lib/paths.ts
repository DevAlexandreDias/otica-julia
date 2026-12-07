/** Prefixo do GitHub Pages (ex.: "/otica-julia"). Vazio em domínio próprio. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Caminho de arquivo em /public com o prefixo correto. */
export function asset(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${basePath}${path.startsWith("/") ? path : `/${path}`}`;
}

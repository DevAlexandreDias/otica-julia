/** Leitura e escrita seguras no armazenamento do navegador (pode estar bloqueado ou vazio). */

export function readJSON<T>(key: string, fallback: T, validate: (v: unknown) => v is T, store: "local" | "session" = "local"): T {
  try {
    const raw = (store === "local" ? window.localStorage : window.sessionStorage).getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, store: "local" | "session" = "local"): void {
  try {
    (store === "local" ? window.localStorage : window.sessionStorage).setItem(key, JSON.stringify(value));
  } catch {
    /* armazenamento indisponível: segue sem persistir */
  }
}

export const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

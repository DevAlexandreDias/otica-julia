import type { FrameShape } from "@/types/catalog";

/**
 * Contornos de lente paramétricos. Pura matemática, usada pelo modelo 3D,
 * pelas ilustrações SVG do guia de estilo e do provador.
 * O contorno é centrado na origem, com o lado externo (têmpora) em +x,
 * em sentido anti-horário.
 */
export type Pt = [number, number];

interface ShapeRecipe {
  /** Expoente da superelipse na metade de cima e na de baixo. */
  nTop: number;
  nBottom: number;
  /** Elevação do canto externo (gatinho). */
  lift?: number;
  /** Queda do canto interno inferior (aviador). */
  droop?: number;
}

const RECIPES: Record<FrameShape, ShapeRecipe> = {
  redondo: { nTop: 2, nBottom: 2 },
  oval: { nTop: 2.3, nBottom: 2.1 },
  quadrado: { nTop: 4.2, nBottom: 3.6 },
  retangular: { nTop: 5, nBottom: 4.2 },
  gatinho: { nTop: 3.8, nBottom: 2.1, lift: 0.24 },
  aviador: { nTop: 3.2, nBottom: 2, droop: 0.2 },
};

const sgnPow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

export function lensOutline(shape: FrameShape, width: number, height: number, segments = 120): Pt[] {
  const r = RECIPES[shape];
  const a = width / 2;
  const b = height / 2;
  const pts: Pt[] = [];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const n = s >= 0 ? r.nTop : r.nBottom;
    let x = a * sgnPow(c, 2 / n);
    let y = b * sgnPow(s, 2 / n);
    // 0 no lado interno (nariz), 1 no lado externo (têmpora)
    const outer = (x + a) / (2 * a);
    if (r.lift) {
      // Canto externo superior sobe; a base acompanha só um pouco
      const vertical = 0.5 + 0.5 * (y / b);
      y += r.lift * height * Math.pow(outer, 2.6) * (0.45 + 0.55 * vertical);
    }
    if (r.droop && y < 0) {
      const inner = 1 - outer;
      y -= r.droop * height * Math.pow(inner, 1.6) * Math.pow(-y / b, 1.2);
      x += r.droop * 0.35 * width * Math.pow(-y / b, 2) * inner;
    }
    pts.push([x, y]);
  }
  // Recentraliza verticalmente após as deformações
  const ys = pts.map((p) => p[1]);
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return pts.map(([x, y]) => [x, y - cy]);
}

/** Desloca o contorno para fora. `weights` permite aro mais grosso em cima. */
export function offsetOutline(pts: Pt[], distance: number, topWeight = 1, bottomWeight = 1): Pt[] {
  const n = pts.length;
  const ys = pts.map((p) => p[1]);
  const maxY = Math.max(...ys);
  const minY = Math.min(...ys);
  return pts.map((p, i) => {
    const prev = pts[(i - 1 + n) % n]!;
    const next = pts[(i + 1) % n]!;
    const tx = next[0] - prev[0];
    const ty = next[1] - prev[1];
    const len = Math.hypot(tx, ty) || 1;
    // Normal para fora em contorno anti-horário
    const nx = ty / len;
    const ny = -tx / len;
    const k = (p[1] - minY) / (maxY - minY || 1);
    const d = distance * (bottomWeight + (topWeight - bottomWeight) * k);
    return [p[0] + nx * d, p[1] + ny * d];
  });
}

export function bounds(pts: Pt[]) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

/** Caminho SVG de um par de lentes, para ícones e ilustrações. */
export function glassesSvgPath(shape: FrameShape, opts: { lensWidth?: number; lensHeight?: number; bridge?: number } = {}): {
  d: string;
  viewBox: string;
} {
  const w = opts.lensWidth ?? 50;
  const h = opts.lensHeight ?? (shape === "retangular" ? 32 : shape === "redondo" ? 46 : 40);
  const bridge = opts.bridge ?? 16;
  const outline = lensOutline(shape, w, h, 72);
  const cx = bridge / 2 + w / 2;
  const toPath = (pts: Pt[], mirror: boolean) =>
    pts
      .map(([x, y], i) => `${i === 0 ? "M" : "L"}${((mirror ? -1 : 1) * (x + cx)).toFixed(2)} ${(-y).toFixed(2)}`)
      .join(" ") + " Z";
  const right = toPath(outline, false);
  const left = toPath(outline, true);
  const b = bounds(outline);
  const topInner = -(b.maxY * 0.45);
  const bridgePath = `M${(-bridge / 2 - 2).toFixed(2)} ${topInner.toFixed(2)} Q0 ${(topInner - 7).toFixed(2)} ${(bridge / 2 + 2).toFixed(2)} ${topInner.toFixed(2)}`;
  const total = bridge + 2 * w;
  const pad = 6;
  const minY = -b.maxY - pad;
  const height = b.maxY - b.minY + pad * 2;
  return {
    d: `${left} ${right} ${bridgePath}`,
    viewBox: `${(-total / 2 - pad).toFixed(1)} ${minY.toFixed(1)} ${(total + pad * 2).toFixed(1)} ${height.toFixed(1)}`,
  };
}

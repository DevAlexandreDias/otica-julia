import type { FrameShape } from "@/types/catalog";
import { glassesSvgPath } from "@/lib/frame-shapes";

/** Ilustração do formato, desenhada com os mesmos contornos do modelo 3D. */
export function ShapeIcon({ shape, className = "" }: { shape: FrameShape; className?: string }) {
  const { d, viewBox } = glassesSvgPath(shape);
  return (
    <svg viewBox={viewBox} className={className} fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

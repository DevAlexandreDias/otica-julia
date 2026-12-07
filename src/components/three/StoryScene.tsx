"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { Glasses } from "./Glasses";
import { StudioLights } from "./StudioLights";
import type { FrameParts } from "./frame-geometry";
import type { Product } from "@/types/catalog";

/**
 * Cena 3D da narrativa da home. O progresso da rolagem (0 a 1) vem de fora
 * (GSAP ScrollTrigger) por referência, sem re-renderizar o React.
 */

type Vec3 = [number, number, number];
interface Key {
  p: number;
  pos: Vec3;
  rot: Vec3;
  scale: number;
  cam: Vec3;
  look: Vec3;
  pedestal: number;
}

const TAU = Math.PI * 2;

const DESKTOP: Key[] = [
  { p: 0.0, pos: [1.12, -0.04, 0], rot: [0.14, -0.62, 0.03], scale: 0.95, cam: [0, 0.12, 4.4], look: [0.3, 0, 0], pedestal: 0 },
  { p: 0.1, pos: [0.85, 0, 0], rot: [0.12, -0.35, 0.02], scale: 1, cam: [0, 0.12, 4.4], look: [0.3, 0, 0], pedestal: 0 },
  { p: 0.32, pos: [0, -0.04, 0], rot: [0.1, -0.35 + TAU, 0], scale: 1.32, cam: [0, 0.1, 4.2], look: [0, 0, 0], pedestal: 0 },
  { p: 0.4, pos: [-0.1, -0.06, 0], rot: [0.14, 0.62 + TAU, 0.02], scale: 0.92, cam: [0.45, 0.32, 3.5], look: [0.02, 0, 0], pedestal: 0 },
  { p: 0.54, pos: [-0.1, -0.06, 0], rot: [0.12, 0.5 + TAU, 0.03], scale: 0.92, cam: [0.55, 0.34, 3.4], look: [0.06, 0, 0], pedestal: 0 },
  { p: 0.64, pos: [-1.0, -0.02, 0], rot: [0.1, 0.35 + TAU, 0], scale: 0.92, cam: [0, 0.1, 4.4], look: [0, 0, 0], pedestal: 0 },
  { p: 0.78, pos: [-1.0, -0.02, 0], rot: [0.12, 0.65 + TAU, 0], scale: 0.92, cam: [0, 0.1, 4.4], look: [0, 0, 0], pedestal: 0 },
  { p: 0.9, pos: [0.75, 0.62, 0], rot: [0.22, -0.45 + TAU * 2, 0], scale: 0.62, cam: [0, 0.3, 4.6], look: [0, 0.2, 0], pedestal: 1 },
  { p: 1.0, pos: [0.75, 0.62, 0], rot: [0.22, -0.3 + TAU * 2, 0], scale: 0.62, cam: [0, 0.3, 4.6], look: [0, 0.2, 0], pedestal: 1 },
];

/** Tablets e janelas estreitas: título em cima, armação no canto inferior direito. */
const TABLET: Key[] = [
  { p: 0.0, pos: [0.62, -0.7, 0], rot: [0.14, -0.62, 0.03], scale: 0.72, cam: [0, 0.12, 4.4], look: [0.3, -0.05, 0], pedestal: 0 },
  { p: 0.1, pos: [0.45, -0.42, 0], rot: [0.12, -0.35, 0.02], scale: 0.82, cam: [0, 0.12, 4.4], look: [0.3, -0.05, 0], pedestal: 0 },
  ...DESKTOP.slice(2),
];

const MOBILE: Key[] = [
  { p: 0.0, pos: [0, -0.62, 0], rot: [0.16, -0.55, 0.03], scale: 0.72, cam: [0, 0.1, 4.8], look: [0, -0.1, 0], pedestal: 0 },
  { p: 0.1, pos: [0, -0.4, 0], rot: [0.12, -0.35, 0.02], scale: 0.75, cam: [0, 0.1, 4.8], look: [0, -0.1, 0], pedestal: 0 },
  { p: 0.32, pos: [0, -0.1, 0], rot: [0.1, -0.35 + TAU, 0], scale: 0.86, cam: [0, 0.1, 4.8], look: [0, 0, 0], pedestal: 0 },
  { p: 0.4, pos: [0.02, -0.08, 0], rot: [0.14, 0.62 + TAU, 0.02], scale: 0.7, cam: [0.12, 0.3, 4.3], look: [0, -0.05, 0], pedestal: 0 },
  { p: 0.54, pos: [0.02, -0.08, 0], rot: [0.12, 0.5 + TAU, 0.03], scale: 0.7, cam: [0.15, 0.32, 4.2], look: [0, -0.05, 0], pedestal: 0 },
  { p: 0.64, pos: [0, 0.75, 0], rot: [0.1, 0.35 + TAU, 0], scale: 0.55, cam: [0, 0.1, 4.8], look: [0, 0, 0], pedestal: 0 },
  { p: 0.78, pos: [0, 0.75, 0], rot: [0.12, 0.65 + TAU, 0], scale: 0.55, cam: [0, 0.1, 4.8], look: [0, 0, 0], pedestal: 0 },
  { p: 0.9, pos: [0, 0.82, 0], rot: [0.22, -0.45 + TAU * 2, 0], scale: 0.5, cam: [0, 0.3, 5], look: [0, 0.2, 0], pedestal: 1 },
  { p: 1.0, pos: [0, 0.82, 0], rot: [0.22, -0.3 + TAU * 2, 0], scale: 0.5, cam: [0, 0.3, 5], look: [0, 0.2, 0], pedestal: 1 },
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function sample(keys: Key[], p: number): Omit<Key, "p"> {
  const clamped = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < keys.length - 2 && clamped > keys[i + 1]!.p) i++;
  const a = keys[i]!;
  const b = keys[i + 1]!;
  const t = smooth((clamped - a.p) / (b.p - a.p || 1));
  return {
    pos: lerp3(a.pos, b.pos, t),
    rot: lerp3(a.rot, b.rot, t),
    scale: lerp(a.scale, b.scale, t),
    cam: lerp3(a.cam, b.cam, t),
    look: lerp3(a.look, b.look, t),
    pedestal: lerp(a.pedestal, b.pedestal, t),
  };
}

const ANCHOR_KEYS = ["temple", "bridge", "lens", "finish", "silhouette"] as const;
export type AnchorKey = (typeof ANCHOR_KEYS)[number];

interface RigProps {
  product: Product;
  progress: React.RefObject<number>;
  pointer: React.RefObject<{ x: number; y: number }>;
  /** Recebe a posição na tela de cada ponto anotado da armação. */
  onProject?: (key: AnchorKey, x: number, y: number, visible: boolean, width: number, height: number) => void;
  onReady?: () => void;
}

function Rig({ product, progress, pointer, onProject, onReady }: RigProps) {
  const group = useRef<THREE.Group>(null);
  const pedestal = useRef<THREE.Mesh>(null);
  const { camera, size } = useThree();
  const [parts, setParts] = useState<FrameParts | null>(null);
  const start = useRef<number | null>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const smoothed = useRef({ x: 0, y: 0 });
  const readyCalled = useRef(false);
  const variant = product.variants.find((v) => v.frame.kind === "tartaruga") ?? product.variants[0]!;

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    if (start.current === null) start.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - start.current;
    if (!readyCalled.current && elapsed > 0.05) {
      readyCalled.current = true;
      onReady?.();
    }

    const aspect = size.width / size.height;
    const portrait = aspect < 0.85;
    const k = sample(portrait ? MOBILE : aspect < 1.45 ? TABLET : DESKTOP, progress.current ?? 0);
    // Telas estreitas: reduz a armação para caber na largura
    let fit = portrait ? Math.min(1, aspect / 0.62) : 1;
    // Notebooks menores: na abertura, a armação recua para a direita, longe do título
    const heroWeight = 1 - Math.min(1, Math.max(0, ((progress.current ?? 0) - 0.04) / 0.1));
    if (aspect >= 1.45 && aspect < 1.85) {
      k.pos[0] += 0.22 * heroWeight;
      fit *= 1 - 0.12 * heroWeight;
    }

    // Entrada coreografada (1,8 s)
    const intro = 1 - Math.pow(1 - Math.min(1, elapsed / 1.8), 4);
    // Cursor: reação moderada e amortecida
    const s = smoothed.current;
    const target = pointer.current ?? { x: 0, y: 0 };
    s.x += (target.x - s.x) * Math.min(1, delta * 2.5);
    s.y += (target.y - s.y) * Math.min(1, delta * 2.5);
    const closeUp = k.cam[2] < 3 ? 0.25 : 1;
    const float = Math.sin(elapsed * 0.9) * 0.025;

    g.position.set(k.pos[0], k.pos[1] + float * closeUp + (1 - intro) * -0.35, k.pos[2]);
    g.rotation.set(k.rot[0] + s.y * 0.1 * closeUp, k.rot[1] + s.x * 0.22 * closeUp + (1 - intro) * -1.6, k.rot[2]);
    g.scale.setScalar(k.scale * fit * (0.86 + 0.14 * intro));

    camera.position.set(k.cam[0], k.cam[1], k.cam[2]);
    look.set(k.look[0], k.look[1], k.look[2]);
    camera.lookAt(look);

    if (pedestal.current) {
      // A vitrine sobe e para logo abaixo da armação
      pedestal.current.position.set(k.pos[0], lerp(k.pos[1] - 1.2, k.pos[1] - 0.36 * k.scale * fit, k.pedestal), 0);
      pedestal.current.scale.set(k.scale * fit, 1, k.scale * fit);
      (pedestal.current.material as THREE.MeshStandardMaterial).opacity = k.pedestal;
      pedestal.current.visible = k.pedestal > 0.01;
    }

    // Anotações: projeta os pontos da armação na tela
    if (parts && onProject) {
      g.updateWorldMatrix(true, false);
      for (const key of ANCHOR_KEYS) {
        tmp.copy(parts.anchors[key]);
        tmp.z += 0.55; // mesmo deslocamento do pivô central
        tmp.applyMatrix4(g.matrixWorld).project(camera);
        const x = (tmp.x * 0.5 + 0.5) * size.width;
        const y = (-tmp.y * 0.5 + 0.5) * size.height;
        const visible = tmp.z <= 1 && x >= 0 && x <= size.width && y >= 0 && y <= size.height;
        onProject(key, x, y, visible, size.width, size.height);
      }
    }
  });

  if (product.model.kind !== "procedural") return null;
  return (
    <>
      <Glasses ref={group} geometry={product.model.geometry} frame={variant.frame} lens={variant.lens} origin="center" onParts={setParts} />
      <mesh ref={pedestal} position={[0, -1.6, 0]} visible={false}>
        <cylinderGeometry args={[1.05, 1.05, 0.06, 96]} />
        <meshStandardMaterial color="#f2ebe0" roughness={0.55} transparent opacity={0} />
      </mesh>
    </>
  );
}

export interface StorySceneProps extends RigProps {
  active: boolean;
}

export default function StoryScene({ active, ...rig }: StorySceneProps) {
  const [dpr, setDpr] = useState<number>(1.5);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDpr(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 1.75));
  }, []);
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      camera={{ fov: 30, position: [0, 0.12, 4.4], near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <StudioLights />
      <Rig {...rig} />
      <ContactShadows position={[0, -0.55, 0]} opacity={0.38} scale={6} blur={2.6} far={1.6} resolution={384} color="#050a14" />
    </Canvas>
  );
}

"use client";

import { forwardRef, useImperativeHandle, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Glasses } from "./Glasses";
import { StudioLights } from "./StudioLights";
import type { ColorVariant, Product } from "@/types/catalog";

export interface ShowroomHandle {
  rotate: (radians: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

interface Props {
  product: Product;
  variant: ColorVariant;
  onInteract?: () => void;
  autoRotate?: boolean;
  background?: "dark" | "light";
}

const HOME = new THREE.Vector3(0.6, 0.35, 3.4);

/** Transição suave entre modelos: encolhe, troca e volta. */
function Model({ product, variant }: { product: Product; variant: ColorVariant }) {
  const group = useRef<THREE.Group>(null);
  const [shown, setShown] = useState({ product, variant });
  const phase = useRef<"in" | "out" | "idle">("in");
  const scale = useRef(0.6);

  useEffect(() => {
    if (shown.product.slug === product.slug) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShown({ product, variant });
      return;
    }
    phase.current = "out";
  }, [product, variant, shown.product.slug]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (phase.current === "out") {
      scale.current = Math.max(0, scale.current - delta * 4);
      if (scale.current === 0) {
        setShown({ product, variant });
        phase.current = "in";
      }
    } else if (phase.current === "in") {
      scale.current = Math.min(1, scale.current + delta * 2.6);
      if (scale.current === 1) phase.current = "idle";
    }
    const s = 1 - Math.pow(1 - scale.current, 3);
    g.scale.setScalar(s);
    g.rotation.y = (1 - s) * 1.2;
  });

  if (shown.product.model.kind !== "procedural") return null;
  return <Glasses ref={group} geometry={shown.product.model.geometry} frame={shown.variant.frame} lens={shown.variant.lens} origin="center" />;
}

const ShowroomScene = forwardRef<ShowroomHandle, Props>(function ShowroomScene({ product, variant, onInteract, autoRotate = true, background = "dark" }, ref) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const [userMoved, setUserMoved] = useState(false);

  useImperativeHandle(ref, () => ({
    rotate: (radians) => {
      const c = controls.current;
      if (!c) return;
      const offset = c.object.position.clone().sub(c.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), radians);
      c.object.position.copy(c.target).add(offset);
      c.update();
      setUserMoved(true);
    },
    zoom: (factor) => {
      const c = controls.current;
      if (!c) return;
      const offset = c.object.position.clone().sub(c.target);
      const len = THREE.MathUtils.clamp(offset.length() * factor, c.minDistance, c.maxDistance);
      offset.setLength(len);
      c.object.position.copy(c.target).add(offset);
      c.update();
      setUserMoved(true);
    },
    reset: () => {
      const c = controls.current;
      if (!c) return;
      c.object.position.copy(HOME);
      c.target.set(0, 0, 0);
      c.update();
      setUserMoved(false);
    },
  }));

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 30, position: HOME.toArray() as [number, number, number] }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onPointerDown={() => {
        setUserMoved(true);
        onInteract?.();
      }}
    >
      <StudioLights intensity={background === "dark" ? 1 : 1.1} />
      <Model product={product} variant={variant} />
      <ContactShadows position={[0, -0.42, 0]} opacity={background === "dark" ? 0.5 : 0.35} scale={6} blur={2.4} far={1.4} resolution={384} color={background === "dark" ? "#000000" : "#2a2116"} />
      <OrbitControls
        ref={controls}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        zoomSpeed={0.6}
        minDistance={2.2}
        maxDistance={5.5}
        minPolarAngle={Math.PI / 2 - 0.55}
        maxPolarAngle={Math.PI / 2 + 0.3}
        autoRotate={autoRotate && !userMoved}
        autoRotateSpeed={0.8}
        // Rolagem da página continua funcionando: zoom só com gesto de pinça ou botões
        enableZoom={false}
      />
    </Canvas>
  );
});

export default ShowroomScene;

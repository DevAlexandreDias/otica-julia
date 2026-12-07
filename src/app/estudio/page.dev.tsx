"use client";

/**
 * ESTÚDIO DE RENDER (somente em desenvolvimento)
 * Gera as imagens dos produtos demonstrativos a partir do modelo 3D.
 * Uso: npm run renders (com o servidor de desenvolvimento ativo).
 */
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, OrthographicCamera, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { Glasses } from "@/components/three/Glasses";
import { StudioLights } from "@/components/three/StudioLights";
import { getProduct, getVariant, products } from "@/data/products";

declare global {
  interface Window {
    __READY?: boolean;
    __render?: (p: string, v: string, view: string) => void;
  }
}

type View = "frente" | "angulo" | "provador" | "hero" | "superior" | "macro" | "trio";

const ROT: Record<View, [number, number, number]> = {
  frente: [0.1, -0.22, 0],
  angulo: [0.14, -0.78, 0],
  provador: [0, 0, 0],
  hero: [0.12, -0.5, 0.02],
  superior: [0.62, -0.35, 0],
  macro: [0.2, -0.62, 0.04],
  trio: [0.1, -0.35, 0],
};

/** Enquadra a câmera no volume do objeto (perspectiva ou ortográfica). */
function FitCamera({ target, margin }: { target: React.RefObject<THREE.Group | null>; margin: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const obj = target.current;
    if (!obj) return;
    obj.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(obj);
    const s = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    if (camera instanceof THREE.OrthographicCamera) {
      camera.zoom = Math.min(size.width / (s.x * margin), size.height / (s.y * margin));
      camera.position.set(c.x, c.y, 5);
      camera.lookAt(c);
      camera.updateProjectionMatrix();
    } else if (camera instanceof THREE.PerspectiveCamera) {
      const dir = camera.position.clone().sub(c).normalize();
      const vfov = THREE.MathUtils.degToRad(camera.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      const fitH = (s.y * margin) / 2 / Math.tan(vfov / 2);
      const fitW = (Math.max(s.x, s.z * 0.6) * margin) / 2 / Math.tan(hfov / 2);
      const dist = Math.max(fitH, fitW) + sphere.radius * 0.35;
      camera.position.copy(c).addScaledVector(dir, dist);
      camera.lookAt(c);
      camera.updateProjectionMatrix();
    }
  }, [camera, size, target, margin]);
  return null;
}

function Ready({ token }: { token: string }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    window.__READY = false;
    let frames = 0;
    let raf = 0;
    const tick = () => {
      gl.render(scene, camera);
      frames++;
      if (frames > 12) window.__READY = true;
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [gl, scene, camera, token]);
  return null;
}

function Scene() {
  const params = useSearchParams();
  const [state, setState] = useState({ p: params.get("p") ?? products[0]!.slug, v: params.get("v") ?? "", view: params.get("view") ?? "frente" });
  useEffect(() => {
    window.__render = (p, v, view) => setState({ p, v, view });
  }, []);
  const view = state.view as View;
  const token = `${state.p}:${state.v}:${state.view}`;
  const product = getProduct(state.p) ?? products[0]!;
  const variant = getVariant(product, state.v);
  const ortho = view === "provador";
  const groupRef = useRef<THREE.Group>(null);

  if (product.model.kind !== "procedural") return null;

  if (view === "trio") {
    const trio = ["ralph-lauren-gatinho-acetato", "versace-redondo-oversized", "ray-ban-quadrado-acetato"].map((s) => getProduct(s)!);
    return (
      <>
        <PerspectiveCamera makeDefault position={[0, 0.5, 7.4]} fov={24} />
        <StudioLights warm />
        <group rotation={ROT.trio}>
          {trio.map((p, i) =>
            p.model.kind === "procedural" ? (
              <Glasses
                key={p.slug}
                geometry={p.model.geometry}
                frame={p.variants[0]!.frame}
                lens={p.variants[0]!.lens}
                position={[(i - 1) * 1.62, i === 1 ? 0.1 : -0.04, i === 1 ? 0.35 : 0]}
                rotation={[0, (i - 1) * -0.12, 0]}
              />
            ) : null,
          )}
        </group>
        <ContactShadows position={[0, -0.42, 0]} opacity={0.4} scale={8} blur={2.6} far={1.4} color="#3b2a1a" />
        <Ready token={token} />
      </>
    );
  }

  return (
    <>
      {ortho ? (
        <OrthographicCamera key={`o-${token}`} makeDefault position={[0, 0, 5]} zoom={1} />
      ) : (
        <PerspectiveCamera key={`p-${token}`} makeDefault position={view === "superior" ? [0, 2.6, 3.2] : [0, 0.25, 4]} fov={view === "macro" ? 16 : 22} />
      )}
      <StudioLights warm={view === "superior"} />
      <FitCamera key={token} target={groupRef} margin={view === "macro" ? 0.5 : ortho ? 1.02 : view === "angulo" ? 1.08 : 1.12} />
      <group>
        <group ref={groupRef} rotation={ROT[view]}>
          <Glasses
            geometry={product.model.geometry}
            frame={variant.frame}
            lens={variant.lens}
            origin={ortho ? "front" : "center"}
            showTemples={!ortho}
            position={view === "macro" ? [-0.5, 0.02, 0.1] : [0, 0, 0]}
          />
        </group>
      </group>
      {!ortho ? <ContactShadows position={[0, view === "superior" ? -0.3 : -0.36, 0]} opacity={view === "superior" ? 0.55 : 0.42} scale={6} blur={2.4} far={1.3} color="#1a2236" /> : null}
      <Ready token={token} />
    </>
  );
}

export default function Estudio() {
  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);
  return (
    <main style={{ position: "fixed", inset: 0, background: "transparent" }}>
      <Canvas
        id="estudio"
        dpr={1}
        gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }}
        style={{ width: "100%", height: "100%" }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </main>
  );
}

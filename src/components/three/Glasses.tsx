"use client";

import { forwardRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import type { FrameFinish, FrameGeometry, LensFinish } from "@/types/catalog";
import { buildFrame, type FrameParts } from "./frame-geometry";
import { gradientAlphaTexture, tortoiseTexture } from "./textures";

type GroupProps = ThreeElements["group"];

export interface GlassesProps extends Omit<GroupProps, "ref"> {
  geometry: FrameGeometry;
  frame: FrameFinish;
  lens: LensFinish;
  /** "center": gira em torno do centro do volume (melhor para rotação 360°). */
  origin?: "front" | "center";
  /** Abertura das hastes em radianos (0 = abertas, ~1.45 = fechadas). */
  fold?: number;
  showTemples?: boolean;
  onParts?: (parts: FrameParts) => void;
}

interface Materials {
  frame: THREE.Material;
  temple: THREE.Material;
  metal: THREE.Material;
  rivet: THREE.Material;
  tip: THREE.Material;
  lens: THREE.Material;
  pad: THREE.Material;
}

function useMaterials(frame: FrameFinish, lens: LensFinish): Materials {
  const mats = useMemo<Materials>(() => {
    const metalColor = frame.kind === "metal" ? frame.color : frame.metal ?? "#c9ccd1";
    const metal = new THREE.MeshStandardMaterial({ color: metalColor, metalness: 1, roughness: 0.24, envMapIntensity: 1.5 });
    const rivet = new THREE.MeshStandardMaterial({ color: metalColor, metalness: 0.75, roughness: 0.32, envMapIntensity: 1.8 });

    let frameMat: THREE.Material;
    if (frame.kind === "metal") {
      frameMat = metal;
    } else if (frame.kind === "tartaruga") {
      frameMat = new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        map: tortoiseTexture(frame.color, frame.secondary ?? "#24120a"),
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.1,
      });
    } else if (frame.kind === "cristal") {
      frameMat = new THREE.MeshPhysicalMaterial({
        color: frame.color,
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.5,
        envMapIntensity: 1.3,
        depthWrite: true,
      });
    } else {
      frameMat = new THREE.MeshPhysicalMaterial({
        color: frame.color,
        roughness: frame.matte ? 0.6 : 0.16,
        clearcoat: frame.matte ? 0 : 1,
        clearcoatRoughness: 0.06,
        sheen: frame.matte ? 0.3 : 0,
        envMapIntensity: 1.1,
      });
    }

    const tip =
      frame.kind === "metal"
        ? new THREE.MeshPhysicalMaterial({ color: "#2a2420", roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.92 })
        : frameMat;

    const clear = lens.density < 0.15;
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: clear ? "#e9f0f6" : lens.tint,
      transparent: true,
      opacity: clear ? 0.16 : lens.density,
      roughness: lens.mirror ? 0.06 : 0.03,
      metalness: lens.mirror ? 0.85 : 0,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: clear ? 2.6 : lens.mirror ? 2.2 : 1.8,
      side: THREE.DoubleSide,
      depthWrite: false,
      alphaMap: lens.gradient ? gradientAlphaTexture() : null,
    });

    const pad = new THREE.MeshPhysicalMaterial({ color: "#f3efe8", transparent: true, opacity: 0.55, roughness: 0.25, clearcoat: 1 });

    return { frame: frameMat, temple: frame.kind === "metal" ? metal : frameMat, metal, rivet, tip, lens: lensMat, pad };
  }, [frame, lens]);

  useEffect(
    () => () => {
      // Texturas ficam em cache compartilhado; materiais são descartados.
      const seen = new Set<THREE.Material>();
      Object.values(mats).forEach((m) => {
        if (!seen.has(m)) {
          seen.add(m);
          m.dispose();
        }
      });
    },
    [mats],
  );
  return mats;
}

const WRAP = 0.07;

function Half({ parts, m, mirror, showTemples, fold }: { parts: FrameParts; m: Materials; mirror: boolean; showTemples: boolean; fold: number }) {
  const t = parts.templeAnchor;
  // Hastes abrem levemente para fora (como no rosto) e podem ser dobradas
  const templeRotY = -0.06 + fold;
  return (
    <group position={[mirror ? -parts.lensCenterX : parts.lensCenterX, 0, 0]} scale={[mirror ? -1 : 1, 1, 1]}>
      {/* Curvatura frontal: gira em torno da borda interna (junto à ponte) */}
      <group position={[-parts.lensHalfWidth, 0, 0]} rotation={[0, WRAP, 0]}>
      <group position={[parts.lensHalfWidth, 0, 0]}>
      <mesh geometry={parts.rim} material={m.frame} castShadow />
      <mesh geometry={parts.lens} material={m.lens} renderOrder={2} />
      {parts.rivet && parts.rivetAnchor ? <mesh geometry={parts.rivet} material={m.rivet} position={parts.rivetAnchor} /> : null}
      {parts.nosePad ? (
        <>
          <mesh geometry={parts.nosePad.arm} material={m.metal} />
          <mesh geometry={parts.nosePad.pad} material={m.pad} position={parts.nosePad.padAnchor} renderOrder={1} />
        </>
      ) : null}
      {parts.hinge instanceof THREE.BoxGeometry ? (
        <mesh geometry={parts.hinge} material={m.metal} position={parts.hingeAnchor} />
      ) : (
        <mesh geometry={parts.hinge} material={m.metal} />
      )}
      {showTemples ? (
        <group position={t} rotation={[0, templeRotY, 0]}>
          <mesh geometry={parts.temple} material={m.temple} castShadow />
          {parts.templeTip ? <mesh geometry={parts.templeTip} material={m.tip} /> : null}
        </group>
      ) : null}
      </group>
      </group>
    </group>
  );
}

export const Glasses = forwardRef<THREE.Group, GlassesProps>(function Glasses(
  { geometry, frame, lens, origin = "front", fold = 0, showTemples = true, onParts, ...group },
  ref,
) {
  const parts = useMemo(() => buildFrame(geometry), [geometry]);
  const m = useMaterials(frame, lens);

  useEffect(() => {
    onParts?.(parts);
  }, [parts, onParts]);

  useEffect(
    () => () => {
      const geos = [parts.rim, parts.lens, parts.bridge, parts.browBar, parts.temple, parts.templeTip, parts.hinge, parts.rivet, parts.nosePad?.arm, parts.nosePad?.pad];
      geos.forEach((g) => g?.dispose());
    },
    [parts],
  );

  const bridgeMat = geometry.construction === "acetato" ? m.frame : m.metal;
  const offsetZ = origin === "center" && showTemples ? 0.55 : 0;

  return (
    <group ref={ref} {...group}>
      <group position={[0, 0, offsetZ]}>
        <Half parts={parts} m={m} mirror={false} showTemples={showTemples} fold={fold} />
        <Half parts={parts} m={m} mirror showTemples={showTemples} fold={fold} />
        <mesh geometry={parts.bridge} material={bridgeMat} />
        {parts.browBar ? <mesh geometry={parts.browBar} material={m.metal} /> : null}
      </group>
    </group>
  );
});

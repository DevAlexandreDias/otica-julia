"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Iluminação de estúdio procedural: softboxes e faixas de luz criam os
 * reflexos nas lentes e no metal sem baixar mapas HDR externos.
 */
export function StudioLights({ intensity = 1, warm = false }: { intensity?: number; warm?: boolean }) {
  const key = warm ? "#fff1dc" : "#ffffff";
  return (
    <>
      <ambientLight intensity={0.25 * intensity} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.6 * intensity} color={key} />
      <directionalLight position={[-3, 1.5, -2]} intensity={0.6 * intensity} color="#cfd9ff" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#10182a"]} />
        {/* Softbox superior */}
        <Lightformer form="rect" intensity={3.2 * intensity} color={key} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        {/* Faixas laterais (reflexo alongado nas lentes) */}
        <Lightformer form="rect" intensity={4 * intensity} color={key} position={[-4.5, 1, 2]} rotation-y={Math.PI / 2.4} scale={[5, 0.5, 1]} />
        <Lightformer form="rect" intensity={2.4 * intensity} color="#e3cfae" position={[4.5, 0.6, 1.5]} rotation-y={-Math.PI / 2.4} scale={[5, 0.7, 1]} />
        {/* Anel frontal */}
        <Lightformer form="ring" intensity={1.6 * intensity} color={key} position={[1.5, 1.2, 5]} scale={1.6} />
        {/* Rebatedor frontal suave (ilumina superfícies voltadas para a câmera) */}
        <Lightformer form="rect" intensity={0.7 * intensity} color="#f3ede4" position={[0, 0, 7]} scale={[7, 4, 1]} />
        {/* Piso claro para preencher por baixo */}
        <Lightformer form="rect" intensity={0.6 * intensity} color="#e7ddcf" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
    </>
  );
}

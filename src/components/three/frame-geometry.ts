import * as THREE from "three";
import type { FrameGeometry } from "@/types/catalog";
import { lensOutline, offsetOutline, bounds, type Pt } from "@/lib/frame-shapes";

/**
 * Constrói as peças geométricas de uma armação procedural.
 * Sistema de coordenadas: frente no plano XY, hastes indo para -Z.
 * Todas as peças do lado direito (x > 0); o lado esquerdo é espelhado.
 */
export interface FrameParts {
  /** Centro da lente direita no eixo X. */
  lensCenterX: number;
  lensHalfWidth: number;
  rim: THREE.BufferGeometry;
  lens: THREE.BufferGeometry;
  bridge: THREE.BufferGeometry;
  browBar?: THREE.BufferGeometry;
  temple: THREE.BufferGeometry;
  templeTip?: THREE.BufferGeometry;
  /** Ponto de fixação da haste (lado direito). */
  templeAnchor: THREE.Vector3;
  hinge: THREE.BufferGeometry;
  hingeAnchor: THREE.Vector3;
  rivet?: THREE.BufferGeometry;
  rivetAnchor?: THREE.Vector3;
  nosePad?: { arm: THREE.BufferGeometry; pad: THREE.BufferGeometry; padAnchor: THREE.Vector3 };
  /** Pontos de interesse para anotações (lado direito). */
  anchors: { temple: THREE.Vector3; bridge: THREE.Vector3; lens: THREE.Vector3; finish: THREE.Vector3; silhouette: THREE.Vector3 };
  width: number;
  height: number;
}

const v2 = (p: Pt) => new THREE.Vector2(p[0], p[1]);

/** Lente em grade polar (permite curvatura real e UV normalizado). */
function lensGeometry(outline: Pt[], curvature: number): THREE.BufferGeometry {
  const rings = 8;
  const n = outline.length;
  const b = bounds(outline);
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  // centro
  positions.push(0, 0, curvature);
  uvs.push((0 - b.minX) / w, (0 - b.minY) / h);
  for (let r = 1; r <= rings; r++) {
    const f = r / rings;
    for (let i = 0; i < n; i++) {
      const [ox, oy] = outline[i]!;
      const x = ox * f;
      const y = oy * f;
      const z = curvature * (1 - f * f);
      positions.push(x, y, z);
      uvs.push((x - b.minX) / w, (y - b.minY) / h);
    }
  }
  const idx = (r: number, i: number) => (r === 0 ? 0 : 1 + (r - 1) * n + (i % n));
  for (let i = 0; i < n; i++) indices.push(0, idx(1, i), idx(1, i + 1));
  for (let r = 1; r < rings; r++) {
    for (let i = 0; i < n; i++) {
      const a = idx(r, i);
      const b2 = idx(r, i + 1);
      const c = idx(r + 1, i);
      const d = idx(r + 1, i + 1);
      indices.push(a, c, b2, b2, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function acetateTempleGeometry(length: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const L = length;
  s.moveTo(0, 0.034);
  s.lineTo(L * 0.7, 0.026);
  s.quadraticCurveTo(L * 0.84, 0.022, L * 0.92, -0.06);
  s.quadraticCurveTo(L * 1.0, -0.17, L * 0.965, -0.2);
  s.quadraticCurveTo(L * 0.93, -0.205, L * 0.885, -0.1);
  s.quadraticCurveTo(L * 0.81, -0.02, L * 0.7, -0.018);
  s.lineTo(0, -0.03);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 3, curveSegments: 24 });
  g.rotateY(Math.PI / 2);
  g.translate(-0.014, 0, 0);
  return g;
}

function metalTempleCurve(length: number) {
  const L = length;
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.004, 0, -L * 0.25),
    new THREE.Vector3(0.008, -0.004, -L * 0.62),
    new THREE.Vector3(0.01, -0.03, -L * 0.8),
    new THREE.Vector3(0.008, -0.11, -L * 0.92),
    new THREE.Vector3(0.003, -0.18, -L * 0.97),
  ]);
}

export function buildFrame(geo: FrameGeometry): FrameParts {
  const { lensWidth: w, lensHeight: h, bridge, rim, depth, construction, shape } = geo;
  const outline = lensOutline(shape, w, h);
  const b = bounds(outline);
  const a = w / 2;
  const cx = bridge / 2 + a;
  const metal = construction === "metal";
  const templeLength = 1.42;

  // Faixa de altura do lado interno (onde a ponte encosta)
  const innerPts = outline.filter((p) => p[0] < -a * 0.82);
  const innerTop = Math.max(...innerPts.map((p) => p[1]));
  // Ponto do lado externo onde a haste se prende
  const outerPts = outline.filter((p) => p[1] > b.maxY * 0.1 && p[1] < b.maxY * 0.6);
  const outerX = Math.max(...outerPts.map((p) => p[0]));
  const anchorY = b.maxY * 0.38;

  let rimGeo: THREE.BufferGeometry;
  let bridgeGeo: THREE.BufferGeometry;
  let browBar: THREE.BufferGeometry | undefined;
  let templeGeo: THREE.BufferGeometry;
  let templeTip: THREE.BufferGeometry | undefined;
  let templeAnchor: THREE.Vector3;
  let hinge: THREE.BufferGeometry;
  let hingeAnchor: THREE.Vector3;
  let rivet: THREE.BufferGeometry | undefined;
  let rivetAnchor: THREE.Vector3 | undefined;
  let nosePad: FrameParts["nosePad"];
  let lensZ = 0;

  if (metal) {
    const path = offsetOutline(outline, rim * 0.55).map((p) => new THREE.Vector3(p[0], p[1], 0));
    const curve = new THREE.CatmullRomCurve3(path, true, "centripetal");
    rimGeo = new THREE.TubeGeometry(curve, 240, rim, 10, true);

    const by = geo.browBar ? innerTop * 0.25 : innerTop * 0.62;
    // A ponte é centrada (não espelhada): coordenadas globais
    const start = new THREE.Vector3(-(bridge / 2) - rim * 0.4, by, 0);
    const end = new THREE.Vector3(bridge / 2 + rim * 0.4, by, 0);
    const mid = new THREE.Vector3(0, by + (geo.browBar ? 0.015 : 0.055), 0.01);
    bridgeGeo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, mid, end), 40, rim * 0.95, 10, false);

    if (geo.browBar) {
      const topY = b.maxY + rim * 0.6;
      const s = new THREE.Vector3(-(cx - a * 0.15), topY - 0.005, 0);
      const e = new THREE.Vector3(cx - a * 0.15, topY - 0.005, 0);
      const m = new THREE.Vector3(0, topY + 0.012, 0.012);
      browBar = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s, m, e), 60, rim * 0.95, 10, false);
    }

    // Plaquetas
    const armStart = new THREE.Vector3(-a * 0.82, b.minY * 0.05, 0);
    const padPos = new THREE.Vector3(-a - bridge * 0.18, b.minY * 0.32, -0.07);
    const armCurve = new THREE.QuadraticBezierCurve3(armStart, new THREE.Vector3(-a - bridge * 0.05, b.minY * 0.1, -0.05), padPos);
    const arm = new THREE.TubeGeometry(armCurve, 16, rim * 0.45, 6, false);
    const pad = new THREE.SphereGeometry(1, 20, 14);
    pad.scale(0.018, 0.04, 0.008);
    pad.rotateY(-0.7);
    nosePad = { arm, pad, padAnchor: padPos };

    templeAnchor = new THREE.Vector3(outerX + rim * 1.2, anchorY, -0.045);
    const tCurve = metalTempleCurve(templeLength);
    templeGeo = new THREE.TubeGeometry(tCurve, 120, rim * 0.75, 8, false);
    const tipPts = tCurve.getPoints(60).slice(36);
    templeTip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tipPts), 40, rim * 1.35, 10, false);
    // Peça de ligação (terminal)
    const endCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(outerX + rim * 0.2, anchorY, 0),
      new THREE.Vector3(outerX + rim * 1.4, anchorY, -0.005),
      new THREE.Vector3(outerX + rim * 1.2, anchorY, -0.05),
    );
    hinge = new THREE.TubeGeometry(endCurve, 12, rim * 1.1, 8, false);
    hingeAnchor = new THREE.Vector3(0, 0, 0);
  } else {
    // Acetato (ou misto): frente extrudada com chanfro
    const outer = offsetOutline(outline, rim, shape === "gatinho" ? 1.4 : 1.22, 0.78);
    const shp = new THREE.Shape(outer.map(v2));
    shp.holes.push(new THREE.Path(outline.map(v2)));
    const bevel = Math.min(0.014, depth * 0.25);
    rimGeo = new THREE.ExtrudeGeometry(shp, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.7,
      bevelSegments: 4,
      curveSegments: 1,
      steps: 1,
    });
    rimGeo.translate(0, 0, -depth / 2);
    lensZ = 0;

    // Ponte em arco (fechadura discreta)
    const bx = bridge / 2 - rim * 0.35;
    const top = innerTop * 0.92 + rim * 0.75;
    const bottom = innerTop * 0.25;
    const arch = (top - bottom) * 0.55;
    const bs = new THREE.Shape();
    bs.moveTo(-bx, top);
    bs.quadraticCurveTo(0, top + arch * 0.25, bx, top);
    bs.lineTo(bx, bottom);
    bs.quadraticCurveTo(0, bottom + arch, -bx, bottom);
    bs.closePath();
    if (construction === "misto") {
      const s = new THREE.Vector3(-bx + rim * 0.5, top - rim * 0.6, 0.004);
      const e = new THREE.Vector3(bx - rim * 0.5, top - rim * 0.6, 0.004);
      const m = new THREE.Vector3(0, top + 0.02, 0.02);
      bridgeGeo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s, m, e), 40, 0.012, 10, false);
    } else {
      bridgeGeo = new THREE.ExtrudeGeometry(bs, {
        depth: depth * 0.78,
        bevelEnabled: true,
        bevelThickness: bevel * 0.8,
        bevelSize: bevel * 0.5,
        bevelSegments: 3,
        curveSegments: 24,
      });
      bridgeGeo.translate(0, 0, -depth * 0.42);
    }

    const outerRimX = Math.max(...outer.map((p) => p[0]));
    templeAnchor = new THREE.Vector3(outerRimX - 0.02, anchorY, -depth / 2 - bevel);
    if (construction === "misto") {
      const tCurve = metalTempleCurve(templeLength);
      templeGeo = new THREE.TubeGeometry(tCurve, 120, 0.011, 8, false);
      const tipPts = tCurve.getPoints(60).slice(34);
      templeTip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tipPts), 40, 0.019, 10, false);
    } else {
      templeGeo = acetateTempleGeometry(templeLength);
    }
    // Dobradiça metálica
    hinge = new THREE.BoxGeometry(0.03, 0.045, 0.07);
    hingeAnchor = new THREE.Vector3(templeAnchor.x - 0.002, anchorY, -depth / 2 - 0.03);
    // Rebite decorativo na frente
    rivet = new THREE.CylinderGeometry(0.012, 0.012, 0.012, 24);
    rivet.rotateX(Math.PI / 2);
    rivetAnchor = new THREE.Vector3(outerRimX - rim * 0.55, anchorY + rim * 0.15, depth / 2 + bevel + 0.002);
  }

  const lens = lensGeometry(outline, 0.012);
  lens.translate(0, 0, lensZ);

  const total = 2 * cx + 2 * a + 2 * rim;
  return {
    lensCenterX: cx,
    lensHalfWidth: a,
    rim: rimGeo,
    lens,
    bridge: bridgeGeo,
    browBar,
    temple: templeGeo,
    templeTip,
    templeAnchor,
    hinge,
    hingeAnchor,
    rivet,
    rivetAnchor,
    nosePad,
    anchors: {
      temple: new THREE.Vector3(cx + templeAnchor.x + 0.02, anchorY, -0.55),
      bridge: new THREE.Vector3(0, innerTop * 0.7, depth / 2 + 0.01),
      lens: new THREE.Vector3(cx + a * 0.1, b.minY * 0.25, 0.02),
      finish: new THREE.Vector3(cx + a * 0.7, b.maxY + rim * 0.5, depth / 2),
      silhouette: new THREE.Vector3(-cx - a * 0.9, b.minY - rim, 0),
    },
    width: total,
    height: b.maxY - b.minY + 2 * rim,
  };
}

import * as THREE from "three";

/**
 * Procedural aircraft for the hero sky. Every model shares one convention:
 * nose along +x, up along +y, wings along z, roughly 4–4.6 units long.
 */
import type { AircraftKind } from "./aircraft-list";
export type { AircraftKind };

export type Craft = {
  group: THREE.Group;
  /** Exhaust positions (model space) and nozzle size, for afterburner cones. */
  engines: { pos: THREE.Vector3; size: number }[];
  /** Where the vapor cone sits and how wide it is relative to the default. */
  cone: { x: number; r: number };
  dispose: () => void;
};

const ACCENT = 0xff5a1f;

const lathe = (profile: number[][], flatten = 1) => {
  const g = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    48,
  );
  g.rotateZ(-Math.PI / 2); // lathe axis +y → nose +x
  g.scale(1, flatten, 1);
  return g;
};
const poly = (pts: number[][]) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) s.lineTo(x, y);
  s.closePath();
  return s;
};
/** Flat part drawn in the x/z plane (planform), given a thickness. */
const plate = (shape: THREE.Shape, depth: number, bevel = 0.02, curve = 1) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel * 0.7,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: curve,
  });
  g.translate(0, 0, -depth / 2);
  g.rotateX(-Math.PI / 2);
  return g;
};
/** Vertical part drawn in the x/y plane (fins). */
const fin = (pts: number[][], depth = 0.04) => {
  const g = new THREE.ExtrudeGeometry(poly(pts), { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.02, bevelSegments: 2 });
  g.translate(0, 0, -depth / 2);
  return g;
};
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  return o;
};
const glass = (color = 0x10161f) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 0.6, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 });

function finish(group: THREE.Group, engines: Craft["engines"], cone: Craft["cone"]): Craft {
  return {
    group,
    engines,
    cone,
    dispose: () =>
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      }),
  };
}

function raptor(): Craft {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xaab1bb, metalness: 0.82, roughness: 0.34 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x252a33, metalness: 0.65, roughness: 0.42, side: THREE.DoubleSide });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x3b414b, metalness: 0.75, roughness: 0.38 });
  const accent = new THREE.MeshStandardMaterial({ color: ACCENT, metalness: 0.3, roughness: 0.4 });
  g.add(mesh(lathe([[0, 2.3], [0.05, 2.15], [0.13, 1.86], [0.22, 1.42], [0.3, 0.82], [0.34, 0.2], [0.35, -0.6], [0.33, -1.3], [0.29, -1.75], [0.27, -1.92]], 0.86), metal));
  const canopy = new THREE.SphereGeometry(1, 40, 20);
  canopy.scale(0.5, 0.17, 0.16);
  g.add(mesh(canopy, glass(0xb48a3c), 1.0, 0.18, 0));
  g.add(mesh(plate(poly([[0.75, 0], [-0.85, 1.85], [-1.25, 1.85], [-1.45, 0.4], [-1.45, -0.4], [-1.25, -1.85], [-0.85, -1.85]]), 0.05), metal, 0, -0.07));
  g.add(mesh(plate(poly([[-1.38, 0], [-1.86, 0.92], [-2.06, 0.92], [-2.02, 0], [-2.06, -0.92], [-1.86, -0.92]]), 0.04), metal, 0, -0.03));
  const f = fin([[-1.15, 0], [-1.72, 0.84], [-1.96, 0.84], [-1.98, 0]]);
  const tip = fin([[-1.72, 0.84], [-1.8, 0.96], [-2.02, 0.96], [-1.96, 0.84]], 0.042);
  for (const side of [1, -1]) {
    const pair = new THREE.Group();
    pair.add(new THREE.Mesh(f, graphite), new THREE.Mesh(tip, accent));
    pair.position.set(0, 0.12, 0.26 * side);
    pair.rotation.x = 0.28 * side;
    g.add(pair);
  }
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.012, 0.05), accent, -0.35, 0.3, 0));
  const intake = new THREE.BoxGeometry(0.7, 0.18, 0.09);
  g.add(mesh(intake, metal, 0.15, -0.08, 0.3), mesh(intake, metal, 0.15, -0.08, -0.3));
  const nozzle = new THREE.CylinderGeometry(0.25, 0.2, 0.32, 32, 1, true);
  nozzle.rotateZ(Math.PI / 2);
  g.add(mesh(nozzle, dark, -2.02));
  return finish(g, [{ pos: new THREE.Vector3(-2.1, 0, 0), size: 1 }], { x: 0.35, r: 1 });
}

function concorde(): Craft {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xf1f2f0, metalness: 0.25, roughness: 0.38 });
  const grey = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 0.5, roughness: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2e36, metalness: 0.6, roughness: 0.45, side: THREE.DoubleSide });
  g.add(mesh(lathe([[0, 2.5], [0.035, 2.25], [0.09, 1.85], [0.15, 1.25], [0.2, 0.6], [0.21, -0.4], [0.2, -1.4], [0.15, -1.95], [0.07, -2.25]]), white));
  const visor = new THREE.SphereGeometry(1, 24, 12);
  visor.scale(0.26, 0.06, 0.11);
  g.add(mesh(visor, glass(), 1.72, 0.14, 0));
  // Ogival delta wing
  const w = new THREE.Shape();
  w.moveTo(1.15, 0);
  w.quadraticCurveTo(0.15, 0.24, -0.6, 0.95);
  w.quadraticCurveTo(-1.15, 1.38, -1.85, 1.32);
  w.lineTo(-1.98, 0.2);
  w.lineTo(-1.98, -0.2);
  w.lineTo(-1.85, -1.32);
  w.quadraticCurveTo(-1.15, -1.38, -0.6, -0.95);
  w.quadraticCurveTo(0.15, -0.24, 1.15, 0);
  g.add(mesh(plate(w, 0.04, 0.02, 16), white, 0, -0.13));
  g.add(mesh(fin([[-1.0, 0], [-1.85, 1.08], [-2.1, 1.08], [-2.14, 0]], 0.05), white, 0, 0.12, 0));
  const nacelle = new THREE.BoxGeometry(1.0, 0.18, 0.5);
  g.add(mesh(nacelle, grey, -1.38, -0.27, 0.62), mesh(nacelle, grey, -1.38, -0.27, -0.62));
  const nozzle = new THREE.BoxGeometry(0.08, 0.15, 0.46);
  g.add(mesh(nozzle, dark, -1.9, -0.27, 0.62), mesh(nozzle, dark, -1.9, -0.27, -0.62));
  const engines = [0.5, 0.74, -0.5, -0.74].map((z) => ({ pos: new THREE.Vector3(-1.95, -0.27, z), size: 0.5 }));
  return finish(g, engines, { x: 0.7, r: 0.9 });
}

function sr71(): Craft {
  const g = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({ color: 0x1b1d22, metalness: 0.45, roughness: 0.52 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x101114, metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide });
  g.add(mesh(lathe([[0, 2.45], [0.05, 2.2], [0.11, 1.7], [0.15, 1.1], [0.17, 0.3], [0.17, -0.8], [0.14, -1.6], [0.1, -2.0]], 0.9), black));
  // Chines blending into the delta wing
  const w = new THREE.Shape();
  w.moveTo(2.2, 0);
  w.quadraticCurveTo(1.0, 0.13, 0.1, 0.4);
  w.lineTo(-0.75, 1.45);
  w.lineTo(-1.25, 1.45);
  w.lineTo(-1.55, 0.95);
  w.lineTo(-1.5, 0.4);
  w.lineTo(-1.95, 0.2);
  w.lineTo(-1.95, -0.2);
  w.lineTo(-1.5, -0.4);
  w.lineTo(-1.55, -0.95);
  w.lineTo(-1.25, -1.45);
  w.lineTo(-0.75, -1.45);
  w.lineTo(0.1, -0.4);
  w.quadraticCurveTo(1.0, -0.13, 2.2, 0);
  g.add(mesh(plate(w, 0.05, 0.02, 12), black, 0, -0.02));
  const nacelle = new THREE.CylinderGeometry(0.17, 0.16, 2.4, 32);
  nacelle.rotateZ(Math.PI / 2);
  const spike = new THREE.ConeGeometry(0.12, 0.5, 24);
  spike.rotateZ(-Math.PI / 2);
  const f = fin([[-0.95, 0], [-1.6, 0.72], [-1.85, 0.72], [-1.9, 0]]);
  for (const side of [1, -1]) {
    g.add(mesh(nacelle, black, -0.75, 0, 0.78 * side));
    g.add(mesh(spike, dark, 0.68, 0, 0.78 * side));
    const fm = mesh(f, black, 0, 0.12, 0.78 * side);
    fm.rotation.x = -0.22 * side;
    g.add(fm);
  }
  const canopy = new THREE.SphereGeometry(1, 24, 12);
  canopy.scale(0.3, 0.08, 0.1);
  g.add(mesh(canopy, glass(), 1.35, 0.13, 0));
  const engines = [1, -1].map((s) => ({ pos: new THREE.Vector3(-2.0, 0, 0.78 * s), size: 0.85 }));
  return finish(g, engines, { x: 0.25, r: 1.15 });
}

function b2(): Craft {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x4b5059, metalness: 0.25, roughness: 0.68 });
  const wing = poly([
    [1.05, 0],
    [-0.55, 2.35],
    [-0.78, 2.12],
    [-0.52, 1.55],
    [-0.92, 1.0],
    [-0.62, 0.48],
    [-0.92, 0],
    [-0.62, -0.48],
    [-0.92, -1.0],
    [-0.52, -1.55],
    [-0.78, -2.12],
    [-0.55, -2.35],
  ]);
  g.add(mesh(plate(wing, 0.06, 0.05), skin));
  const body = new THREE.SphereGeometry(1, 40, 20);
  body.scale(0.95, 0.2, 0.55);
  g.add(mesh(body, skin, 0.05, 0.04, 0));
  const hump = new THREE.SphereGeometry(1, 24, 12);
  hump.scale(0.6, 0.11, 0.18);
  g.add(mesh(hump, skin, -0.1, 0.08, 0.62), mesh(hump, skin, -0.1, 0.08, -0.62));
  const windows = new THREE.SphereGeometry(1, 24, 12);
  windows.scale(0.16, 0.05, 0.17);
  g.add(mesh(windows, glass(), 0.62, 0.19, 0));
  // A flying wing reads best from above: bank it toward the camera.
  g.rotation.x = 0.62;
  // Subsonic stealth bomber: no afterburners.
  return finish(g, [], { x: 0.1, r: 1.6 });
}

function x1(): Craft {
  const g = new THREE.Group();
  const orange = new THREE.MeshStandardMaterial({ color: 0xf08a24, metalness: 0.35, roughness: 0.38 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x24262b, metalness: 0.6, roughness: 0.45, side: THREE.DoubleSide });
  g.add(mesh(lathe([[0, 2.15], [0.08, 1.98], [0.2, 1.62], [0.3, 1.15], [0.36, 0.6], [0.37, 0], [0.35, -0.8], [0.3, -1.5], [0.24, -1.95], [0.22, -2.0]]), orange));
  const canopy = new THREE.SphereGeometry(1, 24, 12);
  canopy.scale(0.28, 0.08, 0.14);
  g.add(mesh(canopy, glass(), 1.2, 0.27, 0));
  g.add(mesh(plate(poly([[0.45, 0], [0.25, 1.45], [-0.1, 1.45], [-0.35, 0], [-0.1, -1.45], [0.25, -1.45]]), 0.035), orange, 0, -0.06));
  g.add(mesh(plate(poly([[-1.45, 0], [-1.62, 0.62], [-1.82, 0.62], [-1.86, 0], [-1.82, -0.62], [-1.62, -0.62]]), 0.03), orange, 0, 0.2));
  g.add(mesh(fin([[-1.32, 0], [-1.75, 0.66], [-1.95, 0.66], [-1.99, 0]]), orange, 0, 0.18, 0));
  const chamber = new THREE.CylinderGeometry(0.075, 0.09, 0.12, 16, 1, true);
  chamber.rotateZ(Math.PI / 2);
  const engines: Craft["engines"] = [];
  for (const [y, z] of [[0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09]]) {
    g.add(mesh(chamber, dark, -2.04, y, z));
    engines.push({ pos: new THREE.Vector3(-2.08, y, z), size: 0.38 });
  }
  return finish(g, engines, { x: 0.55, r: 0.95 });
}

export function buildAircraft(kind: AircraftKind): Craft {
  switch (kind) {
    case "concorde":
      return concorde();
    case "sr71":
      return sr71();
    case "b2":
      return b2();
    case "x1":
      return x1();
    default:
      return raptor();
  }
}

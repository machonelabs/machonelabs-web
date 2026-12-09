import * as THREE from "three";
import { SPECS, type AircraftKind } from "./aircraft-list";

export type { AircraftKind };

/**
 * Procedural aircraft built in metres from published dimensions
 * (length, wingspan, height; see SPECS), then scaled to fit the hero.
 * Conventions: nose along +x, up along +y, wings along z.
 */
export type Craft = {
  group: THREE.Group;
  /** Exhaust positions (scene units) and nozzle size, for afterburner cones. */
  engines: { pos: THREE.Vector3; size: number }[];
  /** Where the vapor cone sits (scene units) and how wide it is relative to the default. */
  cone: { x: number; r: number };
  dispose: () => void;
};

const ACCENT = 0xff5a1f;
const FIT = 4.4; // scene units for the longest dimension

/** Lathe a body of revolution: profile is [radius, x] pairs in metres, nose first. */
const body = (profile: number[][], sy = 1, sz = 1) => {
  const g = new THREE.LatheGeometry(
    profile.map(([r, x]) => new THREE.Vector2(r, x)),
    56,
  );
  g.rotateZ(-Math.PI / 2); // lathe axis +y → +x
  g.scale(1, sy, sz);
  return g;
};
const poly = (pts: number[][]) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) s.lineTo(x, y);
  s.closePath();
  return s;
};
/** Mirror a half planform (z ≥ 0, listed nose → tail) into a closed outline. */
const mirror = (half: number[][]) => [
  ...half,
  ...[...half]
    .reverse()
    .filter(([, z]) => z !== 0)
    .map(([x, z]) => [x, -z]),
];
/** Flat part in the x/z plane (wings, tailplanes). */
const plate = (shape: THREE.Shape, thick: number, bevel = thick * 0.4, curve = 1) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: bevel * 0.6,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: curve,
  });
  g.translate(0, 0, -thick / 2);
  g.rotateX(-Math.PI / 2);
  return g;
};
/** Vertical part in the x/y plane (fins). */
const fin = (pts: number[][], thick: number) => {
  const g = new THREE.ExtrudeGeometry(poly(pts), { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.3, bevelSize: thick * 0.5, bevelSegments: 2 });
  g.translate(0, 0, -thick / 2);
  return g;
};
const ellipsoid = (sx: number, sy: number, sz: number) => {
  const g = new THREE.SphereGeometry(1, 40, 20);
  g.scale(sx, sy, sz);
  return g;
};
const at = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  return o;
};
const glass = (color = 0x10161f) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 0.6, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 });
const paint = (color: number, metalness = 0.4, roughness = 0.45) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide });

/** Scale a model built in metres to the hero and convert engine/cone data to scene units. */
function finish(
  kind: AircraftKind,
  g: THREE.Group,
  enginesM: { x: number; y: number; z: number; r: number }[],
  cone: { xM: number; r: number },
): Craft {
  const { length, span } = SPECS[kind];
  const s = FIT / Math.max(length, span * 0.82);
  const root = new THREE.Group();
  g.scale.setScalar(s);
  root.add(g);
  return {
    group: root,
    engines: enginesM.map((e) => ({ pos: new THREE.Vector3(e.x * s, e.y * s, e.z * s), size: (e.r * s) / 0.2 })),
    cone: { x: cone.xM * s, r: cone.r },
    dispose: () =>
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      }),
  };
}

/** Lockheed Martin F-22A Raptor: 18.90 m long, 13.56 m span, 5.08 m tall. */
function raptor(): Craft {
  const g = new THREE.Group();
  const metal = paint(0xaab1bb, 0.82, 0.34);
  const graphite = paint(0x3b414b, 0.75, 0.38);
  const accent = paint(ACCENT, 0.3, 0.4);
  const dark = paint(0x252a33, 0.65, 0.42);
  // Wide, flat fuselage
  g.add(at(body([[0, 9.45], [0.25, 8.6], [0.55, 7.4], [0.85, 5.8], [1.05, 3.8], [1.15, 1], [1.15, -2.5], [1.05, -5.5], [0.9, -7.8], [0.8, -9.0]], 0.72, 1.45), metal));
  g.add(at(ellipsoid(1.9, 0.55, 0.55), glass(0xb48a3c), 5.6, 0.82));
  // Diamond wing (13.56 m span) and horizontal tails (8.84 m span)
  g.add(at(plate(poly(mirror([[3.4, 1.4], [-3.6, 6.78], [-5.3, 6.78], [-6.5, 1.5]])), 0.18), metal, 0, -0.15));
  g.add(at(plate(poly(mirror([[-5.9, 1.3], [-8.4, 4.42], [-9.45, 4.42], [-9.6, 1.2]])), 0.12), metal, 0, -0.1));
  // Twin canted fins with orange tips
  const f = fin([[-4.4, 0], [-7.5, 2.6], [-8.9, 2.6], [-9.3, 0]], 0.14);
  const tip = fin([[-7.5, 2.6], [-7.7, 2.85], [-9.05, 2.85], [-8.9, 2.6]], 0.15);
  for (const side of [1, -1]) {
    const pair = new THREE.Group();
    pair.add(new THREE.Mesh(f, graphite), new THREE.Mesh(tip, accent));
    pair.position.set(0, 0.55, 1.45 * side);
    pair.rotation.x = 0.4 * side;
    g.add(pair);
  }
  g.add(at(new THREE.BoxGeometry(6, 0.04, 0.18), accent, -1.5, 0.85));
  // Caret intakes and 2-D nozzles (twin F119 engines)
  const intake = new THREE.BoxGeometry(2.6, 0.9, 0.75);
  g.add(at(intake, metal, 3.0, -0.12, 1.55), at(intake, metal, 3.0, -0.12, -1.55));
  const nozzle = new THREE.BoxGeometry(0.9, 0.72, 0.85);
  g.add(at(nozzle, dark, -9.5, 0, 0.62), at(nozzle, dark, -9.5, 0, -0.62));
  return finish(
    "raptor",
    g,
    [
      { x: -9.95, y: 0, z: 0.62, r: 0.36 },
      { x: -9.95, y: 0, z: -0.62, r: 0.36 },
    ],
    { xM: 2, r: 1 },
  );
}

/** Aérospatiale/BAC Concorde: 61.66 m long, 25.56 m span, 11.3 m tall. */
function concorde(): Craft {
  const g = new THREE.Group();
  const white = paint(0xf1f2f0, 0.25, 0.38);
  const grey = paint(0xc9ccd1, 0.5, 0.4);
  const dark = paint(0x2a2e36, 0.6, 0.45);
  // Needle-nosed fuselage, 2.88 m wide
  g.add(at(body([[0, 30.83], [0.25, 29.5], [0.6, 27.2], [1.0, 24.5], [1.35, 20.5], [1.44, 15], [1.44, -14], [1.3, -22], [0.95, -27], [0.5, -30], [0.2, -30.83]], 1.1), white));
  g.add(at(ellipsoid(2.2, 0.35, 0.9), glass(), 24, 1.0));
  // Ogival delta wing, 25.56 m span
  const w = new THREE.Shape();
  w.moveTo(15, 0);
  w.quadraticCurveTo(2, 1.6, -7, 6.5);
  w.quadraticCurveTo(-15, 12.78, -22.5, 12.78);
  w.lineTo(-27.6, 12.6);
  w.lineTo(-29.2, 3.5);
  w.lineTo(-29.6, 0);
  w.lineTo(-29.2, -3.5);
  w.lineTo(-27.6, -12.6);
  w.lineTo(-22.5, -12.78);
  w.quadraticCurveTo(-15, -12.78, -7, -6.5);
  w.quadraticCurveTo(2, -1.6, 15, 0);
  g.add(at(plate(w, 0.5, 0.25, 18), white, 0, -0.9));
  g.add(at(fin([[-18, 0], [-27.2, 9.2], [-29.6, 9.2], [-30.4, 0]], 0.35), white, 0, 1.2));
  // Two nacelles, two Olympus 593 engines each
  const nacelle = new THREE.BoxGeometry(11.5, 1.9, 2.9);
  const nozzle = new THREE.BoxGeometry(0.6, 1.6, 2.7);
  for (const side of [1, -1]) {
    g.add(at(nacelle, grey, -23.5, -1.9, 5.2 * side));
    g.add(at(nozzle, dark, -29.4, -1.9, 5.2 * side));
  }
  const engines = [4.5, 5.9, -4.5, -5.9].map((z) => ({ x: -29.8, y: -1.9, z, r: 0.55 }));
  return finish("concorde", g, engines, { xM: 8, r: 0.75 });
}

/** Lockheed SR-71A Blackbird: 32.74 m long, 16.94 m span, 5.64 m tall. */
function sr71(): Craft {
  const g = new THREE.Group();
  const black = paint(0x1b1d22, 0.45, 0.52);
  const dark = paint(0x101114, 0.6, 0.4);
  // Fuselage with nose probe
  g.add(at(body([[0, 16.37], [0.15, 15.0], [0.35, 13.5], [0.6, 10.5], [0.8, 6], [0.85, 1], [0.85, -4], [0.7, -9], [0.45, -12.5], [0.2, -13.8]], 0.85), black));
  // Chines blending into the delta wing, 16.94 m span
  const w = new THREE.Shape();
  w.moveTo(14.5, 0);
  w.quadraticCurveTo(6, 1.0, 0.5, 2.6);
  w.lineTo(-1.5, 3.4);
  w.lineTo(-11.3, 8.47);
  w.lineTo(-13.4, 8.47);
  w.lineTo(-14.2, 5.0);
  w.lineTo(-13.2, 3.0);
  w.lineTo(-15.5, 1.3);
  w.lineTo(-15.5, -1.3);
  w.lineTo(-13.2, -3.0);
  w.lineTo(-14.2, -5.0);
  w.lineTo(-13.4, -8.47);
  w.lineTo(-11.3, -8.47);
  w.lineTo(-1.5, -3.4);
  w.lineTo(0.5, -2.6);
  w.quadraticCurveTo(6, -1.0, 14.5, 0);
  g.add(at(plate(w, 0.3, 0.12, 16), black, 0, -0.1));
  // J58 nacelles with inlet spikes, inward-canted fins
  const nacelle = new THREE.CylinderGeometry(0.88, 0.82, 17, 40);
  nacelle.rotateZ(Math.PI / 2);
  const spike = new THREE.ConeGeometry(0.7, 3.2, 32);
  spike.rotateZ(-Math.PI / 2);
  const f = fin([[-8.6, 0], [-11.9, 3.1], [-13.6, 3.1], [-14.4, 0]], 0.16);
  for (const side of [1, -1]) {
    g.add(at(nacelle, black, -6.5, 0, 4.05 * side));
    g.add(at(spike, dark, 3.6, 0, 4.05 * side));
    const fm = at(f, black, 0, 0.6, 4.05 * side);
    fm.rotation.x = -0.26 * side;
    g.add(fm);
  }
  g.add(at(ellipsoid(1.4, 0.35, 0.45), glass(), 9.8, 0.6));
  return finish(
    "sr71",
    g,
    [
      { x: -15.3, y: 0, z: 4.05, r: 0.7 },
      { x: -15.3, y: 0, z: -4.05, r: 0.7 },
    ],
    { xM: 2, r: 0.95 },
  );
}

/** Northrop Grumman B-2A Spirit: 20.9 m long, 52.12 m span, 5.1 m tall. */
function b2(): Craft {
  const g = new THREE.Group();
  const skin = paint(0x4b5059, 0.25, 0.68);
  // Flying wing with the sawtooth trailing edge
  g.add(at(plate(poly(mirror([[10.45, 0], [-6.0, 26.06], [-8.2, 24.0], [-5.0, 17.9], [-10.0, 11.6], [-6.6, 5.6], [-10.45, 0]])), 0.5, 0.45), skin));
  g.add(at(ellipsoid(9.5, 1.55, 5.2), skin, 0.6, 0.3));
  const hump = ellipsoid(5.5, 0.9, 1.9);
  g.add(at(hump, skin, -1.5, 0.75, 6.2), at(hump, skin, -1.5, 0.75, -6.2));
  g.add(at(ellipsoid(1.3, 0.25, 1.4), glass(), 6.4, 1.4));
  g.rotation.x = 0.42; // a flying wing reads best slightly from above
  // Subsonic stealth bomber: no afterburners.
  return finish("b2", g, [], { xM: 1, r: 1.5 });
}

/** Bell X-1: 9.42 m long, 8.53 m span, first to break the sound barrier (1947). */
function x1(): Craft {
  const g = new THREE.Group();
  const orange = paint(0xf08a24, 0.35, 0.38);
  const dark = paint(0x24262b, 0.6, 0.45);
  g.add(at(body([[0, 4.71], [0.2, 4.3], [0.45, 3.5], [0.62, 2.4], [0.7, 1.2], [0.7, -0.5], [0.65, -2.5], [0.55, -4.0], [0.5, -4.71]]), orange));
  g.add(at(ellipsoid(0.9, 0.18, 0.32), glass(), 2.4, 0.6));
  g.add(at(plate(poly(mirror([[0.9, 0.6], [0.35, 4.27], [-0.85, 4.27], [-1.3, 0.6]])), 0.12), orange, 0, -0.15));
  g.add(at(plate(poly(mirror([[-3.2, 0.4], [-3.75, 1.85], [-4.4, 1.85], [-4.6, 0.4]])), 0.08), orange, 0, 0.7));
  g.add(at(fin([[-2.9, 0], [-3.9, 1.55], [-4.45, 1.55], [-4.75, 0]], 0.1), orange, 0, 0.45));
  const chamber = new THREE.CylinderGeometry(0.13, 0.15, 0.25, 16, 1, true);
  chamber.rotateZ(Math.PI / 2);
  const engines: { x: number; y: number; z: number; r: number }[] = [];
  for (const [y, z] of [
    [0.18, 0],
    [-0.18, 0],
    [0, 0.18],
    [0, -0.18],
  ]) {
    g.add(at(chamber, dark, -4.78, y, z));
    engines.push({ x: -4.9, y, z, r: 0.14 });
  }
  return finish("x1", g, engines, { xM: 1, r: 0.9 });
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

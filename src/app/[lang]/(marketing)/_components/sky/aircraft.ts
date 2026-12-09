import * as THREE from "three";
import { SPECS, type AircraftKind } from "./aircraft-list";

export type { AircraftKind };

/**
 * Procedural aircraft built in metres from published dimensions (see SPECS),
 * then scaled to fit the hero. Hulls are lofted from cross-sections, wings are
 * real airfoil sections, and windows, canopies and panel lines are painted into
 * the skin texture so they sit flush inside the surface.
 * Conventions: nose along +x, up along +y, wings along z.
 */
export type Craft = {
  group: THREE.Group;
  /** Exhaust positions (scene units) and nozzle size, for the exhaust plumes. */
  engines: { pos: THREE.Vector3; size: number }[];
  /** Afterburning fighter/airliner flame, or the cooler plume of a subsonic jet. */
  exhaust: "afterburner" | "jet";
  /** Wingtips (scene units), where vortex trails stream from at speed. */
  tips: THREE.Vector3[];
  /** Where the vapor cone sits (scene units) and how wide it is relative to the default. */
  cone: { x: number; r: number };
  dispose: () => void;
};

const ACCENT = "#ff5a1f";
const FIT = 4.4; // scene units for the longest dimension
const TAU = Math.PI * 2;

// ---------- Interpolation ----------

/** Monotone cubic (PCHIP): smooth through every station without overshoot. */
function pchip(xs: number[], ys: number[]) {
  const n = xs.length;
  if (n === 1) return () => ys[0];
  const h: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    h[i] = xs[i + 1] - xs[i];
    d[i] = (ys[i + 1] - ys[i]) / h[i];
  }
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && (x - xs[i + 1]) / h[i] > 0) i++;
    const t = Math.min(1, Math.max(0, (x - xs[i]) / h[i]));
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

// ---------- Geometry ----------

/** Cross-section at x: half-width w, height above (t) and below (b) the centre y, superellipse exponent n (2 = ellipse, higher = boxier, lower = sharper chines). */
type Station = { x: number; w: number; t: number; b: number; y?: number; n?: number };

/** Loft a hull through cross-sections listed nose → tail. UV: u along the length (0 nose → 1 tail), v around (0 right side, .25 top, .5 left, .75 bottom). */
function loft(st: Station[], rings = 110, segs = 64) {
  const xs = st.map((s) => s.x);
  const W = pchip(xs, st.map((s) => s.w));
  const T = pchip(xs, st.map((s) => s.t));
  const B = pchip(xs, st.map((s) => s.b));
  const Y = pchip(xs, st.map((s) => s.y ?? 0));
  const N = pchip(xs, st.map((s) => s.n ?? 2));
  const x0 = xs[0];
  const x1 = xs[xs.length - 1];
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const ring = (x: number) => ({ w: Math.max(0, W(x)), t: Math.max(0, T(x)), b: Math.max(0, B(x)), y: Y(x), n: Math.max(1.2, N(x)) });
  const pt = (r: ReturnType<typeof ring>, th: number): [number, number] => {
    const c = Math.cos(th);
    const s = Math.sin(th);
    const z = r.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / r.n);
    const y = r.y + (s >= 0 ? r.t : r.b) * Math.sign(s) * Math.pow(Math.abs(s), 2 / r.n);
    return [y, z];
  };
  for (let i = 0; i <= rings; i++) {
    const f = (1 - Math.cos((i / rings) * Math.PI)) / 2; // denser at nose and tail
    const x = x0 + (x1 - x0) * f;
    const r = ring(x);
    for (let j = 0; j <= segs; j++) {
      const [y, z] = pt(r, (j / segs) * TAU);
      pos.push(x, y, z);
      uv.push(f, j / segs);
    }
  }
  const row = segs + 1;
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < segs; j++) {
      const a = i * row + j;
      const b = a + row;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  // Close an open end with a flat cap (its own vertices, so the rim stays crisp).
  const cap = (x: number, back: boolean) => {
    const r = ring(x);
    if (r.w < 1e-3) return;
    const c = pos.length / 3;
    pos.push(x, r.y, 0);
    uv.push(back ? 1 : 0, 0.5);
    for (let j = 0; j <= segs; j++) {
      const [y, z] = pt(r, (j / segs) * TAU);
      pos.push(x, y, z);
      uv.push(back ? 1 : 0, j / segs);
    }
    for (let j = 0; j < segs; j++) {
      if (back) idx.push(c, c + 1 + j, c + 2 + j);
      else idx.push(c, c + 2 + j, c + 1 + j);
    }
  };
  cap(x0, false);
  cap(x1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Weld the seam's normals so it doesn't show.
  const nrm = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i <= rings; i++) {
    const a = i * row;
    const b = a + segs;
    const nx = nrm.getX(a) + nrm.getX(b);
    const ny = nrm.getY(a) + nrm.getY(b);
    const nz = nrm.getZ(a) + nrm.getZ(b);
    const l = Math.hypot(nx, ny, nz) || 1;
    nrm.setXYZ(a, nx / l, ny / l, nz / l);
    nrm.setXYZ(b, nx / l, ny / l, nz / l);
  }
  return g;
}

/** Spanwise section of a wing or fin: leading/trailing edge x at span z, height y, thickness/chord t. */
type Sec = { z: number; le: number; te: number; y?: number; t?: number };

/** Lift surface with a NACA 00xx airfoil through each section. UV: u chord (0 LE → 1 TE), v span (0 root → 1 tip). */
function wing(secs: Sec[], tc = 0.05, mirror = true, C = 22) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const R = 2 * C;
  const zMax = secs[secs.length - 1].z;
  const zMin = secs[0].z;
  const half = (x: number) => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  for (const s of secs) {
    const c = s.le - s.te;
    const t = s.t ?? tc;
    const y0 = s.y ?? 0;
    const v = (s.z - zMin) / (zMax - zMin || 1);
    for (let k = 0; k < R; k++) {
      // Top surface TE → LE, then bottom LE → TE (ring closes at the TE).
      const top = k <= C;
      const i = top ? C - k : k - C;
      const xc = (1 - Math.cos((i / C) * Math.PI)) / 2;
      const yt = half(xc) * t * c;
      pos.push(s.le - xc * c, y0 + (top ? yt : -yt), s.z);
      uv.push(xc, v);
    }
  }
  for (let a = 0; a < secs.length - 1; a++)
    for (let k = 0; k < R; k++) {
      const p = a * R + k;
      const q = a * R + ((k + 1) % R);
      idx.push(p, p + R, q, q, p + R, q + R);
    }
  // Tip cap.
  const base = (secs.length - 1) * R;
  const Ti = (i: number) => base + (C - i);
  const Bi = (i: number) => (i === 0 || i === C ? Ti(i) : base + C + i);
  for (let i = 0; i < C; i++) idx.push(Ti(i), Bi(i + 1), Ti(i + 1), Ti(i), Bi(i), Bi(i + 1));
  if (mirror) {
    const n = pos.length / 3;
    for (let i = 0; i < n; i++) {
      pos.push(pos[i * 3], pos[i * 3 + 1], -pos[i * 3 + 2]);
      uv.push(uv[i * 2], uv[i * 2 + 1]);
    }
    const m = idx.length;
    for (let i = 0; i < m; i += 3) idx.push(idx[i] + n, idx[i + 2] + n, idx[i + 1] + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Vertical fin: built like a wing, then stood up (span → +y). */
const fin = (secs: Sec[], tc = 0.05) => {
  const g = wing(secs, tc, false, 16);
  g.rotateX(-Math.PI / 2);
  return g;
};

const at = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  return o;
};

// ---------- Skins ----------

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Paint = (c: CanvasRenderingContext2D, r: CanvasRenderingContext2D, W: number, H: number) => void;

/**
 * Paint a skin: base colour, weathering, panel lines, then any details
 * (windows, canopy). `c` draws colour, `r` draws roughness (black = glossy).
 * Canvas x follows the part's u (length or chord), canvas y its v (flipped).
 */
function skin(o: { base: string; line: string; rough: number; panels: [number, number]; seed: number; W?: number; H?: number; draw?: Paint }) {
  const W = o.W ?? 2048;
  const H = o.H ?? 512;
  const mk = () => {
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    return cv;
  };
  const cc = mk();
  const rc = mk();
  const c = cc.getContext("2d")!;
  const r = rc.getContext("2d")!;
  const rand = rng(o.seed);
  c.fillStyle = o.base;
  c.fillRect(0, 0, W, H);
  const rv = Math.round(o.rough * 255);
  r.fillStyle = `rgb(${rv},${rv},${rv})`;
  r.fillRect(0, 0, W, H);
  // Weathering: soft tonal blotches.
  for (let i = 0; i < 70; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const rad = 20 + rand() * 120;
    const gr = c.createRadialGradient(x, y, 0, x, y, rad);
    const dark = rand() < 0.5;
    gr.addColorStop(0, dark ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.04)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = gr;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // Panel lines: frames across, stringers along, with a few offset panels.
  c.strokeStyle = o.line;
  r.strokeStyle = `rgb(${Math.min(255, rv + 50)},${Math.min(255, rv + 50)},${Math.min(255, rv + 50)})`;
  c.lineWidth = r.lineWidth = 1.4;
  const [px, py] = o.panels;
  for (let i = 1; i < px; i++) {
    const x = (i / px) * W + (rand() - 0.5) * (W / px) * 0.2;
    for (const k of [c, r]) {
      k.beginPath();
      k.moveTo(x, 0);
      k.lineTo(x, H);
      k.stroke();
    }
  }
  for (let j = 1; j < py; j++) {
    const y = (j / py) * H;
    for (const k of [c, r]) {
      k.beginPath();
      k.moveTo(0, y);
      k.lineTo(W, y);
      k.stroke();
    }
  }
  for (let i = 0; i < px * 1.5; i++) {
    const w = (W / px) * (0.3 + rand() * 0.5);
    const h = (H / py) * (0.3 + rand() * 0.5);
    c.strokeRect(rand() * W, rand() * H, w, h);
  }
  o.draw?.(c, r, W, H);
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.anisotropy = 8;
  return { map, roughnessMap };
}

const material = (s: ReturnType<typeof skin>, metalness: number, clearcoat = 0) =>
  new THREE.MeshPhysicalMaterial({
    map: s.map,
    roughnessMap: s.roughnessMap,
    roughness: 1,
    metalness,
    clearcoat,
    clearcoatRoughness: 0.3,
    side: THREE.DoubleSide,
  });
const plain = (color: number, metalness = 0.6, roughness = 0.4) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide });

/** Canvas helpers for a lofted hull: metres along x → canvas x; angle around → canvas y. */
const hullMap = (x0: number, x1: number, W: number, H: number) => ({
  X: (xm: number) => ((x0 - xm) / (x0 - x1)) * W,
  Y: (theta: number) => (1 - theta / TAU) * H,
});

/** Fill a region bounded by x (metres) and angle on both colour and roughness canvases. */
function hullPatch(
  c: CanvasRenderingContext2D,
  r: CanvasRenderingContext2D,
  m: ReturnType<typeof hullMap>,
  xa: number,
  xb: number,
  ta: number,
  tb: number,
  fill: string | CanvasGradient,
  rough: number,
  round = 0,
) {
  const x = m.X(xa);
  const w = m.X(xb) - x;
  const y = m.Y(tb);
  const h = m.Y(ta) - y;
  const rv = Math.round(rough * 255);
  c.fillStyle = fill;
  r.fillStyle = `rgb(${rv},${rv},${rv})`;
  for (const k of [c, r]) {
    k.beginPath();
    if (round > 0) k.roundRect(x, y, w, h, Math.min(round, Math.abs(w) / 2, Math.abs(h) / 2));
    else k.rect(x, y, w, h);
    k.fill();
  }
}

/** A canopy: glossy tinted glass ellipse across the top of the hull, with a frame. */
function canopy(c: CanvasRenderingContext2D, r: CanvasRenderingContext2D, m: ReturnType<typeof hullMap>, xa: number, xb: number, halfAngle: number, tint: [string, string]) {
  const cx = (m.X(xa) + m.X(xb)) / 2;
  const rx = Math.abs(m.X(xb) - m.X(xa)) / 2;
  const cy = m.Y(Math.PI / 2);
  const ry = Math.abs(m.Y(Math.PI / 2 + halfAngle) - cy);
  const gr = c.createLinearGradient(cx - rx, cy, cx + rx, cy);
  gr.addColorStop(0, tint[0]);
  gr.addColorStop(1, tint[1]);
  c.fillStyle = gr;
  r.fillStyle = "rgb(12,12,12)";
  for (const k of [c, r]) {
    k.beginPath();
    k.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    k.fill();
  }
  c.strokeStyle = "rgba(20,22,26,0.8)";
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  c.stroke();
}

// ---------- Assembly ----------

type V = { x: number; y: number; z: number };

/** Scale a model built in metres to the hero and convert engine/tip data to scene units. */
function finish(
  kind: AircraftKind,
  g: THREE.Group,
  o: { engines: (V & { r: number })[]; exhaust: Craft["exhaust"]; tips: V[]; cone: { xM: number; r: number } },
): Craft {
  const { length, span } = SPECS[kind];
  const s = FIT / Math.max(length, span * 0.82);
  const root = new THREE.Group();
  g.scale.setScalar(s);
  g.updateMatrix();
  root.add(g);
  const place = (v: V) => new THREE.Vector3(v.x, v.y, v.z).applyMatrix4(g.matrix);
  return {
    group: root,
    engines: o.engines.map((e) => ({ pos: place(e), size: (e.r * s) / 0.2 })),
    exhaust: o.exhaust,
    tips: o.tips.map(place),
    cone: { x: o.cone.xM * s, r: o.cone.r },
    dispose: () =>
      root.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mats = m.material as THREE.Material | THREE.Material[] | undefined;
        for (const mat of Array.isArray(mats) ? mats : mats ? [mats] : []) {
          const pm = mat as THREE.MeshPhysicalMaterial;
          pm.map?.dispose();
          pm.roughnessMap?.dispose();
          mat.dispose();
        }
      }),
  };
}

/** Lockheed Martin F-22A Raptor: 18.90 m long, 13.56 m span, 5.08 m tall. */
function raptor(): Craft {
  const g = new THREE.Group();
  const X0 = 9.45;
  const X1 = -9.45;
  const hull = skin({
    base: "#959ca6",
    line: "rgba(45,50,60,0.32)",
    rough: 0.5,
    panels: [26, 8],
    seed: 22,
    draw: (c, r, W, H) => {
      const m = hullMap(X0, X1, W, H);
      // Radome tone and darker edge treatments.
      hullPatch(c, r, m, X0, 7.6, 0, TAU, "rgba(70,76,86,0.35)", 0.55);
      // Caret intake mouths on both sides.
      hullPatch(c, r, m, 3.3, 2.5, 0, 0.25, "#15181d", 0.8);
      hullPatch(c, r, m, 3.3, 2.5, TAU - 0.35, TAU, "#15181d", 0.8);
      hullPatch(c, r, m, 3.3, 2.5, Math.PI - 0.25, Math.PI + 0.35, "#15181d", 0.8);
      // Gold-tinted canopy.
      canopy(c, r, m, 7.4, 3.6, 0.62, ["#6e5422", "#b8913f"]);
    },
  });
  const metal = material(hull, 0.55);
  g.add(
    at(
      loft([
        { x: X0, w: 0, t: 0, b: 0, y: -0.05 },
        { x: 8.4, w: 0.32, t: 0.3, b: 0.24, y: -0.05 },
        { x: 7.0, w: 0.62, t: 0.66, b: 0.42, n: 2.3 },
        { x: 5.6, w: 0.84, t: 1.05, b: 0.52, n: 2.3 },
        { x: 4.2, w: 1.02, t: 1.08, b: 0.56, n: 2.5 },
        { x: 2.6, w: 1.75, t: 0.92, b: 0.72, n: 3.2 },
        { x: 0, w: 1.95, t: 0.78, b: 0.7, n: 3.6 },
        { x: -4, w: 1.9, t: 0.72, b: 0.62, n: 3.6 },
        { x: -7.2, w: 1.6, t: 0.6, b: 0.5, n: 3.2 },
        { x: -9.0, w: 1.3, t: 0.48, b: 0.42, n: 3 },
        { x: X1, w: 1.25, t: 0.45, b: 0.4, n: 3 },
      ]),
      metal,
    ),
  );
  const wingSkin = material(skin({ base: "#959ca6", line: "rgba(45,50,60,0.3)", rough: 0.5, panels: [8, 6], seed: 5, W: 512, H: 512 }), 0.55);
  // Diamond wing (13.56 m span) and horizontal tails (8.84 m span).
  g.add(
    at(
      wing([
        { z: 1.0, le: 3.9, te: -6.55, y: -0.12, t: 0.05 },
        { z: 6.78, le: -3.6, te: -5.3, y: -0.04, t: 0.035 },
      ]),
      wingSkin,
    ),
  );
  g.add(
    at(
      wing([
        { z: 1.0, le: -5.6, te: -9.7, y: -0.05, t: 0.04 },
        { z: 4.42, le: -8.4, te: -9.45, y: -0.05, t: 0.03 },
      ]),
      wingSkin,
    ),
  );
  // Twin canted fins with orange tips.
  const finSkin = material(
    skin({
      base: "#7c838d",
      line: "rgba(40,45,55,0.3)",
      rough: 0.5,
      panels: [6, 5],
      seed: 9,
      W: 512,
      H: 512,
      draw: (c, r, W, H) => {
        c.fillStyle = ACCENT;
        c.fillRect(0, 0, W, H * 0.09);
        r.fillStyle = "rgb(110,110,110)";
        r.fillRect(0, 0, W, H * 0.09);
      },
    }),
    0.4,
  );
  const f = fin([
    { z: 0, le: -4.6, te: -9.3, t: 0.05 },
    { z: 2.75, le: -7.6, te: -9.0, t: 0.04 },
  ]);
  for (const side of [1, -1]) {
    const fm = at(f, finSkin, 0, 0.5, 1.5 * side);
    fm.rotation.x = 0.4 * side;
    g.add(fm);
  }
  // Twin F119 2-D vectoring nozzles.
  const nozzle = new THREE.BoxGeometry(0.9, 0.7, 0.9);
  const dark = plain(0x23272e, 0.7, 0.45);
  g.add(at(nozzle, dark, -9.75, 0, 0.62), at(nozzle, dark, -9.75, 0, -0.62));
  return finish("raptor", g, {
    engines: [
      { x: -10.2, y: 0, z: 0.62, r: 0.36 },
      { x: -10.2, y: 0, z: -0.62, r: 0.36 },
    ],
    exhaust: "afterburner",
    tips: [
      { x: -4.4, y: -0.04, z: 6.78 },
      { x: -4.4, y: -0.04, z: -6.78 },
    ],
    cone: { xM: 2, r: 1 },
  });
}

/** Aérospatiale/BAC Concorde: 61.66 m long, 25.56 m span, 11.3 m tall. */
function concorde(): Craft {
  const g = new THREE.Group();
  const X0 = 30.83;
  const X1 = -30.83;
  const hull = skin({
    base: "#eef0ee",
    line: "rgba(80,90,100,0.16)",
    rough: 0.32,
    panels: [40, 6],
    seed: 41,
    W: 4096,
    draw: (c, r, W, H) => {
      const m = hullMap(X0, X1, W, H);
      // Passenger windows, both sides, set into the skin.
      for (let x = 19.6; x > -13; x -= 0.52) {
        for (const th of [0.2, Math.PI - 0.2]) hullPatch(c, r, m, x, x - 0.2, th - 0.1, th + 0.1, "#1c2532", 0.08, 6);
      }
      // Doors.
      c.strokeStyle = "rgba(60,70,80,0.45)";
      c.lineWidth = 2;
      for (const x of [21.2, -10.5]) {
        for (const th of [0.18, Math.PI - 0.18]) {
          const x1 = m.X(x);
          const y1 = m.Y(th + 0.32);
          c.strokeRect(x1, y1, m.X(x - 0.9) - x1, m.Y(th - 0.42) - y1);
        }
      }
      // Flight-deck windscreen and side windows.
      hullPatch(c, r, m, 24.9, 24.1, Math.PI / 2 - 0.55, Math.PI / 2 + 0.55, "#1a2330", 0.06, 4);
      for (const th of [0.62, Math.PI - 0.62]) hullPatch(c, r, m, 24.0, 23.2, th - 0.14, th + 0.14, "#1a2330", 0.06, 4);
      // Dark nose-tip radome.
      hullPatch(c, r, m, X0, 29.6, 0, TAU, "#3c4048", 0.4);
    },
  });
  const white = material(hull, 0.12, 0.6);
  g.add(
    at(
      loft([
        { x: X0, w: 0, t: 0, b: 0, y: -0.25 },
        { x: 29, w: 0.35, t: 0.36, b: 0.3, y: -0.2 },
        { x: 26.5, w: 0.82, t: 0.88, b: 0.76, y: -0.1 },
        { x: 24, w: 1.18, t: 1.35, b: 1.12 },
        { x: 21, w: 1.4, t: 1.6, b: 1.45 },
        { x: 15, w: 1.44, t: 1.62, b: 1.5 },
        { x: -15, w: 1.44, t: 1.62, b: 1.5 },
        { x: -22, w: 1.3, t: 1.5, b: 1.3 },
        { x: -27, w: 0.95, t: 1.1, b: 0.8, y: 0.2 },
        { x: X1, w: 0.15, t: 0.2, b: 0.15, y: 0.5 },
      ]),
      white,
    ),
  );
  // Ogival ("gothic") delta wing, 25.56 m span, drooping slightly toward the tips.
  const secs: Sec[] = [];
  for (let k = 0; k <= 18; k++) {
    const s = k / 18;
    secs.push({ z: 12.78 * s, le: 15 - 37.5 * Math.pow(s, 0.8), te: -29.6 + 2.0 * s, y: -1.0 - 0.35 * s * s, t: 0.03 });
  }
  const wingSkin = material(skin({ base: "#eceeec", line: "rgba(80,90,100,0.14)", rough: 0.34, panels: [12, 10], seed: 7, W: 1024, H: 1024 }), 0.12, 0.5);
  g.add(at(wing(secs), wingSkin));
  g.add(
    at(
      fin([
        { z: 0, le: -17.5, te: -30.4, t: 0.06 },
        { z: 9.0, le: -27.0, te: -29.8, t: 0.04 },
      ]),
      wingSkin,
      0,
      1.0,
    ),
  );
  // Two nacelles under the wing, two Olympus 593 engines each.
  const nac = loft(
    [
      { x: -12.5, w: 1.45, t: 0.95, b: 0.95, n: 5 },
      { x: -20, w: 1.5, t: 1.0, b: 1.0, n: 5 },
      { x: -28, w: 1.45, t: 0.92, b: 0.92, n: 5 },
      { x: -29.8, w: 1.35, t: 0.85, b: 0.85, n: 5 },
    ],
    40,
    48,
  );
  const grey = material(skin({ base: "#d5d8dc", line: "rgba(70,80,90,0.2)", rough: 0.35, panels: [10, 4], seed: 3, W: 1024, H: 256 }), 0.35);
  const dark = plain(0x1d2128, 0.7, 0.5);
  const mouth = new THREE.BoxGeometry(0.12, 1.5, 2.6);
  const nozzle = new THREE.BoxGeometry(0.7, 1.55, 2.6);
  for (const side of [1, -1]) {
    g.add(at(nac, grey, 0, -1.85, 5.2 * side));
    g.add(at(mouth, dark, -12.48, -1.85, 5.2 * side));
    g.add(at(nozzle, dark, -30.0, -1.85, 5.2 * side));
  }
  return finish("concorde", g, {
    engines: [4.5, 5.9, -4.5, -5.9].map((z) => ({ x: -30.4, y: -1.85, z, r: 0.55 })),
    exhaust: "afterburner",
    tips: [
      { x: -25, y: -1.35, z: 12.78 },
      { x: -25, y: -1.35, z: -12.78 },
    ],
    cone: { xM: 8, r: 0.75 },
  });
}

/** Lockheed SR-71A Blackbird: 32.74 m long, 16.94 m span, 5.64 m tall. */
function sr71(): Craft {
  const g = new THREE.Group();
  const X0 = 16.37;
  const X1 = -13.8;
  const hull = skin({
    base: "#1c1e23",
    line: "rgba(120,130,145,0.16)",
    rough: 0.55,
    panels: [30, 8],
    seed: 71,
    draw: (c, r, W, H) => {
      const m = hullMap(X0, X1, W, H);
      canopy(c, r, m, 11.4, 9.0, 0.5, ["#0c1118", "#27303c"]);
    },
  });
  const black = material(hull, 0.35);
  g.add(
    at(
      loft([
        { x: X0, w: 0, t: 0, b: 0 },
        { x: 15.2, w: 0.12, t: 0.12, b: 0.12 },
        { x: 13.5, w: 0.7, t: 0.35, b: 0.28, n: 1.6 },
        { x: 11, w: 1.4, t: 0.62, b: 0.38, n: 1.6 },
        { x: 8, w: 2.1, t: 0.78, b: 0.48, n: 1.7 },
        { x: 4, w: 2.5, t: 0.82, b: 0.52, n: 1.8 },
        { x: 0, w: 2.6, t: 0.8, b: 0.52, n: 1.9 },
        { x: -4, w: 2.4, t: 0.74, b: 0.48, n: 2 },
        { x: -9, w: 1.7, t: 0.62, b: 0.42, n: 2 },
        { x: -12.5, w: 0.9, t: 0.45, b: 0.32, n: 2 },
        { x: X1, w: 0.4, t: 0.25, b: 0.18, n: 2 },
      ]),
      black,
    ),
  );
  const part = material(skin({ base: "#1c1e23", line: "rgba(120,130,145,0.15)", rough: 0.55, panels: [10, 6], seed: 8, W: 1024, H: 512 }), 0.35);
  // Delta wing, 16.94 m span.
  g.add(
    at(
      wing([
        { z: 0, le: 2.5, te: -13.8, y: -0.1, t: 0.03 },
        { z: 1.8, le: 1.5, te: -13.6, y: -0.1, t: 0.03 },
        { z: 3.3, le: -1.5, te: -13.6, y: -0.1, t: 0.03 },
        { z: 8.47, le: -11.3, te: -13.4, y: -0.1, t: 0.025 },
      ]),
      part,
    ),
  );
  // J58 nacelles with inlet spikes, inward-canted fins.
  const nac = loft(
    [
      { x: 2.0, w: 0.9, t: 0.9, b: 0.9 },
      { x: -4, w: 0.95, t: 0.95, b: 0.95 },
      { x: -12, w: 0.88, t: 0.88, b: 0.88 },
      { x: -15.0, w: 0.75, t: 0.75, b: 0.75 },
    ],
    50,
    48,
  );
  const dark = plain(0x0e0f12, 0.6, 0.4);
  const inlet = new THREE.CylinderGeometry(0.8, 0.8, 0.06, 40);
  inlet.rotateZ(Math.PI / 2);
  const spike = new THREE.ConeGeometry(0.62, 3.2, 40);
  spike.rotateZ(-Math.PI / 2);
  const f = fin([
    { z: 0, le: -8.6, te: -14.4, t: 0.05 },
    { z: 3.1, le: -11.9, te: -13.6, t: 0.04 },
  ]);
  for (const side of [1, -1]) {
    g.add(at(nac, part, 0, 0, 4.05 * side));
    g.add(at(inlet, dark, 2.02, 0, 4.05 * side));
    g.add(at(spike, dark, 3.0, 0, 4.05 * side));
    g.add(at(inlet, dark, -15.02, 0, 4.05 * side));
    const fm = at(f, part, 0, 0.75, 4.05 * side);
    fm.rotation.x = -0.26 * side;
    g.add(fm);
  }
  return finish("sr71", g, {
    engines: [
      { x: -15.6, y: 0, z: 4.05, r: 0.7 },
      { x: -15.6, y: 0, z: -4.05, r: 0.7 },
    ],
    exhaust: "afterburner",
    tips: [
      { x: -12.4, y: -0.1, z: 8.47 },
      { x: -12.4, y: -0.1, z: -8.47 },
    ],
    cone: { xM: 2, r: 0.95 },
  });
}

/** Northrop Grumman B-2A Spirit: 20.9 m long, 52.12 m span, 5.1 m tall. */
function b2(): Craft {
  const g = new THREE.Group();
  const look = { base: "#4d525b", line: "rgba(25,28,34,0.28)", rough: 0.72 };
  // Flying wing: straight 33° leading edge, sawtooth trailing edge.
  const teBreaks = [
    [0, -10.45],
    [5.6, -6.6],
    [11.6, -10.0],
    [17.9, -5.0],
    [24.0, -8.2],
    [26.06, -6.0],
  ];
  const te = (z: number) => {
    for (let i = 0; i < teBreaks.length - 1; i++) {
      const [za, xa] = teBreaks[i];
      const [zb, xb] = teBreaks[i + 1];
      if (z <= zb) return xa + ((xb - xa) * (z - za)) / (zb - za);
    }
    return -6;
  };
  const secs: Sec[] = [0, 2, 4, 5.6, 8, 11.6, 14, 17.9, 21, 24, 25.3, 26.06].map((z) => {
    const le = 10.45 - (16.45 * z) / 26.06;
    const t = z < 6 ? 0.13 - (0.05 * z) / 6 : 0.08 - (0.035 * (z - 6)) / 20.06;
    return { z, le, te: Math.min(te(z), le - 0.35), t };
  });
  g.add(at(wing(secs, 0.08, true, 26), material(skin({ ...look, panels: [8, 14], seed: 2, W: 1024, H: 1024 }), 0.2)));
  // Centre body with the flight-deck windows set into it.
  const X0 = 10.45;
  const X1 = -9.6;
  const body = skin({
    ...look,
    panels: [14, 6],
    seed: 12,
    W: 1024,
    H: 512,
    draw: (c, r, W, H) => {
      const m = hullMap(X0, X1, W, H);
      for (const [a, b] of [
        [Math.PI / 2 - 0.42, Math.PI / 2 - 0.08],
        [Math.PI / 2 + 0.08, Math.PI / 2 + 0.42],
      ])
        hullPatch(c, r, m, 7.4, 6.5, a, b, "#141922", 0.06, 3);
      for (const [a, b] of [
        [Math.PI / 2 - 0.75, Math.PI / 2 - 0.5],
        [Math.PI / 2 + 0.5, Math.PI / 2 + 0.75],
      ])
        hullPatch(c, r, m, 7.0, 6.3, a, b, "#141922", 0.06, 3);
    },
  });
  g.add(
    at(
      loft([
        { x: X0, w: 0, t: 0, b: 0 },
        { x: 9, w: 1.6, t: 0.55, b: 0.4 },
        { x: 6, w: 3.0, t: 1.25, b: 0.7 },
        { x: 2, w: 3.6, t: 1.55, b: 0.8 },
        { x: -3, w: 3.4, t: 1.3, b: 0.75 },
        { x: -7, w: 2.5, t: 0.8, b: 0.55 },
        { x: X1, w: 1.2, t: 0.3, b: 0.3 },
      ], 70, 56),
      material(body, 0.2),
    ),
  );
  // Engine humps with recessed intakes on top.
  const hump = skin({
    ...look,
    panels: [6, 4],
    seed: 4,
    W: 512,
    H: 256,
    draw: (c, r, W, H) => {
      const m = hullMap(4.5, -7, W, H);
      hullPatch(c, r, m, 3.6, 2.6, Math.PI / 2 - 0.9, Math.PI / 2 + 0.9, "#121418", 0.8, 6);
    },
  });
  const humpGeo = loft(
    [
      { x: 4.5, w: 0, t: 0, b: 0 },
      { x: 3.4, w: 0.9, t: 0.5, b: 0.3 },
      { x: 0, w: 1.3, t: 0.92, b: 0.4 },
      { x: -4, w: 1.2, t: 0.78, b: 0.35 },
      { x: -7, w: 0.8, t: 0.35, b: 0.2 },
    ],
    50,
    40,
  );
  const humpMat = material(hump, 0.2);
  g.add(at(humpGeo, humpMat, 0, 0.25, 5.8), at(humpGeo, humpMat, 0, 0.25, -5.8));
  g.rotation.x = 0.42; // a flying wing reads best slightly from above
  return finish("b2", g, {
    // Four F118s exhaust over the upper surface, ahead of the sawtooth.
    engines: [4.6, 6.8, -4.6, -6.8].map((z) => ({ x: -7.3, y: 0.3, z, r: 0.45 })),
    exhaust: "jet",
    tips: [
      { x: -6.0, y: 0, z: 26.06 },
      { x: -6.0, y: 0, z: -26.06 },
    ],
    cone: { xM: 1, r: 1.5 },
  });
}

export function buildAircraft(kind: AircraftKind): Craft {
  switch (kind) {
    case "concorde":
      return concorde();
    case "sr71":
      return sr71();
    case "b2":
      return b2();
    default:
      return raptor();
  }
}

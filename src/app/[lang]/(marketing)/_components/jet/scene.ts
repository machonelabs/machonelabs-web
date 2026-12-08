import * as THREE from "three";

/**
 * Mach One paper jet.
 * A folded-paper dart that idles over the hero and follows the cursor, takes off
 * as you scroll (breaking the sound barrier with a shockwave), then flies back in
 * for the final call to action. Rendered on a fixed, click-through canvas.
 */

const ACCENT = 0xff5a1f;
const LIFE = 1.7; // seconds a contrail puff lives
const MAX = 120; // contrail points

type V2 = { x: number; y: number };
type Mode = "hero" | "cta" | "idle";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeInOut = (t: number) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const bez = (a: V2, c: V2, b: V2, t: number): V2 => {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
};

export function createJet(canvas: HTMLCanvasElement): () => void {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xa9b1bf, 1.5);
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 6, 8);
  const rim = new THREE.DirectionalLight(0xffb08f, 1.1);
  rim.position.set(-6, -3, -5);
  scene.add(hemi, key, rim);

  // ---------- The jet: two wings folded over a keel ----------
  const tri = (pts: number[][]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3));
    g.computeVertexNormals();
    return g;
  };
  // Nose, tail fold, a crease on each wing (gives faceted light) and the wing tips.
  const N = [1.75, 0.02, 0];
  const T = [-1.05, 0.05, 0];
  const CL = [-1.12, 0.1, -0.5];
  const CR = [-1.12, 0.1, 0.5];
  const WL = [-1.22, 0.46, -1.25];
  const WR = [-1.22, 0.46, 1.25];
  const KL = [-0.98, -0.46, -0.06];
  const KR = [-0.98, -0.46, 0.06];
  const wingGeo = tri([N, T, CL, N, CL, WL, N, CR, T, N, WR, CR]);
  const keelGeo = tri([N, KL, T, N, T, KR]);
  const edgeGeo = new THREE.EdgesGeometry(wingGeo, 4);

  const paperMat = new THREE.MeshStandardMaterial({ color: 0xfdfcf9, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, flatShading: true });
  const keelMat = new THREE.MeshStandardMaterial({ color: ACCENT, roughness: 0.7, metalness: 0, side: THREE.DoubleSide, flatShading: true });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x0e1116, transparent: true, opacity: 0.22 });

  const jet = new THREE.Group(); // position
  const pitchG = new THREE.Group(); // nose up / down
  const yawG = new THREE.Group(); // 3/4 view, turns toward the cursor
  const rollG = new THREE.Group(); // banking
  rollG.add(new THREE.Mesh(wingGeo, paperMat), new THREE.Mesh(keelGeo, keelMat), new THREE.LineSegments(edgeGeo, edgeMat));
  yawG.add(rollG);
  pitchG.add(yawG);
  jet.add(pitchG);
  scene.add(jet);

  // ---------- Contrail ribbon ----------
  const tPos = new Float32Array(MAX * 2 * 3);
  const tCol = new Float32Array(MAX * 2 * 4);
  const index: number[] = [];
  for (let i = 0; i < MAX - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const trailGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(tPos, 3);
  const colAttr = new THREE.BufferAttribute(tCol, 4);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  trailGeo.setAttribute("position", posAttr);
  trailGeo.setAttribute("color", colAttr);
  trailGeo.setIndex(index);
  trailGeo.setDrawRange(0, 0);
  const trailMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const trail = new THREE.Mesh(trailGeo, trailMat);
  trail.frustumCulled = false;
  scene.add(trail);
  const trailColor = new THREE.Color(ACCENT);
  const pts: { x: number; y: number; z: number; age: number }[] = [];

  function updateTrail(dt: number, emit: THREE.Vector3 | null, wind: V2, s: number) {
    for (const p of pts) {
      p.age += dt;
      p.x += wind.x * dt;
      p.y += wind.y * dt;
    }
    while (pts.length && pts[pts.length - 1].age > LIFE) pts.pop();
    if (emit) {
      pts.unshift({ x: emit.x, y: emit.y, z: emit.z, age: 0 });
      if (pts.length > MAX) pts.pop();
    }
    const n = pts.length;
    const { r, g, b } = trailColor;
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const ahead = pts[Math.max(i - 1, 0)];
      const behind = pts[Math.min(i + 1, n - 1)];
      let dx = ahead.x - behind.x;
      let dy = ahead.y - behind.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const k = p.age / LIFE;
      const w = s * (0.05 + 0.2 * k) * Math.min(1, i / 4);
      const o = i * 6;
      tPos[o] = p.x - dy * w;
      tPos[o + 1] = p.y + dx * w;
      tPos[o + 2] = p.z;
      tPos[o + 3] = p.x + dy * w;
      tPos[o + 4] = p.y - dx * w;
      tPos[o + 5] = p.z;
      const a = Math.pow(1 - k, 1.5) * 0.62 * Math.min(1, i / 3);
      const c = i * 8;
      tCol[c] = tCol[c + 4] = r;
      tCol[c + 1] = tCol[c + 5] = g;
      tCol[c + 2] = tCol[c + 6] = b;
      tCol[c + 3] = tCol[c + 7] = a;
    }
    trailGeo.setDrawRange(0, Math.max(0, n - 1) * 6);
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }

  // ---------- Sonic boom: expanding shock rings ----------
  const ringGeo = new THREE.RingGeometry(0.9, 1, 96);
  const rings = [ACCENT, 0xffffff, ACCENT].map((color) => {
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    m.visible = false;
    scene.add(m);
    return m;
  });
  let boomAt = -1;
  function boom(now: number, heading: V2) {
    boomAt = now;
    const dir = new THREE.Vector3(heading.x * 0.6, heading.y * 0.6, 0.8);
    for (const r of rings) {
      r.position.copy(jet.position);
      r.lookAt(r.position.clone().add(dir));
    }
  }
  function updateRings(now: number, s: number) {
    let active = false;
    rings.forEach((r, i) => {
      const k = boomAt < 0 ? 2 : ((now - boomAt) / 1000 - i * 0.1) / 1.05;
      r.visible = k >= 0 && k <= 1;
      if (!r.visible) return;
      active = true;
      const sc = (0.35 + easeOut(k) * 4.6) * s;
      r.scale.set(sc, sc, sc);
      (r.material as THREE.MeshBasicMaterial).opacity = Math.pow(1 - k, 2) * (i === 1 ? 0.95 : 0.75);
    });
    return active;
  }

  // ---------- Layout ----------
  let hw = 1;
  let hh = 1;
  let scale = 1;
  let mobile = false;
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    hw = hh * camera.aspect;
    mobile = w < 760;
    scale = clamp(((hw * 2) / 14) * 0.78, 0.4, 0.82);
    jet.scale.setScalar(scale);
  }
  resize();

  const pointer = { x: 0, y: 0 };
  const ptr = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("resize", resize);

  const hero = document.querySelector<HTMLElement>(".hero");
  const cta = document.getElementById("contact");

  // ---------- Loop ----------
  const born = performance.now();
  let last = born;
  let first = true;
  let pitch = 0.1;
  let roll = 0.38;
  let yaw = -0.55;
  let armed = true;
  let drawn = false;
  let dark: boolean | null = null;
  const tail = new THREE.Vector3();
  let raf = 0;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - born) / 1000;

    const isDark = document.documentElement.dataset.theme === "dark";
    if (isDark !== dark) {
      dark = isDark;
      paperMat.color.set(isDark ? 0xe4e8ee : 0xfdfcf9);
      edgeMat.color.set(isDark ? 0xffffff : 0x0e1116);
      edgeMat.opacity = isDark ? 0.16 : 0.22;
      hemi.intensity = isDark ? 1.1 : 1.5;
    }

    const vh = window.innerHeight;
    const heroT = hero ? clamp(-hero.getBoundingClientRect().top / (vh * 0.8), 0, 1.3) : 1.3;
    const ctaT = cta ? clamp((vh - cta.getBoundingClientRect().top) / (vh * 0.85), 0, 1) : 0;
    const mode: Mode = heroT < 1.2 ? "hero" : ctaT > 0.01 ? "cta" : "idle";

    ptr.x += (pointer.x - ptr.x) * Math.min(1, dt * 2.5);
    ptr.y += (pointer.y - ptr.y) * Math.min(1, dt * 2.5);

    let target: V2;
    let calm: number; // how much idle bob + cursor follow applies
    if (mode === "hero") {
      const rest: V2 = mobile ? { x: 0.48 * hw, y: -0.66 * hh } : { x: 0.52 * hw, y: -0.32 * hh };
      const intro = easeOut(t / 2);
      const base = intro < 1 ? bez({ x: -1.5 * hw, y: -0.95 * hh }, { x: -0.15 * hw, y: 0.4 * hh }, rest, intro) : rest;
      const k = easeInOut(clamp(heroT, 0, 1));
      target = k > 0 ? bez(base, { x: rest.x + 0.4 * hw, y: rest.y - 0.08 * hh }, { x: 1.6 * hw, y: 1.4 * hh }, k) : base;
      calm = (1 - clamp(heroT * 2.5, 0, 1)) * intro;
      if (armed && heroT > 0.4 && heroT < 0.9) {
        boom(now, { x: Math.cos(pitch), y: Math.sin(pitch) });
        armed = false;
      }
      if (heroT < 0.12) armed = true;
    } else if (mode === "cta") {
      const end: V2 = mobile ? { x: 0.42 * hw, y: 0.7 * hh } : { x: 0.66 * hw, y: 0.66 * hh };
      target = bez({ x: -1.6 * hw, y: -0.35 * hh }, { x: -0.2 * hw, y: 0.95 * hh }, end, easeOut(ctaT));
      calm = clamp((ctaT - 0.75) / 0.25, 0, 1);
    } else {
      target = { x: -2.2 * hw, y: 0 };
      calm = 0;
    }

    const nx = target.x + (Math.sin(t * 0.6) * 0.05 * hw + ptr.x * 0.1 * hw) * calm;
    const ny = target.y + (Math.sin(t * 1.25) * 0.05 * hh + ptr.y * 0.1 * hh) * calm;
    const pos = jet.position;
    const jump = !first && Math.hypot(nx - pos.x, ny - pos.y) > hw * 0.7;
    const vx = first || jump ? 0 : (nx - pos.x) / Math.max(dt, 1e-3);
    const vy = first || jump ? 0 : (ny - pos.y) / Math.max(dt, 1e-3);
    pos.set(nx, ny, 0);
    if (jump) pts.length = 0;
    first = false;

    const targetPitch = clamp(Math.atan2(vy, Math.abs(vx) + 2.5), -0.6, 1.0) + 0.08 + ptr.y * 0.12 * calm;
    const targetRoll = 0.38 + Math.sin(t * 0.9) * 0.1 * calm - clamp(vy * 0.03, -0.3, 0.3) + ptr.x * 0.2 * calm;
    const targetYaw = -0.55 + ptr.x * 0.4 * calm;
    const s = Math.min(1, dt * 4);
    pitch += (targetPitch - pitch) * s;
    roll += (targetRoll - roll) * s;
    yaw += (targetYaw - yaw) * s;
    pitchG.rotation.z = pitch;
    yawG.rotation.y = yaw;
    rollG.rotation.x = roll;
    jet.updateMatrixWorld(true);

    const onScreen = Math.abs(pos.x) < hw * 1.4 && Math.abs(pos.y) < hh * 1.4;
    tail.set(T[0], T[1], T[2]);
    rollG.localToWorld(tail);
    const windSpeed = 1.4 * scale;
    updateTrail(dt, mode !== "idle" && onScreen ? tail : null, { x: -Math.cos(pitch) * windSpeed, y: -Math.sin(pitch) * windSpeed - 0.15 * scale }, scale);
    const ringsOn = updateRings(now, scale);

    jet.visible = onScreen;
    const needed = onScreen || pts.length > 0 || ringsOn;
    if (needed || drawn) {
      renderer.render(scene, camera);
      drawn = needed;
    }
  }
  canvas.classList.add("is-on");
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", resize);
    canvas.classList.remove("is-on");
    [wingGeo, keelGeo, edgeGeo, trailGeo, ringGeo].forEach((g) => g.dispose());
    [paperMat, keelMat, edgeMat, trailMat, ...rings.map((r) => r.material as THREE.Material)].forEach((m) => m.dispose());
    renderer.dispose();
  };
}

import * as THREE from "three";
import { buildAircraft } from "./aircraft";
import type { AircraftKind } from "./aircraft-list";

/**
 * Hero scene: a jet cruising over a sea of clouds.
 * Scroll progress (0 → 1) drives the story: cruise → accelerate (vapor cone forms)
 * → sonic boom → the jet streaks off toward the sun.
 * Light theme = clear day, dark theme = dusk.
 */

const ACCENT = 0xff5a1f;
type Palette = {
  zenith: number;
  horizon: number;
  haze: number;
  sun: number;
  sunLight: number;
  cloudLit: number;
  cloudShade: number;
  hemiSky: number;
  hemiGround: number;
};
const PALETTES: Record<"light" | "dark", Palette> = {
  light: {
    zenith: 0x1f5fb8,
    horizon: 0xa7c8ec,
    haze: 0xdce6f1,
    sun: 0xfff1d0,
    sunLight: 0xfff4e0,
    cloudLit: 0xffffff,
    cloudShade: 0x8d9fb8,
    hemiSky: 0xbcd6f2,
    hemiGround: 0xe9edf2,
  },
  dark: {
    zenith: 0x060a1c,
    horizon: 0xe8794a,
    haze: 0x4a3550,
    sun: 0xffa45c,
    sunLight: 0xffb37a,
    cloudLit: 0xffbf94,
    cloudShade: 0x2c2c48,
    hemiSky: 0x3a4a7a,
    hemiGround: 0x4a3040,
  },
};
const SUN_DIR = new THREE.Vector3(0.62, 0.16, -0.77).normalize();

/** Composition knobs (exported so they can be tuned live in a harness). */
export const TUNE = {
  camY: 1.7,
  camZ: 10,
  lookY: 0.75,
  yaw: -0.8,
  jetX: 0.44, // fraction of the visible half-width
  jetY: 0.75,
  jetFit: 5.4, // visible half-width that fits the jet at scale 1
  exposure: 1.05,
  cloudAlpha: 1,
  fogNear: 20,
  fogFar: 160,
  cone: -1, // >= 0 forces the vapor cone (debug)
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Deterministic random so the clouds look the same on every visit.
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

const yieldToMain = () => new Promise<void>((r) => setTimeout(r, 0));

export type SkyOptions = {
  aircraft?: AircraftKind;
  getProgress: () => number;
  onBoom: () => void;
  reduced: boolean;
};

export async function createSky(canvas: HTMLCanvasElement, opts: SkyOptions): Promise<{ dispose: () => void; still: boolean; setAircraft: (k: AircraftKind) => void }> {
  const mobileQuery = window.matchMedia("(max-width: 760px)");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileQuery.matches ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  // No GPU (software rasteriser, e.g. headless test browsers or very old devices):
  // draw one still frame instead of animating, so the page stays responsive.
  const gl = renderer.getContext();
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const gpuName = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  let still = opts.reduced || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpuName);
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 600);

  // ---------- Sky dome ----------
  const skyUniforms = {
    uZenith: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uHaze: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uSunDir: { value: SUN_DIR.clone() },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uHaze; uniform vec3 uSun; uniform vec3 uSunDir;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = mix(uHorizon, uZenith, pow(smoothstep(-0.02, 0.42, h), 0.7));
          col = mix(col, uHaze, smoothstep(0.0, -0.3, h));
          float s = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSun * (pow(s, 1200.0) * 3.0 + pow(s, 64.0) * 0.45 + pow(s, 8.0) * 0.18);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(sky);

  // ---------- Lights ----------
  const sunLight = new THREE.DirectionalLight(0xffffff, 3.2);
  sunLight.position.copy(SUN_DIR).multiplyScalar(20);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.1);
  const fill = new THREE.DirectionalLight(0xffffff, 0.6);
  fill.position.set(-6, 2, 8);
  scene.add(sunLight, hemi, fill);

  await yieldToMain();

  // ---------- Aircraft ----------
  const jet = new THREE.Group();
  // Drag to orbit: an extra group lets the visitor turn the aircraft any way they like.
  const orbit = new THREE.Group();
  orbit.rotation.order = "YXZ";
  jet.add(orbit);
  let craft = buildAircraft(opts.aircraft ?? "raptor");
  orbit.add(craft.group);
  let swapAt = -1e9;

  // Afterburner: additive cone that grows with speed.
  const burnUniforms = { uPower: { value: 0.2 }, uTime: { value: 0 }, uHot: { value: 1 } };
  const burnGeo = new THREE.ConeGeometry(0.2, 1.8, 32, 1, true);
  const burnMat = new THREE.ShaderMaterial({
    uniforms: burnUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying float vT; varying float vA;
      void main() {
        vT = position.y / 1.8 + 0.5; // 0 at nozzle, 1 at the tip
        vA = uv.x * 6.2831853; // angle around the cone (atan breaks at the tip)
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uPower; uniform float uTime; uniform float uHot;
      varying float vT; varying float vA;
      void main() {
        float t = 1.0 - vT;
        float flick = 0.85 + 0.15 * sin(uTime * 40.0 + vA * 3.0);
        float diamonds = 0.75 + 0.25 * sin(vT * 26.0 - uTime * 30.0);
        float a = pow(t, 1.6) * uPower * flick * diamonds;
        vec3 col = mix(vec3(1.0, 0.35, 0.08), vec3(1.0, 0.9, 0.7), pow(t, 4.0));
        // Subsonic jets (no afterburner): a pale, shimmering heat plume instead of a flame.
        col = mix(vec3(0.78, 0.84, 0.95) * (0.8 + 0.2 * sin(vT * 40.0 - uTime * 50.0)), col, uHot);
        a *= mix(0.42, 1.0, uHot);
        gl_FragColor = vec4(col * a, a);
      }`,
  });
  // Wingtip vortices: thin condensation trails that stretch out as the aircraft speeds up.
  const trailUniforms = { uAmt: { value: 0 }, uTime: { value: 0 }, uTint: { value: new THREE.Color(0xffffff) } };
  const trailGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
  trailGeo.rotateZ(Math.PI / 2);
  trailGeo.translate(-0.5, 0, 0); // spans x from 0 (wingtip) to -1 (far end)
  const trailMat = new THREE.ShaderMaterial({
    uniforms: trailUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying float vT;
      void main() {
        vT = -position.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt; uniform float uTime; uniform vec3 uTint;
      varying float vT;
      void main() {
        float a = uAmt * smoothstep(0.0, 0.04, vT) * pow(1.0 - vT, 1.6) * (0.8 + 0.2 * sin(vT * 60.0 - uTime * 25.0));
        gl_FragColor = vec4(uTint, a * 0.75);
        #include <colorspace_fragment>
      }`,
  });
  let trails: THREE.Mesh[] = [];
  let burners: { mesh: THREE.Mesh; pos: THREE.Vector3; size: number }[] = [];
  const mountBurners = () => {
    for (const t of trails) orbit.remove(t);
    trails = craft.tips.map((p) => {
      const m = new THREE.Mesh(trailGeo, trailMat);
      m.position.copy(p);
      m.renderOrder = 2;
      m.visible = false;
      orbit.add(m);
      return m;
    });
    burnUniforms.uHot.value = craft.exhaust === "afterburner" ? 1 : 0;
    for (const b of burners) orbit.remove(b.mesh);
    burners = craft.engines.map((e) => {
      const m = new THREE.Mesh(burnGeo, burnMat);
      m.rotation.z = Math.PI / 2; // apex points backwards
      m.renderOrder = 2;
      orbit.add(m);
      return { mesh: m, pos: e.pos, size: e.size };
    });
  };
  mountBurners();

  // Vapor cone (Prandtl-Glauert condensation): forms just before Mach 1.
  const coneUniforms = { uAmt: { value: 0 }, uTime: { value: 0 }, uTint: { value: new THREE.Color(0xffffff) } };
  const coneGeo = new THREE.ConeGeometry(1.25, 2.0, 96, 1, true);
  const coneMat = new THREE.ShaderMaterial({
    uniforms: coneUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying float vT; varying float vA; varying float vFres;
      void main() {
        vT = position.y / 2.0 + 0.5; // 1 at apex (front), 0 at rim
        vA = uv.x * 6.2831853; // angle around the cone (atan breaks at the tip)
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vFres = 1.0 - abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt; uniform float uTime; uniform vec3 uTint;
      varying float vT; varying float vA; varying float vFres;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        float streak = noise(vec2(vA * 9.0, vT * 3.0 - uTime * 1.5)) * 0.6 + noise(vec2(vA * 26.0, vT * 8.0 - uTime * 3.0)) * 0.4;
        float body = smoothstep(0.0, 0.1, vT) * pow(1.0 - vT, 0.7);
        float a = uAmt * body * (0.45 + 0.75 * streak) * (0.55 + 0.9 * vFres) * 1.25;
        vec3 col = mix(uTint * vec3(0.8, 0.85, 0.92), uTint, vFres);
        gl_FragColor = vec4(col, clamp(a, 0.0, 0.95));
        #include <colorspace_fragment>
      }`,
  });
  const vaporCone = new THREE.Mesh(coneGeo, coneMat);
  vaporCone.rotation.z = -Math.PI / 2; // apex forward
  vaporCone.position.x = craft.cone.x;
  vaporCone.visible = false;
  vaporCone.renderOrder = 3;
  orbit.add(vaporCone);

  scene.add(jet);

  // Shock rings for the boom.
  const ringUniforms = [0, 1].map(() => ({ uK: { value: 1 }, uTint: { value: new THREE.Color(0xffffff) } }));
  const ringGeo = new THREE.PlaneGeometry(2, 2);
  const rings = ringUniforms.map((u) => {
    const m = new THREE.Mesh(
      ringGeo,
      new THREE.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uK; uniform vec3 uTint; varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float w = mix(0.1, 0.02, uK);
            float ring = exp(-pow((d - 0.92) / w, 2.0));
            float a = ring * pow(1.0 - uK, 1.6) * 0.9;
            gl_FragColor = vec4(uTint, a);
            #include <colorspace_fragment>
          }`,
      }),
    );
    m.visible = false;
    m.renderOrder = 4;
    scene.add(m);
    return m;
  });

  await yieldToMain();

  // ---------- Clouds: instanced, camera-facing, lit from above ----------
  const cloudTex = makeCloudTexture();
  const mobile = mobileQuery.matches;
  const COUNT = mobile ? 200 : 340;
  const rand = rng(7);
  type C = { x: number; y: number; z: number; s: number; seed: number };
  const list: C[] = [];
  for (let i = 0; i < COUNT; i++) {
    const r = rand();
    let c: C;
    if (r < 0.66) {
      // main cloud sea
      const depth = Math.pow(rand(), 0.7);
      const z = lerp(0, -70, depth);
      c = { x: lerp(-60, 60, rand()), y: lerp(-4.2, -3.1, rand()) - depth * 1.2, z, s: lerp(4, 8, rand()) + depth * 9, seed: rand() };
    } else if (r < 0.84) {
      // big billows along the bottom of the frame
      c = { x: lerp(-60, 60, rand()), y: lerp(-4.4, -3.6, rand()), z: lerp(-1, -9, rand()), s: lerp(7, 11, rand()), seed: rand() };
    } else {
      // distant cumulus near the horizon
      c = { x: lerp(-60, 60, rand()), y: lerp(-3.5, 0.5, rand()), z: lerp(-80, -120, rand()), s: lerp(10, 22, rand()), seed: rand() };
    }
    list.push(c);
  }
  list.sort((a, b) => a.z - b.z); // far first

  const plane = new THREE.PlaneGeometry(1, 1);
  const cloudGeo = new THREE.InstancedBufferGeometry();
  cloudGeo.index = plane.index;
  cloudGeo.setAttribute("position", plane.getAttribute("position"));
  cloudGeo.setAttribute("uv", plane.getAttribute("uv"));
  cloudGeo.setAttribute("iOffset", new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((c) => [c.x, c.y, c.z])), 3));
  cloudGeo.setAttribute("iScale", new THREE.InstancedBufferAttribute(new Float32Array(list.map((c) => c.s)), 1));
  cloudGeo.setAttribute("iSeed", new THREE.InstancedBufferAttribute(new Float32Array(list.map((c) => c.seed)), 1));
  cloudGeo.instanceCount = COUNT;

  const cloudUniforms = {
    uTex: { value: cloudTex },
    uTravel: { value: 0 },
    uStretch: { value: 1 },
    uCamRight: { value: new THREE.Vector3(1, 0, 0) },
    uCamUp: { value: new THREE.Vector3(0, 1, 0) },
    uLit: { value: new THREE.Color() },
    uShade: { value: new THREE.Color() },
    uFog: { value: new THREE.Color() },
    uSunDir: { value: SUN_DIR.clone() },
    uAlpha: { value: 1 },
    uFogRange: { value: new THREE.Vector2(14, 120) },
  };
  const clouds = new THREE.Mesh(
    cloudGeo,
    new THREE.ShaderMaterial({
      uniforms: cloudUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec3 iOffset; attribute float iScale; attribute float iSeed;
        uniform float uTravel; uniform float uStretch; uniform vec3 uCamRight; uniform vec3 uCamUp; uniform vec2 uFogRange;
        varying vec2 vUv; varying float vSeed; varying float vY; varying float vFog; varying float vEdge; varying float vSunSide;
        void main() {
          vec3 p = iOffset;
          float span = 120.0 + max(0.0, -p.z - 60.0) * 1.8;
          p.x = mod(p.x - uTravel * (1.0 + iSeed * 0.15) + span * 0.5, span) - span * 0.5;
          vec3 w = p + uCamRight * position.x * iScale * 1.6 * uStretch + uCamUp * position.y * iScale * 0.75;
          vUv = uv; vSeed = iSeed; vY = position.y;
          vEdge = smoothstep(span * 0.5, span * 0.4, abs(p.x));
          vec4 mv = viewMatrix * vec4(w, 1.0);
          vFog = smoothstep(uFogRange.x, uFogRange.y, -mv.z);
          vSunSide = clamp(p.x / (span * 0.5), -1.0, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTex; uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uFog; uniform float uAlpha;
        varying vec2 vUv; varying float vSeed; varying float vY; varying float vFog; varying float vEdge; varying float vSunSide;
        void main() {
          // Mirror some puffs so the sea never repeats; light always comes from above.
          vec2 uv = vec2(vSeed > 0.5 ? 1.0 - vUv.x : vUv.x, vUv.y);
          vec4 tex = texture2D(uTex, uv);
          float light = clamp(tex.r * 0.85 + smoothstep(-0.5, 0.5, vY) * 0.25 + vSunSide * 0.06, 0.0, 1.0);
          vec3 col = mix(uShade, uLit, light);
          col = mix(col, uFog, vFog * 0.9);
          gl_FragColor = vec4(col, tex.a * vEdge * uAlpha);
          #include <colorspace_fragment>
        }`,
    }),
  );
  clouds.frustumCulled = false;

  // Undercast: a soft cloud floor so the sea never shows gaps.
  const floorGeo = new THREE.PlaneGeometry(600, 600, 1, 1);
  floorGeo.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(
    floorGeo,
    new THREE.ShaderMaterial({
      uniforms: cloudUniforms,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vW; varying float vFog;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz;
          vec4 mv = viewMatrix * w;
          vFog = smoothstep(10.0, 140.0, -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uFog; uniform float uTravel;
        varying vec3 vW; varying float vFog;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
        }
        void main() {
          vec2 q = vec2(vW.x + uTravel, vW.z) * 0.12;
          float n = noise(q) * 0.6 + noise(q * 2.3) * 0.3 + noise(q * 5.1) * 0.1;
          vec3 col = mix(uShade, uLit, 0.35 + n * 0.45);
          col = mix(col, uFog, vFog);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  floor.position.y = -4.6;
  floor.renderOrder = -1;
  scene.add(floor, clouds);

  // ---------- Theme ----------
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSky = sky.clone();
  envScene.add(envSky);
  let envRT: THREE.WebGLRenderTarget | null = null;
  let theme: "light" | "dark" | null = null;
  function applyTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    if (next === theme) return false;
    theme = next;
    const p = PALETTES[next];
    skyUniforms.uZenith.value.set(p.zenith);
    skyUniforms.uHorizon.value.set(p.horizon);
    skyUniforms.uHaze.value.set(p.haze);
    skyUniforms.uSun.value.set(p.sun);
    cloudUniforms.uLit.value.set(p.cloudLit);
    cloudUniforms.uShade.value.set(p.cloudShade);
    cloudUniforms.uFog.value.set(p.horizon).lerp(new THREE.Color(p.haze), 0.5);
    sunLight.color.set(p.sunLight);
    sunLight.intensity = next === "dark" ? 2.6 : 3.2;
    hemi.color.set(p.hemiSky);
    hemi.groundColor.set(p.hemiGround);
    coneUniforms.uTint.value.set(next === "dark" ? 0xffe2cc : 0xffffff);
    renderer.setClearColor(p.horizon);
    if (!still) {
      envRT?.dispose();
      envRT = pmrem.fromScene(envScene, 0.02, 0.1, 1000);
      scene.environment = envRT.texture;
    }
    return true;
  }
  applyTheme();

  // ---------- Layout ----------
  let isMobile = mobile;
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    isMobile = mobileQuery.matches || w / h < 0.85;
  }
  resize();
  const ro = new ResizeObserver(() => {
    resize();
    if (still) draw(0, 0);
  });
  ro.observe(canvas);

  // ---------- Story ----------
  let travel = 0;
  let speed = 3;
  let pS = opts.getProgress();
  let lastP = pS;
  let boomAt = -1e9;
  const look = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const camUp = new THREE.Vector3();

  function draw(time: number, dt: number) {
    const raw = still ? 0 : opts.getProgress();
    pS += (raw - pS) * Math.min(1, dt * 5 || 1);
    const p = pS;

    if (lastP < 0.5 && p >= 0.5 && !still) {
      boomAt = time;
      opts.onBoom();
    }
    if (p < 0.45) boomAt = -1e9; // re-arm when scrolling back up
    lastP = p;
    const boomAge = (time - boomAt) / 1000;

    // Speed of the world rushing past.
    const target = p < 0.5 ? lerp(3, 18, Math.pow(smooth(0.12, 0.5, p), 1.5)) : lerp(46, 6, smooth(0.5, 0.82, p));
    speed += (target - speed) * Math.min(1, dt * 3);
    travel += speed * dt;
    cloudUniforms.uTravel.value = travel;
    cloudUniforms.uStretch.value = 1 + clamp((speed - 3) / 40) * 0.9;

    // Camera
    const m = isMobile;
    const shake = (smooth(0.32, 0.5, p) * (1 - smooth(0.5, 0.58, p)) + (boomAge < 0.5 ? (0.5 - boomAge) * 0.6 : 0)) * 0.035;
    const camZ = m ? TUNE.camZ + 3 : TUNE.camZ;
    camera.position.set(
      Math.sin(time * 0.037) * shake * 4,
      (m ? TUNE.camY - 0.6 : TUNE.camY) + Math.sin(time * 0.051) * shake * 3,
      lerp(camZ, camZ - 0.8, smooth(0.15, 0.5, p)),
    );
    look.set(lerp(0, 1, smooth(0.5, 0.9, p)), m ? TUNE.lookY - 0.7 : TUNE.lookY, 0);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    camRight.setFromMatrixColumn(camera.matrixWorld, 0);
    camUp.set(0, 1, 0);
    cloudUniforms.uCamRight.value.copy(camRight);
    cloudUniforms.uCamUp.value.copy(camUp);
    renderer.toneMappingExposure = TUNE.exposure;
    cloudUniforms.uAlpha.value = TUNE.cloudAlpha;
    cloudUniforms.uFogRange.value.set(TUNE.fogNear, TUNE.fogFar);

    // Visible half-size of the frame at the jet's depth, so it fits any screen.
    const hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camZ;
    const hw = hh * camera.aspect;
    const fit = clamp(hw / TUNE.jetFit, 0.42, 1.05);

    // Jet path: cruise (beside the headline) → centre stage → streak off toward the sun.
    const t = time / 1000;
    const bob = still ? 0 : Math.sin(t * 0.9) * 0.05;
    const toCentre = smooth(0.14, 0.48, p);
    const away = Math.pow(smooth(0.52, 0.88, p), 2.2);
    // Squarer screens: lift the jet into the open sky so it never crosses the copy.
    const narrow = !m && camera.aspect < 1.35;
    const cruise = m
      ? { x: 0.62 * hw, y: TUNE.lookY + 0.44 * hh, z: 0 }
      : narrow
        ? { x: 0.24 * hw, y: TUNE.lookY + 0.4 * hh, z: 0 }
        : { x: TUNE.jetX * hw, y: TUNE.jetY, z: 0 };
    const centre = m ? { x: 0, y: -0.15 * hh, z: 0.6 } : { x: 0.12 * hw, y: TUNE.jetY + 0.1, z: 0.4 };
    const far = { x: 30, y: 7, z: -80 };
    jet.position.set(
      lerp(lerp(cruise.x, centre.x, toCentre), far.x, away),
      lerp(lerp(cruise.y, centre.y, toCentre), far.y, away) + bob,
      lerp(lerp(cruise.z, centre.z, toCentre), far.z, away),
    );
    const pop = Math.min(1, (time - swapAt) / 650);
    jet.scale.setScalar(fit * (m ? 0.62 : 1) * (0.82 + 0.18 * (1 - Math.pow(1 - pop, 3))));
    jet.rotation.set(
      0.06 + Math.sin(t * 0.7) * 0.03 * (still ? 0 : 1),
      lerp(TUNE.yaw, TUNE.yaw + 0.22, toCentre) + away * 0.5,
      0.05 + away * 0.12,
    );
    // Orbit: inertia after release; eases back to the flight attitude once the story starts.
    if (!view.dragging) {
      view.yaw += view.vYaw;
      view.pitch = clamp(view.pitch + view.vPitch, -1.45, 1.45);
      view.vYaw *= 0.92;
      view.vPitch *= 0.92;
    }
    const keep = 1 - smooth(0.04, 0.2, p);
    if (keep < 1 && !view.dragging) {
      // unwind to the nearest full turn so it doesn't spin back the long way
      const turns = Math.round(view.yaw / (Math.PI * 2)) * Math.PI * 2;
      view.yaw = turns + (view.yaw - turns) * (0.9 + 0.1 * keep);
      view.pitch *= 0.9 + 0.1 * keep;
    }
    orbit.rotation.y += (view.yaw - orbit.rotation.y) * Math.min(1, dt * 12 || 1);
    orbit.rotation.x += (view.pitch - orbit.rotation.x) * Math.min(1, dt * 12 || 1);
    jet.updateMatrixWorld();

    // Engine
    burnUniforms.uTime.value = t;
    burnUniforms.uPower.value = lerp(0.18, 0.75, smooth(0.15, 0.5, p)) + (p >= 0.5 ? 0.5 : 0);
    const flame = 1 + smooth(0.2, 0.6, p) * 1.2;
    for (const b of burners) {
      b.mesh.scale.set(b.size, b.size * flame, b.size);
      b.mesh.position.set(b.pos.x - 0.9 * b.size * flame, b.pos.y, b.pos.z);
    }

    // Wingtip vortices
    const vortex = smooth(0.1, 0.45, p);
    trailUniforms.uAmt.value = vortex;
    trailUniforms.uTime.value = t;
    for (const m of trails) {
      m.visible = vortex > 0.01;
      m.scale.set(0.6 + vortex * 7, 0.02 + vortex * 0.025, 0.02 + vortex * 0.025);
    }

    // Vapor cone
    let amt = TUNE.cone >= 0 ? TUNE.cone : p < 0.5 ? smooth(0.3, 0.49, p) : Math.max(0, 1 - boomAge / 0.45);
    if (!Number.isFinite(amt)) amt = 0;
    coneUniforms.uAmt.value = amt;
    coneUniforms.uTime.value = t;
    const cs = p < 0.5 ? lerp(0.6, 1, smooth(0.3, 0.49, p)) : 1 + Math.min(boomAge, 1) * 2.2;
    vaporCone.scale.set(cs, cs * craft.cone.r, cs * craft.cone.r);
    vaporCone.position.x = craft.cone.x;
    vaporCone.visible = amt > 0.002;

    // Shock rings
    rings.forEach((r, i) => {
      const k = (boomAge - i * 0.12) / 1.3;
      r.visible = k >= 0 && k < 1;
      if (!r.visible) return;
      if (k < 0.05) {
        r.position.copy(jet.position).add(new THREE.Vector3(0.4, 0, 0));
        // Face the camera, then turn partly toward the flight path so it reads as a ring in 3D.
        r.lookAt(camera.position);
        r.rotateY(0.85);
      }
      ringUniforms[i].uK.value = k;
      const s = (0.6 + Math.pow(k, 0.55) * 4.8) * fit;
      r.scale.set(s, s, s);
    });

    renderer.render(scene, camera);
  }

  // ---------- Drag to orbit (mouse, pen or touch) ----------
  const view = { yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, dragging: false, x: 0, y: 0 };
  // Only a press on the aircraft itself turns it; anywhere else the page behaves normally.
  const hitBox = new THREE.Box3();
  // The grab zone is an oval drawn around the aircraft's on-screen footprint, a little roomier than the plane itself.
  const corner = new THREE.Vector3();
  const onCraft = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    hitBox.setFromObject(craft.group);
    if (hitBox.isEmpty()) return false;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner
        .set(i & 1 ? hitBox.max.x : hitBox.min.x, i & 2 ? hitBox.max.y : hitBox.min.y, i & 4 ? hitBox.max.z : hitBox.min.z)
        .project(camera);
      const sx = ((corner.x + 1) / 2) * r.width;
      const sy = ((1 - corner.y) / 2) * r.height;
      x0 = Math.min(x0, sx);
      x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy);
      y1 = Math.max(y1, sy);
    }
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const rx = Math.max(70, ((x1 - x0) / 2) * 1.1 + 24);
    const ry = Math.max(60, ((y1 - y0) / 2) * 1.1 + 24);
    const dx = (e.clientX - r.left - cx) / rx;
    const dy = (e.clientY - r.top - cy) / ry;
    return dx * dx + dy * dy <= 1;
  };
  let hoverAt = 0;
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || still || !onCraft(e)) return;
    view.dragging = true;
    view.x = e.clientX;
    view.y = e.clientY;
    view.vYaw = view.vPitch = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("is-dragging");
  };
  const onMove = (e: PointerEvent) => {
    if (!view.dragging) {
      if (e.pointerType === "mouse" && !still && e.timeStamp - hoverAt > 60) {
        hoverAt = e.timeStamp;
        canvas.classList.toggle("is-over", onCraft(e));
      }
      return;
    }
    const dx = e.clientX - view.x;
    const dy = e.clientY - view.y;
    view.x = e.clientX;
    view.y = e.clientY;
    view.vYaw = dx * 0.009;
    view.vPitch = dy * 0.009;
    view.yaw += view.vYaw;
    view.pitch = clamp(view.pitch + view.vPitch, -1.45, 1.45);
  };
  const onUp = (e: PointerEvent) => {
    if (!view.dragging) return;
    view.dragging = false;
    canvas.classList.remove("is-dragging");
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  const onLeave = () => canvas.classList.remove("is-over");
  canvas.addEventListener("pointerleave", onLeave);

  // ---------- Loop ----------
  let raf = 0;
  let running = false;
  let last = performance.now();
  let slowFrames = 0;
  let frames = 0;
  let downgraded = false;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const raw = now - last;
    const dt = Math.min(0.05, raw / 1000);
    last = now;
    applyTheme();
    const t0 = performance.now();
    draw(now, dt);
    // Adaptive quality: if this device can't keep up, lower resolution, then stop animating.
    if (++frames > 20 && (raw > 45 || performance.now() - t0 > 30)) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 25) {
      slowFrames = 0;
      if (!downgraded) {
        downgraded = true;
        renderer.setPixelRatio(1);
        resize();
      } else {
        still = true;
        stop();
        draw(now, 0);
      }
    }
  };
  const start = () => {
    if (running || still) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "100px" });
  io.observe(canvas);
  const themeObserver = new MutationObserver(() => {
    if (applyTheme() && still) draw(0, 0);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  draw(performance.now(), 0);
  if (!still) start();
  const w = window as unknown as { __sky?: unknown; __skyDebug?: unknown };
  if (w.__sky === TUNE) w.__skyDebug = { scene, camera, jet, vaporCone, renderer, THREE };

  const startedStill = still;
  const dispose = () => {
    stop();
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("pointerleave", onLeave);
    craft.dispose();
    io.disconnect();
    ro.disconnect();
    themeObserver.disconnect();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    envSky.geometry.dispose();
    cloudTex.dispose();
    envRT?.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
  const setAircraft = (kind: AircraftKind) => {
    orbit.remove(craft.group);
    craft.dispose();
    craft = buildAircraft(kind);
    orbit.add(craft.group);
    mountBurners();
    swapAt = performance.now();
    if (still) draw(performance.now(), 0);
  };
  return { dispose, still: startedStill, setAircraft };
}

/**
 * Cumulus puff drawn once on a 2D canvas. Alpha = coverage, red = how lit
 * each pixel is (sun from the upper right), so billboards read as 3D lumps.
 */
function makeCloudTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const r = rng(42);
  const puffs = Array.from({ length: 34 }, () => {
    const x = size * (0.2 + r() * 0.6);
    const base = size * 0.66;
    const spread = 1 - Math.abs(x / size - 0.5) * 1.6; // taller in the middle
    const y = base - r() * size * 0.3 * Math.max(0.2, spread);
    const rad = size * (0.08 + r() * 0.12) * (0.6 + spread * 0.5);
    return { x, y, rad };
  }).sort((a, b) => b.y - a.y); // lowest first, tops drawn last
  for (const { x, y, rad } of puffs) {
    const g = ctx.createRadialGradient(x + rad * 0.3, y - rad * 0.45, rad * 0.05, x, y, rad);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.55, "rgba(232,232,232,0.95)");
    g.addColorStop(0.85, "rgba(200,200,200,0.55)");
    g.addColorStop(1, "rgba(190,190,190,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flat, shaded base like real cumulus.
  const base = ctx.createLinearGradient(0, size * 0.62, 0, size * 0.8);
  base.addColorStop(0, "rgba(0,0,0,0)");
  base.addColorStop(1, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = base;
  ctx.fillRect(0, size * 0.62, size, size * 0.38);
  // Soft outer edge so no square ever shows.
  ctx.globalCompositeOperation = "destination-in";
  const edge = ctx.createRadialGradient(size / 2, size / 2, size * 0.32, size / 2, size / 2, size / 2);
  edge.addColorStop(0, "rgba(0,0,0,1)");
  edge.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

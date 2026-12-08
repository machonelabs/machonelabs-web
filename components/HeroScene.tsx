"use client";

import { useEffect, useRef } from "react";

const NOISE = /* glsl */ `
vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}
float snoise(vec2 v){
  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
  vec2 i=floor(v+dot(v,C.yy));
  vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
  vec4 x12=x0.xyxy+C.xxzz;
  x12.xy-=i1;
  i=mod(i,289.0);
  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
  vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);
  m=m*m; m=m*m;
  vec3 x=2.0*fract(p*C.www)-1.0;
  vec3 h=abs(x)-0.5;
  vec3 ox=floor(x+0.5);
  vec3 a0=x-ox;
  m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
  vec3 g;
  g.x=a0.x*x0.x+h.x*x0.y;
  g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.0*dot(m,g);
}
float terrain(vec2 p){
  float h=0.0; float a=1.0; float f=0.016;
  for(int i=0;i<4;i++){
    float n=1.0-abs(snoise(p*f));
    h+=n*n*a; a*=0.5; f*=2.1;
  }
  float corridor=smoothstep(5.0,46.0,abs(p.x));
  return h*20.0*corridor+h*1.5;
}
`;

const VERT = /* glsl */ `
uniform float uOffset;
uniform float uPoint;
varying float vH;
varying float vDepth;
${NOISE}
void main(){
  vec3 pos=position;
  pos.y=terrain(vec2(pos.x,pos.z-uOffset));
  vH=pos.y;
  vec4 mv=modelViewMatrix*vec4(pos,1.0);
  vDepth=-mv.z;
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(uPoint*(1.0+smoothstep(14.0,24.0,pos.y)*2.0)*(70.0/max(vDepth,1.0)),1.0,3.2);
}
`;

const FRAG = /* glsl */ `
uniform vec3 uLow;
uniform vec3 uHigh;
uniform float uAlpha;
uniform float uFlash;
uniform float uIsPoint;
varying float vH;
varying float vDepth;
void main(){
  if(uIsPoint>0.5){ vec2 c=gl_PointCoord-0.5; if(dot(c,c)>0.25) discard; }
  float fog=1.0-smoothstep(30.0,250.0,vDepth);
  float near=smoothstep(2.0,14.0,vDepth);
  vec3 col=mix(uLow,uHigh,smoothstep(9.0,22.0,vH));
  col+=uFlash*0.6;
  gl_FragColor=vec4(col,fog*near*uAlpha);
}
`;

type Props = { onBoom?: () => void };

export function HeroScene({ onBoom }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const machRef = useRef<HTMLSpanElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);
  const boomRef = useRef<HTMLDivElement>(null);
  const onBoomRef = useRef(onBoom);
  onBoomRef.current = onBoom;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) {
        wrap.classList.add("no-webgl");
        return;
      }

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      wrap.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 400);
      camera.position.set(0, 9, 26);

      const geometry = new THREE.PlaneGeometry(300, 300, 150, 150);
      geometry.rotateX(-Math.PI / 2);
      geometry.translate(0, 0, -120);

      const uniforms = {
        uOffset: { value: 0 },
        uPoint: { value: 1.4 },
        uLow: { value: new THREE.Color("#3d6fb3") },
        uHigh: { value: new THREE.Color("#ff7a45") },
        uAlpha: { value: 0.7 },
        uFlash: { value: 0 },
        uIsPoint: { value: 0 },
      };

      const lines = new THREE.Mesh(
        geometry,
        new THREE.ShaderMaterial({
          vertexShader: VERT,
          fragmentShader: FRAG,
          uniforms,
          wireframe: true,
          transparent: true,
          depthWrite: false,
        })
      );
      scene.add(lines);

      const dotUniforms = { ...uniforms, uAlpha: { value: 0.9 }, uIsPoint: { value: 1 }, uLow: { value: new THREE.Color("#8fb8ff") } };
      const dots = new THREE.Points(
        geometry,
        new THREE.ShaderMaterial({
          vertexShader: VERT,
          fragmentShader: FRAG,
          uniforms: dotUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      scene.add(dots);

      // Stars
      const starCount = 900;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 600;
        starPos[i * 3 + 1] = 30 + Math.random() * 180;
        starPos[i * 3 + 2] = -150 - Math.random() * 200;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      const stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xffffff, size: 0.9, transparent: true, opacity: 0.7, sizeAttenuation: true })
      );
      scene.add(stars);

      const resize = () => {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(h, 1);
        camera.fov = w < 700 ? 75 : 62;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(wrap);

      let mx = 0;
      let my = 0;
      const onPointer = (e: PointerEvent) => {
        mx = (e.clientX / window.innerWidth) * 2 - 1;
        my = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      let visible = true;
      const io = new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      });
      io.observe(wrap);

      const clock = new THREE.Clock();
      const RAMP = 3.4;
      let elapsed = 0;
      let boomed = false;
      let shake = 0;
      let lastHud = 0;
      let raf = 0;

      const ease = (t: number) => 1 - Math.pow(1 - t, 3);

      const frame = () => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!visible || document.hidden) return;
        elapsed += dt;

        const t = Math.min(elapsed / RAMP, 1);
        const mach = boomed ? 1 + Math.sin(elapsed * 0.7) * 0.012 : ease(t);
        const speed = 10 + mach * 52;
        uniforms.uOffset.value += dt * speed;

        if (!boomed && t >= 1) {
          boomed = true;
          shake = 1;
          uniforms.uFlash.value = 1;
          boomRef.current?.classList.add("go");
          wrap.closest(".hero")?.classList.add("is-supersonic");
          onBoomRef.current?.();
        }
        shake *= 0.92;
        uniforms.uFlash.value *= 0.9;

        const sx = (Math.random() - 0.5) * shake * 0.6;
        const sy = (Math.random() - 0.5) * shake * 0.6;
        camera.position.x += (mx * 7 - camera.position.x) * 0.04;
        camera.position.y += (9 - my * 2.5 - camera.position.y) * 0.04;
        camera.lookAt(camera.position.x * 0.4, 6, -100);
        camera.rotation.z += (-mx * 0.08 - camera.rotation.z) * 0.06;
        camera.position.x += sx;
        camera.position.y += sy;

        stars.rotation.z = Math.sin(elapsed * 0.02) * 0.02;

        if (elapsed - lastHud > 0.08) {
          lastHud = elapsed;
          if (machRef.current) machRef.current.textContent = mach.toFixed(2);
          if (altRef.current) altRef.current.textContent = String(Math.round(330 + mach * 20 + my * -4));
        }
        renderer.render(scene, camera);
      };

      if (reduce) {
        uniforms.uOffset.value = 40;
        boomed = true;
        if (machRef.current) machRef.current.textContent = "1.00";
        wrap.closest(".hero")?.classList.add("is-supersonic");
        renderer.render(scene, camera);
      } else {
        frame();
      }
      wrap.classList.add("ready");

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onPointer);
        geometry.dispose();
        starGeo.dispose();
        (lines.material as InstanceType<typeof THREE.ShaderMaterial>).dispose();
        (dots.material as InstanceType<typeof THREE.ShaderMaterial>).dispose();
        (stars.material as InstanceType<typeof THREE.PointsMaterial>).dispose();
        renderer.dispose();
        canvas.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <>
      <div ref={wrapRef} className="hero-canvas" aria-hidden="true" />
      <div ref={boomRef} className="shockwave" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="hud" aria-hidden="true">
        <div className="hud-item">
          <span className="hud-k">Speed</span>
          <span className="hud-v">
            M <span ref={machRef}>0.00</span>
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-k">Alt</span>
          <span className="hud-v">
            FL<span ref={altRef}>330</span>
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-k">Origin</span>
          <span className="hud-v">YUL</span>
        </div>
      </div>
    </>
  );
}

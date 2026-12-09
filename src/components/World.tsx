"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { emblems } from "@/emblems";
import { backOut, clamp01, ss, world } from "@/world";

// The whole page's 3D world, on one canvas that stays on screen for the journey: a snow
// valley at blue hour, in fog. The agent (the logo mark in 3D) is the only warm colour.
//   intro    sparks gather into the agent; the plugins orbit it as blocks of ice, each with
//            its icon frozen inside
//   scroll   the blocks fly off down the valley to their pedestals; the agent then visits
//            each one: flies through a ring of light, plugs its prongs into the ice, and the
//            block wakes in three beats: the icon turns, a pulse runs out over the pedestal,
//            the icon lights up rust and throws sparks
//   outro    the agent alone, behind the closing words
// Everything is positioned from world.s (see world.ts); the camera distance adapts to the
// screen's shape, so the same scene frames itself on a phone.

const FOG = "#5d6b7a";
const GAP = 18; // distance between stations
const TILT = new THREE.Euler(0.38, 0, -0.12);
const { damp, lerp } = THREE.MathUtils;
const va = new THREE.Vector3();
const vb = new THREE.Vector3();
const vd = new THREE.Vector3();
const PTR = { x: 0, y: 0 }; // the mouse, -1..1; the canvas itself takes no pointer events

// the snow: gentle along the path, dunes beside it, mountains far out on both sides
function ground(x: number, z: number) {
  const ax = Math.abs(x);
  const n = Math.sin(x * 0.19 + 1.3) * 0.5 + Math.sin(z * 0.11 + 0.4) * 0.5 + Math.sin((x - z) * 0.31) * 0.25;
  const ripple = Math.sin(x * 0.9 + z * 0.35) * 0.05 + Math.sin(z * 1.1 - x * 0.2) * 0.04;
  const peaks = ss(20, 50, ax) * (6 + 3 * Math.sin(z * 0.06 + x * 0.04)) + ss(22, 45, ax) * Math.abs(Math.sin(z * 0.21 + x * 0.13)) * 5;
  return -1.5 + n * (0.22 + 1.3 * ss(5, 18, ax)) + ripple + peaks;
}
// where stop k is: 0 the intro, 1..n the stations (on the snow), n+1 the outro
function station(k: number, n: number, out: THREE.Vector3) {
  const st = k >= 1 && k <= n;
  const x = st ? Math.sin(k * 2.1) * 3.2 : 0;
  const z = -Math.min(Math.max(k, 0), n + 1) * GAP;
  return out.set(x, ground(x, z) + (st ? 0.95 : k <= 0 ? 2.3 : 2), z);
}
// Where the camera sits for stop k: straight in front of the action, at a distance that fits
// the screen's shape. `out.w` and the returned shift say where the action should sit on screen
// (fractions of the screen, right and up): the lens is shifted, the camera never leaves its
// place. Wide screens: action in the right half, words left. Tall: action above, words below.
const SHIFT = { x: 0, y: 0 };
function view(k: number, n: number, aspect: number, out: THREE.Vector3, shift = SHIFT) {
  station(k, n, out);
  const tall = aspect < 1, st = k >= 1 && k <= n;
  const d = st ? (tall ? 6.2 / aspect : Math.max(7.6, 14 / aspect)) : k <= 0 ? (tall ? 9.6 / aspect : 9) : tall ? 5.7 / aspect : 8.5;
  shift.x = tall || k > n ? 0 : 0.25;
  shift.y = tall ? (st ? 0.18 : k <= 0 ? 0.19 : 0.15) : k > n ? 0.15 : 0;
  return out.add(vd.set(st ? 0.93 : 0, st ? 0.9 : 0.2, d));
}
const SA = { x: 0, y: 0 };
const SB = { x: 0, y: 0 };

// small seeded random, so the scenery is the same on every visit
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- shaders: falling snow, the sparks that form the agent, the burst, the sky ----
const SNOW_V = /* glsl */ `
  attribute float aSeed; uniform float uTime; uniform float uPx; varying float vA;
  void main() {
    vec3 box = vec3(34.0, 18.0, 44.0);
    vec3 p = position + vec3(sin(uTime * 0.3 + aSeed * 6.0) * 0.5 + uTime * 0.15, -uTime * (0.35 + aSeed * 0.5), 0.0);
    p = mod(p - cameraPosition, box) - box * 0.5;
    vec4 mv = viewMatrix * vec4(p + cameraPosition, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = -mv.z;
    gl_PointSize = uPx * (1.0 + aSeed * 2.2) * 8.0 / max(d, 0.5);
    vA = smoothstep(24.0, 6.0, d) * smoothstep(0.3, 2.0, d) * (0.25 + 0.6 * aSeed);
  }`;
const SWARM_V = /* glsl */ `
  attribute vec3 aStart; attribute float aSeed; uniform float uForm; uniform float uPx; varying float vA;
  void main() {
    float f = clamp(uForm * 1.6 - aSeed * 0.6, 0.0, 1.0); f = f * f * (3.0 - 2.0 * f);
    float ang = (1.0 - f) * 4.0; vec3 s = aStart;
    s.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * s.xz;
    vec4 mv = modelViewMatrix * vec4(mix(s, position, f), 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPx * (2.0 + aSeed * 3.0) * 5.0 / max(-mv.z, 0.5);
    vA = (1.0 - smoothstep(0.72, 1.0, uForm)) * (0.35 + 0.65 * f) * step(0.001, uForm);
  }`;
const BURST_V = /* glsl */ `
  attribute float aSeed; uniform float uBurst; uniform float uPx; varying float vA;
  void main() {
    float b = clamp(uBurst * (1.0 + aSeed * 0.4), 0.0, 1.0), e = 1.0 - (1.0 - b) * (1.0 - b);
    vec3 p = position * e * 1.9; p.y += e * 1.3 - b * b * 0.9;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPx * (1.5 + aSeed * 2.5) * 5.0 / max(-mv.z, 0.5);
    vA = (1.0 - b) * step(0.001, uBurst);
  }`;
const POINT_F = /* glsl */ `
  uniform vec3 uColor; varying float vA;
  void main() { float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)) * vA; gl_FragColor = vec4(uColor, a); }`;

// Things the render loop changes live at module scope (React's lint forbids changing hook
// values from a callback), built once in the browser.
const U = { time: { value: 0 }, form: { value: 0 }, burst: { value: 0 }, px: { value: 1 } };
type Kind = "snow" | "swarm" | "burst";
const POINTS: Record<string, { g: THREE.BufferGeometry; m: THREE.ShaderMaterial }> = {};
function points(kind: Kind, count: number) {
  return (POINTS[kind + count] ??= (() => {
    const r = rng(kind.length);
    const pos = new Float32Array(count * 3), start = new Float32Array(count * 3), seed = new Float32Array(count);
    const onSphere = (i: number, to: Float32Array, R: number) => {
      const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      to.set([s * Math.cos(th) * R, u * R, s * Math.sin(th) * R], i * 3);
    };
    for (let i = 0; i < count; i++) {
      seed[i] = r();
      if (kind === "snow") pos.set([r() * 34, r() * 18, r() * 44], i * 3);
      else onSphere(i, pos, kind === "swarm" ? 1.02 : 0.5 + r() * 0.5); // swarm: the agent's body; burst: directions
      if (kind === "swarm") onSphere(i, start, 5 + r() * 7);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    if (kind === "swarm") g.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: kind === "snow" ? SNOW_V : kind === "swarm" ? SWARM_V : BURST_V,
      fragmentShader: POINT_F,
      uniforms: { uTime: U.time, uForm: U.form, uBurst: U.burst, uPx: U.px, uColor: { value: kind === "snow" ? new THREE.Color(0.9, 0.95, 1) : new THREE.Color(2.6, 1.15, 0.5) } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    return { g, m };
  })());
}

const MAT = {
  // the logo's rust, with a little light of its own so it never goes dull in the blue fog
  body: new THREE.MeshPhysicalMaterial({ color: "#f0703a", roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, emissive: "#d94f1c", emissiveIntensity: 0.32 }),
  eye: new THREE.MeshStandardMaterial({ color: "#f7f2e8", emissive: "#f7f2e8", emissiveIntensity: 0.5, roughness: 0.4 }),
  prong: new THREE.MeshStandardMaterial({ color: "#e9edf2", roughness: 0.3, metalness: 0.4 }),
  snow: new THREE.MeshStandardMaterial({ color: "#b3c2d2", roughness: 0.95, envMapIntensity: 0.2 }),
  stone: new THREE.MeshStandardMaterial({ color: "#232a32", roughness: 0.55, metalness: 0.35 }),
  gate: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.7, 3.2), toneMapped: false }),
  pulse: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.5, 3), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
  sky: new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uLow: { value: new THREE.Color(FOG) }, uHigh: { value: new THREE.Color("#1c242d") } },
    vertexShader: "varying float vY; void main() { vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 uLow; uniform vec3 uHigh; varying float vY; void main() { gl_FragColor = vec4(mix(uLow, uHigh, smoothstep(0.02, 0.5, vY)), 1.0); }",
  }),
};
const RING_OFF = new THREE.Color("#55606d");
const RING_ON = new THREE.Color(2, 2.3, 2.8);
const COOL = new THREE.Color("#bfe2ff");
const BONE = new THREE.Color("#eef2f6");
const BODY = new THREE.Color("#d9541f");
const RUST = new THREE.Color("#ff6a2c");
// per block: the icon inside and the pedestal's rings light up on their own
type Lit = { emb: THREE.MeshStandardMaterial; rings: THREE.MeshBasicMaterial };
const LIT: Lit[] = [];
const lit = (i: number) =>
  (LIT[i] ??= {
    emb: new THREE.MeshStandardMaterial({ color: "#eef2f6", roughness: 0.3, metalness: 0.25, emissive: COOL.clone(), emissiveIntensity: 0 }),
    rings: new THREE.MeshBasicMaterial({ color: RING_OFF.clone(), toneMapped: false }),
  });
const EYES = [new THREE.Vector3(0.1, 0.2, 0.97).normalize(), new THREE.Vector3(0.46, 0.2, 0.86).normalize()];
const Z = new THREE.Vector3(0, 0, 1);

// a block of ice: a box, rounded a little and chipped; flat shading turns the chips into facets
let ICE: THREE.BufferGeometry | undefined;
function ice() {
  if (ICE) return ICE;
  const g = new THREE.BoxGeometry(1.5, 1.5, 1.5, 4, 4, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    va.fromBufferAttribute(p, i);
    // the chip depends only on the place, so the copies of a corner on each face stay together
    const h = (a: number) => { const s = Math.sin(va.x * 12.99 * a + va.y * 78.23 + va.z * 37.72 * a) * 43758.5; return s - Math.floor(s) - 0.5; };
    const dx = h(1), dy = h(2), dz = h(3);
    va.lerp(vb.copy(va).normalize().multiplyScalar(0.98), 0.2);
    p.setXYZ(i, va.x + dx * 0.1, va.y + dy * 0.1, va.z + dz * 0.1);
  }
  g.computeVertexNormals();
  return (ICE = g);
}
// the plugin's icon, extruded
const EMB: Record<string, THREE.BufferGeometry> = {};
function emblem(name: string) {
  return (EMB[name] ??= (() => {
    const d = emblems[name] ?? emblems.plug;
    const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">${d.map((x) => `<path d="${x}"/>`).join("")}</svg>`);
    const g = new THREE.ExtrudeGeometry(paths.flatMap((x) => SVGLoader.createShapes(x)), { depth: 34, bevelEnabled: true, bevelThickness: 6, bevelSize: 3, bevelSegments: 3, curveSegments: 10 });
    g.center();
    g.rotateX(Math.PI); // SVG's y points down
    g.scale(0.0033, 0.0033, 0.0033);
    return g;
  })());
}
// the valley floor, long enough for every station
const LAND: Record<number, THREE.BufferGeometry> = {};
function land(n: number) {
  return (LAND[n] ??= (() => {
    const len = (n + 3) * GAP + 50, mid = 30 - len / 2;
    const g = new THREE.PlaneGeometry(130, len, 120, Math.round(len * 1.2));
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), ground(p.getX(i), p.getZ(i) + mid), p.getZ(i) + mid);
    g.computeVertexNormals();
    return g;
  })());
}

function Rig({ names, lite, low }: { names: string[]; lite: boolean; low: boolean }) {
  const n = names.length;
  const agent = useRef<THREE.Group>(null!);
  const solid = useRef<THREE.Group>(null!);
  const face = useRef<THREE.Group>(null!);
  const prongs = useRef<THREE.Group>(null!);
  const eyes = useRef<THREE.Group[]>([]);
  const mods = useRef<THREE.Group[]>([]);
  const embs = useRef<THREE.Mesh[]>([]);
  const gates = useRef<THREE.Group[]>([]);
  const live = useRef<THREE.Group>(null!); // the pulse, the sparks and the light: moved to the station in use
  const pulse = useRef<THREE.Mesh>(null!);
  const glow = useRef<THREE.PointLight>(null!);
  const sky = useRef<THREE.Mesh>(null!);
  const ring = useRef(0);
  const par = useRef({ x: 0, y: 0 });
  const snow = points("snow", lite ? 900 : 2400);
  const swarm = points("swarm", lite ? 900 : 1600);
  const burst = points("burst", 90);

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime;
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / state.size.height;
    world.ready = true;
    world.s = damp(world.s, world.t, 6, dt);
    const t = world.s, k = Math.min(Math.floor(t), n + 1), f = t - k, intro = world.intro;
    par.current.x = damp(par.current.x, PTR.x, 3, dt);
    par.current.y = damp(par.current.y, PTR.y, 3, dt);
    const px = par.current.x, py = par.current.y;

    // camera: holds at a stop, then flies to the next through a ring of light
    const e = ss(0.72, 1, f), arc = Math.sin(e * Math.PI);
    view(k, n, aspect, va, SA);
    view(k + 1, n, aspect, vb, SB);
    cam.position.lerpVectors(va, vb, e);
    cam.position.x += px * 0.3;
    cam.position.y += arc * 0.7 + py * 0.2;
    cam.rotation.set(-0.04 + py * 0.025, -px * 0.035, arc * 0.07 * (k % 2 ? 1 : -1));
    cam.fov = 35 + arc * 13;
    const { width: W, height: H } = state.size;
    cam.setViewOffset(W, H, -lerp(SA.x, SB.x, e) * W, lerp(SA.y, SB.y, e) * H, W, H); // also updates the projection
    sky.current.position.copy(cam.position);
    // the fog starts just behind the stop in view: the next one is only a hint until you fly to it
    const fog = state.scene.fog as THREE.Fog;
    const depth = cam.position.z + lerp(Math.min(k, n + 1), Math.min(k + 1, n + 1), e) * GAP;
    fog.near = depth + 4;
    fog.far = depth + 44;

    // the agent
    const isSt = k >= 1 && k <= n;
    const plug = isSt ? ss(0.02, 0.1, f) * (1 - ss(0.64, 0.7, f)) : 0;
    const fly = ss(0.7, 0.96, f), farc = Math.sin(fly * Math.PI), free = (1 - plug) * (1 - farc);
    station(k, n, va);
    if (isSt) va.x += lerp(2.35, 1.85, plug);
    station(k + 1, n, vb);
    if (k + 1 <= n) vb.x += 2.35;
    const a = agent.current;
    a.position.lerpVectors(va, vb, fly);
    a.position.x += px * 0.3 * free;
    a.position.y += farc * 1.5 + Math.sin(time * 1.4) * 0.07 * (1 - plug) + py * 0.2 * free;
    a.rotation.set(-py * 0.35 * free + farc * 0.4, px * 0.55 * free + fly * Math.PI * 2, plug > 0.97 && f < 0.14 ? Math.sin(time * 70) * 0.012 : 0);
    const sA = k <= 0 ? 1 : k > n ? 1.15 : 0.9, sB = k + 1 > n ? 1.15 : 0.9;
    solid.current.scale.setScalar(Math.max(1e-4, backOut(ss(0.55, 1, intro)) * lerp(sA, sB, fly)));
    prongs.current.position.x = lerp(1, 0, ss(0.7, 1, intro)); // they slide out of the body
    const joy = isSt ? ss(0.5, 0.56, f) * (1 - ss(0.64, 0.7, f)) : k > n ? 1 : 0;
    const blink = time % 4.2 < 0.12 ? 0.12 : 1;
    for (const eye of eyes.current) if (eye) eye.scale.y = lerp(1, 0.55, joy) * blink;
    // the face turns to the camera, and a little to the mouse
    face.current.rotation.set(-py * 0.2, -0.1 + Math.atan2(cam.position.x - a.position.x, cam.position.z - a.position.z) * 0.7 * (1 - farc) + px * 0.25, 0);
    U.form.value = intro;
    U.px.value = state.viewport.dpr * (state.size.height / 900);
    U.time.value = time;

    // the blocks: orbiting the agent in the intro, then each on its pedestal
    const out = t >= 1 ? 1 : ss(0.3, 0.92, t);
    ring.current += dt * 0.22 * (1 - out);
    mods.current.forEach((m, i) => {
      if (!m) return;
      const u = t - (i + 1);
      m.visible = t < 1.2 || Math.abs(u - 0.4) < 2.4;
      if (!m.visible) return;
      const th = (i / n) * Math.PI * 2 + ring.current, wob = 1 - out;
      va.set(Math.cos(th) * 2.6, 0, Math.sin(th) * 2.6).applyEuler(TILT).add(station(0, n, vd));
      station(i + 1, n, vb);
      m.position.lerpVectors(va, vb, out);
      m.position.y += Math.sin(out * Math.PI) * (1 + i * 0.2);
      m.rotation.set(Math.sin(time * 0.7 + i) * 0.25 * wob, Math.sin(time * 0.5 + i * 2) * 0.4 * wob + out * Math.PI * 2 + (i % 4) * 1.57, 0);
      m.scale.setScalar(Math.max(1e-4, backOut(clamp01(intro * 2.2 - 1 - i * 0.05)) * lerp(0.42, 1, out)));
      // waking up: light on, the icon turns once (beat 1), then lights up rust (beat 3) and stays lit
      const on = ss(0.08, 0.14, u), turn = ss(0.12, 0.3, u), hot = ss(0.48, 0.56, u);
      const emb = embs.current[i];
      emb.rotation.set(0, -m.rotation.y + turn * Math.PI * 2 + (1 - on) * Math.sin(time * 0.6 + i) * 0.5 - on * (aspect < 1 ? 0 : 0.3), 0);
      emb.position.y = Math.sin(time * 1.3 + i) * 0.04;
      emb.scale.setScalar(1 + backOut(hot) * 0.22);
      lit(i).emb.color.lerpColors(BONE, BODY, hot);
      lit(i).emb.emissive.lerpColors(COOL, RUST, hot);
      lit(i).emb.emissiveIntensity = on * 0.35 + hot * (0.75 + Math.sin(time * 3) * 0.12);
      lit(i).rings.color.lerpColors(RING_OFF, RING_ON, on);
    });

    // at the station in use: a pulse runs out over the pedestal (beats 2 and 3), sparks fly (beat 3)
    live.current.visible = isSt;
    if (isSt) {
      station(k, n, live.current.position);
      const p = f < 0.48 ? ss(0.3, 0.46, f) : ss(0.48, 0.62, f);
      pulse.current.scale.setScalar(0.4 + p * 2.6);
      MAT.pulse.opacity = p > 0 && p < 1 ? (1 - p) * 0.9 : 0;
      U.burst.value = ss(0.48, 0.72, f);
      const hot = ss(0.48, 0.56, f);
      glow.current.color.lerpColors(COOL, RUST, hot);
      glow.current.intensity = ss(0.08, 0.14, f) * (1 - ss(0.9, 1, f)) * (5 + hot * 9);
    }

    // a ring of light opens halfway along each flight as the agent unplugs; agent and camera fly through it
    gates.current.forEach((g, i) => {
      if (!g) return;
      g.visible = i === k && f > 0.56;
      if (!g.visible) return;
      station(i, n, va).add(vd.set(0.5, 1.2, 0));
      station(i + 1, n, vb).add(vd);
      g.position.lerpVectors(va, vb, 0.5);
      g.lookAt(vb);
      g.rotation.z = time * 0.2;
      g.scale.setScalar(Math.max(1e-4, ss(0.58, 0.76, f)));
    });
  });

  const stations = useMemo(() => names.map((_, i) => station(i + 1, n, new THREE.Vector3()).toArray()), [names, n]);

  return (
    <>
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 14, 40]} />
      <mesh ref={sky} material={MAT.sky} renderOrder={-1}>
        <sphereGeometry args={[95, 24, 16]} />
      </mesh>
      <hemisphereLight args={["#b9cbe0", "#394654", 0.62]} />
      {/* low light from behind: it rakes the snow, so the dunes read */}
      <directionalLight position={[-8, 2.4, -7]} intensity={1.5} color="#dbe8ff" />
      <directionalLight position={[3, 4, 6]} intensity={0.3} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" color="#bcd6ff" intensity={2.2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="circle" color="#ff9a66" intensity={2} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={3} />
        <Lightformer form="rect" color="#cfe0f2" intensity={1} position={[0, 0, 8]} scale={[8, 4, 1]} />
      </Environment>

      <mesh geometry={land(n)} material={MAT.snow} />

      <group ref={agent}>
        {/* the agent carries its own warm key light: it lights itself and the ice near it */}
        <pointLight position={[1.2, 1.6, 3.2]} intensity={11} distance={9} decay={1.6} color="#ffe6d2" />
        <points geometry={swarm.g} material={swarm.m} frustumCulled={false} />
        <group ref={solid}>
          <mesh material={MAT.body}>
            <sphereGeometry args={[1, 64, 64]} />
          </mesh>
          <group ref={face}>
            {EYES.map((d, i) => (
              <group key={i} position={d.clone().multiplyScalar(0.985).toArray()} quaternion={new THREE.Quaternion().setFromUnitVectors(Z, d)}>
                <group ref={(el) => void (eyes.current[i] = el!)}>
                  <mesh scale={[1, 1, 0.45]} material={MAT.eye}>
                    <capsuleGeometry args={[0.13, 0.22, 8, 20]} />
                  </mesh>
                </group>
              </group>
            ))}
          </group>
          <group ref={prongs}>
            {[0.23, -0.23].map((y) => (
              <RoundedBox key={y} args={[0.95, 0.17, 0.17]} radius={0.08} position={[-1.2, y, 0]} material={MAT.prong} />
            ))}
          </group>
        </group>
      </group>

      {names.map((name, i) => (
        <group key={name} ref={(el) => void (mods.current[i] = el!)}>
          <mesh geometry={ice()}>
            <MeshTransmissionMaterial
              transmissionSampler
              samples={lite ? 4 : 8}
              thickness={1.2}
              roughness={0.07}
              ior={1.31}
              chromaticAberration={0.3}
              distortion={0.3}
              distortionScale={0.5}
              temporalDistortion={0}
              anisotropicBlur={0.4}
              color="#f0f8ff"
              attenuationColor="#b9dcff"
              attenuationDistance={3.6}
              clearcoat={1}
              envMapIntensity={2}
              flatShading
            />
          </mesh>
          <mesh ref={(el) => void (embs.current[i] = el!)} geometry={emblem(name)} material={lit(i).emb} />
        </group>
      ))}

      {stations.map((p, i) => (
        <group key={i} position={[p[0] + 0.6, p[1] - 0.86, p[2]]}>
          <mesh material={MAT.stone}>
            <cylinderGeometry args={[2.35, 2.6, 0.16, 72]} />
          </mesh>
          {[1.45, 1.95, 2.25].map((r) => (
            <mesh key={r} rotation-x={Math.PI / 2} position={[0, 0.085, 0]} material={lit(i).rings}>
              <torusGeometry args={[r, 0.011, 8, 96]} />
            </mesh>
          ))}
        </group>
      ))}

      <group ref={live} visible={false}>
        <mesh ref={pulse} rotation-x={Math.PI / 2} position={[0, -0.76, 0]} material={MAT.pulse}>
          <torusGeometry args={[1, 0.012, 8, 96]} />
        </mesh>
        <points geometry={burst.g} material={burst.m} frustumCulled={false} />
        <pointLight ref={glow} distance={7} decay={1.6} intensity={0} />
      </group>

      {Array.from({ length: n + 1 }, (_, i) => (
        <group key={i} ref={(el) => void (gates.current[i] = el!)} visible={false}>
          <mesh material={MAT.gate}>
            <torusGeometry args={[3.3, 0.018, 8, 128]} />
          </mesh>
        </group>
      ))}

      <points geometry={snow.g} material={snow.m} frustumCulled={false} />

      <EffectComposer multisampling={low ? 0 : 4}>
        <Bloom mipmapBlur intensity={0.75} luminanceThreshold={1} luminanceSmoothing={0.15} />
        <Noise opacity={low ? 0 : 0.045} />
        <Vignette offset={0.2} darkness={0.78} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export default function World({ names, lite }: { names: string[]; lite: boolean }) {
  const [on, setOn] = useState(true);
  const [low, setLow] = useState(false); // a device that cannot keep up gets fewer pixels and no smoothing
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      PTR.x = (e.clientX / innerWidth) * 2 - 1;
      PTR.y = 1 - (e.clientY / innerHeight) * 2;
    };
    addEventListener("pointermove", move, { passive: true });
    // stop drawing once the journey has scrolled away
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(document.querySelector(".stage")!);
    return () => {
      removeEventListener("pointermove", move);
      io.disconnect();
    };
  }, []);
  return (
    <Canvas
      className="world"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      frameloop={on ? "always" : "never"}
      dpr={low ? 1 : [1, lite ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 9], fov: 35, near: 0.1, far: 140 }}
      gl={{ antialias: false }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setLow(true)} />
      <Rig names={names} lite={lite} low={low} />
    </Canvas>
  );
}

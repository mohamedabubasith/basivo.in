"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, Text } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { world } from "@/world";

// The hero's 3D world: a glossy agent (the logo mark in 3D: rust body, two eyes, two plug
// prongs at its back) with the plugins orbiting it as glass blocks. The agent leans toward
// the pointer with weight. Scrolling (world.p, from Motion.tsx) stops the orbit, pulls the
// qa block forward, flies the agent to it and plugs the prongs into its socket.
// Positions are in world units; on portrait screens the whole rig is scaled down.

const FONT = "/fonts/bricolage-800.ttf";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const backOut = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const { damp, lerp } = THREE.MathUtils;

// rig layout (desktop units)
const HOME = new THREE.Vector3(2.3, 0.1, 0); // the agent's resting spot, the orbit's centre
const PLUG_BLOCK = new THREE.Vector3(-0.2, 0, 0.5); // where the qa block ends up
const BLOCK_END = 1.6; // qa block scale when plugged
const AGENT_END = 0.9; // agent scale when plugged
const AIM = new THREE.Vector3(1.85, 0, 0.5); // agent lined up, prongs just outside the socket
const PLUGGED = new THREE.Vector3(1.55, 0, 0.5); // prongs inside
const RING_R = 2.5;
const TILT = new THREE.Euler(0.38, 0, -0.12);
const tmp = new THREE.Vector3(); // scratch vector for the render loop

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setDark(el.dataset.theme === "dark");
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

function Rig({ names, dark }: { names: string[]; dark: boolean }) {
  const root = useRef<THREE.Group>(null!);
  const agent = useRef<THREE.Group>(null!);
  const prongs = useRef<THREE.Group>(null!);
  const eyes = useRef<THREE.Group[]>([]);
  const blocks = useRef<THREE.Group[]>([]);
  const glow = useRef<THREE.MeshPhysicalMaterial>(null!);
  const ring = useRef(0);
  const eyeDirs = useMemo(
    () => [new THREE.Vector3(0.1, 0.2, 0.97).normalize(), new THREE.Vector3(0.46, 0.2, 0.86).normalize()],
    [],
  );
  const ink = dark ? "#ece6da" : "#1d1b18";
  const paper = dark ? "#161512" : "#f3efe6";

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { intro, p, still } = world;
    const s1 = ss(0.08, 0.45, p); // orbit stops, qa block comes forward, agent flies over
    const s2 = ss(0.45, 0.6, p); // prongs go in
    const s3 = ss(0.6, 0.7, p); // the block lights up
    const px = still ? 0 : state.pointer.x;
    const py = still ? 0 : state.pointer.y;

    // portrait screens: shrink the rig and centre it higher
    const portrait = state.viewport.aspect < 1;
    const g = portrait ? 0.46 : 1;
    root.current.scale.setScalar(g);
    root.current.position.set(portrait ? -0.85 : 0, portrait ? 0.9 : 0, 0);

    // camera: dolly in and centre on the plug as the scroll goes on
    const cx = portrait ? lerp(0.415, -0.48, s1) : lerp(0, 0.67, s1);
    state.camera.position.x = damp(state.camera.position.x, cx + (still ? 0 : px * 0.25), 3, dt);
    state.camera.position.y = damp(state.camera.position.y, still ? 0 : py * 0.18, 3, dt);
    state.camera.position.z = lerp(9, 6.8, s1);
    state.camera.lookAt(cx, 0, 0);

    // the agent
    const a = agent.current;
    tmp.copy(HOME).lerp(AIM, s1).lerp(PLUGGED, s2);
    tmp.x += (1 - s1) * px * 0.35;
    tmp.y += (1 - s1) * py * 0.25 + Math.sin(t * 1.4) * 0.07 * (1 - s2);
    a.position.x = damp(a.position.x, tmp.x, 4, dt);
    a.position.y = damp(a.position.y, tmp.y, 4, dt);
    a.position.z = damp(a.position.z, tmp.z, 4, dt);
    a.rotation.y = damp(a.rotation.y, (1 - s1) * px * 0.55, 3.5, dt);
    a.rotation.x = damp(a.rotation.x, -(1 - s1) * py * 0.35, 3.5, dt);
    a.rotation.z = Math.sin(s1 * Math.PI) * 0.35 + (s2 > 0.98 && s3 < 0.5 ? Math.sin(t * 60) * 0.01 : 0);
    a.scale.setScalar(backOut(clamp01(intro * 1.3)) * lerp(1, AGENT_END, s1));
    prongs.current.position.x = lerp(-1.4, 0, ss(0.45, 1, intro));

    // eyes: a blink every few seconds, a happy squint once plugged in
    const blink = still ? 1 : (t % 4.2 < 0.12 ? 0.12 : 1);
    for (const e of eyes.current) if (e) e.scale.y = lerp(1, 0.75, s3) * blink;

    // the orbiting blocks
    ring.current += dt * 0.22 * (1 - s1) * (still ? 0 : 1);
    blocks.current.forEach((b, i) => {
      if (!b) return;
      const th = (i / names.length) * Math.PI * 2 + ring.current;
      tmp.set(Math.cos(th) * RING_R, 0, Math.sin(th) * RING_R).applyEuler(TILT).add(HOME);
      const pop = backOut(clamp01(intro * 1.8 - 0.55 - i * 0.05));
      if (i === 0) {
        tmp.lerp(PLUG_BLOCK, s1);
        tmp.y += Math.sin(s1 * Math.PI) * 1.5; // arc up and behind the agent, never through it
        tmp.z -= Math.sin(s1 * Math.PI) * 1.8;
        b.scale.setScalar(Math.max(0.001, pop * lerp(1, BLOCK_END, s1)));
        b.rotation.set(lerp(Math.sin(t * 0.7) * 0.25, 0, s1), lerp(Math.sin(t * 0.5 + 1) * 0.4, 0, s1), 0);
      } else {
        tmp.sub(HOME).multiplyScalar(1 + s1 * 1.6).add(HOME);
        b.scale.setScalar(Math.max(0.001, pop * (1 - s1)));
        b.rotation.set(Math.sin(t * 0.7 + i) * 0.25, Math.sin(t * 0.5 + i * 2) * 0.4, 0);
      }
      b.position.copy(tmp);
    });
    if (glow.current) glow.current.emissiveIntensity = s3 * (0.55 + Math.sin(t * 3) * 0.15);
  });

  return (
    <group ref={root}>
      <color attach="background" args={[paper]} />
      <group ref={agent} position={HOME.toArray()}>
        <mesh>
          <sphereGeometry args={[1, 64, 64]} />
          <meshPhysicalMaterial color="#c9562a" roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} sheen={0.5} sheenColor="#ffb07c" />
        </mesh>
        {eyeDirs.map((d, i) => (
          <group
            key={i}
            position={d.clone().multiplyScalar(0.985).toArray()}
            quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d)}
          >
            <group ref={(el) => void (eyes.current[i] = el!)}>
              <mesh scale={[1, 1, 0.45]}>
                <capsuleGeometry args={[0.13, 0.22, 8, 20]} />
                <meshStandardMaterial color="#f7f2e8" emissive="#f7f2e8" emissiveIntensity={0.35} roughness={0.4} />
              </mesh>
            </group>
          </group>
        ))}
        <group ref={prongs}>
          {[0.23, -0.23].map((y) => (
            <RoundedBox key={y} args={[0.95, 0.17, 0.17]} radius={0.08} position={[-1.2, y, 0]}>
              <meshStandardMaterial color={ink} roughness={0.35} metalness={0.25} />
            </RoundedBox>
          ))}
        </group>
      </group>
      {names.map((name, i) => (
        <group key={name} ref={(el) => void (blocks.current[i] = el!)}>
          <RoundedBox args={[0.62, 0.62, 0.62]} radius={0.1} smoothness={4}>
            <meshPhysicalMaterial
              ref={i === 0 ? glow : undefined}
              color={dark ? "#3a3530" : "#fffaf2"}
              transmission={0.92}
              thickness={0.8}
              roughness={0.08}
              clearcoat={1}
              iridescence={0.35}
              ior={1.35}
              attenuationColor="#f0b48f"
              attenuationDistance={2.2}
              emissive="#e8743f"
              emissiveIntensity={0}
            />
          </RoundedBox>
          <Text font={FONT} fontSize={0.105} maxWidth={0.56} color={ink} anchorX="center" anchorY="middle" position={[0, 0, 0.315]}>
            {name}
          </Text>
        </group>
      ))}
    </group>
  );
}

export default function AgentWorld({ names }: { names: string[] }) {
  const dark = useTheme();
  return (
    <Canvas
      className="world"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 9], fov: 35 }}
      gl={{ antialias: true }}
      frameloop={world.still ? "demand" : "always"}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="circle" color="#e8743f" intensity={2.5} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={3} />
        <Lightformer form="rect" intensity={1.2} position={[0, 0, 8]} scale={[8, 4, 1]} />
      </Environment>
      <Rig names={names} dark={dark} />
    </Canvas>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { prefersReducedMotion } from '../hooks.js';

/*
  The skills scene.
  An arc reactor (Iron Man) powers whichever category is chosen: its light takes the category's colour.
  Switching categories sends a shockwave out of the core (a domain expanding), and the new skills
  fly out to orbit it. Bring the cursor close and a skill slides away before you reach it:
  Infinity, the space that never quite closes.
*/

const easeOutBack = (t) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

/** A soft radial glow texture, drawn once. */
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

function Reactor({ color, dark }) {
  const target = useMemo(() => new THREE.Color(), []);
  const mats = useRef([]);
  const coils = useRef(), outer = useRef(), core = useRef();
  const glow = useGlowTexture();
  const reg = (m) => m && !mats.current.includes(m) && mats.current.push(m);
  const still = prefersReducedMotion();

  useFrame((state, dt) => {
    target.set(color);
    mats.current.forEach((m) => m.color.lerp(target, Math.min(1, dt * 4)));
    if (still) return;
    coils.current.rotation.z -= dt * 0.35;
    outer.current.rotation.z += dt * 0.12;
    const p = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.035;      // a slow heartbeat
    core.current.scale.setScalar(p);
  });

  const blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
  return (
    <group>
      <sprite scale={[4.2, 4.2, 1]} position={[0, 0, -0.15]}>
        <spriteMaterial ref={reg} map={glow} transparent opacity={dark ? 0.75 : 0.35} blending={blending} depthWrite={false} />
      </sprite>
      <mesh ref={core} position={[0, 0, 0.03]}>
        <circleGeometry args={[0.42, 48]} />
        <meshBasicMaterial ref={reg} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <ringGeometry args={[0.5, 0.56, 64]} />
        <meshBasicMaterial ref={reg} transparent opacity={0.9} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* the coil: ten segments around the core */}
      <group ref={coils}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.26, 0.15, 0.06]} />
              <meshBasicMaterial ref={reg} transparent opacity={0.8} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
      <mesh>
        <torusGeometry args={[1.14, 0.03, 12, 96]} />
        <meshBasicMaterial ref={reg} transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <group ref={outer}>
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0]}>
              <sphereGeometry args={[i % 3 === 0 ? 0.035 : 0.018, 8, 8]} />
              <meshBasicMaterial ref={reg} transparent opacity={0.7} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/**
  The burst (a domain expanding). It plays on its own full-screen layer, starting at the reactor and
  sweeping past every edge of the screen, so nothing about it is boxed in by the skills section.
*/
const BURST_SECONDS = 1.7;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function Burst({ color, dark, anchor, onDone }) {
  const { camera, size } = useThree();
  const group = useRef(), shell = useRef(), flash = useRef(), rings = useRef([]), born = useRef(null), done = useRef(false);
  const glow = useGlowTexture();
  const blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
  const ringSpecs = [
    { delay: 0, tilt: Math.PI / 2 - 0.35, width: 0.035 },   // flat, like the skill orbit
    { delay: 0.12, tilt: 0, width: 0.02 },                  // face-on: a circle across the whole screen
    { delay: 0.26, tilt: Math.PI / 2 - 0.35, width: 0.02 },
  ];

  useFrame((state) => {
    if (born.current === null) born.current = state.clock.elapsedTime;
    const age = state.clock.elapsedTime - born.current;
    const t = clamp01(age / BURST_SECONDS);

    // follow the reactor on screen (the page may scroll while the wave plays)
    const vp = state.viewport.getCurrentViewport(camera, [0, 0, 0]);
    const r = anchor.current?.getBoundingClientRect();
    const g = group.current;
    if (r) g.position.set(((r.left + r.width / 2) / size.width - 0.5) * vp.width, -((r.top + r.height / 2) / size.height - 0.5) * vp.height, 0);
    // far enough to pass the furthest corner of the screen
    const reach = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => Math.hypot(sx * vp.width / 2 - g.position.x, sy * vp.height / 2 - g.position.y))) * 1.12;

    const e = easeOut(clamp01(age / 1.25));
    shell.current.scale.setScalar(0.3 + e * reach);
    shell.current.rotation.y = age * 0.6;
    shell.current.material.opacity = Math.pow(1 - t, 1.6) * (dark ? 0.42 : 0.28);
    flash.current.scale.setScalar(1.5 + e * reach * 1.6);
    flash.current.material.opacity = Math.pow(1 - t, 2.2) * (dark ? 0.55 : 0.3);
    ringSpecs.forEach((spec, i) => {
      const m = rings.current[i]; if (!m) return;
      const ti = clamp01((age - spec.delay) / 1.3);
      m.scale.setScalar(0.3 + easeOut(ti) * reach * 1.05);
      m.material.opacity = ti > 0 ? (1 - ti) * 0.85 : 0;
    });
    if (t >= 1 && !done.current) { done.current = true; onDone(); }
  });

  return (
    <group ref={group}>
      <sprite ref={flash}>
        <spriteMaterial map={glow} color={color} transparent opacity={0} blending={blending} depthWrite={false} toneMapped={false} />
      </sprite>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1, 3]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0} blending={blending} depthWrite={false} toneMapped={false} />
      </mesh>
      {ringSpecs.map((spec, i) => (
        <mesh key={i} ref={(m) => (rings.current[i] = m)} rotation={[spec.tilt, 0, 0]}>
          <ringGeometry args={[1 - spec.width, 1, 160]} />
          <meshBasicMaterial color={color} transparent opacity={0} blending={blending} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** The full-screen layer the burst plays on. It only draws while a burst is running. */
function BurstLayer({ burst, color, dark, anchor }) {
  const [running, setRunning] = useState(0);
  useEffect(() => { if (burst > 0 && !prefersReducedMotion()) setRunning(burst); }, [burst]);
  return createPortal(
    <div className="burst-layer" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 20], fov: 30 }}
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true }}
        frameloop={running ? 'always' : 'never'}
        style={{ pointerEvents: 'none' }}
      >
        {running > 0 && <Burst key={running} color={color} dark={dark} anchor={anchor} onDone={() => setRunning(0)} />}
      </Canvas>
    </div>,
    document.body,
  );
}

/**
  The chosen category's skills, orbiting on a tilted ring and keeping their distance from the cursor.
  The 3D scene only computes positions; the labels themselves are ordinary DOM chips laid over the
  canvas (crisp text, real fonts, and React can add and remove them safely).
*/
function SkillOrbit({ group, hovering, chips }) {
  const { camera, size, viewport } = useThree();
  const n = group.skills.length;
  const nodes = useRef([]);
  const state = useRef(group.skills.map(() => ({ push: 0 })));
  const born = useRef(null), spin = useRef(0);
  const v = useMemo(() => new THREE.Vector3(), []);
  const still = prefersReducedMotion();

  useFrame((s, dt) => {
    if (born.current === null) born.current = s.clock.elapsedTime;
    const age = s.clock.elapsedTime - born.current;
    if (!still) spin.current += dt * 0.16;
    for (let i = 0; i < n; i++) {
      const node = nodes.current[i]; if (!node) continue;
      const k = still ? 1 : easeOutBack(Math.min(1, Math.max(0, (age - i * 0.045) / 0.9)));
      const a = (i / n) * Math.PI * 2 + spin.current;
      // narrow screens: shrink the orbit only as much as the visible width needs, leaving room for labels
      const fit = Math.min(1, (viewport.width / 2 - 0.55) / 3.2);
      const R = (i % 2 ? 3.2 : 2.65) * fit * Math.max(0, k);
      const st = state.current[i];

      // Infinity: measure the gap on screen; inside it, the skill drifts outward
      node.getWorldPosition(v); v.project(camera);
      const dx = (v.x - s.pointer.x) * size.width / 2, dy = (v.y - s.pointer.y) * size.height / 2;
      const d = Math.hypot(dx, dy);
      const want = hovering.current && d < 120 ? Math.pow(1 - d / 120, 1.4) * 1.5 : 0;
      st.push += (want - st.push) * Math.min(1, dt * 7);

      const r = R + st.push;
      node.position.set(Math.cos(a) * r, Math.sin(a * 2) * 0.25 + st.push * 0.3, Math.sin(a) * r);
      node.updateMatrixWorld();

      // place the DOM chip where the point lands on screen; the far side dims and shrinks a little
      const chip = chips.current[i];
      if (chip) {
        node.getWorldPosition(v); v.project(camera);
        let x = (v.x + 1) / 2 * size.width;
        const y = (1 - v.y) / 2 * size.height;
        // long labels never run off a narrow screen
        const half = (chip._w ||= chip.offsetWidth) / 2 + 4;
        x = Math.min(size.width - half, Math.max(half, x));
        const z = Math.sin(a);                      // 1 = nearest the viewer
        const scale = 0.82 + 0.18 * (z + 1) / 2 + st.push * 0.08;
        chip.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        chip.style.opacity = ((0.45 + 0.55 * (z + 1) / 2) * Math.min(1, Math.max(0, k))).toFixed(3);
        chip.style.zIndex = z > 0 ? 2 : 0;
        chip.classList.toggle('near', st.push > 0.25);
      }
    }
  });

  return (
    <group rotation={[0.35, 0, 0]}>
      {group.skills.map((s, i) => <group key={s} ref={(el) => (nodes.current[i] = el)} />)}
    </group>
  );
}

export default function SkillReactor({ group, theme, burst }) {
  const hovering = useRef(false);
  const box = useRef(null);
  const chips = useRef([]);
  const dark = theme === 'dark';
  return (
    <div
      ref={box}
      className="reactor-canvas"
      onPointerEnter={() => (hovering.current = true)}
      onPointerLeave={() => (hovering.current = false)}
    >
      <Canvas camera={{ position: [0, 1.5, 9.6], fov: 42 }} dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }}>
        <Reactor color={group.color} dark={dark} />
        <SkillOrbit key={'o' + group.id} group={group} hovering={hovering} chips={chips} />
        <Sparkles key={'s' + group.id} count={36} scale={[7, 4, 7]} size={2.2} speed={0.5} color={group.color} opacity={dark ? 0.9 : 0.6} />
      </Canvas>
      <div className="chip-layer" aria-hidden="true" key={group.id}>
        {group.skills.map((s, i) => (
          <span key={s} className="chip3d" ref={(el) => (chips.current[i] = el)} style={{ '--c': group.color, opacity: 0 }}>{s}</span>
        ))}
      </div>
      <BurstLayer burst={burst} color={group.color} dark={dark} anchor={box} />
    </div>
  );
}

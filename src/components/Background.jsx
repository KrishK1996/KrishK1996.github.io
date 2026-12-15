import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { prefersReducedMotion } from '../hooks.js';

/*
  The way into the orbit: on "Enter the orbit" the camera dives through the gold dust disk behind the
  portrait, the disk spins up, the view widens like a jump to light speed, and the page hands over.
*/
const WARP_MS = 1300;
const warp = { t0: null };
if (typeof window !== 'undefined') {
  window.addEventListener('kk-warp', () => { warp.t0 = performance.now(); });
  window.addEventListener('kk-warp-reset', () => { warp.t0 = null; });
}
const warpK = () => (warp.t0 === null ? 0 : Math.min(1, (performance.now() - warp.t0) / WARP_MS));
const RING_AT = new THREE.Vector3(4.3, 0.55, -4);

/** A small round, soft-edged dot, so points render as stars rather than squares. */
let dotTexture;
function useDot() {
  return useMemo(() => {
    if (dotTexture) return dotTexture;
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return (dotTexture = new THREE.CanvasTexture(c));
  }, []);
}

/** Deep starfield: a sphere of points that drifts slowly. */
function Stars({ color, count }) {
  const ref = useRef();
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 34 + Math.random() * 40;           // kept well away from the camera
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) - 10, r * Math.cos(ph) - 10], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  const dotMap = useDot();
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.008; });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.22} sizeAttenuation map={dotMap} alphaTest={0.01} color={color} transparent opacity={0.9} depthWrite={false} />
    </points>
  );
}

/** A faint tilted ring of dust behind the intro: a quiet echo of the orbit site. */
function DustRing({ color }) {
  const ref = useRef();
  const geometry = useMemo(() => {
    const n = 1400, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.5 + Math.pow(Math.random(), 1.6) * 1.9;
      pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.12, Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  useFrame((_, dt) => { const k = warpK(); ref.current.rotation.y += dt * (0.05 + k * k * 3.5); });
  return (
    <group position={[4.3, 0.55, -4]} rotation={[0.42, 0, -0.16]}>
      <points ref={ref} geometry={geometry}>
        <pointsMaterial map={useDot()} size={0.05} sizeAttenuation color={color} transparent opacity={0.5} depthWrite={false} />
      </points>
    </group>
  );
}

/** The camera drifts with the cursor and sinks as the page scrolls: depth without asking for attention. */
function Rig() {
  const from = useRef(null);
  const v = useMemo(() => ({ end: new THREE.Vector3(), look: new THREE.Vector3(), far: new THREE.Vector3() }), []);
  useFrame((state) => {
    const sy = -window.scrollY * 0.0009;                 // a gentle sink, not a ride
    const cam = state.camera;
    const k = warpK();
    if (k > 0) {
      // dive: from wherever the camera is, straight through the hole in the dust disk and beyond it
      if (!from.current) from.current = cam.position.clone();
      const e = k * k * (1.6 - 0.6 * k);                 // slow to start, then rushing
      v.end.set(RING_AT.x, RING_AT.y, RING_AT.z - 2.5);
      cam.position.lerpVectors(from.current, v.end, e);
      v.far.set(RING_AT.x, RING_AT.y, -14);
      v.look.set(0, sy, -4).lerp(v.far, Math.min(1, k * 2.2));
      cam.lookAt(v.look);
      cam.fov = 55 + e * 50;                             // the view stretches as it speeds up
      cam.updateProjectionMatrix();
      return;
    }
    if (from.current) { from.current = null; cam.position.set(0, 0, 9); cam.fov = 55; cam.updateProjectionMatrix(); }   // back from the orbit
    cam.position.x += (state.pointer.x * 0.25 - cam.position.x) * 0.02;
    cam.position.y += (state.pointer.y * 0.15 + sy - cam.position.y) * 0.025;
    cam.lookAt(0, sy, -4);
  });
  return null;
}

export default function Background({ theme }) {
  const dark = theme === 'dark';
  const still = prefersReducedMotion();
  const small = typeof window !== 'undefined' && window.innerWidth < 700;
  return (
    <div className="bg-canvas" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 9], fov: 55 }}
        dpr={[1, 1.6]}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        frameloop={still ? 'demand' : 'always'}
        eventSource={document.getElementById('root')}
        eventPrefix="client"
      >
        <Stars color={dark ? '#dfe6ff' : '#4a5070'} count={small ? 900 : 1800} />
        <DustRing color={dark ? '#f0c891' : '#a8691c'} />
        {/* sparkle: near the intro, then scattered down the page */}
        <Sparkles count={small ? 40 : 70} scale={[14, 7, 5]} position={[1, 0.5, -1]} size={dark ? 2.4 : 1.6} speed={0.35} opacity={dark ? 0.9 : 0.5} color={dark ? '#bfe3ff' : '#1f5fc4'} />
        <Sparkles count={small ? 50 : 90} scale={[18, 34, 6]} position={[0, -20, -3]} size={dark ? 2 : 1.4} speed={0.25} opacity={dark ? 0.7 : 0.4} color={dark ? '#f3d3a0' : '#a8691c'} />
        <Rig />
      </Canvas>
    </div>
  );
}

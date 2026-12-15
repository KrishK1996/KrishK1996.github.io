import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { prefersReducedMotion } from '../hooks.js';

/** A surface that tilts toward the cursor in 3D, with a soft glare that follows it. */
export default function Tilt({ children, className = '', max = 5, glare = true, as = 'div', ...rest }) {
  const ref = useRef(null);
  const spring = { stiffness: 70, damping: 20, mass: 1 };    // eases in, never snaps
  const rx = useSpring(0, spring);
  const ry = useSpring(0, spring);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, var(--glare), transparent 55%)`;
  const still = prefersReducedMotion();
  const Comp = motion[as];

  const move = (e) => {
    if (still || e.pointerType === 'touch') return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * max);
    rx.set(-(py - 0.5) * 2 * max);
    gx.set(px * 100);
    gy.set(py * 100);
  };
  const leave = () => { rx.set(0); ry.set(0); };

  return (
    <Comp
      ref={ref}
      className={`tilt ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100, transformStyle: 'preserve-3d' }}
      onPointerMove={move}
      onPointerLeave={leave}
      {...rest}
    >
      {children}
      {glare && <motion.span className="glare" aria-hidden="true" style={{ background: glareBg }} />}
    </Comp>
  );
}

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks.js';

/*
  The name comes back from the dust, like the people returning after the snap.
  Fine ash drifts in from the side, gathers into the letters from left to right, and the solid
  letters fade in behind it. The ash is drawn on a temporary full-screen canvas that is removed
  when the effect ends; the heading itself is real text throughout (selectable, read by screen readers).
*/

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const GATHER_START = 0.35;   // seconds before the first grains settle
const SWEEP = 0.95;          // seconds for the gathering to cross the name
const FLIGHT = 1.15;         // average time a grain spends drifting home
const HIDDEN = 'linear-gradient(90deg, #000 -40%, transparent -20%)';

export default function DustName({ text, className = '' }) {
  const ref = useRef(null);
  const still = prefersReducedMotion();

  useEffect(() => {
    if (still) return;
    const el = ref.current;
    let raf = 0, canvas = null, cancelled = false;

    const setMask = (m) => { el.style.webkitMaskImage = m; el.style.maskImage = m; };
    const finish = () => {
      setMask('');
      canvas?.remove();
      canvas = null;
    };

    (async () => {
      const cs = getComputedStyle(el);
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      // the grains have to land on the real letter shapes, so wait for the web font (but not forever)
      try { await Promise.race([document.fonts.load(font, text), new Promise((r) => setTimeout(r, 1500))]); } catch { /* use whatever is loaded */ }
      if (cancelled) return;

      const r0 = el.getBoundingClientRect();
      const W = Math.ceil(r0.width) + 40, H = Math.ceil(r0.height) + 40, PAD = 20;

      // 1. draw the name offscreen, letter by letter at the exact place each one sits on the page
      const off = document.createElement('canvas');
      off.width = W; off.height = H;
      const o = off.getContext('2d', { willReadFrequently: true });
      o.font = font; o.fillStyle = '#fff';
      const m = o.measureText('Kg');
      const fs = parseFloat(cs.fontSize);
      const asc = m.fontBoundingBoxAscent ?? fs * 0.8, desc = m.fontBoundingBoxDescent ?? fs * 0.25;
      el.querySelectorAll('.ch').forEach((span) => {
        const s = span.getBoundingClientRect();
        const baseline = s.top - r0.top + PAD + (s.height - (asc + desc)) / 2 + asc;   // CSS half-leading
        o.fillText(span.textContent, s.left - r0.left + PAD, baseline);
      });

      // 2. sample it into grains: about 2,600 on a desktop, fewer on a phone
      const px = o.getImageData(0, 0, W, H).data;
      let filled = 0;
      for (let i = 3; i < px.length; i += 4) if (px[i] > 128) filled++;
      const target = innerWidth < 700 ? 1500 : 2600;
      const step = Math.max(1, Math.round(Math.sqrt(filled / target)));
      const pts = [];
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (px[(y * W + x) * 4 + 3] > 128) pts.push(x, y);
      const n = pts.length / 2;
      if (!n) { finish(); return; }

      const tx = new Float32Array(n), ty = new Float32Array(n), sx = new Float32Array(n), sy = new Float32Array(n);
      const delay = new Float32Array(n), dur = new Float32Array(n), ph = new Float32Array(n);
      const nameW = r0.width;
      for (let i = 0; i < n; i++) {
        tx[i] = r0.left - PAD + pts[i * 2];
        ty[i] = r0.top - PAD + pts[i * 2 + 1];
        // scattered downwind (to the right and a little up), as if the snap had just blown it away
        const a = -0.35 + (Math.random() - 0.5) * 1.1;
        const d = 70 + Math.pow(Math.random(), 0.6) * 320;
        sx[i] = tx[i] + Math.cos(a) * d;
        sy[i] = ty[i] + Math.sin(a) * d + (Math.random() - 0.5) * 50;
        const along = clamp01((tx[i] - r0.left) / nameW);
        delay[i] = GATHER_START * Math.random() + along * SWEEP;
        dur[i] = FLIGHT * (0.75 + Math.random() * 0.5);
        ph[i] = Math.random() * Math.PI * 2;
      }

      // 3. the drawing surface: the whole screen, so the ash can start anywhere and nothing is clipped
      canvas = document.createElement('canvas');
      canvas.className = 'dust-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
      document.body.appendChild(canvas);
      const c = canvas.getContext('2d');
      c.scale(dpr, dpr);

      // ash colour that warms into the text colour as each grain lands
      const ink = cs.color;
      const dark = document.documentElement.dataset.theme !== 'light';
      const ash = dark ? [150, 136, 118] : [120, 108, 94];
      const inkRGB = (ink.match(/\d+(\.\d+)?/g) || [235, 235, 240]).slice(0, 3).map(Number);
      const shades = Array.from({ length: 8 }, (_, k) => {
        const t = k / 7, mix = (i) => Math.round(ash[i] + (inkRGB[i] - ash[i]) * t);
        return `rgb(${mix(0)},${mix(1)},${mix(2)})`;
      });
      const size = Math.max(1.2, step * 0.95);
      const end = GATHER_START + SWEEP + FLIGHT * 1.25 + 0.5;
      const t0 = performance.now();

      const frame = (now) => {
        const t = (now - t0) / 1000;
        const r = el.getBoundingClientRect();                 // follow the heading if the page scrolls
        const ox = r.left - r0.left, oy = r.top - r0.top;
        c.clearRect(0, 0, innerWidth, innerHeight);
        const appear = clamp01(t / 0.45);                      // the ash itself fades up first
        for (let i = 0; i < n; i++) {
          const p = clamp01((t - delay[i]) / dur[i]);
          const e = easeOut(p);
          // after landing, the grain gives way to the solid letter
          const after = t - delay[i] - dur[i];
          const alpha = appear * (0.3 + 0.7 * e) * (after > 0 ? clamp01(1 - after / 0.45) : 1);
          if (alpha <= 0.01) continue;
          const swirl = (1 - e);
          const x = sx[i] + (tx[i] - sx[i]) * e + Math.sin(ph[i] + t * 3.1) * 16 * swirl + ox;
          const y = sy[i] + (ty[i] - sy[i]) * e + Math.cos(ph[i] + t * 2.3) * 11 * swirl + oy;
          c.globalAlpha = alpha;
          c.fillStyle = shades[Math.min(7, Math.floor(e * 7.99))];
          c.fillRect(x, y, size, size);
        }
        // reveal the solid letters behind the grains, left to right as they settle
        const front = ((t - GATHER_START - FLIGHT * 0.9) / SWEEP) * 100;
        setMask(`linear-gradient(90deg, #000 ${front - 22}%, transparent ${front + 4}%)`);
        if (t < end) raf = requestAnimationFrame(frame);
        else finish();
      };
      raf = requestAnimationFrame(frame);
    })();

    return () => { cancelled = true; cancelAnimationFrame(raf); finish(); };
  }, [still, text]);

  return (
    <h1
      ref={ref}
      className={className}
      aria-label={text}
      style={still ? undefined : { WebkitMaskImage: HIDDEN, maskImage: HIDDEN }}
    >
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden="true" className="ch">{ch === ' ' ? ' ' : ch}</span>
      ))}
    </h1>
  );
}

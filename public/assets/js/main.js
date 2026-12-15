/* Krishna Kumar — "event horizon". No dependencies.
   A canvas black hole (accretion disk, lensed ring, photon ring, lensed starfield),
   DOM chapter-stars on tilted orbits, and chapters that open out of the horizon. */
(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // phones and tablets: blur the scene behind an open chapter by drawing it at low resolution
  // (soft for free) instead of a live CSS blur, which they can't redraw 60 times a second
  const lowPower = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeIn = (t) => t * t * t;

  /* ---------------- theme ---------------- */
  let pal;
  function readPalette() {
    const dark = root.dataset.theme !== 'light';
    pal = dark
      ? { dark, star: '226,234,255', hot: '255,246,232', ember: '255,176,72', violet: '150,120,255', ring: '214,232,255', hole: '#000', line: '170,190,235' }
      : { dark, star: '30,34,60', hot: '60,40,120', ember: '190,95,0', violet: '95,60,210', ring: '20,24,60', hole: '#05050c', line: '20,22,40' };
  }
  readPalette();
  $('#themeToggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('kk-theme', next); } catch (e) {}
    $('meta[name="theme-color"]').setAttribute('content', next === 'dark' ? '#030308' : '#eceaf1');
    $('#themeToggle').title = next === 'dark' ? 'Step out of the void' : 'Return to the void';
    readPalette();
  });

  /* ---------------- geometry ---------------- */
  const cv = $('#space'), ctx = cv.getContext('2d');
  const starsEl = $$('.star');
  const horizon = $('#horizon');
  let W, H, DPR, cx, cy, R, mobile;
  const TILT = -0.12;                      // the disk plane is rotated slightly
  const cosT = Math.cos(TILT), sinT = Math.sin(TILT);
  const orbits = starsEl.map((el, i) => ({
    el, i, chapter: el.dataset.chapter,
    theta: (i / starsEl.length) * Math.PI * 2 + 0.6,
    rx: 0, ry: 0, w: 0, pull: 0, hover: false, anim: null, x: 0, y: 0, flip: null, behind: null,
  }));

  function wantDPR() { return lowPower && openId ? 0.32 : Math.min(devicePixelRatio || 1, 2); }
  function sizeCanvas(d) { DPR = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); }

  function layout() {
    W = innerWidth; H = innerHeight;
    sizeCanvas(wantDPR());
    mobile = W < 640;
    const tall = mobile || H / W > 1.15;           // phones and portrait tablets: rounder orbits, labels under stars
    document.body.classList.toggle('stacked', tall);
    cx = W / 2;
    cy = mobile ? H * 0.6 : tall ? H * 0.5 : H * 0.47;
    const maxRx = tall ? W * 0.37 : Math.min(W * 0.42, W / 2 - 170);
    const maxRy = mobile ? H * 0.26 : tall ? H * 0.3 : H * 0.33;
    // the hole is sized so even the innermost orbit clears the bright inner disk (~3R)
    R = Math.max(18, Math.min(92, Math.min(W, H) * 0.078, maxRx / 7.6));
    const minRx = R * 4.6;
    const k = Math.min(tall ? 0.62 : 0.56, maxRy / maxRx);
    SQ = k;                                         // the disk lies in exactly the same plane as the orbits
    orbits.forEach((o, i) => {
      const f = i / (orbits.length - 1);
      o.rx = minRx + (maxRx - minRx) * f;
      o.ry = o.rx * k;
      o.pullPx = Math.min(26, o.rx * 0.1);
      o.w = 0.11 * Math.pow(minRx / o.rx, 0.75);     // inner orbits move faster
    });
    root.style.setProperty('--hx', cx + 'px');
    root.style.setProperty('--hy', cy + 'px');
    root.style.setProperty('--hd', R * 2.5 + 'px');
    seedStars(); seedDisk();
  }

  /* ---------------- starfield (lensed by the hole) ---------------- */
  let bg = [];
  function seedStars() {
    const n = Math.round(Math.min(340, (W * H) / 4800));
    bg = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), tw: Math.random() * 6.3, ox: 0, oy: 0 }));
  }
  /* ---------------- accretion disk ---------------- */
  /* Gargantua-style: a thin disk seen almost edge-on, its far side lensed up and over the
     shadow, a fainter image wrapped underneath, and a razor-thin photon ring. Smooth bands
     carry the light; a few hundred particles add the turbulence that shows it is spinning. */
  let SQ = 0.56; const DT = TILT;          // disk inclination + tilt: both copied from the orbits (SQ set in layout)
  let disk = [];
  function seedDisk() {
    const n = mobile ? 380 : 900;
    disk = Array.from({ length: n }, () => {
      const u = Math.pow(Math.random(), 1.6);
      const r = R * (1.15 + u * 3.9);
      return { r, th: Math.random() * Math.PI * 2, w: 0.9 * Math.pow(R / r, 1.5), s: 0.5 + Math.random() * 1.2, u };
    });
  }
  function warm(u) {
    if (pal.dark) return u < 0.25 ? '255,248,236' : u < 0.6 ? '255,212,150' : '244,156,78';
    return u < 0.25 ? '92,52,12' : u < 0.6 ? '150,84,22' : '186,112,44';
  }

  /* ---------------- state ---------------- */
  const mouse = { x: -9999, y: -9999 };
  let timeScale = 1, holeHover = 0, holeHoverTarget = 0, flare = 0, warp = 0, warpTarget = 0, boot = reduced ? 1 : 0, last = performance.now(), openId = null;
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  /* ---------------- frame ---------------- */
  let openedAt = 0, skip = 0;
  function frame(now) {
    // once a chapter has fully opened, the scene behind it is dim and soft: redraw it at a third of the rate
    if (openId && now - openedAt > 1300 && (++skip % 3)) { requestAnimationFrame(frame); return; }
    const want = wantDPR();
    if (want !== DPR) sizeCanvas(want);                       // resize and redraw in the same frame: no flash
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (boot < 1) boot = Math.min(1, boot + dt / 2.2);
    const b = ease(boot);
    const anyHover = orbits.some((o) => o.hover);
    timeScale += ((anyHover ? 0.18 : 1) - timeScale) * Math.min(1, dt * 4);   // time dilates near the pull
    holeHover += (holeHoverTarget - holeHover) * Math.min(1, dt * 6);
    flare *= Math.pow(0.25, dt);
    warp += (warpTarget - warp) * Math.min(1, dt * 5);
    const spin = reduced ? 0 : 1;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const Rb = R * (0.35 + 0.65 * b);

    // --- halo glow: a warm round bloom, plus a long flattened one along the disk plane
    const glowA = pal.dark ? 1 : 0.6;
    const g = ctx.createRadialGradient(cx, cy, Rb, cx, cy, Rb * 6);
    g.addColorStop(0, `rgba(255,190,120,${0.07 * glowA * b})`);
    g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(DT); ctx.scale(1, SQ);
    const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, Rb * 5.5);
    g2.addColorStop(0, `rgba(255,214,160,${0.06 * glowA * b})`);
    g2.addColorStop(1, 'rgba(255,214,160,0)');
    ctx.fillStyle = g2; ctx.fillRect(-Rb * 7, -Rb * 7, Rb * 14, Rb * 14);
    ctx.restore();

    // --- background stars, lensed + the "infinity" around the cursor
    for (const s of bg) {
      let dx = s.x - cx, dy = s.y - cy, d = Math.hypot(dx, dy) || 1;
      const dl = d + (1.7 * Rb * Rb) / d;                    // Einstein-ring style deflection
      let px = cx + (dx / d) * dl, py = cy + (dy / d) * dl;
      const mdx = px - mouse.x, mdy = py - mouse.y, md = Math.hypot(mdx, mdy);
      let tx = 0, ty = 0;
      if (md < 130 && md > 0) { const f = (1 - md / 130) ** 2 * 70; tx = (mdx / md) * f; ty = (mdy / md) * f; }
      s.ox += (tx - s.ox) * 0.08; s.oy += (ty - s.oy) * 0.08;
      px += s.ox; py += s.oy;
      const tw = reduced ? 1 : 0.6 + Math.sin(now * 0.0014 + s.tw) * 0.4;
      const a = (0.2 + s.z * 0.75) * tw;
      if (warp > 0.02) {                                       // falling in: everything streaks to the centre
        const L = warp * (6 + s.z * 26);
        ctx.strokeStyle = `rgba(${pal.star},${a * 0.7})`; ctx.lineWidth = 0.5 + s.z * 0.6;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - (dx / d) * L, py - (dy / d) * L); ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${pal.star},${a})`;
        ctx.fillRect(px, py, 0.6 + s.z * 1.2, 0.6 + s.z * 1.2);
      }
    }

    // --- orbit paths
    ctx.lineWidth = 1;
    for (const o of orbits) {
      const pf = 1 - o.pull * o.pullPx / o.rx;
      ctx.strokeStyle = `rgba(${pal.line},${(o.hover ? 0.32 : 0.075) * b})`;
      ctx.beginPath(); ctx.ellipse(cx, cy, o.rx * pf, o.ry * pf, TILT, 0, Math.PI * 2); ctx.stroke();
    }

    // --- Gargantua: back of disk, lensed arcs, shadow, photon ring, front of disk
    const dspin = dt * spin * (1 + holeHover * 0.8 + flare * 2) * (0.5 + 0.5 * timeScale);
    const gain = (pal.dark ? 1 : 0.75) * (1 + holeHover * 0.35 + flare * 0.6) * b;
    const PI = Math.PI;
    const ring = (r0, r1, sy, a0, a1, stops) => {               // a smooth glowing annulus, squashed vertically
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(DT); ctx.scale(1, sy);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r1);
      for (const [t, u, al] of stops) gr.addColorStop(Math.min(1, t), `rgba(${warm(u)},${Math.min(1, al * gain)})`);
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r1, a0, a1); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    const band = (a0, a1) => {                                  // the disk plane, edge-on
      const r1 = Rb * 5.2, q = (x) => (Rb * x) / r1;
      ring(Rb, r1, SQ, a0, a1, [[0, 0, 0], [q(1.0), 0, 0], [q(1.1), 0, 0.62], [q(1.6), 0.15, 0.36], [q(2.6), 0.45, 0.14], [q(3.8), 0.75, 0.05], [1, 1, 0]]);
      // a gentle Doppler lift on the approaching (left) side
      ctx.save(); ctx.globalAlpha = 0.5;
      ring(Rb, r1, SQ, a0, a1, [[0, 0, 0], [q(1.02), 0, 0], [q(1.15), 0, 0.3], [q(2.4), 0.4, 0.06], [1, 1, 0]]);
      ctx.restore();
      // faint concentric grooves: streaks of hotter gas, like the tracks on a CD
      for (const [f, al] of [[1.45, 0.22], [1.9, 0.14], [2.6, 0.1], [3.3, 0.07], [4.2, 0.05]]) {
        ctx.strokeStyle = `rgba(${warm(0.1)},${al * gain})`; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.ellipse(cx, cy, Rb * f, Rb * f * SQ, DT, a0, a1); ctx.stroke();
      }
    };
    const back = [], front = [];
    for (const p of disk) { p.th += p.w * dspin; (Math.sin(p.th) < 0 ? back : front).push(p); }
    const cosD = Math.cos(DT), sinD = Math.sin(DT), sc = Rb / R;
    const dot = (p, lensed) => {
      const c = Math.cos(p.th), sn = Math.sin(p.th);
      let x, y, a;
      if (lensed) { const rl = Rb * (1.1 + (p.r / R - 1.5) / 4.4 * 1.0); x = c * rl; y = sn * rl * 0.92; a = 0.35; }
      else { x = c * p.r * sc; y = sn * p.r * sc * SQ; a = 0.6; }
      const X = cx + x * cosD - y * sinD, Y = cy + x * sinD + y * cosD;
      ctx.fillStyle = `rgba(${warm(p.u)},${Math.min(1, a * gain * (0.75 + 0.25 * -c) * (1 - p.u * 0.6))})`;
      ctx.fillRect(X, Y, p.s, p.s * 0.6);
    };

    ctx.globalCompositeOperation = pal.dark ? 'lighter' : 'source-over';
    band(PI, 2 * PI);                                           // far half of the plane
    ring(Rb, Rb * 2.4, 0.94, 0, 2 * PI, [[0, 0, 0], [0.42, 0, 0], [0.45, 0, 0.7], [0.55, 0.15, 0.3], [0.75, 0.5, 0.08], [1, 1, 0]]);   // the halo arching over the top
    ring(Rb, Rb * 1.4, 0.94, 0, PI, [[0, 0, 0], [0.72, 0, 0], [0.74, 0, 0.6], [0.85, 0.3, 0.2], [1, 1, 0]]);   // the thinner image underneath
    for (const p of back) { dot(p, false); dot(p, true); }
    ctx.globalCompositeOperation = 'source-over';

    ctx.fillStyle = pal.hole;                                   // the shadow
    ctx.beginPath(); ctx.arc(cx, cy, Rb, 0, PI * 2); ctx.fill();
    ctx.save();                                                 // photon ring: thin, white-hot
    ctx.shadowColor = pal.dark ? 'rgba(255,214,160,0.95)' : 'rgba(170,96,20,0.8)';
    ctx.shadowBlur = 10 + holeHover * 16 + flare * 36;
    ctx.strokeStyle = pal.dark ? `rgba(255,246,232,${(0.85 + holeHover * 0.15) * b})` : `rgba(110,60,10,${0.85 * b})`;
    ctx.lineWidth = 1 + holeHover * 0.8 + flare * 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, Rb * 1.015, 0, PI * 2); ctx.stroke();
    ctx.restore();

    ctx.globalCompositeOperation = pal.dark ? 'lighter' : 'source-over';
    band(0, PI);                                                // near half, slicing across the shadow
    for (const p of front) dot(p, false);
    ctx.globalCompositeOperation = 'source-over';

    // --- chapter-stars (DOM) on their orbits
    for (const o of orbits) {
      if (!o.anim) o.theta += o.w * dt * spin * timeScale * (o.hover ? 0.35 : 1);
      if (o.hover && o.leaving) {                              // release only once the cursor is truly gone
        const rc = o.el.getBoundingClientRect(), m = 26;
        if (mouse.x < rc.left - m || mouse.x > rc.right + m || mouse.y < rc.top - m || mouse.y > rc.bottom + m) o.hover = o.leaving = false;
      }
      o.pull += ((o.hover ? 1 : 0) - o.pull) * (1 - Math.exp(-dt * 4));
      const pe = o.pull * o.pull * (3 - 2 * o.pull);           // smoothstep: no jolt at the start or the end
      let f = 1 - pe * o.pullPx / o.rx, th = o.theta, scl = 1, op = 1;
      if (o.anim) {                                            // spiralling in, or re-emerging
        const t = Math.min(1, (now - o.anim.t0) / o.anim.dur);
        const k = o.anim.dir > 0 ? easeIn(t) : 1 - ease(t);
        f *= 1 - k; th += (o.anim.dir > 0 ? k : -k) * Math.PI * 2.5;
        scl = 1 - k * 0.7; op = 1 - k * 0.9;
        if (t >= 1) { const done = o.anim.done; o.anim = null; if (done) done(); }
      }
      const ex = Math.cos(th) * o.rx * f, ey = Math.sin(th) * o.ry * f;
      const x = cx + ex * cosT - ey * sinT, y = cy + ex * sinT + ey * cosT;
      const depth = (Math.sin(th) + 1) / 2;                   // 0 = far side, 1 = near side
      const behind = Math.sin(th) < 0;
      let o2 = (0.55 + 0.45 * depth) * op;
      if (behind && Math.hypot(x - cx, y - cy) < Rb * 1.25) o2 = 0.06;   // eclipsed by the horizon
      o.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${((0.82 + 0.18 * depth) * scl).toFixed(3)})`;
      o.el.style.setProperty('--o', o2.toFixed(2));
      o.el.style.zIndex = behind ? 1 : 3;
      const flip = document.body.classList.contains('stacked') ? false : x < cx;
      if (flip !== o.flip) { o.flip = flip; o.el.classList.toggle('flip', flip); }
      if (behind !== o.behind) { o.behind = behind; o.el.classList.toggle('behind', behind); }
    }
    requestAnimationFrame(frame);
  }

  layout(); addEventListener('resize', layout);
  requestAnimationFrame(frame);
  setTimeout(() => document.body.classList.add('is-live'), reduced ? 0 : 500);

  /* ---------------- hover / focus: the pull ---------------- */
  orbits.forEach((o) => {
    // the pull moves the star a short fixed distance, and pointerleave only marks it as leaving,
    // so the star can't slide out from under the cursor and flicker between states
    o.el.addEventListener('pointerenter', () => { o.hover = true; o.leaving = false; });
    o.el.addEventListener('pointerleave', () => { o.leaving = true; });
    // focus pulls the star only when it comes from the keyboard; when a chapter closes, focus is handed
    // back to its star in code, and that must not leave the star 'hovered' (it would freeze every orbit)
    o.el.addEventListener('focus', () => { if (o.el.matches(':focus-visible')) { o.hover = true; o.leaving = false; } });
    o.el.addEventListener('blur', () => { o.hover = false; o.leaving = false; });
    o.el.addEventListener('click', () => fallInto(o.chapter, o));
  });
  horizon.addEventListener('pointerenter', () => { holeHoverTarget = 1; });
  horizon.addEventListener('pointerleave', () => { holeHoverTarget = 0; });
  horizon.addEventListener('focus', () => { if (horizon.matches(':focus-visible')) holeHoverTarget = 1; });
  horizon.addEventListener('blur', () => { holeHoverTarget = 0; });
  horizon.addEventListener('click', () => fallInto('contact', null));

  /* ---------------- chapters ---------------- */
  const chapters = Object.fromEntries($$('.chapter').map((c) => [c.id, c]));
  let returnFocus = null, busy = false;

  function fallInto(id, orbit) {
    if (busy || openId) return;
    busy = true; returnFocus = document.activeElement;
    orbits.forEach((o) => { o.hover = false; });
    const go = () => { flare = 1; warpTarget = 0; openChapter(id, true); busy = false; };
    warpTarget = 1;
    if (orbit && !reduced) orbit.anim = { t0: performance.now(), dur: 950, dir: 1, done: go };
    else setTimeout(go, reduced ? 0 : 450);
  }

  function openChapter(id, push) {
    const ch = chapters[id]; if (!ch) return;
    if (openId && openId !== id) { const cur = chapters[openId]; cur.style.transition = 'none'; cur.classList.remove('open'); void cur.offsetWidth; cur.style.transition = ''; }
    openId = id; openedAt = performance.now();
    document.body.classList.add('is-open');
    ch.classList.add('open'); ch.scrollTop = 0;
    if (push) history.pushState({ ch: id }, '', '#' + id);
    setTimeout(() => { const c = ch.querySelector('[data-close]'); if (c) c.focus({ preventScroll: true }); }, reduced ? 0 : 700);
  }

  function closeChapter(fromPop) {
    if (!openId) return;
    const id = openId, ch = chapters[id];
    ch.classList.remove('open'); openId = null;
    document.body.classList.remove('is-open');
    if (!fromPop && location.hash) history.pushState({}, '', location.pathname + location.search);
    const o = orbits.find((x) => x.chapter === id);
    if (o && !reduced) setTimeout(() => { o.anim = { t0: performance.now(), dur: 1100, dir: -1 }; flare = 0.6; }, 450);
    // back on the orbit, nothing should still be pulled or glowing from before
    orbits.forEach((x) => { x.hover = false; x.leaving = false; });
    holeHoverTarget = 0;
    if (returnFocus && returnFocus.focus) setTimeout(() => returnFocus.focus({ preventScroll: true }), 500);
  }

  $$('[data-close]').forEach((b) => b.addEventListener('click', () => closeChapter(false)));
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => { openChapter(b.dataset.go, false); history.replaceState({ ch: b.dataset.go }, '', '#' + b.dataset.go); }));
  $('#home').addEventListener('click', (e) => { e.preventDefault(); closeChapter(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChapter(false); });
  addEventListener('popstate', () => {
    const id = location.hash.slice(1);
    if (chapters[id]) openChapter(id, false); else closeChapter(true);
  });
  // deep link: /#builds opens that chapter directly
  const start = location.hash.slice(1);
  if (chapters[start]) setTimeout(() => openChapter(start, false), reduced ? 0 : 900);

  /* ---------------- arsenal: skills orbit a smaller black hole ---------------- */
  const sys = $('#skillSystem');
  if (sys) {
    const dims = ['44%', '57%', '70%', '83%', '97%'], times = ['60s', '85s', '115s', '150s', '190s'];
    $$('.kit').forEach((kit, ri) => {
      const names = kit.querySelector('[data-skills]').textContent.split(',').map((s) => s.trim()).filter(Boolean);
      const ring = document.createElement('div');
      ring.className = 'ring' + (ri % 2 === 1 ? ' rev' : '');
      ring.style.setProperty('--d', `calc(var(--size) * ${parseFloat(dims[ri]) / 100})`);
      ring.style.setProperty('--t', times[ri]);
      names.forEach((n, i) => {
        const sk = document.createElement('div'); sk.className = 'skill';
        sk.style.setProperty('--a', `${(360 / names.length) * i + ri * 17}deg`);
        sk.innerHTML = `<div class="skill-wrap"><span>${n}</span></div>`;
        ring.appendChild(sk);
      });
      sys.appendChild(ring);
      kit.addEventListener('pointerenter', () => ring.classList.add('hot'));
      kit.addEventListener('pointerleave', () => ring.classList.remove('hot'));
    });
  }

  /* ---------------- small things ---------------- */
  if (matchMedia('(hover: none)').matches) $('.hint').textContent = 'Tap a star to open its chapter, or tap the centre for the last one.';
  const words = ['retrieve', 'reason', 'rank', 'remember'], rot = $('#rotator'); let wi = 0;
  if (!reduced) setInterval(() => { rot.classList.add('fade'); setTimeout(() => { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove('fade'); }, 400); }, 2800);

  const mailBtn = $('#copyMail'), hint = $('#mailHint');
  mailBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mailBtn.dataset.mail); mailBtn.classList.add('copied'); hint.textContent = 'Copied. Talk soon.'; }
    catch (e) { location.href = 'mailto:' + mailBtn.dataset.mail; }
    setTimeout(() => { mailBtn.classList.remove('copied'); hint.textContent = 'Click to copy'; }, 2400);
  });
  $('#year').textContent = new Date().getFullYear();

  console.log('%c∞', 'font: 64px serif; color: #7cc7ff; text-shadow: 0 0 20px #7cc7ff');
  console.log('%cYou opened the console. That alone says something.\nSay hello: krishnakumarum7@gmail.com', 'font: 12px monospace; color: #a3abbf');
})();

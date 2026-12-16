import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Tilt from './components/Tilt.jsx';
import Skills from './components/Skills.jsx';
import DustName from './components/DustName.jsx';
import { useActiveSection, useTheme, prefersReducedMotion } from './hooks.js';
import { RESUME, EMAIL, links, glance, job, projects, education, certs, leadership } from './data.js';

const Background = lazy(() => import('./components/Background.jsx'));
const SECTIONS = ['experience', 'work', 'skills', 'education', 'contact'];
const NAV = [['experience', 'Experience'], ['work', 'Projects'], ['skills', 'Skills'], ['education', 'Education'], ['contact', 'Contact']];

/* Sections rise out of the page with a slight 3D tilt, once. */
const rise = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] },
};
const still = prefersReducedMotion();
const enter = still ? {} : rise;

function Block({ id, title, children, className = '' }) {
  return (
    <motion.section className={`block ${className}`} id={id} aria-labelledby={`${id}-t`} {...enter}>
      <h2 id={`${id}-t`}>{title}</h2>
      <div className="block-body">{children}</div>
    </motion.section>
  );
}

/* A small burst of sparks from a button. */
function useSparkBurst() {
  const [bursts, setBursts] = useState([]);
  const fire = (e) => {
    if (still) return;
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now();
    setBursts((b) => [...b, { id, x: r.left + r.width / 2, y: r.top + r.height / 2 }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 900);
  };
  const layer = (
    <div className="sparks" aria-hidden="true">
      {bursts.map((b) => (
        <span key={b.id} style={{ left: b.x, top: b.y }}>
          {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${(i / 14) * 360}deg`, '--d': `${40 + (i % 3) * 18}px` }} />)}
        </span>
      ))}
    </div>
  );
  return [fire, layer];
}

/* "Enter the orbit": dive into the dust disk behind the portrait, then hand over to the orbit site. */
const WARP_MS = 1350;
function enterOrbit(e) {
  if (still || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;   // new tab etc.: just follow the link
  e.preventDefault();
  if (document.body.classList.contains('warping')) return;
  const p = document.querySelector('.photo-ring')?.getBoundingClientRect();
  const onScreen = p && p.bottom > 0 && p.top < innerHeight;
  const x = onScreen ? p.left + p.width / 2 : innerWidth / 2, y = onScreen ? p.top + p.height / 2 : innerHeight / 2;
  const s = document.documentElement.style;
  s.setProperty('--wx', x + 'px'); s.setProperty('--wy', y + 'px');
  document.body.classList.add('warping');
  window.dispatchEvent(new Event('kk-warp'));
  setTimeout(() => location.assign('/orbit/'), WARP_MS);
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const active = useActiveSection(SECTIONS);
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState('');
  const [fire, sparks] = useSparkBurst();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    // coming back with the browser's Back button restores this page as it was mid-dive: undo that
    const back = (e) => { if (e.persisted) { document.body.classList.remove('warping'); window.dispatchEvent(new Event('kk-warp-reset')); } };
    window.addEventListener('pageshow', back);
    // fetch the orbit in the background so the hand-over is instant
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
    idle(() => ['/orbit/'].forEach((href) => {
      const l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; document.head.appendChild(l);
    }));
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const copyMail = async (e) => {
    fire(e);
    try { await navigator.clipboard.writeText(EMAIL); setCopied('Copied to clipboard'); }
    catch { window.location.href = `mailto:${EMAIL}`; }
    setTimeout(() => setCopied(''), 2400);
  };

  return (
    <>
      <Suspense fallback={null}><Background theme={theme} /></Suspense>
      <div className="warp-veil" aria-hidden="true" />
      <a className="skip" href="#main">Skip to content</a>

      <header className={`top ${scrolled ? 'scrolled' : ''}`}>
        <a className="brand" href="#main">Krishna Kumar</a>
        <nav className="nav" aria-label="Sections">
          {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>{label}</a>)}
        </nav>
        <div className="top-actions">
          <button className="theme" type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark'
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7Z" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>}
          </button>
          <a className="btn btn-small" href={RESUME} download>Résumé</a>
        </div>
      </header>

      <main id="main">
        {/* ============ intro ============ */}
        <section className="hero" aria-labelledby="name">
          <div className="hero-copy">
            <DustName text="Krishna Kumar" className="name" />
            <motion.div className="hero-rest" initial={still ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.9 }}>
              <p className="role">AI engineer in Hyderabad</p>
              <p className="summary">I build production LLM systems: retrieval-augmented assistants, relevance scoring and LLM-powered product features, plus the services, interfaces and infrastructure they run on. During my B.Tech I built deep learning models for lung CT scans and image generation, and a published IoT air-quality monitor. I care about grounded answers, honest evaluation and models that know when not to answer.</p>
              <p className="now"><span className="dot" aria-hidden="true" />AI Engineer at ClearFocus Consulting Services, since October 2026</p>
              <div className="cta">
                <a className="btn" href={RESUME} download>Download résumé</a>
                <a className="btn btn-ghost" href={`mailto:${EMAIL}`}>Email me</a>
                <a className="text-link" href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a>
                <a className="text-link" href={links.github} target="_blank" rel="noopener">GitHub</a>
              </div>
            </motion.div>
          </div>

          <motion.figure className="hero-portrait" initial={still ? false : { opacity: 0, scale: 0.9, rotateY: -25 }} animate={{ opacity: 1, scale: 1, rotateY: 0 }} transition={{ delay: 0.35, duration: 1.2, ease: [0.2, 0.7, 0.2, 1] }}>
            <Tilt className="portrait-3d" max={6} glare={false}>
              <svg className="orbit orbit-back" viewBox="0 0 400 400" aria-hidden="true"><path d="M8 214 A192 62 -9 0 1 392 186" /></svg>
              <div className="photo-ring">
                <picture>
                  <source srcSet="/assets/img/pro-top.webp" type="image/webp" />
                  <img src="/assets/img/pro-top.jpg" alt="Krishna Kumar in a white shirt" width="900" height="900" />
                </picture>
              </div>
              <svg className="orbit orbit-front" viewBox="0 0 400 400" aria-hidden="true">
                <path d="M392 186 A192 62 -9 0 1 8 214" />
                <circle className="moon" r="4.5"><animateMotion dur="14s" repeatCount="indefinite" path="M392 186 A192 62 -9 0 1 8 214" /></circle>
              </svg>
            </Tilt>
            <figcaption className="invite">
              <span>Got a minute? Meet the curious, creative side.</span>
              <a href="/orbit/" onClick={enterOrbit}>Enter the orbit</a>
            </figcaption>
          </motion.figure>

          <motion.dl className="glance" aria-label="At a glance" initial={still ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.9 }}>
            {glance.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </motion.dl>
        </section>

        {/* ============ experience ============ */}
        <Block id="experience" title="Experience">
          <Tilt as="article" className="job panel" max={1.5}>
            <header className="job-head">
              <h3>{job.title}</h3>
              <p className="job-org">{job.org}</p>
              <p className="date">{job.dates}</p>
            </header>
            <p className="job-intro">Building the intelligence layer of <a href={links.worksettle} target="_blank" rel="noopener">Worksettle</a>, a recruitment and relocation platform that spans a web app, a mobile app and an admin console.</p>
            <ul className="points">
              {job.points.map(([b, t]) => <li key={b}><b>{b}</b> {t}</li>)}
            </ul>
            <p className="tags">{job.tags}</p>
          </Tilt>
        </Block>

        {/* ============ projects ============ */}
        <Block id="work" title="Projects">
          <ul className="projects">
            {projects.map((p, i) => (
              <motion.li key={p.title} {...(still ? {} : { initial: { opacity: 0, y: 12 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { delay: (i % 2) * 0.08, duration: 0.6 } })}>
                <Tilt className="project panel" max={4}>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <p className="tags">
                    <span>{p.tags}</span>
                    {p.badge && <span className="badge">{p.badge}</span>}
                    {p.href && <a href={p.href} target="_blank" rel="noopener">Source code</a>}
                  </p>
                </Tilt>
              </motion.li>
            ))}
          </ul>
        </Block>

        {/* ============ skills ============ */}
        <Block id="skills" title="Skills" className="block-wide">
          <Skills theme={theme} />
        </Block>

        {/* ============ education ============ */}
        <Block id="education" title="Education">
          <div className="edu">
            <div>
              <ul className="timeline">
                {education.map((e) => <li key={e.title}><p className="date">{e.dates}</p><h3>{e.title}</h3><p>{e.place}</p></li>)}
              </ul>
              <h3 className="sub">Publication</h3>
              <p className="cred"><i>IoT-Based Air Pollution Monitoring System</i>, International Journal of Novel Research and Development (IJNRD). Design, implementation and performance evaluation of a real-time air-quality monitor: a NodeMCU ESP8266 with DHT11 and MQ-135 sensors streaming to ThingSpeak and Blynk, with Random Forest models predicting heat index, temperature and humidity. <a className="inline" href={links.paper} target="_blank" rel="noopener">Read the paper</a></p>
              <h3 className="sub">Certifications</h3>
              <ul className="creds">{certs.map((c) => <li key={c}>{c}</li>)}</ul>
              <h3 className="sub">Leadership</h3>
              <div className="lead">
                <p className="lead-role">{leadership.role}</p>
                <p>{leadership.text}</p>
              </div>
            </div>
            <Tilt as="figure" className="framed" max={5}>
              <picture>
                <source srcSet="/assets/img/pro-grad.webp" type="image/webp" />
                <img src="/assets/img/pro-grad.jpg" alt="Krishna Kumar at graduation" loading="lazy" width="450" height="600" />
              </picture>
              <figcaption>Graduation, Class of 2026</figcaption>
            </Tilt>
          </div>
        </Block>

        {/* ============ contact ============ */}
        <Block id="contact" title="Contact" className="contact">
          <p className="contact-lede">I'm open to AI and ML engineering roles and collaborations. Email is the fastest way to reach me.</p>
          <div className="mail-row">
            <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button className="btn btn-ghost btn-small" type="button" onClick={copyMail}>Copy email</button>
            <span className="copied" role="status" aria-live="polite">{copied}</span>
          </div>
          <ul className="links">
            <li><a href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
            <li><a href={links.github} target="_blank" rel="noopener">GitHub</a></li>
            <li><a href={links.instagram} target="_blank" rel="noopener">Instagram</a></li>
            <li><a href={RESUME} download>Résumé (PDF)</a></li>
          </ul>
        </Block>
      </main>

      <footer className="foot">
        <p className="verse" title="Antaḥ asti prārambhaḥ: the end is the beginning. (Sanskrit)"><span lang="sa">अन्तः अस्ति प्रारम्भः</span></p>
        <p>© {new Date().getFullYear()} Krishna Kumar. Prefer the scenic route? <a href="/orbit/" onClick={enterOrbit}>Enter the orbit</a>.</p>
      </footer>
      {sparks}
    </>
  );
}

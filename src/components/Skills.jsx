import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { skillGroups } from '../data.js';

const SkillReactor = lazy(() => import('./SkillReactor.jsx'));

export default function Skills({ theme }) {
  const [active, setActive] = useState(0);
  const stage = useRef(null);
  const near = useInView(stage, { once: true, margin: '300px' });   // load the 3D scene only when it's close
  const seen = useInView(stage, { amount: 0.45 });                   // the reactor is properly on screen
  const [burst, setBurst] = useState(0);
  const group = skillGroups[active];

  // a burst each time the section comes into view, and each time a category is chosen
  useEffect(() => { if (seen) setBurst((b) => b + 1); }, [seen]);
  const choose = (i) => { setActive(i); setBurst((b) => b + 1); };

  const onKey = (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + skillGroups.length) % skillGroups.length;
    choose(next);
    document.getElementById(`tab-${skillGroups[next].id}`)?.focus();
  };

  return (
    <div className="skills-wrap" style={{ '--c': group.color }}>
      <div className="reactor-stage" ref={stage}>
        {near && (
          <Suspense fallback={<div className="reactor-canvas" />}>
            <SkillReactor group={group} theme={theme} burst={burst} />
          </Suspense>
        )}
        <p className="reactor-hint" aria-hidden="true">Try to touch one.</p>
      </div>

      <div className="skill-panel">
        <div className="tabs" role="tablist" aria-label="Skill categories" aria-orientation="vertical" onKeyDown={onKey}>
          {skillGroups.map((g, i) => (
            <button
              key={g.id}
              id={`tab-${g.id}`}
              role="tab"
              aria-selected={i === active}
              aria-controls="skill-list"
              tabIndex={i === active ? 0 : -1}
              className="tab"
              style={{ '--tc': g.color }}
              onClick={() => i !== active && choose(i)}
            >
              <span className="tab-dot" aria-hidden="true" />
              <span className="tab-name">{g.name}</span>
              <span className="tab-count">{g.skills.length}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={group.id}
            id="skill-list"
            role="tabpanel"
            aria-labelledby={`tab-${group.id}`}
            className="skill-list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
          >
            <p className="skill-note">{group.note}</p>
            <ul>
              {group.skills.map((s, i) => (
                <motion.li key={s} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 + i * 0.03 }}>
                  {s}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

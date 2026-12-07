'use client';

import { LazyMotion, m, useReducedMotion } from 'framer-motion';

const loadFeatures = () => import('./motion-features').then((r) => r.default);

// Scroll-reveal wrappers. LazyMotion + `m` keeps Framer Motion's initial bundle tiny;
// the animation features are fetched asynchronously after the page is interactive.
export function MotionProvider({ children }) {
  return <LazyMotion features={loadFeatures} strict>{children}</LazyMotion>;
}

export function Reveal({ children, delay = 0, y = 24, className = '', as = 'div' }) {
  const reduce = useReducedMotion();
  const Comp = m[as] || m.div;
  return (
    <Comp className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.21, 0.8, 0.27, 1] }}>
      {children}
    </Comp>
  );
}

export function Stagger({ children, className = '', gap = 0.08 }) {
  return (
    <m.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}>
      {children}
    </m.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  const reduce = useReducedMotion();
  return (
    <m.div className={className} variants={reduce ? {} : { hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.21, 0.8, 0.27, 1] } } }}>
      {children}
    </m.div>
  );
}

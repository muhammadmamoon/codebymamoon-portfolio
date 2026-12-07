'use client';

// Card whose border/background glow follows the pointer (CSS variables, no re-render).
export default function Spotlight({ children, className = '', accent, accentSoft, as: Tag = 'div', ...rest }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  return (
    <Tag onPointerMove={onMove} className={`spotlight ${className}`} style={{ ...(accent ? { '--accent': accent } : {}), ...(accentSoft ? { '--accent-soft': accentSoft } : {}) }} {...rest}>
      {children}
    </Tag>
  );
}

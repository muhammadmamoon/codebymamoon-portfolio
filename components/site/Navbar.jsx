'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import CalendlyButton from './CalendlyButton';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -80 });
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
  return true;
}

export default function Navbar({ brand = 'CodeByMamoon' }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (pathname !== '/') return undefined;
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id === 'top' ? '' : e.target.id);
    }, { rootMargin: '-45% 0px -50% 0px' });
    for (const id of ['top', ...LINKS.map((l) => l.id)]) { const el = document.getElementById(id); if (el) obs.observe(el); }
    return () => obs.disconnect();
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (window.__lenis) { if (open) window.__lenis.stop(); else window.__lenis.start(); }
  }, [open]);

  const go = (e, id) => {
    setOpen(false);
    if (pathname === '/' && scrollToId(id)) e.preventDefault();
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'py-2' : 'py-4'}`}>
      <div className="container-x">
        <nav className={`flex items-center gap-3 rounded-full px-3 py-2 transition-all duration-300 sm:px-4 ${scrolled ? 'glass shadow-card' : 'border border-transparent'}`} aria-label="Main">
          <Link href="/" className="group flex items-center gap-2 pl-1 font-display text-lg font-bold tracking-tight" aria-label={`${brand} home`}>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 via-aqua-500 to-flare-500 text-[13px] font-black text-white shadow-glow transition group-hover:rotate-6">{'</>'}</span>
            <span>Code<span className="gradient-text">By</span>Mamoon</span>
          </Link>
          <ul className="ml-auto hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a href={`/#${l.id}`} onClick={(e) => go(e, l.id)}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition ${active === l.id ? 'text-[var(--fg)]' : 'text-muted hover:text-[var(--fg)]'}`}>
                  {active === l.id && <span className="absolute inset-0 -z-10 rounded-full bg-black/5 dark:bg-white/10" />}
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/blog" prefetch className={`relative rounded-full px-4 py-2 text-sm font-medium transition ${pathname.startsWith('/blog') ? 'text-[var(--fg)]' : 'text-muted hover:text-[var(--fg)]'}`}>
                {pathname.startsWith('/blog') && <span className="absolute inset-0 -z-10 rounded-full bg-black/5 dark:bg-white/10" />}
                Blog
              </Link>
            </li>
          </ul>
          <div className="ml-auto flex items-center gap-2 md:ml-2">
            <ThemeToggle />
            <CalendlyButton className="btn-primary hidden sm:inline-flex">Book a Call</CalendlyButton>
            <button type="button" onClick={() => setOpen((o) => !o)} className="grid h-10 w-10 place-items-center rounded-full border border-line md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>
      {open && (
        <div className="container-x mt-2 md:hidden">
          <div className="glass rounded-3xl p-3 shadow-card">
            {LINKS.map((l) => (
              <a key={l.id} href={`/#${l.id}`} onClick={(e) => go(e, l.id)} className="block rounded-2xl px-4 py-3 text-base font-semibold hover:bg-black/5 dark:hover:bg-white/10">{l.label}</a>
            ))}
            <Link href="/blog" onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-base font-semibold hover:bg-black/5 dark:hover:bg-white/10">Blog</Link>
            <CalendlyButton className="btn-primary mt-2 w-full" magnetic={false} onOpen={() => setOpen(false)}>Book a Call / Meeting</CalendlyButton>
          </div>
        </div>
      )}
    </header>
  );
}

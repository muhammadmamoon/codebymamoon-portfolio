'use client';

import { useState } from 'react';
import { CalendarDays, LoaderCircle } from 'lucide-react';
import { openCalendly, preloadCalendly } from '@/lib/calendly';
import { CALENDLY_URL } from '@/lib/site-config';

// "Book a Call" button: opens the Calendly popup (URL from NEXT_PUBLIC_CALENDLY_URL).
// Without a Calendly URL it scrolls to the contact form instead, so it never breaks.
export default function CalendlyButton({ children = 'Book a Call', className = 'btn-primary', icon = true, magnetic = true, onOpen, ...rest }) {
  const [busy, setBusy] = useState(false);
  const click = async (e) => {
    e.preventDefault();
    onOpen?.();
    setBusy(true);
    const opened = await openCalendly();
    setBusy(false);
    if (!opened) {
      const el = document.getElementById('contact');
      if (el) { if (window.__lenis) window.__lenis.scrollTo(el, { offset: -80 }); else el.scrollIntoView({ behavior: 'smooth' }); } else window.location.href = '/#contact';
    }
  };
  return (
    <a href={CALENDLY_URL || '/#contact'} onClick={click} onPointerEnter={preloadCalendly} onFocus={preloadCalendly} {...(magnetic ? { 'data-magnetic': true } : {})}
      target={CALENDLY_URL ? '_blank' : undefined} rel={CALENDLY_URL ? 'noopener noreferrer' : undefined} className={className} {...rest}>
      {icon && (busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />)}
      {children}
    </a>
  );
}

'use client';

import { CALENDLY_URL } from './site-config';

// Loads Calendly's popup widget on demand (nothing is downloaded until a visitor
// hovers or clicks a "Book a Call" button), then opens the scheduling popup.
let loading = null;
export function preloadCalendly() {
  if (!CALENDLY_URL || typeof window === 'undefined') return Promise.resolve(false);
  if (window.Calendly) return Promise.resolve(true);
  if (loading) return loading;
  loading = new Promise((resolve) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://assets.calendly.com/assets/external/widget.css';
    document.head.appendChild(css);
    const s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    const timer = setTimeout(() => resolve(false), 8000);
    s.onload = () => { clearTimeout(timer); resolve(Boolean(window.Calendly)); };
    s.onerror = () => { clearTimeout(timer); loading = null; resolve(false); };
    document.head.appendChild(s);
  });
  return loading;
}

function themedUrl() {
  const u = new URL(CALENDLY_URL);
  const dark = document.documentElement.classList.contains('dark');
  u.searchParams.set('hide_gdpr_banner', '1');
  u.searchParams.set('primary_color', '6d52ff');
  if (dark) { u.searchParams.set('background_color', '0d1024'); u.searchParams.set('text_color', 'eef0fb'); }
  return u.toString();
}

// Returns false when no Calendly URL is configured (caller falls back to the contact form).
export async function openCalendly() {
  if (!CALENDLY_URL) return false;
  const ready = await preloadCalendly();
  if (ready && window.Calendly) {
    window.Calendly.initPopupWidget({ url: themedUrl() });
  } else {
    window.open(CALENDLY_URL, '_blank', 'noopener,noreferrer'); // script blocked (ad-blocker/offline): open the page instead
  }
  return true;
}

'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { MessageCircle, Phone, MessagesSquare, X } from 'lucide-react';
import { whatsappLink } from '@/lib/site-config';

// The chat window is only downloaded when a visitor hovers or opens it.
const loadChat = () => import('./FaqChat');
const FaqChat = dynamic(loadChat, { ssr: false });

// Bottom-right stack: WhatsApp button above the FAQ chat button. They never overlap:
// both live in one flex column, and on phones the WhatsApp button hides while the
// chat is open (the chat has its own WhatsApp link).
export default function FloatingActions({ faqs }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('cbm-chat-seen') === '1'; } catch { /* private mode */ }
    if (seen) return undefined;
    const t = setTimeout(() => setNudge(true), 9000);
    return () => clearTimeout(t);
  }, []);

  const toggle = () => {
    setMounted(true);
    setNudge(false);
    try { sessionStorage.setItem('cbm-chat-seen', '1'); } catch { /* ignore */ }
    setOpen((o) => !o);
  };

  return (
    <>
      {mounted && <FaqChat open={open} onClose={() => setOpen(false)} faqs={faqs} />}
      <div className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-[80] flex flex-col items-end gap-3 sm:right-6">
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
          className={`group relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,.7)] transition duration-300 hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50 ${open ? 'max-sm:pointer-events-none max-sm:scale-75 max-sm:opacity-0' : ''}`}>
          <span className="relative">
            <MessageCircle className="h-7 w-7" strokeWidth={2} />
            <Phone className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 fill-current" strokeWidth={0} />
          </span>
          <span role="tooltip" className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100">
            Chat on WhatsApp
          </span>
        </a>
        <div className="relative">
          {nudge && !open && (
            <button type="button" onClick={toggle} className="absolute bottom-0 right-[calc(100%+12px)] w-56 animate-fade-up rounded-2xl rounded-br-md border border-line bg-[var(--bg-soft)] px-4 py-3 text-left text-sm shadow-card">
              <span className="font-semibold">Have a question? 👋</span><br /><span className="text-muted">Get instant answers about services, pricing and timelines.</span>
            </button>
          )}
          <button type="button" onClick={toggle} onPointerEnter={loadChat} onFocus={loadChat} aria-label={open ? 'Close FAQ chat' : 'Open FAQ chat'} aria-expanded={open} aria-controls="faq-chat"
            className="group relative grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-600 via-brand-500 to-aqua-500 text-white shadow-glow transition duration-300 hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/50">
            {open ? <X className="h-6 w-6" /> : <MessagesSquare className="h-6 w-6" />}
            {!open && <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg)] bg-emerald-400" aria-hidden="true" />}
            {!open && !nudge && (
              <span role="tooltip" className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                Quick answers (FAQ)
              </span>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

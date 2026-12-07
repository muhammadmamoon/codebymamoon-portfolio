'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Bot, MessageCircle, CalendarDays, Mail, RotateCcw } from 'lucide-react';
import { matchFaq, chipLabel, SMALL_TALK } from '@/lib/faq-match';
import { whatsappLink, WHATSAPP_DISPLAY, CALENDLY_URL } from '@/lib/site-config';
import { openCalendly } from '@/lib/calendly';

const KEY = 'cbm-faq-chat-v1';
const greeting = { from: 'bot', text: "Hi! 👋 I'm Mamoon's assistant. Choose a topic below or type your question — I reply instantly." };
const FALLBACK = `I don't have a ready answer for that one. Mamoon can help you personally — message him on WhatsApp (${WHATSAPP_DISPLAY})${CALENDLY_URL ? ' or book a free call' : ' or use the contact form'}.`;

export default function FaqChat({ open, onClose, faqs = [] }) {
  const [messages, setMessages] = useState(() => {
    try { const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (Array.isArray(saved) && saved.length) return saved; } catch { /* ignore */ }
    return [greeting];
  });
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const list = useRef(null);
  const input = useRef(null);
  const panel = useRef(null);

  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-40))); } catch { /* ignore */ } }, [messages]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [messages, typing]);
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => { if (window.matchMedia('(pointer: fine)').matches) input.current?.focus(); }, 120);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  const reply = (msg) => {
    setTyping(true);
    setTimeout(() => { setTyping(false); setMessages((m) => [...m, msg]); }, 450 + Math.min(700, (msg.text || '').length * 3));
  };

  const ask = (question, faq) => {
    if (typing) return;
    setMessages((m) => [...m, { from: 'user', text: question }]);
    if (faq) return reply({ from: 'bot', text: faq.answer, contact: /contact|book|call/i.test(faq.question) });
    const small = SMALL_TALK.find((s) => s.re.test(question.toLowerCase().trim()));
    if (small) return reply({ from: 'bot', text: small.reply, chips: true });
    const { best, alternatives } = matchFaq(question, faqs);
    if (best) return reply({ from: 'bot', text: best.answer, related: alternatives.map((a) => a.id ?? a.question), contact: /contact|book|call/i.test(best.question) });
    reply({ from: 'bot', text: FALLBACK, contact: true, related: alternatives.map((a) => a.id ?? a.question) });
  };

  const submit = (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    setText('');
    ask(q.slice(0, 300));
  };

  const faqBy = (ref) => faqs.find((f) => (f.id ?? f.question) === ref);
  const reset = () => setMessages([greeting]);

  return (
    <div id="faq-chat" ref={panel} role="dialog" aria-modal="false" aria-label="FAQ chat" data-lenis-prevent hidden={!open}
      className="fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[85] flex max-h-[min(620px,calc(100dvh-8rem))] flex-col overflow-hidden rounded-3xl border border-line bg-[var(--bg-soft)] shadow-2xl animate-fade-up sm:inset-x-auto sm:bottom-5 sm:right-[6.5rem] sm:w-[380px] sm:max-h-[min(620px,calc(100dvh-3rem))]">
      <div className="flex items-center gap-3 bg-gradient-to-r from-brand-600 via-brand-500 to-aqua-500 px-4 py-3.5 text-white">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20"><Bot className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold leading-tight">Ask CodeByMamoon</p>
          <p className="flex items-center gap-1.5 text-xs text-white/85"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Instant answers · usually replies on WhatsApp within hours</p>
        </div>
        <button type="button" onClick={reset} className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white" aria-label="Restart chat" title="Restart"><RotateCcw className="h-4 w-4" /></button>
      </div>

      <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={m.from === 'user' ? 'flex justify-end' : ''}>
            <div className={m.from === 'user'
              ? 'max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-r from-brand-600 to-brand-500 px-3.5 py-2 text-sm text-white'
              : 'max-w-[92%] whitespace-pre-line rounded-2xl rounded-bl-md border border-line bg-[var(--bg)] px-3.5 py-2.5 text-sm leading-relaxed'}>
              {m.text}
            </div>
            {m.from === 'bot' && m.contact && <ContactActions />}
            {m.from === 'bot' && m.related?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="w-full text-[11px] text-muted">Related:</span>
                {m.related.map(faqBy).filter(Boolean).map((f) => <Chip key={f.question} onClick={() => ask(f.question, f)}>{chipLabel(f.question)}</Chip>)}
              </div>
            )}
            {m.from === 'bot' && (i === 0 || m.chips) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {faqs.slice(0, 6).map((f) => <Chip key={f.question} onClick={() => ask(f.question, f)}>{chipLabel(f.question)}</Chip>)}
              </div>
            )}
          </div>
        ))}
        {typing && (
          <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-[var(--bg)] px-4 py-3" aria-label="Typing">
            {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-400" style={{ animationDelay: `${d * 120}ms` }} />)}
          </div>
        )}
      </div>

      {messages.length > 2 && (
        <div className="flex gap-1.5 overflow-x-auto border-t border-line px-3 py-2 [scrollbar-width:none]">
          {faqs.slice(0, 6).map((f) => <Chip key={f.question} onClick={() => ask(f.question, f)} small>{chipLabel(f.question)}</Chip>)}
        </div>
      )}
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
        <label htmlFor="faq-input" className="sr-only">Type your question</label>
        <input id="faq-input" ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} autoComplete="off" placeholder="Type a question, e.g. pricing…"
          className="h-11 flex-1 rounded-full border border-line bg-transparent px-4 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/15" />
        <button type="submit" disabled={!text.trim() || typing} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-aqua-500 text-white transition disabled:opacity-40" aria-label="Send"><Send className="h-4 w-4" /></button>
      </form>
    </div>
  );
}

function Chip({ children, onClick, small }) {
  return (
    <button type="button" onClick={onClick} className={`shrink-0 rounded-full border border-brand-400/40 bg-brand-500/10 font-medium text-[var(--fg)] transition hover:border-brand-400 hover:bg-brand-500/20 ${small ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'}`}>
      {children}
    </button>
  );
}

function ContactActions() {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105">
        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp {WHATSAPP_DISPLAY}
      </a>
      {CALENDLY_URL ? (
        <button type="button" onClick={() => openCalendly()} className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand-600 to-aqua-500 px-3 py-1.5 text-xs font-semibold text-white">
          <CalendarDays className="h-3.5 w-3.5" /> Book a call
        </button>
      ) : null}
      <a href="/#contact" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold"><Mail className="h-3.5 w-3.5" /> Contact form</a>
    </div>
  );
}

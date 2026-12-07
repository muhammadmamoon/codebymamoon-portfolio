import { Mail, MessageCircle, Clock, MapPin, CalendarDays } from 'lucide-react';
import CalendlyButton from '@/components/site/CalendlyButton';
import { whatsappLink, WHATSAPP_DISPLAY } from '@/lib/site-config';
import { Reveal } from '@/components/site/Reveal';
import ContactForm from '@/components/site/ContactForm';

export default function Contact({ profile, services }) {
  const wa = whatsappLink();
  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32">
      <div className="aurora pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="container-x grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 className="section-title mt-5">Let&apos;s build something <span className="gradient-text">remarkable.</span></h2>
          <p className="mt-5 text-lg text-muted">Tell me about your project, process or ERP challenge. You will get a clear plan, timeline and quote — no obligation.</p>
          <ul className="mt-10 space-y-4">
            {profile.email && (
              <li><a href={`mailto:${profile.email}`} data-magnetic className="glass flex items-center gap-4 rounded-2xl p-4 transition hover:border-brand-400/60">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-aqua-500 text-white"><Mail className="h-5 w-5" /></span>
                <span><span className="block text-xs text-muted">Email</span><span className="font-semibold">{profile.email}</span></span>
              </a></li>
            )}
            {wa && (
              <li><a href={wa} target="_blank" rel="noopener noreferrer" data-magnetic className="glass flex items-center gap-4 rounded-2xl p-4 transition hover:border-emerald-400/60">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-aqua-500 text-white"><MessageCircle className="h-5 w-5" /></span>
                <span><span className="block text-xs text-muted">WhatsApp</span><span className="font-semibold">{WHATSAPP_DISPLAY}</span></span>
              </a></li>
            )}
            <li>
              <CalendlyButton icon={false} className="glass flex w-full items-center gap-4 rounded-2xl p-4 text-left transition hover:border-aqua-400/60">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-aqua-400 to-brand-600 text-white"><CalendarDays className="h-5 w-5" /></span>
                <span><span className="block text-xs text-muted">Prefer a call?</span><span className="font-semibold">Book a free 30-min meeting</span></span>
              </CalendlyButton>
            </li>
            <li className="flex items-center gap-4 px-4 text-sm text-muted"><Clock className="h-4 w-4" /> Replies within one business day</li>
            {profile.location && <li className="flex items-center gap-4 px-4 text-sm text-muted"><MapPin className="h-4 w-4" /> {profile.location}</li>}
          </ul>
        </Reveal>
        <Reveal delay={0.1}><ContactForm services={services} /></Reveal>
      </div>
    </section>
  );
}

import { Check, ArrowUpRight } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '@/components/site/Reveal';
import Spotlight from '@/components/site/Spotlight';
import { ServiceIcon, ACCENTS } from '@/components/icons';
import CalendlyButton from '@/components/site/CalendlyButton';

export default function Services({ services }) {
  return (
    <section id="services" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-gradient-to-b from-transparent via-brand-500/[0.04] to-transparent" />
      <div className="container-x">
        <Reveal className="max-w-3xl">
          <p className="eyebrow">Services</p>
          <h2 className="section-title mt-5">Enterprise know-how, <span className="gradient-text">agency-grade delivery.</span></h2>
          <p className="mt-5 text-lg text-muted">From automating a single workflow to connecting your ERP with the rest of your business — each engagement is scoped, fixed and delivered with documentation.</p>
        </Reveal>
        <Stagger className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const a = ACCENTS[s.accent] || ACCENTS.violet;
            return (
              <StaggerItem key={s.slug}>
                <Spotlight accent={a.ring} accentSoft={a.soft} className="group flex h-full flex-col rounded-3xl border border-line bg-[var(--bg-soft)] p-7 shadow-card transition duration-300 hover:-translate-y-1">
                  <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${a.icon} text-white shadow-lg transition duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                    <ServiceIcon name={s.icon} className="h-7 w-7" />
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold leading-snug">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{s.summary}</p>
                  <ul className="mt-5 space-y-2.5">
                    {(s.features || []).map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" />{f}</li>
                    ))}
                  </ul>
                  {(s.pricing || s.engagement) && (
                    <div className="mt-auto pt-6">
                      <div className="rounded-2xl border border-line p-4">
                        {s.pricing && <p className="font-display text-lg font-bold">{s.pricing}</p>}
                        {s.engagement && <p className="mt-0.5 text-xs text-muted">{s.engagement}</p>}
                      </div>
                    </div>
                  )}
                  <a href="#contact" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-400 transition group-hover:gap-2">Discuss this service <ArrowUpRight className="h-4 w-4" /></a>
                </Spotlight>
              </StaggerItem>
            );
          })}
          {services.length % 3 !== 0 && (
            <StaggerItem className={services.length % 3 === 1 ? 'lg:col-span-2' : ''}>
              <div className="relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-aqua-500 p-8 text-white shadow-glow">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Not sure what you need?</p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-3xl">Book a free 30-minute consultation.</h3>
                <p className="mt-3 max-w-md text-sm text-white/85">Share your process or ERP challenge and get a practical plan — automation, integration or a custom build.</p>
                <CalendlyButton className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-white/90">Book a free call</CalendlyButton>
              </div>
            </StaggerItem>
          )}
        </Stagger>
      </div>
    </section>
  );
}

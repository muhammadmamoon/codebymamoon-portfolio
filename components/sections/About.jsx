import { Download, Mail, ArrowUpRight } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '@/components/site/Reveal';

export default function About({ profile }) {
  const groups = (profile.techStack || []).reduce((acc, t) => ({ ...acc, [t.group]: [...(acc[t.group] || []), t.name] }), {});
  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <p className="eyebrow">About me</p>
          <h2 className="section-title mt-5">ERP depth meets <span className="gradient-text">modern engineering.</span></h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
            {(profile.bio || '').split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" data-magnetic className="btn-primary"><Download className="h-4 w-4" /> Download CV</a>}
            {profile.email && <a href={`mailto:${profile.email}`} data-magnetic className="btn-ghost"><Mail className="h-4 w-4" /> {profile.email}</a>}
            {!profile.resumeUrl && <a href="#contact" className="btn-ghost">Let&apos;s talk <ArrowUpRight className="h-4 w-4" /></a>}
          </div>
        </Reveal>
        <div>
          <Reveal delay={0.1}><h3 className="mb-6 font-display text-xl font-bold">Core tech stack</h3></Reveal>
          <div className="space-y-6">
            {Object.entries(groups).map(([group, items]) => (
              <div key={group}>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-muted">{group}</p>
                <Stagger className="flex flex-wrap gap-2.5" gap={0.05}>
                  {items.map((name) => (
                    <StaggerItem key={name}>
                      <span data-magnetic className="glass inline-flex cursor-default items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-brand-400/60 hover:shadow-glow">
                        <span className="h-2 w-2 rounded-full bg-gradient-to-br from-brand-400 to-aqua-400" />{name}
                      </span>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

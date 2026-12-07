import Image from 'next/image';
import { ArrowDown, MapPin } from 'lucide-react';
import CalendlyButton from '@/components/site/CalendlyButton';
import TypingRoles from '@/components/site/TypingRoles';
import CountUp from '@/components/site/CountUp';
import { SOCIALS } from '@/components/icons';

const FLOATING = ['Next.js', 'n8n', 'SAP B1', 'HANA', 'Crystal Reports', 'MongoDB'];

export default function Hero({ profile }) {
  const socials = SOCIALS.filter((s) => profile.socials?.[s.key]);
  const initials = (profile.name || 'M').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-32 sm:pt-40">
      <div className="aurora pointer-events-none absolute inset-0 -z-10" />
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          {profile.availability && (
            <p className="eyebrow animate-fade-up">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
              {profile.availability}
            </p>
          )}
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.2rem]">
            {profile.headline}
          </h1>
          {/* Fixed-height, single-line role so the typing effect never shifts the layout (CLS 0). */}
          <p className="mt-5 animate-fade-up text-xl font-semibold [animation-delay:160ms] sm:text-2xl">
            <span className="text-muted">I&apos;m {profile.name} — </span>
            <span className="block h-[1.5em] overflow-hidden whitespace-nowrap sm:inline"><TypingRoles roles={profile.roles} /></span>
          </p>
          <p className="mt-5 max-w-xl animate-fade-up text-base leading-relaxed text-muted [animation-delay:240ms] sm:text-lg">{profile.tagline}</p>
          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:320ms]">
            <CalendlyButton className="btn-primary px-6 py-3 text-base">Book a Call</CalendlyButton>
            <a href="#projects" data-magnetic className="btn-ghost px-6 py-3 text-base">View my work <ArrowDown className="h-4 w-4" /></a>
          </div>
          {(socials.length > 0 || profile.location) && (
            <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-2 [animation-delay:400ms]">
              {socials.map(({ key, label, Icon }) => (
                <a key={key} href={profile.socials[key]} target="_blank" rel="noopener noreferrer me" aria-label={label} title={label} data-magnetic
                  className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm font-medium text-muted transition hover:border-brand-400 hover:text-[var(--fg)]">
                  <Icon className="h-4 w-4" /> {label}
                </a>
              ))}
              {profile.location && <span className="inline-flex items-center gap-1.5 px-2 text-sm text-muted"><MapPin className="h-4 w-4" />{profile.location}</span>}
            </div>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[420px] animate-fade-up [animation-delay:200ms]">
          <div className="absolute inset-[-8%] animate-spin-slow rounded-full border border-dashed border-brand-400/30" />
          <div className="absolute inset-[-18%] animate-spin-slow rounded-full border border-aqua-400/15 [animation-direction:reverse] [animation-duration:28s]" />
          <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-600 via-aqua-500 to-flare-500 p-[3px] shadow-glow">
            <div className="relative h-full w-full overflow-hidden rounded-[2.35rem] bg-ink-900">
              {profile.avatarUrl ? (
                <Image src={profile.avatarUrl} alt={`${profile.name} — portrait`} fill priority fetchPriority="high" sizes="(max-width: 1024px) 80vw, 420px" className="object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center bg-gradient-to-br from-ink-800 to-ink-950 font-display text-8xl font-bold text-white/90">{initials}</div>
              )}
            </div>
          </div>
          {FLOATING.map((t, i) => (
            <span key={t} aria-hidden="true"
              className="glass absolute hidden animate-float rounded-full px-3 py-1.5 text-xs font-semibold shadow-card sm:block"
              style={{ top: `${[6, 22, 70, 86, 44, 58][i]}%`, left: i % 2 ? 'auto' : `${[-14, 0, -10][i / 2]}%`, right: i % 2 ? `${[-12, -16, -8][(i - 1) / 2]}%` : 'auto', animationDelay: `${i * 0.7}s` }}>
              {t}
            </span>
          ))}
        </div>
      </div>

      {profile.stats?.length > 0 && (
        <div className="container-x mt-16">
          <dl className="glass grid grid-cols-1 divide-y divide-[var(--line)] rounded-3xl shadow-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {profile.stats.map((s) => (
              <div key={s.label} className="px-8 py-7 text-center sm:text-left">
                <dt className="text-sm font-medium text-muted">{s.label}</dt>
                <dd className="mt-1 font-display text-4xl font-bold sm:text-5xl"><span className="gradient-text"><CountUp value={s.value} suffix={s.suffix} /></span></dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

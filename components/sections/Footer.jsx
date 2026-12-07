import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { SOCIALS } from '@/components/icons';

export default function Footer({ profile }) {
  const socials = SOCIALS.filter((s) => profile.socials?.[s.key]);
  return (
    <footer className="border-t border-line py-12">
      <div className="container-x flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="text-center sm:text-left">
          <Link href="/" className="font-display text-lg font-bold">Code<span className="gradient-text">By</span>Mamoon</Link>
          <p className="mt-1 text-sm text-muted">© {new Date().getFullYear()} {profile.name}. Full-stack, automation & SAP Business One.</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {socials.map(({ key, label, Icon }) => (
            <a key={key} href={profile.socials[key]} target="_blank" rel="noopener noreferrer me" aria-label={label} title={label} className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-brand-400 hover:text-[var(--fg)]">
              <Icon className="h-4 w-4" />
            </a>
          ))}
          <a href="#top" aria-label="Back to top" className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:text-[var(--fg)]"><ArrowUp className="h-4 w-4" /></a>
        </div>
      </div>
    </footer>
  );
}

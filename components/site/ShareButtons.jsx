'use client';

import { useState } from 'react';
import { Link2, Check, MessageCircle, BriefcaseBusiness, AtSign } from 'lucide-react';

export default function ShareButtons({ url, title }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const links = [
    { label: 'Share on WhatsApp', href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, Icon: MessageCircle },
    { label: 'Share on LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, Icon: BriefcaseBusiness },
    { label: 'Share on X', href: `https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`, Icon: AtSign },
  ];
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-muted">Share</span>
      {links.map(({ label, href, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:border-brand-400 hover:text-[var(--fg)]"><Icon className="h-4 w-4" /></a>
      ))}
      <button type="button" onClick={copy} aria-label="Copy link" title="Copy link" className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:border-brand-400 hover:text-[var(--fg)]">
        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Link2 className="h-4 w-4" />}
      </button>
    </div>
  );
}

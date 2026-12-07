import {
  Workflow, CodeXml, ServerCog, FileChartColumn, Cable, Bot, Database, LayoutDashboard, ShoppingCart, Cloud,
  ShieldCheck, Rocket, Smartphone, Gauge, Plug, Sparkles, GitBranch, BriefcaseBusiness, MessageCircle, AtSign, Briefcase,
} from 'lucide-react';

export const SERVICE_ICON_MAP = { Workflow, CodeXml, ServerCog, FileChartColumn, Cable, Bot, Database, LayoutDashboard, ShoppingCart, Cloud, ShieldCheck, Rocket, Smartphone, Gauge, Plug, Sparkles };
export const ServiceIcon = ({ name, ...props }) => {
  const Icon = SERVICE_ICON_MAP[name] || Sparkles;
  return <Icon {...props} />;
};

// Social links use neutral icons + text labels.
export const SOCIALS = [
  { key: 'github', label: 'GitHub', Icon: GitBranch },
  { key: 'linkedin', label: 'LinkedIn', Icon: BriefcaseBusiness },
  { key: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle },
  { key: 'twitter', label: 'X / Twitter', Icon: AtSign },
  { key: 'upwork', label: 'Upwork', Icon: Briefcase },
];

export const ACCENTS = {
  violet: { ring: 'rgba(139,124,255,.95)', soft: 'rgba(109,82,255,.14)', icon: 'from-brand-500 to-brand-700' },
  aqua: { ring: 'rgba(34,211,238,.95)', soft: 'rgba(6,182,212,.14)', icon: 'from-aqua-400 to-brand-600' },
  flare: { ring: 'rgba(244,114,182,.95)', soft: 'rgba(236,72,153,.14)', icon: 'from-flare-400 to-brand-600' },
  amber: { ring: 'rgba(251,191,36,.95)', soft: 'rgba(245,158,11,.14)', icon: 'from-amber-400 to-flare-500' },
  emerald: { ring: 'rgba(52,211,153,.95)', soft: 'rgba(16,185,129,.14)', icon: 'from-emerald-400 to-aqua-500' },
};

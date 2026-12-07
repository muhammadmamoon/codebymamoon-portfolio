import { adminRoute, json, readJson } from '@/lib/http';
import { prisma, toPlain } from '@/lib/db';
import { invalidate } from '@/lib/data';
import { str, list, url, email } from '@/lib/validate';

export const GET = adminRoute(async () => json({ profile: toPlain(await prisma.profile.findUnique({ where: { key: 'main' } })) }));

export const PUT = adminRoute(async (req) => {
  const b = await readJson(req);
  const update = {
    name: str(b.name, 80),
    brand: str(b.brand, 60) || 'CodeByMamoon',
    headline: str(b.headline, 200),
    tagline: str(b.tagline, 400),
    roles: list(b.roles, 10, 60),
    avatarUrl: url(b.avatarUrl, 'avatarUrl'),
    bio: str(b.bio, 5000),
    resumeUrl: url(b.resumeUrl, 'resumeUrl'),
    email: email(b.email, 'email'),
    phone: str(b.phone, 40),
    whatsapp: str(b.whatsapp, 40),
    location: str(b.location, 120),
    availability: str(b.availability, 80),
    socials: {
      github: url(b.socials?.github, 'github'),
      linkedin: url(b.socials?.linkedin, 'linkedin'),
      whatsapp: url(b.socials?.whatsapp, 'whatsapp'),
      twitter: url(b.socials?.twitter, 'twitter'),
      upwork: url(b.socials?.upwork, 'upwork'),
    },
    stats: (Array.isArray(b.stats) ? b.stats : []).slice(0, 6).map((s) => ({ label: str(s.label, 60), value: Math.max(0, Number(s.value) || 0), suffix: str(s.suffix, 4) })).filter((s) => s.label),
    techStack: (Array.isArray(b.techStack) ? b.techStack : []).slice(0, 40).map((t) => ({ name: str(t.name, 40), group: str(t.group, 30) || 'Web' })).filter((t) => t.name),
  };
  const profile = await prisma.profile.upsert({ where: { key: 'main' }, update, create: { key: 'main', ...update } });
  invalidate('profile');
  return json({ profile: toPlain(profile) });
});

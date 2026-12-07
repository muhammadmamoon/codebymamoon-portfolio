import { SITE_URL } from './config.js';

export const abs = (u) => (!u ? '' : u.startsWith('http') ? u : `${SITE_URL}${u.startsWith('/') ? '' : '/'}${u}`);

// Person + ProfessionalService + WebSite structured data for Google.
export function jsonLd({ profile, settings, services }) {
  const sameAs = Object.values(profile.socials || {}).filter((u) => /^https?:/.test(u));
  const person = {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: profile.name,
    url: SITE_URL,
    image: profile.avatarUrl ? abs(profile.avatarUrl) : `${SITE_URL}/og`,
    jobTitle: (profile.roles || [])[0] || 'Full-Stack Developer',
    description: profile.tagline,
    email: profile.email ? `mailto:${profile.email}` : undefined,
    telephone: profile.phone || undefined,
    knowsAbout: (profile.techStack || []).map((t) => t.name),
    sameAs,
    worksFor: { '@id': `${SITE_URL}/#business` },
  };
  const business = {
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/#business`,
    name: settings.siteName || profile.brand,
    url: SITE_URL,
    image: settings.ogImage ? abs(settings.ogImage) : `${SITE_URL}/og`,
    logo: `${SITE_URL}/icon.svg`,
    description: settings.metaDescription,
    founder: { '@id': `${SITE_URL}/#person` },
    email: profile.email || undefined,
    telephone: profile.phone || undefined,
    priceRange: settings.priceRange || '$$',
    areaServed: (settings.areaServed || []).map((a) => ({ '@type': 'Place', name: a })),
    sameAs,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.summary } })),
    },
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: settings.siteName || profile.brand,
    description: settings.metaDescription,
    publisher: { '@id': `${SITE_URL}/#person` },
    inLanguage: 'en',
  };
  return { '@context': 'https://schema.org', '@graph': [person, business, website] };
}

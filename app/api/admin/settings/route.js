import { adminRoute, ApiError, json, readJson } from '@/lib/http';
import { prisma, toPlain } from '@/lib/db';
import { invalidate } from '@/lib/data';
import { str, list, url } from '@/lib/validate';

export const GET = adminRoute(async () => json({ settings: toPlain(await prisma.settings.findUnique({ where: { key: 'site' } })) }));

export const PUT = adminRoute(async (req) => {
  const b = await readJson(req);
  const ga = str(b.gaMeasurementId, 20).toUpperCase();
  if (ga && !/^G-[A-Z0-9]{4,15}$/.test(ga)) throw new ApiError(400, 'Google Analytics ID looks like G-XXXXXXXXXX.', { gaMeasurementId: 'Format: G-XXXXXXXXXX' });
  // Accept either the bare token or the full <meta> tag pasted from Search Console.
  const token = (v) => { const s = str(v, 300); const m = /content=["']([^"']+)["']/.exec(s); return (m ? m[1] : s).replace(/[^\w\-_.]/g, '').slice(0, 120); };
  const update = {
    siteName: str(b.siteName, 60) || 'CodeByMamoon',
    metaTitle: str(b.metaTitle, 120),
    metaDescription: str(b.metaDescription, 320),
    keywords: list(b.keywords, 30, 60),
    ogImage: url(b.ogImage, 'ogImage'),
    twitterHandle: str(b.twitterHandle, 30).replace(/^@?/, b.twitterHandle ? '@' : ''),
    googleVerification: token(b.googleVerification),
    bingVerification: token(b.bingVerification),
    gaMeasurementId: ga,
    priceRange: str(b.priceRange, 10) || '$$',
    areaServed: list(b.areaServed, 20, 60),
  };
  const settings = await prisma.settings.upsert({ where: { key: 'site' }, update, create: { key: 'site', ...update } });
  invalidate('settings');
  return json({ settings: toPlain(settings) });
});

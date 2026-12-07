import { getPosts, getSettings } from '@/lib/data';
import { SITE_URL } from '@/lib/config';

export const revalidate = 600;

const esc = (s) => String(s ?? '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

// RSS feed for the blog (readers, LinkedIn/Zapier/n8n automations).
export async function GET() {
  const [posts, s] = await Promise.all([getPosts(), getSettings()]);
  const items = posts.slice(0, 50).map((p) => `
    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE_URL}/blog/${p.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${p.slug}</guid>
      <pubDate>${new Date(p.publishedAt || p.updatedAt).toUTCString()}</pubDate>
      <description>${esc(p.excerpt)}</description>
      ${(p.tags || []).map((t) => `<category>${esc(t)}</category>`).join('')}
    </item>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(s.siteName || 'CodeByMamoon')} Blog</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <description>${esc(s.metaDescription)}</description>
    <language>en</language>${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' } });
}

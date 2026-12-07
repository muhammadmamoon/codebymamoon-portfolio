// End-to-end tests against a running server (npm run build && npm start) with
// a fresh MySQL database and test/mock-smtp.mjs running (see test/run.sh). Usage: node --env-file=.env.local test/e2e.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BASE = process.env.APP_URL || 'http://127.0.0.1:3000';
const MAIL_DIR = path.resolve('test/.mail');
const ADMIN = { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };
let pass = 0;
let fail = 0;
const failed = [];
const ok = (c, name, extra = '') => { if (c) { pass += 1; console.log(`  ✓ ${name}`); } else { fail += 1; failed.push(name); console.log(`  ✗ ${name} ${extra}`); } };
const section = (t) => console.log(`\n${t}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Client {
  constructor(ip) { this.cookie = ''; this.ip = ip || `10.0.0.${Math.floor(Math.random() * 200) + 2}`; }
  async req(p, { method = 'GET', body, form, raw } = {}) {
    const headers = { 'x-forwarded-for': this.ip };
    if (this.cookie) headers.Cookie = this.cookie;
    if (body) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${BASE}${p}`, { method, headers, body: form || (body ? JSON.stringify(body) : undefined), redirect: 'manual' });
    for (const c of res.headers.getSetCookie?.() || []) {
      const [kv] = c.split(';');
      if (kv.startsWith('cbm_admin=')) this.cookie = kv === 'cbm_admin=' ? '' : kv;
    }
    if (raw) return res;
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch { data = text; }
    return { status: res.status, data, headers: res.headers };
  }
}
const html = async (p) => (await fetch(`${BASE}${p}`)).text();
const mails = () => (fs.existsSync(MAIL_DIR) ? fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith('.eml')) : []);

async function main() {
  const t0 = Date.now();
  fs.rmSync(MAIL_DIR, { recursive: true, force: true });
  fs.mkdirSync(MAIL_DIR, { recursive: true });

  section('1. Public site & SEO');
  let h = await html('/');
  ok(/<title>CodeByMamoon — Full-Stack Developer/.test(h), 'home has meta title from database');
  ok(/<meta name="description" content="Mamoon builds/.test(h), 'meta description from database');
  ok(h.includes('application/ld+json') && h.includes('"ProfessionalService"') && h.includes('"Person"') && h.includes('"WebSite"'), 'JSON-LD: Person + ProfessionalService + WebSite');
  ok(h.includes('n8n Workflow Automation &amp; AI Agents') && h.includes('Crystal Reports &amp; Enterprise BI Development'), 'the 5 seeded services are rendered');
  ok(/property="og:title"/.test(h) && /twitter:card/.test(h) && h.includes('og:image" content="https://codebymamoon.com/og"'), 'OpenGraph + Twitter tags (default generated image)');
  ok(/rel="canonical" href="https:\/\/codebymamoon.com"/.test(h), 'canonical URL');
  ok(/<h1[^>]*>[^<]{20,}<\/h1>/.test(h), 'hero headline server-rendered in <h1>');
  const sm = await html('/sitemap.xml');
  ok(sm.includes('<loc>https://codebymamoon.com</loc>') && sm.includes('/projects/sap-b1-ai-executive-copilot'), 'sitemap.xml lists home + project pages');
  const rb = await html('/robots.txt');
  ok(/Disallow: \/admin/.test(rb) && /Sitemap: https:\/\/codebymamoon.com\/sitemap.xml/.test(rb), 'robots.txt blocks /admin and points to sitemap');
  const pp = await html('/projects/sap-b1-ai-executive-copilot');
  ok(pp.includes('BreadcrumbList') && /<title>SAP B1 AI Executive Copilot · CodeByMamoon<\/title>/.test(pp), 'project page: own title + breadcrumb structured data');
  ok((await fetch(`${BASE}/projects/does-not-exist`)).status === 404, 'unknown project → 404');
  const og = await fetch(`${BASE}/og`);
  ok(og.status === 200 && og.headers.get('content-type') === 'image/png', 'auto-generated OpenGraph image');
  const cover = await fetch(`${BASE}/_next/image?url=%2Fimages%2Fprojects%2Fsap-copilot.webp&w=640&q=75`, { headers: { Accept: 'image/avif,image/webp' } });
  ok(cover.status === 200 && /image\/(avif|webp)/.test(cover.headers.get('content-type')), `next/image serves optimised ${cover.headers.get('content-type')}`);

  section('2. Admin protection & login');
  const anon = new Client();
  let r = await anon.req('/admin');
  ok(r.status === 307 && r.headers.get('location').includes('/admin/login'), '/admin redirects to login');
  r = await anon.req('/api/admin/stats');
  ok(r.status === 401, 'admin API requires a session');
  r = await anon.req('/api/auth/login', { method: 'POST', body: { email: ADMIN.email, password: 'wrong-password' } });
  ok(r.status === 401 && r.data.error === 'Incorrect email or password.', 'wrong password rejected (generic message)');
  r = await anon.req('/api/auth/login', { method: 'POST', body: { email: 'nobody@x.com', password: 'x' } });
  ok(r.status === 401 && r.data.error === 'Incorrect email or password.', 'unknown email gives the same message');
  r = await anon.req('/api/admin/stats', { raw: true });
  const forged = new Client();
  forged.cookie = 'cbm_admin=eyJhbGciOiJIUzI1NiJ9.eyJ1aWQiOiIxIiwidHYiOjB9.invalidsignature';
  ok((await forged.req('/api/admin/stats')).status === 401, 'forged JWT rejected');
  const admin = new Client('10.1.1.1');
  r = await admin.req('/api/auth/login', { method: 'POST', body: ADMIN });
  ok(r.status === 200 && admin.cookie.startsWith('cbm_admin='), 'admin signs in (HTTP-only cookie set)');
  const raw = await new Client('10.1.1.9').req('/api/auth/login', { method: 'POST', body: ADMIN, raw: true });
  ok(/HttpOnly/i.test(raw.headers.get('set-cookie')) && /SameSite=lax/i.test(raw.headers.get('set-cookie')), 'cookie is HttpOnly + SameSite');
  r = await admin.req('/admin/login');
  ok(r.status === 307, 'signed-in admin visiting /admin/login is sent to the dashboard');
  r = await admin.req('/api/admin/stats');
  ok(r.status === 200 && r.data.projects === 4 && r.data.services === 5 && r.data.posts === 2 && r.data.faqs === 8, 'dashboard stats: 4 projects, 5 services, 2 articles, 8 FAQs');

  section('3. Uploads (image optimisation & validation)');
  const png = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#6d52ff' } }).png().toBuffer();
  let fd = new FormData();
  fd.append('file', new Blob([png], { type: 'image/png' }), 'big.png');
  fd.append('kind', 'image');
  r = await admin.req('/api/admin/upload', { method: 'POST', form: fd });
  ok(r.status === 201 && /^\/media\/[a-z0-9-]+\.webp$/.test(r.data.url) && r.data.width === 2000, 'PNG uploaded → resized to 2000px WebP');
  const imageUrl = r.data.url;
  const media = await fetch(`${BASE}${imageUrl}`);
  ok(media.status === 200 && media.headers.get('content-type') === 'image/webp' && /immutable/.test(media.headers.get('cache-control')), 'uploaded image served with 1-year immutable cache');
  fd = new FormData();
  fd.append('file', new Blob([png], { type: 'image/png' }), 'me.png');
  fd.append('kind', 'avatar');
  r = await admin.req('/api/admin/upload', { method: 'POST', form: fd });
  ok(r.status === 201 && r.data.width === 800, 'avatar resized to 800px');
  const avatarUrl = r.data.url;
  fd = new FormData();
  fd.append('file', new Blob(['<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'], { type: 'image/svg+xml' }), 'x.svg');
  r = await admin.req('/api/admin/upload', { method: 'POST', form: fd });
  ok(r.status === 415, 'SVG (script risk) rejected');
  fd = new FormData();
  fd.append('file', new Blob([Buffer.from('MZ fake exe pretending to be png')], { type: 'image/png' }), 'evil.png');
  r = await admin.req('/api/admin/upload', { method: 'POST', form: fd });
  ok(r.status === 415, 'file with fake image extension rejected (signature check)');
  fd = new FormData();
  fd.append('file', new Blob([Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF')], { type: 'application/pdf' }), 'cv.pdf');
  fd.append('kind', 'document');
  r = await admin.req('/api/admin/upload', { method: 'POST', form: fd });
  ok(r.status === 201 && /\.pdf$/.test(r.data.url), 'CV PDF upload');
  const cvUrl = r.data.url;
  ok((await fetch(`${BASE}/media/..%2F..%2Fpackage.json`)).status === 404, 'media route blocks path traversal');
  ok((await anon.req('/api/admin/upload', { method: 'POST', form: new FormData() })).status === 401, 'anonymous upload blocked');

  section('4. Profile & hero manager → live site');
  r = await admin.req('/api/admin/profile');
  const profile = r.data.profile;
  r = await admin.req('/api/admin/profile', { method: 'PUT', body: { ...profile, headline: 'Automation & ERP engineering for ambitious teams.', avatarUrl, resumeUrl: cvUrl, socials: { ...profile.socials, github: 'https://github.com/codebymamoon', linkedin: 'https://www.linkedin.com/in/codebymamoon' }, whatsapp: '+92 300 1234567' } });
  ok(r.status === 200 && r.data.profile.avatarUrl === avatarUrl, 'profile saved with new photo');
  h = await html('/');
  ok(h.includes('Automation &amp; ERP engineering for ambitious teams.'), 'homepage shows the new headline immediately (cache revalidated)');
  ok(h.includes(encodeURIComponent(avatarUrl).replace(/%2F/g, '%2F')) || h.includes(avatarUrl), 'homepage shows the uploaded profile picture');
  ok(h.includes('https://github.com/codebymamoon') && h.includes(cvUrl), 'social links + CV link rendered');
  ok(/"sameAs":\["https:\/\/github.com\/codebymamoon","https:\/\/www.linkedin.com\/in\/codebymamoon"/.test(h), 'JSON-LD sameAs updated with social profiles');
  r = await admin.req('/api/admin/profile', { method: 'PUT', body: { ...profile, socials: { github: 'javascript:alert(1)' } } });
  ok(r.status === 400, 'javascript: URLs refused');
  r = await admin.req('/api/admin/profile', { method: 'PUT', body: { ...profile, email: 'not-an-email' } });
  ok(r.status === 400 && r.data.details?.email, 'invalid email refused with field error');

  section('5. Projects manager (CRUD, featured, reorder)');
  r = await admin.req('/api/admin/projects', { method: 'POST', body: { title: 'Crystal Reports Financial Pack', category: 'sap', summary: 'Balance sheet, P&L and aging layouts for SAP B1 HANA.', techStack: ['Crystal Reports', 'HANA'], coverImage: imageUrl, gallery: [imageUrl], featured: true, liveUrl: 'https://example.com/demo' } });
  ok(r.status === 201 && r.data.item.slug === 'crystal-reports-financial-pack' && r.data.item.order === 5, 'project created with auto slug, appended to the end');
  const proj = r.data.item;
  r = await admin.req('/api/admin/projects', { method: 'POST', body: { title: 'Duplicate', slug: 'crystal-reports-financial-pack', category: 'sap' } });
  ok(r.status === 409, 'duplicate slug → 409 with clear message');
  r = await admin.req('/api/admin/projects', { method: 'POST', body: { title: '', category: 'sap' } });
  ok(r.status === 400 && r.data.details?.title, 'missing title → field error');
  h = await html('/');
  ok(h.includes('Crystal Reports Financial Pack'), 'new project appears on the homepage');
  ok((await html('/sitemap.xml')).includes('/projects/crystal-reports-financial-pack'), 'new project added to sitemap');
  ok((await fetch(`${BASE}/projects/crystal-reports-financial-pack`)).status === 200, 'new project page generated on demand');
  r = await admin.req(`/api/admin/projects/${proj._id}`, { method: 'PATCH', body: { featured: false, published: false } });
  ok(r.status === 200 && r.data.item.published === false, 'quick toggle: unpublish');
  ok(!(await html('/')).includes('Crystal Reports Financial Pack'), 'unpublished project hidden from the site');
  ok((await fetch(`${BASE}/projects/crystal-reports-financial-pack`)).status === 404, 'unpublished project page → 404');
  const list = (await admin.req('/api/admin/projects')).data.items;
  const reversed = [...list].reverse().map((p) => p._id);
  r = await admin.req('/api/admin/projects/reorder', { method: 'POST', body: { ids: reversed } });
  const after = (await admin.req('/api/admin/projects')).data.items.map((p) => p._id);
  ok(r.status === 200 && JSON.stringify(after) === JSON.stringify(reversed), 'drag-and-drop reorder persisted');
  r = await admin.req(`/api/admin/projects/${proj._id}`, { method: 'PUT', body: { ...proj, title: 'Crystal Reports Finance Pack', published: true } });
  ok(r.status === 200 && r.data.item.title === 'Crystal Reports Finance Pack', 'project edited');
  r = await admin.req(`/api/admin/projects/${proj._id}`, { method: 'DELETE' });
  ok(r.status === 200 && (await admin.req(`/api/admin/projects/${proj._id}`)).status === 404, 'project deleted');
  ok((await admin.req('/api/admin/projects/not-an-id')).status === 404, 'invalid id → 404 (no crash)');

  section('6. Services manager');
  r = await admin.req('/api/admin/services', { method: 'POST', body: { title: 'Power BI Dashboards', icon: 'LayoutDashboard', summary: 'Executive dashboards on SAP data.', features: ['KPI design', 'Row-level security'], pricing: 'From $400', accent: 'aqua' } });
  ok(r.status === 201 && r.data.item.order === 6, 'service created');
  const svc = r.data.item;
  ok((await html('/')).includes('Power BI Dashboards'), 'new service on the homepage and in the contact dropdown');
  r = await admin.req(`/api/admin/services/${svc._id}`, { method: 'PUT', body: { ...svc, icon: 'NotARealIcon' } });
  ok(r.data.item.icon === 'Sparkles', 'unknown icon falls back safely');
  await admin.req(`/api/admin/services/${svc._id}`, { method: 'DELETE' });
  ok(!(await html('/')).includes('Power BI Dashboards'), 'deleted service removed from the site');

  section('7. Contact form → database + email');
  const visitor = new Client('10.2.2.2');
  r = await visitor.req('/api/contact', { method: 'POST', body: { name: 'Sara Khan', email: 'sara@acme.co', phone: '+92 321 7654321', service: 'n8n Workflow Automation & AI Agents', budget: '$1,500 – $5,000', details: 'We need SAP B1 sales orders created from our Shopify store automatically.', startedAt: Date.now() - 20000 } });
  ok(r.status === 201 && r.data.ok, 'inquiry accepted');
  let tries = 0;
  while (mails().length < 2 && tries < 40) { await sleep(100); tries += 1; }
  const files = mails().map((f) => fs.readFileSync(path.join(MAIL_DIR, f), 'utf8'));
  const alert = files.find((m) => /X-Envelope-To: <mamoon@example.com>/.test(m));
  ok(Boolean(alert) && /Subject: =\?UTF-8\?Q\?New_inquiry=3A_n8n_Workflow_Automation/.test(alert) && /Reply-To: Sara Khan <sara@acme.co>/.test(alert), 'HTML email alert sent to your inbox (reply-to = client)');
  ok(files.some((m) => /X-Envelope-To: <sara@acme.co>/.test(m)), 'auto-reply sent to the visitor');
  r = await admin.req('/api/admin/messages?status=unread');
  const msg = r.data.items.find((m) => m.email === 'sara@acme.co');
  ok(msg && msg.status === 'unread' && msg.emailSent === true, 'saved in the inbox as unread, email marked sent');
  ok(r.data.unread >= 1 && (await admin.req('/api/admin/stats')).data.unread >= 1, 'unread count on dashboard');
  r = await visitor.req('/api/contact', { method: 'POST', body: { name: 'X', email: 'bad', details: 'short' } });
  ok(r.status === 400 && r.data.details.name && r.data.details.email && r.data.details.details, 'validation returns field errors');
  const countBefore = (await admin.req('/api/admin/messages')).data.total;
  r = await new Client('10.3.3.3').req('/api/contact', { method: 'POST', body: { name: 'Bot', email: 'bot@spam.io', details: 'Buy cheap followers now!!! Visit our site today.', website: 'http://spam.io' } });
  ok(r.status === 200 && (await admin.req('/api/admin/messages')).data.total === countBefore, 'honeypot: bot submission silently dropped');
  const flood = new Client('10.4.4.4');
  let last;
  for (let i = 0; i < 6; i += 1) last = await flood.req('/api/contact', { method: 'POST', body: { name: 'Flood', email: `f${i}@x.io`, details: 'Testing the rate limit with a long enough message body.', startedAt: Date.now() - 10000 } });
  ok(last.status === 429, 'contact form rate-limited (5 per 10 minutes per IP)');

  section('8. Inbox manager');
  r = await admin.req(`/api/admin/messages/${msg._id}`, { method: 'PATCH', body: { status: 'replied' } });
  ok(r.status === 200 && (await admin.req('/api/admin/messages?status=replied')).data.items.some((m) => m._id === msg._id), 'mark replied + filter by status');
  r = await admin.req('/api/admin/messages?q=shopify');
  ok(r.data.items.length === 1 && r.data.items[0]._id === msg._id, 'search by message text');
  const floodIds = (await admin.req('/api/admin/messages?q=Flood')).data.items.map((m) => m._id);
  r = await admin.req('/api/admin/messages/bulk', { method: 'POST', body: { ids: floodIds, action: 'delete' } });
  ok(r.status === 200 && r.data.count === floodIds.length && (await admin.req('/api/admin/messages?q=Flood')).data.total === 0, `bulk delete (${floodIds.length} spam messages)`);
  r = await admin.req(`/api/admin/messages/${msg._id}`, { method: 'DELETE' });
  ok(r.status === 200, 'single delete');

  section('9. SEO & site settings → <head>');
  const s = (await admin.req('/api/admin/settings')).data.settings;
  r = await admin.req('/api/admin/settings', { method: 'PUT', body: { ...s, metaTitle: 'Mamoon — n8n, SAP B1 & Next.js Expert', googleVerification: '<meta name="google-site-verification" content="abc123XYZ_-" />', gaMeasurementId: 'G-TEST12345', ogImage: imageUrl } });
  ok(r.status === 200 && r.data.settings.googleVerification === 'abc123XYZ_-', 'Search Console meta tag parsed to its token');
  h = await html('/');
  ok(/<title>Mamoon — n8n, SAP B1 &amp; Next.js Expert<\/title>/.test(h), 'new meta title live');
  ok(h.includes('name="google-site-verification" content="abc123XYZ_-"'), 'Google verification tag in <head>');
  ok(h.includes('G-TEST12345'), 'Google Analytics loaded (lazy)');
  ok(h.includes(`og:image" content="https://codebymamoon.com${imageUrl}`), 'custom OpenGraph image');
  r = await admin.req('/api/admin/settings', { method: 'PUT', body: { ...s, gaMeasurementId: 'UA-123' } });
  ok(r.status === 400, 'invalid GA ID rejected');
  await admin.req('/api/admin/settings', { method: 'PUT', body: s });

  section('10. Blog — admin CRUD, drafts, public pages, SEO');
  r = await admin.req('/api/admin/posts', { method: 'POST', body: { title: 'Speed Up SAP HANA Queries: 5 Practical Fixes', excerpt: 'Five fixes that cut report time from minutes to seconds.', content: '## Why queries get slow\n\nMost slow reports read **too many rows**.\n\n## Fix 1: filter early\n\nUse `WHERE` on indexed columns.\n\n<script>alert(1)</script>\n\n| Before | After |\n|---|---|\n| 3 min | 4 s |', tags: ['HANA', 'SAP Business One'], coverImage: imageUrl, published: false } });
  ok(r.status === 201 && r.data.item.slug === 'speed-up-sap-hana-queries-5-practical-fixes' && r.data.item.published === false && r.data.item.publishedAt === null, 'article created as draft with auto slug');
  const post = r.data.item;
  ok((await fetch(`${BASE}/blog/${post.slug}`)).status === 404, 'draft is not public');
  ok(!(await html('/blog')).includes('Speed Up SAP HANA Queries'), 'draft not listed on /blog');
  r = await admin.req('/api/admin/posts', { method: 'POST', body: { title: 'Dup', slug: post.slug, content: 'This content is long enough to pass validation.' } });
  ok(r.status === 409, 'duplicate article slug → 409');
  r = await admin.req('/api/admin/posts', { method: 'POST', body: { title: 'Empty', content: 'short' } });
  ok(r.status === 400 && r.data.details?.content, 'empty article refused');
  r = await admin.req(`/api/admin/posts/${post._id}`, { method: 'PATCH', body: { published: true } });
  ok(r.status === 200 && r.data.item.published && r.data.item.publishedAt, 'publish sets the publish date');
  const blogHtml = await html('/blog');
  ok(blogHtml.includes('Speed Up SAP HANA Queries') && blogHtml.includes('Connecting SAP Business One to Your Online Store'), '/blog shows the new + starter articles');
  ok(/<title>Blog — Automation, SAP Business One &amp; Web Development · /.test(blogHtml) && blogHtml.includes('"@type":"Blog"'), '/blog has its own title + Blog structured data');
  const art = await html(`/blog/${post.slug}`);
  ok(/<title>Speed Up SAP HANA Queries: 5 Practical Fixes · /.test(art), 'article page: title tag');
  ok(art.includes('<meta name="description" content="Five fixes that cut report time from minutes to seconds."/>'), 'article page: meta description (from excerpt)');
  ok(art.includes('property="og:type" content="article"') && art.includes(`rel="canonical" href="https://codebymamoon.com/blog/${post.slug}"`), 'article page: OpenGraph article + canonical');
  ok(art.includes('"@type":"BlogPosting"') && art.includes('"BreadcrumbList"'), 'article page: BlogPosting + breadcrumb JSON-LD');
  ok(art.includes('<h2 id="why-queries-get-slow">') && art.includes('<table>') && art.includes('On this page'), 'Markdown rendered: headings with anchors, tables, table of contents');
  ok(!art.includes('<script>alert(1)</script>'), 'script tags in article content are stripped (XSS safe)');
  r = await admin.req(`/api/admin/posts/${post._id}`, { method: 'PUT', body: { ...post, title: 'Speed Up SAP HANA Queries: 6 Practical Fixes', metaTitle: 'HANA Query Optimisation Guide', metaDescription: 'Six practical HANA fixes.', published: true } });
  ok(r.status === 200 && r.data.item.publishedAt, 'article edited (publish date kept)');
  const art2 = await html(`/blog/${post.slug}`);
  ok(/<title>HANA Query Optimisation Guide · /.test(art2) && art2.includes('content="Six practical HANA fixes."'), 'custom SEO meta title/description used');
  const sm2 = await html('/sitemap.xml');
  ok(sm2.includes('https://codebymamoon.com/blog</loc>') && sm2.includes(`/blog/${post.slug}`), 'sitemap includes /blog and the article');
  const rss = await fetch(`${BASE}/blog/rss.xml`);
  ok(rss.status === 200 && (await rss.text()).includes(`/blog/${post.slug}`), 'RSS feed lists the article');
  ok((await html('/')).includes('From the blog'), 'homepage shows latest articles');
  r = await admin.req(`/api/admin/posts/${post._id}`, { method: 'PATCH', body: { published: false } });
  ok((await fetch(`${BASE}/blog/${post.slug}`)).status === 404, 'unpublish → back to draft, page removed');
  r = await admin.req(`/api/admin/posts/${post._id}`, { method: 'DELETE' });
  ok(r.status === 200 && (await admin.req(`/api/admin/posts/${post._id}`)).status === 404, 'article deleted');
  ok((await anon.req('/api/admin/posts', { method: 'POST', body: { title: 'x', content: 'long enough content here' } })).status === 401, 'blog API requires admin login');

  section('11. FAQs, chat widget, WhatsApp & Calendly');
  h = await html('/');
  ok(h.includes('https://wa.me/923152831169?text=Hi%20Mamoon%2C%20I%20visited%20your%20portfolio%20and%20would%20like%20to%20discuss%20a%20project.'), 'WhatsApp link with the pre-filled message');
  ok(h.includes('aria-label="Chat on WhatsApp"') && h.includes('aria-label="Open FAQ chat"'), 'floating WhatsApp + FAQ chat buttons rendered');
  ok(h.includes('"FAQPage"') && h.includes('What are your rates / pricing?'), 'FAQ section + FAQPage structured data');
  ok(h.includes('href="https://calendly.com/codebymamoon/30min"') && h.includes('Book a Call'), 'Book a Call buttons link to the Calendly URL from the env');
  r = await admin.req('/api/admin/faqs', { method: 'POST', body: { question: 'Do you build mobile apps?', answer: 'Yes — cross-platform apps with React Native.', keywords: ['Mobile', 'android', 'iOS'] } });
  ok(r.status === 201 && r.data.item.order === 9 && JSON.stringify(r.data.item.keywords) === '["mobile","android","ios"]', 'FAQ added (keywords normalised)');
  const faq = r.data.item;
  ok((await html('/')).includes('Do you build mobile apps?'), 'new FAQ live in the FAQ section and chat');
  r = await admin.req(`/api/admin/faqs/${faq._id}`, { method: 'PATCH', body: { isActive: false } });
  ok(!(await html('/')).includes('Do you build mobile apps?'), 'deactivated FAQ hidden');
  const faqIds = (await admin.req('/api/admin/faqs')).data.items.map((f) => f._id);
  r = await admin.req('/api/admin/faqs/reorder', { method: 'POST', body: { ids: [...faqIds].reverse() } });
  ok(r.status === 200 && (await admin.req('/api/admin/faqs')).data.items[0]._id === faqIds[faqIds.length - 1], 'FAQs reordered');
  await admin.req('/api/admin/faqs/reorder', { method: 'POST', body: { ids: faqIds } });
  r = await admin.req(`/api/admin/faqs/${faq._id}`, { method: 'DELETE' });
  ok(r.status === 200, 'FAQ deleted');

  section('12. Password change & session revocation');
  const other = new Client('10.5.5.5');
  await other.req('/api/auth/login', { method: 'POST', body: ADMIN });
  r = await admin.req('/api/admin/password', { method: 'POST', body: { current: 'nope', next: 'NewPassword2027' } });
  ok(r.status === 400, 'wrong current password rejected');
  r = await admin.req('/api/admin/password', { method: 'POST', body: { current: ADMIN.password, next: 'short' } });
  ok(r.status === 400, 'weak password rejected');
  r = await admin.req('/api/admin/password', { method: 'POST', body: { current: ADMIN.password, next: 'NewPassword2027' } });
  ok(r.status === 200 && (await admin.req('/api/admin/stats')).status === 200, 'password changed; current session stays signed in');
  ok((await other.req('/api/admin/stats')).status === 401, 'other sessions are signed out');
  await admin.req('/api/admin/password', { method: 'POST', body: { current: 'NewPassword2027', next: ADMIN.password } });
  r = await admin.req('/api/admin/smtp-test', { method: 'POST' });
  ok(r.data.ok === true, 'SMTP test email from the admin panel');
  r = await admin.req('/api/auth/logout', { method: 'POST' });
  ok(!admin.cookie && (await admin.req('/api/admin/stats')).status === 401, 'logout clears the session');
  const brute = new Client('10.6.6.6');
  for (let i = 0; i < 5; i += 1) await brute.req('/api/auth/login', { method: 'POST', body: { email: ADMIN.email, password: `guess${i}` } });
  r = await brute.req('/api/auth/login', { method: 'POST', body: ADMIN });
  ok(r.status === 423, 'account locks for 15 minutes after 5 failed attempts');

  console.log(`\n${pass} passed, ${fail} failed in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  if (fail) { console.log('Failed:', failed); process.exit(1); }
}

main().catch((e) => { console.error(e); process.exit(1); });

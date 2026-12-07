# CodeByMamoon — Portfolio & Admin Dashboard

An agency-grade portfolio for **codebymamoon.com** with a full admin panel.

Every piece of content is managed from `/admin`, with no code changes needed:
- your profile photo, headline, bio and CV
- services and projects
- contact leads
- SEO settings

**Stack:** Next.js 15 (App Router), React 19, Tailwind CSS, Framer Motion, Lenis, **MySQL with Prisma ORM** (works with Hostinger MySQL), Nodemailer, JWT (jose) in HTTP-only cookies, bcryptjs and sharp. Images can be stored on Cloudinary or on the local disk.

**New in this version:** a blog with a Markdown editor, an automated FAQ chat bot, a floating WhatsApp button, Calendly "Book a Call" buttons, and a FAQ section. The whole database moved from MongoDB to **MySQL (Prisma)** for Hostinger.

---

## Folder structure

```
app/
  layout.jsx                 root layout: dynamic metadata (from DB), JSON-LD, theme, fonts, GA
  (site)/                    public website
    layout.jsx               navbar, footer, smooth scroll, custom cursor, WhatsApp + FAQ chat buttons
    page.jsx                 home: hero, about, services, projects, latest articles, FAQ, contact
    projects/[slug]/page.jsx case-study pages (SEO, breadcrumbs)
    blog/page.jsx            /blog — article grid with topic filter
    blog/[slug]/page.jsx     article page: SEO meta, BlogPosting JSON-LD, table of contents, share, related
    blog/rss.xml/route.js    RSS feed
  admin/
    login/page.jsx           admin sign-in
    (panel)/…                dashboard, profile, projects, services, blog (+ editor), faqs, messages, seo, account
  api/
    auth/login|logout        sign in / out
    contact                  public contact form → DB + email
    admin/…                  profile, settings, projects, services, posts, faqs, messages, stats, upload, password, smtp-test
  media/[...path]            serves uploaded files (local storage mode)
  og/route.jsx               auto-generated social preview image
  sitemap.js, robots.js, icon.svg
components/
  site/                      Cursor, SmoothScroll, Navbar, CalendlyButton, FloatingActions (WhatsApp + chat), FaqChat,
                             BlogCard, BlogGrid, ShareButtons, ProjectsShowcase, ProjectModal, ContactForm …
  sections/                  Hero, About, Services, Projects, LatestPosts, Faq, Contact, Footer
  admin/                     AdminShell, MarkdownEditor, PostEditor, UI kit (uploader, modals, toasts…), SortableList
prisma/
  schema.prisma              MySQL schema: admin_users, posts, faqs, profile, settings, projects, services, messages
  hostinger-setup.sql        same tables as plain SQL (phpMyAdmin import alternative)
prisma.config.mjs            Prisma CLI config (reads DATABASE_URL from .env / .env.local)
lib/                         db (Prisma client), seed, seed-content, data (cached reads), site-config (Calendly/WhatsApp),
                             faq-match (chat bot), calendly, markdown, auth, http, mailer, storage, validate, seo, crud …
scripts/                     seed.mjs, make-covers.mjs
test/                        e2e.mjs, ui-smoke.py, mock SMTP server, run.sh
```

## Quick start (local)

```bash
npm install                     # also runs "prisma generate"
cp .env.example .env            # fill DATABASE_URL, JWT_SECRET, ADMIN_*, SMTP_*, NEXT_PUBLIC_CALENDLY_URL
npx prisma db push              # creates the MySQL tables
npm run dev                     # http://localhost:3000  (admin: /admin)
```

On first start the app seeds the database automatically:
- your admin user
- the profile (WhatsApp +92 315 2831169)
- SEO settings
- your **5 core services**
- 4 starter case studies
- **8 FAQs** for the chat bot and FAQ section
- **2 starter articles** on the blog

Edit or delete the starter case studies in **Admin → Projects**. You can also run `npm run seed` manually. If you forget the admin password, run `npm run seed -- --reset-admin`.

> For local `http://` testing, set `COOKIE_SECURE=false`.

## Admin panel (`/admin`)

| Page | What you can do |
|---|---|
| Dashboard | Totals for projects, services and unread messages, the latest inquiries, quick shortcuts |
| Profile & Hero | Upload your **profile picture** by drag & drop with live preview. Edit the headline, animated role titles, tagline, quick stats, About bio, tech-stack badges, CV (upload a PDF or paste a link), email, phone, WhatsApp and social links |
| Projects | Full CRUD. Toggle **Featured** or **Visible**, and **reorder** by drag & drop or with the arrow buttons. Fields: cover image, gallery (up to 12), tech tags, challenge, solution and results, live and repository links |
| Services | Full CRUD and reorder. Choose an icon and accent colour, set deliverables, pricing and the engagement model |
| Inbox | Filter by All / Unread / Read / Replied and search. Open a message (it is marked read automatically). Reply by email or WhatsApp, copy the email or phone, mark it replied, use bulk actions, delete spam |
| SEO & Settings | Meta title and description, keywords, OpenGraph image, Search Console and Bing verification, GA4 ID, areas served. Includes a live Google preview |
| Account & Email | Change your password (signs out other sessions), send a test email, see the storage mode |
| **Blog / Articles** | List with All / Published / Drafts filters and search. Publish or unpublish with one toggle. The full-page editor has: title, auto slug, excerpt, tags, cover image (upload or URL), SEO title and description with a Google preview, and a **Markdown editor** with toolbar, keyboard shortcuts (Ctrl+B / I / K / S), image upload by button, paste or drag & drop, and a live split preview that looks exactly like the public article |
| **FAQs & Chat bot** | Add, edit, reorder, hide FAQs. Each FAQ has *keywords* (English or Roman Urdu) the chat bot matches. A **"Test the chat bot"** box shows which answer a question gets. The first 6 active FAQs become quick buttons in the chat |

Saving in the admin updates the public site **on the very next request**. The pages stay static and cached, and each save revalidates exactly the data that changed.

## Performance (measured)

Measured on the production build:

| Check | Result |
|---|---|
| Lighthouse desktop | **Performance 100**, Accessibility 100, Best Practices 100, SEO 100 |
| Lighthouse mobile (real throttling) | **Performance 92–98** (home), 97 (articles), Accessibility 100, Best Practices 100, SEO 100. LCP 1.9 s, CLS 0 |
| Admin tab switching | **median 64 ms**, max 117 ms |
| Home page | 24 KB gzipped HTML, served from cache in about 10–30 ms |

How it's done:
- **Static, cached pages.** Public data is read through the Next.js data cache with tags. Admin saves revalidate only the affected tag, so visitors never wait on the database.
- **Hero is server-rendered.**
  - The headline is plain HTML with no JavaScript needed, which gives a fast LCP.
  - The typing line has a fixed height, so it never shifts the layout (CLS 0).
- **Small JavaScript bundle.**
  - Framer Motion's animation features load *after* the page is interactive.
  - The case-study modal is only downloaded when a visitor hovers or opens a project.
  - Icons are tree-shaken.
- **Images.**
  - Uploads are resized (2000 px max, 800 px for the avatar) and converted to WebP.
  - `next/image` then serves AVIF or WebP at the right size, lazy-loaded below the fold.
  - Uploaded files are cached for a year (immutable).
- **Fonts.** Inter and Space Grotesk are **self-hosted** through `next/font/local`, preloaded and subset to Latin. There are no Google Fonts requests, and the build doesn't depend on Google.
- **Instant admin tabs.**
  - A stale-while-revalidate cache keeps each page's data, so switching tabs renders instantly and then refreshes in the background.
  - The sidebar preloads every tab's data and route shortly after login, and again on hover.
  - Lists update optimistically on toggle, reorder and delete.
- **Smooth scroll and cursor.** Lenis and the custom cursor turn off automatically on touch devices and for users who prefer reduced motion. The cursor uses one `requestAnimationFrame` loop with transforms only.
- **Analytics.** GA4 loads with `lazyOnload`, after everything else.

## Security

- **Admin access.** `middleware.js` guards `/admin/*` and `/api/admin/*`. Every API call also re-checks the user in the database.
- **Sessions.** JWT in an HttpOnly, SameSite=Lax, Secure cookie, valid for 12 hours.
- **Login.**
  - Passwords are hashed with bcrypt (cost 12).
  - Login is rate-limited, and the account locks for 15 minutes after 5 failed attempts.
  - Unknown emails get the same error and timing as wrong passwords.
  - Changing the password signs out every other session.
- **Contact form.**
  - Validation, a honeypot field and a minimum fill time stop bots.
  - Each IP can send at most 5 messages per 10 minutes.
  - Email is sent *after* the response, so the form feels instant and a mail-server problem never loses a lead.
- **Uploads.**
  - The real file signature is checked, so a renamed `.exe` is rejected.
  - SVG is refused, because it can carry scripts.
  - Size is limited, files get random names, and path traversal is blocked.
- **Links and HTML.** URLs are validated, so `javascript:` links are refused. JSON-LD and email HTML are escaped.
- **Headers and indexing.** Security headers are set, and `/admin` and `/api` are excluded from search engines.

## SEO

- `generateMetadata` reads the title, description, keywords, OpenGraph and Twitter tags, and verification tags from the database.
- Each project page has its own title, description, canonical URL, OG image and `BreadcrumbList` / `CreativeWork` schema.
- **JSON-LD** in the root layout: `Person`, `ProfessionalService` (with an offer catalog of your services) and `WebSite`, linked with `@id`. Social profiles become `sameAs`.
- `/sitemap.xml` lists the home page and every published project, including image entries. `/robots.txt` points to the sitemap and blocks `/admin` and `/api`.
- `/og` generates a branded 1200×630 social image when no custom OG image is uploaded.

---

## Blog, FAQ chat bot, WhatsApp & Calendly

- **Blog** — `/blog` shows published articles in a card grid with a topic filter. `/blog/[slug]` renders the Markdown with heading anchors, a table of contents, share buttons, related articles and a call-to-action. Each article has its own `<title>`, meta description (SEO fields or the excerpt), canonical URL, OpenGraph `article` tags and `BlogPosting` + breadcrumb structured data. Articles are added to the sitemap and the RSS feed (`/blog/rss.xml`). Drafts are never public. Article HTML is sanitised, so pasted `<script>` tags can't run.
- **FAQ chat bot** — the purple button in the bottom-right corner. Visitors tap quick topics (Services offered, Pricing / rates, Project timeline, Tech stack, How to contact…) or type a question. Matching runs in the browser — instant, no API cost — using each FAQ's keywords, so "kitna time lagega" finds the timeline answer. Unknown questions get a friendly fallback with **WhatsApp**, **Book a call** and **Contact form** buttons. The conversation is kept while the visitor browses. The chat code is only downloaded when someone opens it.
- **WhatsApp button** — green button above the chat button, with a "Chat on WhatsApp" tooltip. It opens `https://wa.me/923152831169` with your pre-filled message. The two buttons sit in one column so they never overlap; on phones the WhatsApp button tucks away while the chat window is open (the chat has its own WhatsApp link). Number and message: `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_WHATSAPP_MESSAGE`.
- **Calendly** — "Book a Call" buttons in the navbar, hero, services card, contact section, blog and chat. They open the Calendly **popup** (themed to match the site). Calendly's script is loaded only when someone hovers or clicks the button, so it costs nothing on page load. If an ad-blocker blocks it, your Calendly page opens in a new tab instead. Set `NEXT_PUBLIC_CALENDLY_URL`; while it's empty the buttons scroll to the contact form. `NEXT_PUBLIC_*` values are built into the site, so **rebuild after changing them** (`npm run build`).

## Database: Hostinger MySQL setup

1. **Create the database.** Hostinger hPanel → **Websites → Manage → Databases → MySQL Databases**. Enter a database name, a user and a strong password, then click *Create*. Note the full names hPanel shows (they start with `u123456789_`).
2. **Find the host.**
   - Website and app on the **same Hostinger account** (Node.js hosting / VPS at Hostinger): use `localhost`.
   - App running **elsewhere** (Vercel, your PC, another VPS): open *Remote MySQL* in hPanel, add your IP (or `%` for any — less secure), and use the host shown there, e.g. `srv1234.hstgr.io`.
3. **Set `DATABASE_URL`** in `.env` (and in your host's environment variables):

   ```env
   DATABASE_URL="mysql://u123456789_cbm:YourPassword@localhost:3306/u123456789_codebymamoon"
   ```

   URL-encode special characters in the password: `@` → `%40`, `#` → `%23`, `:` → `%3A`, `/` → `%2F`, `?` → `%3F`, `&` → `%26`.
4. **Create the tables** (from your computer or the server, in the project folder):

   ```bash
   npx prisma generate     # builds the database client (also runs on npm install / npm run build)
   npx prisma db push      # creates / updates all tables to match prisma/schema.prisma
   npm run seed            # optional: creates the admin user + default content right away
   ```

   **No terminal access?** Open hPanel → Databases → **phpMyAdmin**, select your database, *Import* → `prisma/hostinger-setup.sql`. It creates exactly the same tables. The default content is created automatically when the site first starts.
5. **After changing `prisma/schema.prisma`** later, run `npx prisma db push` again. It adds new tables and columns without deleting data (Prisma warns you before anything destructive). `npm run db:studio` opens a visual table browser.

**Moving from the old MongoDB version?** The new site seeds itself, so you only need to re-enter content you changed (profile, projects) and re-upload images, or ask me for a one-time migration script.

## Deployment guide — codebymamoon.com

### 1. Database: Hostinger MySQL
Follow **Database: Hostinger MySQL setup** above, then run `npx prisma db push` once.

### 2. Email: SMTP
- **Gmail:**
  1. Turn on 2-Step Verification.
  2. Go to Google Account → Security → **App passwords** and create one for "Mail".
  3. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=you@gmail.com`, `SMTP_PASS=<app password>`.
- **Domain email** (recommended, e.g. `hello@codebymamoon.com` on Zoho or Hostinger): use that provider's SMTP host on port 465. Add their **SPF/DKIM** DNS records so alerts don't land in spam.
- Set `CONTACT_TO_EMAIL` to the inbox where you want inquiry alerts.
- After deploying, use **Admin → Account & Email → Send test email**.

### 3a. Deploy to Vercel (easiest)
1. Push the project to GitHub, then go to vercel.com → **New Project** → import it.
2. Add every variable from `.env.example` in Settings → Environment Variables. **Use Cloudinary for uploads:** Vercel's disk is temporary, so local uploads would disappear. Create a free Cloudinary account and copy the cloud name, API key and secret.
3. Deploy. Then go to Settings → Domains, add `codebymamoon.com` and `www.codebymamoon.com`, and set the DNS records Vercel shows you at your registrar: an `A` record `76.76.21.21` for the root and a `CNAME` to `cname.vercel-dns.com` for www.

### 3b. Deploy on Hostinger Node.js hosting
Hostinger's **Business / Cloud plans** can run Node.js apps: hPanel → **Websites → Add website → Node.js app**. Then:
1. Connect your GitHub repository (or upload the zip).
2. Choose Node 22, build command `npm run build`, start command `npm start`.
3. Add every variable from `.env.example` in the app's **Environment variables**. Use `localhost` as the database host.
4. Deploy, then connect `codebymamoon.com` in the domain settings. SSL is issued automatically.
5. Images: use **Cloudinary**, or set `UPLOAD_DIR` to a folder outside the deployment directory so uploads survive redeploys.

### 3c. Deploy to a VPS (Hostinger VPS, DigitalOcean, Contabo…)

```bash
# Ubuntu 22.04/24.04
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs nginx
git clone <your-repo> /var/www/codebymamoon && cd /var/www/codebymamoon
cp .env.example .env.local && nano .env.local      # fill everything
npm ci && npm run build
sudo npm i -g pm2 && pm2 start npm --name codebymamoon -- start && pm2 save && pm2 startup
```

Nginx (`/etc/nginx/sites-available/codebymamoon`):

```nginx
server {
  server_name codebymamoon.com www.codebymamoon.com;
  client_max_body_size 10M;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/codebymamoon /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d codebymamoon.com -d www.codebymamoon.com
```

- **DNS:** add `A` records for `@` and `www` pointing to your VPS IP.
- **Updates:** `git pull && npm ci && npm run build && pm2 restart codebymamoon`.
- **Backups:** back up `storage/uploads` if you use local storage, and the MySQL database (hPanel → Databases → backups, or `mysqldump`).
- **Prisma on the server:** `npm ci` runs `prisma generate`. Run `npx prisma db push` after pulling a schema change.

### 4. After going live
1. Sign in at `https://codebymamoon.com/admin` and change the password in Account & Email.
2. In **Profile & Hero**, upload your photo and CV and add your real stats, GitHub, LinkedIn and WhatsApp.
3. Replace or edit the starter projects in **Projects** and upload real screenshots.
4. **Google Search Console:**
   1. Add the property and choose the *HTML tag* method.
   2. Paste the tag in **SEO & Settings** and save. Then click *Verify*.
   3. Submit `https://codebymamoon.com/sitemap.xml`.
5. Optional: add your GA4 ID in SEO & Settings.

## Testing

```bash
./test/run.sh            # fresh MySQL database + SMTP catcher + production build + 110 end-to-end checks
./test/run.sh --ui && python3 test/ui-smoke.py   # 33 browser checks (Playwright)
```

`test/run.sh` needs a local MySQL or MariaDB server (it recreates the database named in `DATABASE_URL` from `prisma/hostinger-setup.sql`).

The suite covers:
- **Login and auth:** login, lockout, forged tokens, session revocation.
- **Uploads:** WebP conversion, SVG and fake-file rejection, path traversal.
- **Content and SEO:** profile, project and service CRUD reflected live on the site; SEO tags, JSON-LD, sitemap and robots.
- **Blog:** drafts hidden, publish/unpublish, duplicate slugs, Markdown rendering, script stripping, article meta tags, sitemap/RSS entries.
- **FAQ chat, WhatsApp & Calendly:** chip and typed answers (incl. Roman Urdu), fallback with WhatsApp, buttons never overlapping on desktop or mobile, Calendly loading on demand.
- **Contact form:** the form → database → HTML email alert and auto-reply, honeypot, rate limit.
- **Inbox:** status filters, search, bulk actions.

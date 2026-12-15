// Adds the two newer case studies to an existing database:  node scripts/add-projects.mjs
// Only creates projects whose slug does not exist yet, so edits made in /admin/projects are never overwritten.
import { config as loadEnv } from 'dotenv';

loadEnv({ path: ['.env.local', '.env'], quiet: true });
const { prisma } = await import('../lib/db.js');

const NEW_PROJECTS = [
  {
    title: 'AI E-commerce Store',
    slug: 'ai-ecommerce-store',
    category: 'fullstack',
    summary: 'A complete online store with a customer storefront, admin dashboard and AI tools for product copy and sales questions.',
    description: 'A full e-commerce platform: a storefront with catalog, cart, wishlist, coupons, reviews and order tracking, plus an admin panel for products, inventory, orders, customers and analytics. An AI sales assistant and a product-description generator are built in.',
    challenge: 'Writing product descriptions by hand and reading sales patterns from raw order data took time that a small store team did not have.',
    solution: 'A Next.js app with a separate admin area, Stripe payment integration, email verification and password recovery, and OpenAI-powered tools for product copy and sales questions.',
    results: [
      'Storefront with catalog, cart, wishlist, coupons and product reviews',
      'Admin dashboard with analytics, inventory, orders, customers and subscribers',
      'AI tools for product descriptions and plain-language sales questions',
    ],
    client: '',
    year: '2026',
    coverImage: '/images/projects/ai-ecommerce-store.webp',
    gallery: [],
    techStack: ['Next.js 16', 'TypeScript', 'Prisma', 'NextAuth', 'Stripe', 'OpenAI', 'Recharts', 'Zustand', 'Tailwind CSS'],
    liveUrl: '',
    repoUrl: 'https://github.com/muhammadmamoon/ai-e-commerce-store',
    featured: true,
    published: true,
    order: 5,
  },
  {
    title: 'Skincare Clinic POS System',
    slug: 'skincare-clinic-pos-system',
    category: 'fullstack',
    summary: 'A point-of-sale and clinic management system for reception, billing, queue tokens, staff attendance, expenses and reports.',
    description: 'A web POS for a skincare clinic. Reception issues queue tokens, billing produces thermal receipts, and management tracks staff attendance, expenses and reports from one dashboard. Data lives in MySQL with dated backups.',
    challenge: 'The clinic handled billing, queueing and staff records on paper and separate sheets, which made daily totals and month-end reports slow and error-prone.',
    solution: 'A Next.js and MySQL app with separate reception, billing and management screens, a queue-token flow, thermal invoice printing, a login screen and dated SQL backups.',
    results: [
      'Queue tokens and billing handled from a single reception screen',
      'Receipts formatted for thermal printers from the billing screen',
      'Attendance, expenses and reports kept in one place with dated backups',
    ],
    client: '',
    year: '2026',
    coverImage: '/images/projects/skincare-pos.webp',
    gallery: [],
    techStack: ['Next.js 16', 'React 19', 'TypeScript', 'MySQL', 'mysql2', 'Tailwind CSS 4'],
    liveUrl: '',
    repoUrl: 'https://github.com/muhammadmamoon/skincare-pos',
    featured: true,
    published: true,
    order: 6,
  },
];

try {
  for (const p of NEW_PROJECTS) {
    const exists = await prisma.project.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (exists) {
      console.log(`skipped (already exists): ${p.slug}`);
      continue;
    }
    await prisma.project.create({ data: p });
    console.log(`added: ${p.slug}`);
  }
} catch (err) {
  console.error('Adding projects failed:', err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

import bcrypt from 'bcryptjs';
import config from './config.js';
import { prisma } from './db.js';
import { WHATSAPP_NUMBER } from './site-config.js';
import { DEFAULT_FAQS, DEFAULT_POSTS } from './seed-content.js';

export { DEFAULT_FAQS, DEFAULT_POSTS };

// The 5 core services, exactly as specified — editable later in /admin/services.
export const DEFAULT_SERVICES = [
  {
    title: 'n8n Workflow Automation & AI Agents',
    slug: 'n8n-workflow-automation-ai-agents',
    icon: 'Workflow',
    accent: 'violet',
    summary: 'End-to-end business process automation, webhook integrations, API orchestration, and automated reporting pipelines.',
    features: ['End-to-end business process automation', 'Webhook integrations & event triggers', 'API orchestration across your tools', 'AI agents with tool calling (OpenAI / Gemini)', 'Automated reporting pipelines (email, WhatsApp, Slack)', 'Self-hosted n8n setup, monitoring & backups'],
    pricing: 'From $300 per workflow',
    engagement: 'Fixed-price workflows or monthly automation retainer',
  },
  {
    title: 'Full-Stack Web & SaaS Development',
    slug: 'full-stack-web-saas-development',
    icon: 'CodeXml',
    accent: 'aqua',
    summary: 'High-performance web applications built with Next.js, React, Node.js, Tailwind CSS, MongoDB, and MySQL.',
    features: ['Next.js & React web apps with 95+ Lighthouse scores', 'Node.js APIs, authentication & role-based access', 'Multi-tenant SaaS with billing (Stripe)', 'MongoDB & MySQL data modelling and tuning', 'Admin dashboards, reports & exports', 'Deployment, CI/CD and performance hardening'],
    pricing: 'From $1,500 per project',
    engagement: 'Milestone-based projects or dedicated monthly development',
  },
  {
    title: 'SAP Business One (HANA & SQL) Technical Support',
    slug: 'sap-business-one-technical-support',
    icon: 'ServerCog',
    accent: 'emerald',
    summary: 'System administration, SQL/HANA query optimization, UDF/UDT setup, DTW data migration, and functional/technical troubleshooting.',
    features: ['SAP B1 system administration & upgrades', 'SQL Server / HANA query optimization', 'UDF / UDT / UDO design and setup', 'DTW data migration & cleansing', 'Approval procedures, alerts & formatted searches', 'Functional and technical troubleshooting'],
    pricing: 'From $25 / hour',
    engagement: 'Hourly support, prepaid support hours or monthly AMC',
  },
  {
    title: 'Crystal Reports & Enterprise BI Development',
    slug: 'crystal-reports-enterprise-bi',
    icon: 'FileChartColumn',
    accent: 'amber',
    summary: 'Custom SAP B1 layouts, financial statements, operational dashboards, and complex SQL/HANA stored-procedure-driven reports.',
    features: ['Custom SAP B1 print layouts (invoices, POs, delivery notes)', 'Financial statements & management reports', 'Operational dashboards and KPI scorecards', 'Stored-procedure driven SQL / HANA reports', 'Report performance tuning', 'Scheduled report distribution'],
    pricing: 'From $80 per report',
    engagement: 'Per-report pricing or report development packages',
  },
  {
    title: 'Custom Application Integration & Automation',
    slug: 'custom-application-integration',
    icon: 'Cable',
    accent: 'flare',
    summary: 'Bridging ERPs (SAP B1) with web portals, e-commerce, CRMs, and third-party APIs for real-time data sync.',
    features: ['SAP B1 Service Layer & DI API integrations', 'E-commerce sync (Shopify, WooCommerce) for orders, stock & prices', 'CRM integrations (HubSpot, Zoho, Salesforce)', 'Customer & vendor web portals on top of SAP B1', 'Real-time webhooks and scheduled sync jobs', 'Error handling, retries and audit logs'],
    pricing: 'From $800 per integration',
    engagement: 'Fixed-scope integration projects with support plans',
  },
];

export const DEFAULT_PROFILE = {
  key: 'main',
  name: 'Mamoon',
  brand: 'CodeByMamoon',
  headline: 'I build automations, ERP integrations and web platforms that run real businesses.',
  tagline: 'Full-stack developer and SAP Business One consultant helping companies automate operations, connect their systems and ship fast, reliable software.',
  roles: ['Full-Stack Developer', 'n8n Automation Engineer', 'SAP Business One Consultant', 'Crystal Reports Developer', 'Integration Architect'],
  avatarUrl: '',
  bio: 'I work where business software meets the web. For years I have supported companies running SAP Business One on SQL Server and HANA — administering systems, optimizing queries, migrating data and building Crystal Reports that management actually uses.\n\nToday I combine that ERP depth with modern full-stack engineering: Next.js and Node.js applications, SaaS platforms, and n8n automations with AI agents that remove hours of manual work every week.\n\nMy focus is simple: understand the business process first, then build software that is fast, secure and easy for teams to use.',
  resumeUrl: '',
  email: 'hello@codebymamoon.com',
  phone: `+${WHATSAPP_NUMBER}`,
  whatsapp: `+${WHATSAPP_NUMBER}`,
  location: 'Pakistan · Working worldwide (remote)',
  availability: 'Available for new projects',
  socials: { github: '', linkedin: '', whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`, twitter: '', upwork: '' },
  stats: [
    { label: 'Projects Completed', value: 40, suffix: '+' },
    { label: 'Enterprise Systems Integrated', value: 12, suffix: '+' },
    { label: 'Client Satisfaction', value: 98, suffix: '%' },
  ],
  techStack: [
    { name: 'Next.js', group: 'Web' }, { name: 'React', group: 'Web' }, { name: 'Node.js', group: 'Web' }, { name: 'Tailwind CSS', group: 'Web' },
    { name: 'MongoDB', group: 'Data' }, { name: 'MySQL', group: 'Data' }, { name: 'SQL Server', group: 'Data' }, { name: 'SAP HANA', group: 'Data' },
    { name: 'SAP Business One', group: 'ERP & BI' }, { name: 'Crystal Reports', group: 'ERP & BI' },
    { name: 'n8n', group: 'Automation' }, { name: 'OpenAI & Gemini APIs', group: 'Automation' },
  ],
};

export const DEFAULT_SETTINGS = {
  key: 'site',
  siteName: 'CodeByMamoon',
  metaTitle: 'CodeByMamoon — Full-Stack Developer, n8n Automation & SAP Business One Consultant',
  metaDescription: 'Mamoon builds high-performance Next.js web apps, n8n automations with AI agents, SAP Business One (HANA & SQL) solutions, Crystal Reports and ERP integrations for growing businesses.',
  keywords: ['Full-Stack Developer', 'Next.js Developer', 'n8n Automation', 'AI Agents', 'SAP Business One Consultant', 'SAP B1 HANA', 'Crystal Reports Developer', 'ERP Integration', 'SaaS Development', 'Pakistan'],
  ogImage: '',
  twitterHandle: '',
  googleVerification: '',
  bingVerification: '',
  gaMeasurementId: '',
  priceRange: '$$',
  areaServed: ['Pakistan', 'United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'United States', 'Worldwide'],
};

// Starter case studies (real project types) so the portfolio is never empty.
// Edit, unpublish or delete them in /admin/projects.
export const DEFAULT_PROJECTS = [
  {
    title: 'SAP B1 AI Executive Copilot',
    slug: 'sap-b1-ai-executive-copilot',
    category: 'sap',
    summary: 'A read-only AI analyst for SAP Business One (HANA) — management asks questions in English or Roman Urdu and gets charts, tables and PDF reports.',
    description: 'An executive chatbot that reads live SAP Business One data through the Service Layer and answers with executive summaries, interactive charts and one-click PDF reports. ChatGPT and Gemini can be switched per question.',
    challenge: 'Leadership needed instant answers about sales, receivables, payables and stock without waiting for custom reports — with zero risk of the AI changing ERP data.',
    solution: 'A Next.js app with seven deterministic SAP analytics tools, a two-layer read-only firewall (code + AI instructions), a full audit log, parallel Service Layer paging and an in-memory cache.',
    results: ['Answers in seconds instead of days', 'Zero write access to SAP — every call audited', 'Sales summary 3.7× faster with parallel paging'],
    year: '2026',
    coverImage: '/images/projects/sap-copilot.webp',
    techStack: ['Next.js', 'SAP Business One', 'HANA', 'Service Layer', 'OpenAI', 'Gemini', 'Recharts'],
    featured: true,
    order: 1,
  },
  {
    title: 'WhatsApp AI Voice-to-Order SaaS',
    slug: 'whatsapp-ai-voice-to-order-saas',
    category: 'integration',
    summary: 'Multi-tenant SaaS that turns WhatsApp text and voice notes into structured orders using AI, with dashboards and Stripe billing.',
    description: 'Businesses connect their WhatsApp number; customers send a voice note or message and AI extracts the order, confirms it in their language and pushes it to the merchant dashboard.',
    challenge: 'Merchants were losing orders typed by hand from hundreds of WhatsApp voice notes every day.',
    solution: 'Meta Cloud API webhooks, speech-to-text and LLM extraction, a multi-tenant MySQL schema, live order board and Stripe subscriptions.',
    results: ['Orders captured automatically from voice notes', 'APIs under 30 ms on large datasets', 'Multi-language replies (English & Roman Urdu)'],
    year: '2026',
    coverImage: '/images/projects/whatsapp-saas.webp',
    techStack: ['Next.js', 'MySQL', 'WhatsApp Cloud API', 'OpenAI', 'Stripe'],
    featured: true,
    order: 2,
  },
  {
    title: 'School Management System',
    slug: 'school-management-system',
    category: 'fullstack',
    summary: 'Desktop and web school ERP — admissions, fee collection, defaulters, attendance, exams and reports — built for speed on modest hardware.',
    description: 'A complete school management platform packaged as an Electron desktop app over a Next.js + MySQL core, designed so switching between modules feels instant.',
    challenge: 'The school relied on spreadsheets for fees and results, causing errors and slow month-end reporting.',
    solution: 'Normalized MySQL schema, paginated reports, fee vouchers, defaulter tracking and one-click backups.',
    results: ['Fee collection and defaulters in real time', 'Page switches under 200 ms', 'Daily backups with one-click restore'],
    year: '2026',
    coverImage: '/images/projects/school-system.webp',
    techStack: ['Next.js', 'MySQL', 'Electron', 'Tailwind CSS'],
    featured: false,
    order: 3,
  },
  {
    title: 'n8n Lead-to-Invoice Automation',
    slug: 'n8n-lead-to-invoice-automation',
    category: 'n8n',
    summary: 'Website leads flow into the CRM, get an AI-qualified reply, and won deals create SAP Business One sales orders automatically.',
    description: 'An n8n workflow suite that connects web forms, WhatsApp, a CRM and SAP Business One, with AI qualification and daily management reports.',
    challenge: 'Sales staff were re-typing leads into three systems and replies took hours.',
    solution: 'Webhook-triggered n8n workflows, an AI agent for lead scoring and first replies, Service Layer integration for orders, and scheduled KPI emails.',
    results: ['First reply in under 1 minute', 'No duplicate data entry', 'Daily sales pipeline report by email'],
    year: '2025',
    coverImage: '/images/projects/n8n-automation.webp',
    techStack: ['n8n', 'OpenAI', 'SAP B1 Service Layer', 'Webhooks', 'CRM API'],
    featured: true,
    order: 4,
  },
];

const readingMinutes = (md) => Math.max(1, Math.round(String(md).split(/\s+/).filter(Boolean).length / 220));

export async function ensureSeed({ resetAdmin = false } = {}) {
  const created = [];
  const users = await prisma.adminUser.count();
  if (!users || resetAdmin) {
    const passwordHash = await bcrypt.hash(config.admin.password, 12);
    await prisma.adminUser.upsert({
      where: { email: config.admin.email },
      update: { passwordHash, name: config.admin.name, failedLogins: 0, lockedUntil: null, tokenVersion: { increment: 1 } },
      create: { email: config.admin.email, name: config.admin.name, passwordHash },
    });
    created.push(`admin user ${config.admin.email}`);
  }
  if (!(await prisma.profile.findUnique({ where: { key: 'main' }, select: { id: true } }))) {
    await prisma.profile.create({ data: DEFAULT_PROFILE });
    created.push('profile');
  }
  if (!(await prisma.settings.findUnique({ where: { key: 'site' }, select: { id: true } }))) {
    await prisma.settings.create({ data: DEFAULT_SETTINGS });
    created.push('SEO settings');
  }
  if (!(await prisma.service.count())) {
    await prisma.service.createMany({ data: DEFAULT_SERVICES.map((x, i) => ({ ...x, order: i + 1 })) });
    created.push('5 core services');
  }
  if (!(await prisma.project.count())) {
    await prisma.project.createMany({ data: DEFAULT_PROJECTS.map((p) => ({ description: '', challenge: '', solution: '', results: [], gallery: [], liveUrl: '', repoUrl: '', client: '', ...p })) });
    created.push(`${DEFAULT_PROJECTS.length} starter projects`);
  }
  if (!(await prisma.faq.count())) {
    await prisma.faq.createMany({ data: DEFAULT_FAQS.map((f, i) => ({ ...f, order: i + 1 })) });
    created.push(`${DEFAULT_FAQS.length} FAQs`);
  }
  if (!(await prisma.post.count())) {
    const now = Date.now();
    for (const [i, p] of DEFAULT_POSTS.entries()) {
      await prisma.post.create({ data: { ...p, published: true, publishedAt: new Date(now - (i + 1) * 3 * 86400000), readingMinutes: readingMinutes(p.content) } });
    }
    created.push(`${DEFAULT_POSTS.length} starter articles`);
  }
  if (created.length) console.log(`[seed] created: ${created.join(', ')}`);
  return created;
}

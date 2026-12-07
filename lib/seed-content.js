// Default FAQs (chat widget) and starter articles. Edit them later in the admin panel.
export const DEFAULT_FAQS = [
  {
    question: 'What services do you offer?',
    answer: 'I offer five core services:\n• n8n workflow automation & AI agents\n• Full-stack web & SaaS development (Next.js, React, Node.js, MongoDB, MySQL)\n• SAP Business One (HANA & SQL) technical support\n• Crystal Reports & enterprise BI development\n• Custom application integration (SAP B1 ↔ e-commerce, CRMs and APIs)',
    keywords: ['services', 'offer', 'do you do', 'help with', 'work', 'specialize'],
  },
  {
    question: 'What are your rates / pricing?',
    answer: 'Pricing depends on scope. Typical starting points:\n• n8n workflows from $300 per workflow\n• Web apps & SaaS from $1,500 per project\n• SAP B1 support from $25/hour (prepaid hours or monthly AMC available)\n• Crystal Reports from $80 per report\n• Integrations from $800\nShare your requirements and I will send a fixed quote within one business day.',
    keywords: ['price', 'pricing', 'cost', 'rate', 'rates', 'budget', 'charge', 'fee', 'quote', 'hourly', 'how much', 'kitna', 'kitne', 'qeemat', 'paise', 'charges'],
  },
  {
    question: 'How long does a project take?',
    answer: 'Small automations and reports usually take 2–5 days. A business website or integration takes 1–3 weeks, and a full SaaS or ERP-connected platform 4–10 weeks. You get a timeline with milestones before we start, plus regular progress updates.',
    keywords: ['timeline', 'how long', 'time', 'duration', 'deadline', 'deliver', 'delivery', 'weeks', 'days', 'fast', 'kab tak', 'kitna time', 'kitne din'],
  },
  {
    question: 'Which technologies do you use?',
    answer: 'Web: Next.js, React, Node.js and Tailwind CSS. Databases: MongoDB, MySQL, SQL Server and SAP HANA. ERP & BI: SAP Business One (Service Layer & DI API) and Crystal Reports. Automation: n8n with OpenAI / Gemini AI agents.',
    keywords: ['tech', 'stack', 'technology', 'technologies', 'framework', 'nextjs', 'react', 'node', 'mysql', 'mongodb', 'hana', 'language'],
  },
  {
    question: 'How can I contact you or book a call?',
    answer: 'The fastest way is WhatsApp. You can also book a free 30-minute call, use the contact form on this page, or email me. I usually reply within a few hours (Pakistan time, GMT+5).',
    keywords: ['contact', 'call', 'meeting', 'book', 'whatsapp', 'email', 'reach', 'talk', 'phone', 'schedule', 'rabta', 'number', 'calendly'],
  },
  {
    question: 'Do you work with SAP Business One on HANA and SQL Server?',
    answer: 'Yes — both. I handle administration, query optimization, UDF/UDT/UDO setup, DTW data migration, approval procedures, formatted searches, Crystal Reports layouts and integrations through the Service Layer and DI API.',
    keywords: ['sap', 'business one', 'b1', 'hana', 'sql server', 'erp', 'dtw', 'udf', 'crystal'],
  },
  {
    question: 'Do you provide support after delivery?',
    answer: 'Yes. Every project includes 30 days of free bug fixes. After that you can choose prepaid support hours or a monthly maintenance plan for updates, monitoring and new features.',
    keywords: ['support', 'maintenance', 'after', 'bug', 'warranty', 'update', 'retainer'],
  },
  {
    question: 'Do you work with international clients?',
    answer: 'Yes. I work remotely with clients in Pakistan, the Gulf, the UK, Europe and the US. Payments via bank transfer, Payoneer, Wise or Upwork, and meetings are scheduled across time zones.',
    keywords: ['international', 'remote', 'abroad', 'country', 'payment', 'payoneer', 'wise', 'upwork', 'timezone', 'uae', 'saudi', 'uk', 'usa'],
  },
];

export const DEFAULT_POSTS = [
  {
    title: 'Connecting SAP Business One to Your Online Store with the Service Layer',
    slug: 'connect-sap-business-one-to-online-store-service-layer',
    excerpt: 'A practical blueprint for syncing orders, stock and prices between SAP Business One and Shopify or WooCommerce — without double data entry.',
    coverImage: '/images/projects/sap-copilot.webp',
    tags: ['SAP Business One', 'Integration', 'E-commerce'],
    metaTitle: 'Connect SAP Business One to Shopify or WooCommerce (Service Layer Guide)',
    metaDescription: 'How to sync orders, stock and prices between SAP Business One and your online store using the Service Layer, webhooks and scheduled jobs.',
    content: `If your team re-types web orders into SAP Business One, you are paying for the same work twice — and every manual step is a chance for a wrong price or a missed order. The good news: SAP B1's **Service Layer** makes a clean, reliable integration possible.

## What should sync, and in which direction?

| Data | Direction | How often |
|---|---|---|
| Orders | Store → SAP B1 (Sales Orders) | Real time (webhook) |
| Customers | Store → SAP B1 (Business Partners) | With each order |
| Stock levels | SAP B1 → Store | Every 5–15 minutes |
| Prices | SAP B1 → Store | Hourly or on change |

Keeping SAP as the **single source of truth** for stock and prices avoids conflicts.

## The building blocks

1. **Service Layer** — the REST/OData API of SAP Business One (HANA and, since recent versions, SQL Server). Log in once, reuse the session cookie, and create documents with \`POST /Orders\`.
2. **Webhooks** from Shopify or WooCommerce for new orders.
3. **A small integration service** (Node.js or an n8n workflow) that maps fields, retries on failure and logs every call.
4. **Scheduled jobs** that read \`Items\` and \`ItemWarehouseInfoCollection\` to push stock back to the store.

## Mapping tips that save days

- Match web SKUs to SAP \`ItemCode\` exactly — clean this first.
- Create one **web customer** per buyer (or a generic cash customer for guests), keyed by email.
- Store the web order number in a **UDF** on the Sales Order so you can trace and avoid duplicates.
- Handle tax and shipping as separate lines or freight, matching your accounting setup.

## Make it reliable

- **Idempotency:** before creating an order, search for the web order number in your UDF.
- **Retries with backoff** when SAP is busy, and an alert (email or WhatsApp) when something keeps failing.
- **Audit log** of every request and response — invaluable when finance asks "where did this order come from?".

## Result

Orders appear in SAP seconds after checkout, stock on the website is accurate, and your team spends time selling instead of copying data.

Want this for your store? [Book a call](/#contact) and I will map your process in 30 minutes.`,
  },
  {
    title: '7 Business Processes You Should Automate with n8n This Month',
    slug: 'business-processes-to-automate-with-n8n',
    excerpt: 'From lead follow-ups to daily sales reports — seven high-impact automations that pay for themselves in weeks, with AI agents where they actually help.',
    coverImage: '/images/projects/n8n-automation.webp',
    tags: ['n8n', 'Automation', 'AI Agents'],
    metaTitle: '7 Business Processes to Automate with n8n (with AI Agents)',
    metaDescription: 'Seven practical n8n automations for small and mid-size businesses: lead follow-up, invoices, reporting, WhatsApp alerts and more.',
    content: `**n8n** is an open-source workflow automation tool you can self-host, connect to almost any API, and extend with AI agents. Here are seven automations that consistently deliver the fastest return.

## 1. Instant lead follow-up
A form submission, WhatsApp message or email lands in your CRM, gets **scored by an AI agent**, and receives a personalised first reply within a minute.

## 2. Invoice and payment reminders
Read open invoices from your ERP or accounting tool every morning and send polite reminders at 3, 7 and 14 days overdue.

## 3. Daily management report
At 8 AM, pull yesterday's sales, collections and top customers, build a short summary and send it by email or WhatsApp.

## 4. Order-to-ERP sync
New e-commerce orders become **SAP Business One** sales orders automatically, with stock pushed back to the store.

## 5. Document processing
Supplier invoices arrive as PDF; an AI step extracts vendor, amounts and line items for approval before posting.

## 6. Customer support triage
Classify incoming emails by topic and urgency, draft a reply from your FAQ, and route complex cases to the right person.

## 7. Low-stock and credit-limit alerts
Watch stock levels and customer balances, and alert the team before a stock-out or a risky sale happens.

## Where to start

Pick the process that wastes the most hours **every week**, automate it end to end, and measure the time saved. Most of my clients recover the cost of their first workflow within a month.

Need help choosing? [Message me on WhatsApp](https://wa.me/923152831169) or [book a call](/#contact).`,
  },
];

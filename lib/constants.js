// Shared between server and browser.
export const PROJECT_CATEGORIES = [
  { id: 'fullstack', label: 'Full-Stack Web' },
  { id: 'n8n', label: 'n8n Automation' },
  { id: 'sap', label: 'SAP B1 & Crystal Reports' },
  { id: 'integration', label: 'Custom Integrations' },
];
export const categoryLabel = (id) => PROJECT_CATEGORIES.find((c) => c.id === id)?.label || id;

export const BUDGET_RANGES = ['Under $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000 – $15,000', '$15,000+', 'Not sure yet'];

// Icon names an admin can pick for a service (mapped to Lucide icons in components/icons.js).
export const SERVICE_ICONS = ['Workflow', 'CodeXml', 'ServerCog', 'FileChartColumn', 'Cable', 'Bot', 'Database', 'LayoutDashboard', 'ShoppingCart', 'Cloud', 'ShieldCheck', 'Rocket', 'Smartphone', 'Gauge', 'Plug', 'Sparkles'];

export const MESSAGE_STATUSES = ['unread', 'read', 'replied'];

export const slugify = (s) => String(s || '')
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80);

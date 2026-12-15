// Generates the starter project cover images (abstract UI illustrations) into public/images/projects.
import sharp from 'sharp';

const covers = [
  { file: 'sap-copilot', title: 'SAP B1 AI Copilot', tag: 'HANA · Service Layer · AI', a: '#6d52ff', b: '#06b6d4', kind: 'chart' },
  { file: 'whatsapp-saas', title: 'Voice-to-Order SaaS', tag: 'WhatsApp · AI · Stripe', a: '#10b981', b: '#6d52ff', kind: 'chat' },
  { file: 'school-system', title: 'School Management', tag: 'Next.js · MySQL · Electron', a: '#f59e0b', b: '#ec4899', kind: 'table' },
  { file: 'n8n-automation', title: 'Lead-to-Invoice Flow', tag: 'n8n · AI agent · SAP B1', a: '#ec4899', b: '#6d52ff', kind: 'flow' },
  { file: 'ai-ecommerce-store', title: 'AI E-commerce Store', tag: 'Next.js · Stripe · OpenAI', a: '#06b6d4', b: '#6d52ff', kind: 'chart' },
  { file: 'skincare-pos', title: 'Skincare Clinic POS', tag: 'Next.js · MySQL · Billing', a: '#f472b6', b: '#f59e0b', kind: 'table' },
];

function art(c) {
  const ui = {
    chart: [28, 46, 38, 64, 52, 80, 72, 96].map((h, i) => `<rect x="${720 + i * 44}" y="${560 - h * 3}" width="28" height="${h * 3}" rx="6" fill="url(#g)" opacity="${0.55 + i * 0.05}"/>`).join('')
      + '<path d="M720 420 C800 380 860 400 920 330 S1040 260 1060 220" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/>',
    chat: [0, 1, 2, 3].map((i) => `<rect x="${i % 2 ? 860 : 720}" y="${200 + i * 95}" width="${i % 2 ? 330 : 300}" height="70" rx="22" fill="${i % 2 ? 'url(#g)' : 'rgba(255,255,255,.14)'}"/><rect x="${(i % 2 ? 860 : 720) + 24}" y="${228 + i * 95}" width="${i % 2 ? 220 : 180}" height="12" rx="6" fill="rgba(255,255,255,.75)"/>`).join(''),
    table: [0, 1, 2, 3, 4, 5].map((i) => `<rect x="720" y="${200 + i * 62}" width="400" height="46" rx="12" fill="rgba(255,255,255,${i ? 0.09 : 0.2})"/><rect x="740" y="${216 + i * 62}" width="110" height="14" rx="7" fill="rgba(255,255,255,.6)"/><rect x="${1000 - (i * 13) % 50}" y="${216 + i * 62}" width="${80 + (i * 13) % 50}" height="14" rx="7" fill="url(#g)"/>`).join(''),
    flow: [[720, 230], [900, 180], [900, 330], [1060, 260], [1060, 430], [880, 470]].map(([x, y], i, arr) => (i ? `<path d="M${arr[i - 1][0] + 60} ${arr[i - 1][1] + 30} L${x} ${y + 30}" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none"/>` : '')).join('')
      + [[720, 230], [900, 180], [900, 330], [1060, 260], [1060, 430], [880, 470]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="120" height="60" rx="16" fill="${i % 2 ? 'url(#g)' : 'rgba(255,255,255,.16)'}" stroke="rgba(255,255,255,.35)"/><circle cx="${x + 26}" cy="${y + 30}" r="9" fill="#fff" opacity=".85"/>`).join(''),
  }[c.kind];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a0c20"/><stop offset="1" stop-color="#141a46"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
    <radialGradient id="glow1" cx=".15" cy=".2" r=".6"><stop offset="0" stop-color="${c.a}" stop-opacity=".55"/><stop offset="1" stop-color="${c.a}" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2" cx=".9" cy=".85" r=".6"><stop offset="0" stop-color="${c.b}" stop-opacity=".45"/><stop offset="1" stop-color="${c.b}" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="rgba(255,255,255,.05)"/></pattern>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)"/><rect width="1280" height="800" fill="url(#grid)"/>
  <rect width="1280" height="800" fill="url(#glow1)"/><rect width="1280" height="800" fill="url(#glow2)"/>
  <rect x="660" y="130" width="520" height="520" rx="36" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.14)"/>
  <circle cx="700" cy="160" r="7" fill="#ff5f57"/><circle cx="722" cy="160" r="7" fill="#febc2e"/><circle cx="744" cy="160" r="7" fill="#28c840"/>
  ${ui}
  <rect x="96" y="300" width="64" height="8" rx="4" fill="url(#g)"/>
  <text x="96" y="390" font-family="DejaVu Sans, Arial, sans-serif" font-size="46" font-weight="700" fill="#fff">${c.title}</text>
  <text x="98" y="440" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" fill="rgba(255,255,255,.65)">${c.tag}</text>
</svg>`;
}

for (const c of covers) {
  await sharp(Buffer.from(art(c))).webp({ quality: 80 }).toFile(`public/images/projects/${c.file}.webp`);
  console.log('wrote', c.file);
}

// Keyword matcher for the FAQ chat bot (runs in the browser, no API calls).
const STOP = new Set('a an the is are am i you your me my we our to of for in on at and or do does can could would will what which who how with about please pls hi hey sir any some there it this that be have has get kya ka ki ke hai hain ho mujhe aap ap'.split(' '));

export const normalize = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+#.\s]/g, ' ').replace(/\s+/g, ' ').trim();
const tokens = (s) => normalize(s).split(' ').filter((t) => t.length > 1 && !STOP.has(t));
const stem = (t) => t.replace(/(ing|ies|es|s)$/, '');

export const SMALL_TALK = [
  { re: /^(hi+|hello+|hey+|salam|assalam|aoa|asalam|slam|good (morning|afternoon|evening))\b/, reply: 'Hello! 👋 How can I help? Pick a topic below or type your question.' },
  { re: /\b(thanks|thank you|thx|shukriya|jazak)\b/, reply: "You're welcome! Anything else I can help with?" },
  { re: /\b(bye|goodbye|khuda hafiz|allah hafiz)\b/, reply: 'Thanks for visiting! Message me on WhatsApp anytime. 👋' },
];

// Returns { best, alternatives } — best is null when nothing matches well enough.
export function matchFaq(query, faqs) {
  const q = normalize(query);
  if (!q) return { best: null, alternatives: [] };
  const qTokens = tokens(q).map(stem);
  const scored = faqs.map((f) => {
    let score = 0;
    for (const k of f.keywords || []) {
      const kw = normalize(k);
      if (!kw) continue;
      if (kw.includes(' ') ? q.includes(kw) : qTokens.includes(stem(kw))) score += kw.includes(' ') ? 4 : 3;
    }
    const fq = new Set(tokens(f.question).map(stem));
    for (const t of qTokens) if (fq.has(t)) score += 1.5;
    const fa = new Set(tokens(f.answer).map(stem));
    for (const t of qTokens) if (fa.has(t)) score += 0.4;
    return { faq: f, score };
  }).sort((a, b) => b.score - a.score);
  const top = scored[0];
  if (!top || top.score < 2.5) return { best: null, alternatives: scored.filter((s) => s.score >= 1.2).slice(0, 3).map((s) => s.faq) };
  return { best: top.faq, alternatives: scored.slice(1).filter((s) => s.score >= Math.max(2.5, top.score * 0.6)).slice(0, 2).map((s) => s.faq) };
}

// Short chip labels for the default FAQs; questions added in the admin show as written.
const LABELS = {
  'What services do you offer?': 'Services offered',
  'What are your rates / pricing?': 'Pricing / rates',
  'How long does a project take?': 'Project timeline',
  'Which technologies do you use?': 'Tech stack',
  'How can I contact you or book a call?': 'How to contact',
  'Do you work with SAP Business One on HANA and SQL Server?': 'SAP Business One',
  'Do you provide support after delivery?': 'Support after delivery',
  'Do you work with international clients?': 'International clients',
};
export const chipLabel = (q) => LABELS[q] || String(q).replace(/\?$/, '');

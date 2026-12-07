import { Marked } from 'marked';
import { slugify } from './constants.js';

// Markdown → HTML (GitHub-flavoured: tables, fenced code, lists).
// Used by the admin live preview (trusted) and, after sanitising, by public pages.
const md = new Marked({ gfm: true, breaks: false });

export function renderMarkdown(source) {
  const html = md.parse(String(source || ''), { async: false });
  const used = new Map();
  const toc = [];
  // Give h2/h3 stable ids (for the table of contents and shareable links).
  const withIds = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    let id = slugify(text) || 'section';
    const n = used.get(id) || 0;
    used.set(id, n + 1);
    if (n) id = `${id}-${n + 1}`;
    toc.push({ id, text, level: Number(level) });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  return { html: withIds, toc };
}

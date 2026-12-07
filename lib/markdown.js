import sanitizeHtml from 'sanitize-html';
import { renderMarkdown } from './markdown-core.js';

// Server-side: Markdown → safe HTML for public article pages.
export function renderArticle(source) {
  const { html, toc } = renderMarkdown(source);
  const safe = sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'h3', 'h4', 'del', 'input'],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
      h2: ['id'], h3: ['id'],
      code: ['class'],
      th: ['align', 'style'], td: ['align', 'style'],
      input: ['type', 'checked', 'disabled'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedStyles: { th: { 'text-align': [/^(left|right|center)$/] }, td: { 'text-align': [/^(left|right|center)$/] } },
    transformTags: {
      a: (tag, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href || '') && !/^https?:\/\/(www\.)?codebymamoon\.com/i.test(attribs.href);
        return { tagName: 'a', attribs: external ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } : attribs };
      },
      img: (tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy', decoding: 'async' } }),
    },
  });
  // Wrap tables so they scroll on small screens.
  return { html: safe.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, '</table></div>'), toc };
}

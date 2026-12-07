import { ApiError } from './http.js';
import { slugify } from './constants.js';

export const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
export const list = (v, maxItems = 50, maxLen = 200) => (Array.isArray(v) ? v : String(v ?? '').split(/\n|,/))
  .map((x) => String(x).trim().slice(0, maxLen)).filter(Boolean).slice(0, maxItems);
export const bool = (v) => v === true || v === 'true' || v === 1 || v === '1';

// http(s) URLs, site-relative paths (/media/..), mailto:, or empty.
export function url(v, field) {
  const s = str(v, 600);
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const u = new URL(s);
    if (['http:', 'https:', 'mailto:'].includes(u.protocol)) return u.toString();
  } catch { /* fall through */ }
  throw new ApiError(400, `Please enter a valid link for ${field}.`, { [field]: 'Must start with https://' });
}

export function email(v, field = 'email', required = false) {
  const s = str(v, 160).toLowerCase();
  if (!s && !required) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) throw new ApiError(400, 'Please enter a valid email address.', { [field]: 'Invalid email' });
  return s;
}

export function slugFrom(v, fallback) {
  const s = slugify(v || fallback);
  if (!s) throw new ApiError(400, 'A slug is required.', { slug: 'Required' });
  return s;
}

export function required(v, field, label) {
  if (!v) throw new ApiError(400, `${label} is required.`, { [field]: 'Required' });
  return v;
}

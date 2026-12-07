import { crud } from '@/lib/crud';
import { faqPayload } from '@/lib/payloads';

const h = crud('faq', { toPayload: faqPayload, tag: 'faqs', label: 'FAQ', patchable: ['isActive'] });
export const GET = h.get;
export const PUT = h.update;
export const PATCH = h.patch;
export const DELETE = h.remove;

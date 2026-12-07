import { crud } from '@/lib/crud';
import { faqPayload } from '@/lib/payloads';

const h = crud('faq', { toPayload: faqPayload, tag: 'faqs', label: 'FAQ', patchable: ['isActive'], orderBy: [{ order: 'asc' }, { id: 'asc' }] });
export const GET = h.list;
export const POST = h.create;

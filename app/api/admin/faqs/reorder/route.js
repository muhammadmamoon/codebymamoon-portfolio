import { crud } from '@/lib/crud';
import { faqPayload } from '@/lib/payloads';

export const POST = crud('faq', { toPayload: faqPayload, tag: 'faqs', label: 'FAQ' }).reorder;

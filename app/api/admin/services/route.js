import { crud } from '@/lib/crud';
import { servicePayload } from '@/lib/payloads';

const h = crud('service', { toPayload: servicePayload, tag: 'services', label: 'Service', patchable: ['published'] });
export const GET = h.list;
export const POST = h.create;

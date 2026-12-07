import { crud } from '@/lib/crud';
import { servicePayload } from '@/lib/payloads';

const h = crud('service', { toPayload: servicePayload, tag: 'services', label: 'Service', patchable: ['published'] });
export const GET = h.get;
export const PUT = h.update;
export const PATCH = h.patch;
export const DELETE = h.remove;

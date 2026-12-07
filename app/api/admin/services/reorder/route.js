import { crud } from '@/lib/crud';
import { servicePayload } from '@/lib/payloads';

export const POST = crud('service', { toPayload: servicePayload, tag: 'services', label: 'Service' }).reorder;

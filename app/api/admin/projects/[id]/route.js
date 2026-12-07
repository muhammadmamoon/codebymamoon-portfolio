import { crud } from '@/lib/crud';
import { projectPayload } from '@/lib/payloads';

const h = crud('project', { toPayload: projectPayload, tag: 'projects', label: 'Project', patchable: ['featured', 'published'] });
export const GET = h.get;
export const PUT = h.update;
export const PATCH = h.patch;
export const DELETE = h.remove;

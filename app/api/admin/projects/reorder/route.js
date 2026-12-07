import { crud } from '@/lib/crud';
import { projectPayload } from '@/lib/payloads';

export const POST = crud('project', { toPayload: projectPayload, tag: 'projects', label: 'Project' }).reorder;

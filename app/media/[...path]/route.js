import fs from 'node:fs/promises';
import path from 'node:path';
import { uploadRoot } from '@/lib/storage';

const TYPES = { '.webp': 'image/webp', '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.gif': 'image/gif' };

// Serves files uploaded at runtime (local storage mode). Names are random and never
// overwritten, so they are cached for a year.
export async function GET(req, { params }) {
  const parts = (await params).path || [];
  const name = parts.join('/');
  if (!/^[a-z0-9-]+\.(webp|pdf|png|jpe?g|avif|gif)$/i.test(name)) return new Response('Not found', { status: 404 });
  const file = path.join(uploadRoot(), name);
  try {
    const data = await fs.readFile(file);
    return new Response(data, {
      headers: {
        'Content-Type': TYPES[path.extname(name).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': String(data.length),
        ...(name.endsWith('.pdf') ? { 'Content-Disposition': 'inline' } : {}),
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

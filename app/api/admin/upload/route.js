import { adminRoute, json, rateLimit } from '@/lib/http';
import { saveUpload } from '@/lib/storage';

// multipart/form-data: file, kind = image | avatar | document
export const POST = adminRoute(async (req, { admin }) => {
  rateLimit(`upload:${admin._id}`, 40, 60_000);
  const form = await req.formData();
  const kind = String(form.get('kind') || 'image');
  const file = form.get('file');
  const result = await saveUpload(file, { kind: kind === 'document' ? 'document' : 'image', maxWidth: kind === 'avatar' ? 800 : 2000 });
  return json(result, 201);
});

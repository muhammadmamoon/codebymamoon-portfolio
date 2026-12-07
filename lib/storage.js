import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import config, { cloudinaryEnabled } from './config.js';
import { ApiError } from './http.js';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const DOC_TYPES = ['application/pdf'];

export const uploadRoot = () => path.resolve(process.cwd(), config.uploadDir);

// Validates by real file signature, not just the declared type (SVG is refused: it can carry scripts).
function sniff(buf) {
  if (buf.length >= 4 && buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return 'application/pdf';
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg';
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  if (buf.slice(0, 3).toString() === 'GIF') return 'image/gif';
  if (buf.slice(4, 12).toString().startsWith('ftypavi')) return 'image/avif';
  return null;
}

async function toCloudinary(buf, kind, name) {
  const { cloudName, apiKey, apiSecret, folder } = config.cloudinary;
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `${kind}-${name}`;
  const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = crypto.createHash('sha1').update(toSign + apiSecret).digest('hex');
  const form = new FormData();
  form.append('file', new Blob([buf]));
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('signature', signature);
  const resourceType = kind === 'document' ? 'raw' : 'image';
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, { method: 'POST', body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(502, `Cloudinary upload failed: ${data?.error?.message || res.status}`);
  // Serve images in the best format/quality for each browser.
  return resourceType === 'image' ? data.secure_url.replace('/upload/', '/upload/f_auto,q_auto/') : data.secure_url;
}

// Saves an uploaded File (from formData). Returns { url, width, height, bytes, type }.
export async function saveUpload(file, { kind = 'image', maxWidth = 2000 } = {}) {
  if (!file || typeof file.arrayBuffer !== 'function') throw new ApiError(400, 'No file received.');
  const max = config.maxUploadMb * 1024 * 1024;
  if (file.size > max) throw new ApiError(413, `File is too large (max ${config.maxUploadMb} MB).`);
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  const allowed = kind === 'document' ? DOC_TYPES : IMAGE_TYPES;
  if (!type || !allowed.includes(type)) {
    throw new ApiError(415, kind === 'document' ? 'Please upload a PDF file.' : 'Please upload a JPG, PNG, WebP, AVIF or GIF image.');
  }
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(5).toString('hex')}`;

  if (kind === 'document') {
    if (cloudinaryEnabled()) return { url: await toCloudinary(buf, kind, name), bytes: buf.length, type };
    await fs.mkdir(uploadRoot(), { recursive: true });
    await fs.writeFile(path.join(uploadRoot(), `${name}.pdf`), buf);
    return { url: `/media/${name}.pdf`, bytes: buf.length, type };
  }

  // Images: fix orientation, cap the width and convert to WebP (small + fast).
  const animated = type === 'image/gif';
  const img = sharp(buf, { animated, failOn: 'error' }).rotate();
  const out = await img.resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 82, effort: 4 }).toBuffer({ resolveWithObject: true });
  if (cloudinaryEnabled()) {
    return { url: await toCloudinary(out.data, kind, name), width: out.info.width, height: out.info.height, bytes: out.data.length, type: 'image/webp' };
  }
  await fs.mkdir(uploadRoot(), { recursive: true });
  await fs.writeFile(path.join(uploadRoot(), `${name}.webp`), out.data);
  return { url: `/media/${name}.webp`, width: out.info.width, height: out.info.height, bytes: out.data.length, type: 'image/webp' };
}

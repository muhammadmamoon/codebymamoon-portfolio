import { adminRoute, json } from '@/lib/http';
import { cloudinaryEnabled, smtpEnabled } from '@/lib/config';

export const GET = adminRoute(async (req, { admin }) => json({
  admin: { email: admin.email, name: admin.name },
  storage: cloudinaryEnabled() ? 'cloudinary' : 'local',
  smtp: smtpEnabled(),
}));

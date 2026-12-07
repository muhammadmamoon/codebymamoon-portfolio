// Central configuration (server only). Values come from .env.local / the host's env.
const env = (k, d = '') => (process.env[k] ?? d).toString().trim();

export const SITE_URL = env('NEXT_PUBLIC_SITE_URL', 'https://codebymamoon.com').replace(/\/$/, '');

const config = {
  siteUrl: SITE_URL,
  jwtSecret: env('JWT_SECRET'),
  admin: {
    email: env('ADMIN_EMAIL', 'admin@codebymamoon.com').toLowerCase(),
    password: env('ADMIN_PASSWORD', 'ChangeMe@123'),
    name: env('ADMIN_NAME', 'Mamoon'),
  },
  smtp: {
    host: env('SMTP_HOST'),
    port: Number(env('SMTP_PORT', '465')),
    secure: env('SMTP_SECURE', env('SMTP_PORT', '465') === '465' ? 'true' : 'false') === 'true',
    user: env('SMTP_USER'),
    pass: env('SMTP_PASS'),
    from: env('MAIL_FROM'),
    to: env('CONTACT_TO_EMAIL'),
    autoReply: env('CONTACT_AUTO_REPLY', 'true') === 'true',
  },
  cloudinary: {
    cloudName: env('CLOUDINARY_CLOUD_NAME'),
    apiKey: env('CLOUDINARY_API_KEY'),
    apiSecret: env('CLOUDINARY_API_SECRET'),
    folder: env('CLOUDINARY_FOLDER', 'codebymamoon'),
  },
  uploadDir: env('UPLOAD_DIR', './storage/uploads'),
  maxUploadMb: Number(env('MAX_UPLOAD_MB', '8')),
  cookieSecure: env('COOKIE_SECURE', process.env.NODE_ENV === 'production' ? 'true' : 'false') === 'true',
};

export const cloudinaryEnabled = () => Boolean(config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret);
export const smtpEnabled = () => Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);

export default config;

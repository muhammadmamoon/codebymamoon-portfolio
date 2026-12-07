import localFont from 'next/font/local';

// Self-hosted variable fonts (no request to Google at runtime or build time).
export const inter = localFont({ src: './fonts/inter.woff2', variable: '--font-inter', display: 'swap', weight: '100 900' });
export const display = localFont({ src: './fonts/space-grotesk.woff2', variable: '--font-display', display: 'optional', weight: '300 700' });

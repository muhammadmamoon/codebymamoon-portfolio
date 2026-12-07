import Script from 'next/script';
import './globals.css';
import { inter, display } from './fonts';
import { getProfile, getServices, getSettings } from '@/lib/data';
import { SITE_URL } from '@/lib/config';
import { abs, jsonLd } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  const title = s.metaTitle || 'CodeByMamoon';
  const images = [{ url: s.ogImage ? abs(s.ogImage) : `${SITE_URL}/og`, width: 1200, height: 630, alt: title }];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${s.siteName || 'CodeByMamoon'}` },
    description: s.metaDescription,
    keywords: s.keywords,
    applicationName: s.siteName,
    authors: [{ name: 'Mamoon', url: SITE_URL }],
    creator: 'Mamoon',
    alternates: { canonical: '/' },
    openGraph: { type: 'website', url: SITE_URL, siteName: s.siteName, title, description: s.metaDescription, locale: 'en_US', images },
    twitter: { card: 'summary_large_image', title, description: s.metaDescription, ...(s.twitterHandle ? { creator: s.twitterHandle, site: s.twitterHandle } : {}), images: images.map((i) => i.url) },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    verification: {
      ...(s.googleVerification ? { google: s.googleVerification } : {}),
      ...(s.bingVerification ? { other: { 'msvalidate.01': s.bingVerification } } : {}),
    },
    formatDetection: { telephone: false },
  };
}

export const viewport = {
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#070915' }, { media: '(prefers-color-scheme: light)', color: '#f7f7fc' }],
  width: 'device-width',
  initialScale: 1,
};

// Dark by default; respects a saved choice. Runs before paint (no theme flash).
const themeScript = `(function(){try{var t=localStorage.getItem('cbm-theme');if(t!=='light'){document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})()`;

export default async function RootLayout({ children }) {
  const [profile, settings, services] = await Promise.all([getProfile(), getSettings(), getServices()]);
  const ld = JSON.stringify(jsonLd({ profile, settings, services })).replace(/</g, '\\u003c');
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      </head>
      <body className="min-h-screen font-sans">
        {children}
        {settings.gaMeasurementId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${settings.gaMeasurementId}`} strategy="lazyOnload" />
            <Script id="ga" strategy="lazyOnload">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${settings.gaMeasurementId}',{anonymize_ip:true});`}</Script>
          </>
        )}
      </body>
    </html>
  );
}

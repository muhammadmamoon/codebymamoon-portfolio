import Navbar from '@/components/site/Navbar';
import SmoothScroll from '@/components/site/SmoothScroll';
import Cursor from '@/components/site/Cursor';
import { MotionProvider } from '@/components/site/Reveal';
import Footer from '@/components/sections/Footer';
import FloatingActions from '@/components/site/FloatingActions';
import { getFaqs, getProfile } from '@/lib/data';

export default async function SiteLayout({ children }) {
  const [profile, faqs] = await Promise.all([getProfile(), getFaqs()]);
  const chatFaqs = faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, keywords: f.keywords || [] }));
  return (
    <MotionProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <SmoothScroll />
      <Cursor />
      <Navbar brand={profile.brand} />
      <main id="main">{children}</main>
      <Footer profile={profile} />
      <FloatingActions faqs={chatFaqs} />
    </MotionProvider>
  );
}

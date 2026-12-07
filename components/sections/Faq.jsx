import { Plus } from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import { whatsappLink } from '@/lib/site-config';

// FAQ accordion (no JavaScript — native <details>) + FAQPage structured data.
export default function Faq({ faqs }) {
  if (!faqs.length) return null;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="container-x grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <Reveal>
          <p className="eyebrow">FAQ</p>
          <h2 className="section-title mt-5">Questions, <span className="gradient-text">answered.</span></h2>
          <p className="mt-5 text-lg text-muted">Can&apos;t find what you need? Use the chat button in the corner or{' '}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-400 underline-offset-4 hover:underline">message me on WhatsApp</a>.
          </p>
        </Reveal>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.id ?? f.question} className="group glass rounded-2xl px-5 py-4 shadow-card open:border-brand-400/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {f.question}
                <Plus className="h-5 w-5 shrink-0 text-brand-400 transition duration-300 group-open:rotate-45" />
              </summary>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

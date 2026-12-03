import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Are homeowner quotes and logo previews free?',
    a: 'Self-serve homeowner quotes, PDF downloads, and the interactive Branded Quote & Logo Studio are free. Verified PDF schedules start from KSh 350 via Paystack M-Pesa STK Push or Card.',
  },
  {
    q: 'Can you work from my architect’s drawings?',
    a: 'Yes. Send PDFs or clear photos of architectural, structural, or services drawings directly via our WhatsApp Desk or email. We measure the trades you choose and return a PDF materials schedule.',
  },
  {
    q: 'Building from the diaspora — can you verify stage by stage?',
    a: 'Yes. Most diaspora clients verify materials before releasing each payment stage: Foundation, Walling, Ring Beam, Roofing, Septic & Cabro, and Finishes.',
  },
  {
    q: 'How accurate are the reference KSh rates?',
    a: 'All figures are planning estimates anchored to nationwide Kenya yard benchmarks across all 47 counties. Confirm exact stock prices with your local hardware yard before purchasing, or enter your own counter rates inside Specifications & Local Rates.',
  },
];

export const WalkthroughAndFaq: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <section
      id="faq"
      className="relative py-16 lg:py-20 bg-[#07101D]/45 backdrop-blur-[1px] overflow-hidden scroll-mt-24 no-print"
    >
      <div className="relative max-w-3xl mx-auto px-6">
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#F3E5AB] mb-2">
            Common Questions
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Everything you need to know
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white/95 backdrop-blur-md border border-white/25 rounded-xl overflow-hidden shadow-lg"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#1c1917] hover:bg-stone-50/80 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-600 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-stone-700 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Privacy Policy Accordion */}
        <div className="mt-8 bg-white/95 backdrop-blur-md border border-white/25 rounded-xl overflow-hidden shadow-lg">
          <button
            type="button"
            aria-expanded={privacyOpen}
            onClick={() => setPrivacyOpen(!privacyOpen)}
            className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[#1c1917] hover:bg-stone-50/80 transition-colors"
          >
            <span>Privacy Policy &amp; Terms (Kenya Data Protection Act 2019)</span>
            <ChevronDown
              className={`w-4 h-4 text-stone-600 shrink-0 transition-transform ${
                privacyOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
          {privacyOpen && (
            <div className="px-6 pb-5 text-xs text-stone-700 space-y-2.5 leading-relaxed">
              <p>
                <strong className="text-[#1c1917]">1. What we collect:</strong> Contact
                details, county/town, project measurements, and any architectural drawings
                submitted—used solely to prepare your estimate and deliver your PDF.
              </p>
              <p>
                <strong className="text-[#1c1917]">2. Third-party processing:</strong>{' '}
                Requests submitted via external links use Google Workspace (Forms, Drive,
                Gmail), Paystack (M-Pesa/card payments), and WhatsApp (delivery and support).
                We never sell your details.
              </p>
              <p>
                <strong className="text-[#1c1917]">3. Retention &amp; deletion:</strong>{' '}
                Records are retained up to 12 months for revisions. Request access or deletion
                anytime via our{' '}
                <a
                  href="https://wa.me/254740692214"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#B8470F] hover:underline"
                >
                  WhatsApp Desk
                </a>{' '}
                or bldsmartkenya@gmail.com.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

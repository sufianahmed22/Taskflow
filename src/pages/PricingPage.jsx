import React from 'react';
import SEO from '../components/common/SEO';
import PricingSection from '../components/billing/PricingSection';
import { BILLING_TEXT as T } from '../content/labels';

export default function PricingPage() {
  return (
    <div className="py-12 space-y-8">
      <SEO title="Pricing | TaskFlow" description="Three simple plans. Payments run in Stripe test mode: no real money is charged." />
      <h1 className="sr-only">{T.pricingTitle}</h1>
      <PricingSection />
      <section className="max-w-3xl mx-auto px-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2">
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{T.faqTitle}</h2>
        <p>{T.faq1}</p>
        <p>{T.faq2}</p>
        <p>{T.faq3}</p>
      </section>
    </div>
  );
}

import { ArrowLeft } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { PolicySlug } from '../types/event';

interface PolicyPageProps {
  slug: PolicySlug;
  onBack: () => void;
  onSwitchPolicy: (slug: PolicySlug) => void;
}

const POLICY_TABS: Array<{ slug: PolicySlug; label: string }> = [
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms & Conditions' },
  { slug: 'refund-policy', label: 'Refund Policy' },
  { slug: 'contact-info', label: 'Organizer Info' },
];

export function PolicyPage({ slug, onBack, onSwitchPolicy }: PolicyPageProps) {
  const { organizer } = EVENT_CONFIG;

  return (
    <main className="min-h-[75vh] bg-[#FBF8F1] py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#101A3B]/75 hover:text-[#101A3B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {EVENT_CONFIG.eventName}</span>
        </button>

        {/* Policy Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 border-b border-[#101A3B]/12">
          {POLICY_TABS.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => onSwitchPolicy(tab.slug)}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                slug === tab.slug
                  ? 'bg-[#101A3B] text-white'
                  : 'text-[#101A3B]/70 hover:bg-[#101A3B]/8'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <article className="bg-white rounded-2xl border border-[#101A3B]/12 p-6 sm:p-10 space-y-6 text-[#101A3B]/85 leading-relaxed">
          {slug === 'privacy-policy' && (
            <>
              <header className="space-y-1 pb-4 border-b border-[#101A3B]/10">
                <h1 className="text-3xl font-bold text-[#101A3B]">Privacy Policy</h1>
                <p className="text-sm text-[#101A3B]/60">Last updated: December 2026 · {organizer.legalName}</p>
              </header>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">1. Information We Collect</h2>
                <p>
                  When you purchase passes or submit an inquiry for {EVENT_CONFIG.eventName}, we collect your full name, email address, 10-digit mobile/WhatsApp number, ticket tier selection, and payment confirmation reference returned by Razorpay. We never store your card number, CVV, or UPI PIN on our servers.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">2. How We Use Your Data</h2>
                <p>
                  Your details are used strictly to issue your unique Digital QR Entry Pass, verify identity at event entry gates, send urgent schedule or weather updates, and respond to support queries.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">3. Data Protection &amp; Third Parties</h2>
                <p>
                  Payments are processed over encrypted connections by Razorpay Software Private Limited. Attendee data is never sold or rented to advertisers. To request deletion or correction of your record, email {organizer.supportEmail}.
                </p>
              </section>
            </>
          )}

          {slug === 'terms' && (
            <>
              <header className="space-y-1 pb-4 border-b border-[#101A3B]/10">
                <h1 className="text-3xl font-bold text-[#101A3B]">Terms &amp; Conditions</h1>
                <p className="text-sm text-[#101A3B]/60">Last updated: December 2026 · {organizer.legalName}</p>
              </header>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">1. Ticket Validity &amp; Entry</h2>
                <p>
                  Each QR pass admits the stated number of guests once at {EVENT_CONFIG.venueName} on {EVENT_CONFIG.dateDisplay}. A valid government-issued photo ID matching the booking holder may be required at wristband exchange.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">2. Prohibited Items &amp; Safety</h2>
                <p>
                  Chinese manjha, nylon, plastic, or glass-coated synthetic kite threads are strictly prohibited under law. Security personnel reserve the right to confiscate banned string or deny entry without refund to guests violating venue safety guidelines.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">3. Photography &amp; Liability</h2>
                <p>
                  By entering the festival grounds, attendees acknowledge that event photography and videography may be used for festival highlights. {organizer.legalName} is not responsible for lost personal belongings or weather-related delays outside organizer control.
                </p>
              </section>
            </>
          )}

          {slug === 'refund-policy' && (
            <>
              <header className="space-y-1 pb-4 border-b border-[#101A3B]/10">
                <h1 className="text-3xl font-bold text-[#101A3B]">Refund &amp; Cancellation Policy</h1>
                <p className="text-sm text-[#101A3B]/60">Last updated: December 2026 · {organizer.legalName}</p>
              </header>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">1. Buyer-Initiated Cancellations</h2>
                <p>
                  Cancellation requests received on or before 7 January 2027 (7 days prior to the event) are eligible for an 85% refund of the pass price (excluding the 2% payment convenience fee). Requests received after 7 January 2027 are non-refundable, though passes remain transferable.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">2. Refund Processing Timeline</h2>
                <p>
                  Approved refunds are credited back to the original payment source (UPI/Card/Netbanking) via Razorpay within 5 to 7 working days.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-lg font-bold text-[#101A3B]">3. Event Postponement or Cancellation</h2>
                <p>
                  In the rare event of cancellation due to extreme weather or municipal directive, ticket holders may choose either a 100% pass refund or automatic transfer to the rescheduled date.
                </p>
              </section>
            </>
          )}

          {slug === 'contact-info' && (
            <>
              <header className="space-y-1 pb-4 border-b border-[#101A3B]/10">
                <h1 className="text-3xl font-bold text-[#101A3B]">Contact &amp; Organizer Information</h1>
                <p className="text-sm text-[#101A3B]/60">Merchant &amp; KYC disclosure editable in src/config/eventConfig.ts</p>
              </header>
              <dl className="divide-y divide-[#101A3B]/10 text-sm">
                {[
                  { label: 'Legal Entity Name', value: organizer.legalName },
                  { label: 'Owner Name', value: organizer.ownerName },
                  { label: 'Developer Name', value: organizer.developerName },
                  { label: 'Event / Brand Name', value: organizer.brandName },
                  { label: 'CIN / Registration No.', value: organizer.cinOrRegNo },
                  { label: 'GSTIN', value: organizer.gstin },
                  { label: 'Registered Office Address', value: organizer.registeredAddress },
                  { label: 'Customer Support Phone', value: organizer.supportPhone },
                  { label: 'Support Email', value: organizer.supportEmail },
                  { label: 'Grievance Officer', value: organizer.grievanceOfficer },
                  { label: 'Support Operating Hours', value: organizer.operatingHours },
                ].map((row) => (
                  <div key={row.label} className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                    <dt className="font-semibold text-[#101A3B]">{row.label}</dt>
                    <dd className="sm:col-span-2 text-[#101A3B]/80">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </article>
      </div>
    </main>
  );
}

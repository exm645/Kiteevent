import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import { submitContactQuery } from '../services/dataService';
import type { QueryCategory } from '../types/event';
import { buildWhatsAppUrl, normalizeIndianPhone } from '../utils/bookingUtils';

const QUERY_CATEGORIES: QueryCategory[] = [
  'Ticket Issue',
  'Bulk/Group Booking',
  'Food Stall / Sponsorship',
  'General',
];

interface ContactAndVenueProps {
  onQuerySubmitted?: () => void;
}

export function ContactAndVenue({ onQuerySubmitted }: ContactAndVenueProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<QueryCategory>('General');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanedPhone = normalizeIndianPhone(phone);
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile or WhatsApp number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please share a brief message (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitContactQuery({
        name,
        phone: cleanedPhone,
        email,
        category,
        message,
      });
      setSubmittedRef(saved.id);
      setName('');
      setPhone('');
      setEmail('');
      setCategory('General');
      setMessage('');
      onQuerySubmitted?.();
    } catch {
      setErrorMsg('Could not submit your query. Please try again or reach us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#FBF8F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-sm font-semibold text-[#EA580C] mb-2">
            Venue &amp; Support
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101A3B]">
            Questions, group bookings, or stall inquiries
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Smart Query Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#101A3B]/12 p-6 sm:p-8 flex flex-col">
            <h3 className="text-xl font-bold text-[#101A3B] mb-1">
              Send a message to the SkyFest desk
            </h3>
            <p className="text-sm text-[#101A3B]/65 mb-6">
              Our operations team responds within 4 business hours via email or WhatsApp.
            </p>

            {submittedRef ? (
              <div className="flex-1 flex flex-col items-start justify-center py-8 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#0F766E]/12 text-[#0F766E] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#101A3B]">
                    Query received
                  </h4>
                  <p className="mt-1 text-sm text-[#101A3B]/72 max-w-md">
                    Thank you for writing in. Reference ID{' '}
                    <span className="font-mono text-[#101A3B] font-semibold">
                      {submittedRef.slice(0, 12).toUpperCase()}
                    </span>{' '}
                    has been saved for our team.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#101A3B] text-white text-sm font-medium cursor-pointer"
                >
                  Submit Another Query
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="query-name"
                      className="block text-sm font-medium text-[#101A3B] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="query-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Desai"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/18 text-sm text-[#101A3B] placeholder:text-[#101A3B]/40 focus:outline-none focus:border-[#EA580C]"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="query-phone"
                      className="block text-sm font-medium text-[#101A3B] mb-1.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="query-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/18 text-sm text-[#101A3B] placeholder:text-[#101A3B]/40 focus:outline-none focus:border-[#EA580C]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="query-email"
                      className="block text-sm font-medium text-[#101A3B] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="query-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.in"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/18 text-sm text-[#101A3B] placeholder:text-[#101A3B]/40 focus:outline-none focus:border-[#EA580C]"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="query-category"
                      className="block text-sm font-medium text-[#101A3B] mb-1.5"
                    >
                      Category
                    </label>
                    <select
                      id="query-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as QueryCategory)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/18 text-sm text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
                    >
                      {QUERY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="query-message"
                    className="block text-sm font-medium text-[#101A3B] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="query-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your ticket question, group size, or sponsorship idea..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/18 text-sm text-[#101A3B] placeholder:text-[#101A3B]/40 focus:outline-none focus:border-[#EA580C] resize-y"
                    required
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#101A3B] hover:bg-[#182654] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Submit Query'}
                </button>
              </form>
            )}
          </div>

          {/* Venue Card + Embedded Map */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#101A3B]/12 overflow-hidden flex flex-col">
            <div className="relative h-56 sm:h-64 bg-[#E6ECF5] border-b border-[#101A3B]/10">
              <iframe
                title={`Map showing ${EVENT_CONFIG.venueName}`}
                src={EVENT_CONFIG.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
            </div>

            <div className="p-6 flex flex-col flex-1 justify-between gap-5">
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-[#EA580C] mb-1">
                    Event Venue
                  </p>
                  <h3 className="text-xl font-bold text-[#101A3B]">
                    {EVENT_CONFIG.venueName}
                  </h3>
                </div>

                <p className="text-sm text-[#101A3B]/75 flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#101A3B]/50 shrink-0 mt-0.5" />
                  <span>{EVENT_CONFIG.venueAddress}</span>
                </p>

                <div className="pt-2 space-y-2 text-sm text-[#101A3B]/80">
                  <a
                    href={`tel:${EVENT_CONFIG.organizer.supportPhone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2.5 hover:text-[#EA580C] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#101A3B]/50 shrink-0" />
                    <span className="font-mono">{EVENT_CONFIG.whatsappDisplay}</span>
                  </a>
                  <a
                    href={`mailto:${EVENT_CONFIG.supportEmail}`}
                    className="flex items-center gap-2.5 hover:text-[#EA580C] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#101A3B]/50 shrink-0" />
                    <span>{EVENT_CONFIG.supportEmail}</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={EVENT_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#101A3B] hover:bg-[#182654] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
                <a
                  href={buildWhatsAppUrl(
                    EVENT_CONFIG.whatsappNumber,
                    EVENT_CONFIG.whatsappDefaultMessage
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

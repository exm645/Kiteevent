import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import {
  createConfirmedBooking,
  getInitialSelections,
  isLiveRazorpayConfigured,
  openLiveRazorpayCheckout,
} from '../services/dataService';
import type { BookingRecord, BookingSelection, PassTierId, TicketTier } from '../types/event';
import {
  calculatePriceBreakdown,
  formatInr,
  getRemainingSeats,
  validateAttendeeInput,
  type AttendeeValidationErrors,
} from '../utils/bookingUtils';
import { DigitalPassCard } from './DigitalPassCard';

interface BookingModalProps {
  isOpen: boolean;
  tiers: TicketTier[];
  initialTierId?: PassTierId;
  onClose: () => void;
  onBookingCompleted: (booking: BookingRecord) => void;
}

type Step = 1 | 2 | 3 | 4;

export function BookingModal({
  isOpen,
  tiers,
  initialTierId,
  onClose,
  onBookingCompleted,
}: BookingModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [selections, setSelections] = useState<BookingSelection[]>(() =>
    getInitialSelections(initialTierId)
  );
  const [attendeeName, setAttendeeName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AttendeeValidationErrors>({});
  const [paymentTab, setPaymentTab] = useState<'upi' | 'card'>('upi');
  const [upiId, setUpiId] = useState('guest@okaxis');
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelections(getInitialSelections(initialTierId));
      setFieldErrors({});
      setPaymentError(null);
      setConfirmedBooking(null);
      setProcessing(false);
    }
  }, [isOpen, initialTierId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !processing) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, processing, onClose]);

  if (!isOpen) return null;

  const breakdown = calculatePriceBreakdown(
    selections,
    tiers,
    EVENT_CONFIG.platformFeeRate
  );

  const updateQty = (tierId: PassTierId, delta: number) => {
    const tier = tiers.find((t) => t.id === tierId);
    if (!tier) return;
    const remaining = getRemainingSeats(tier);
    const maxAllowed = Math.min(remaining, EVENT_CONFIG.maxPassesPerOrder);

    setSelections((prev) =>
      prev.map((sel) => {
        if (sel.tierId !== tierId) return sel;
        const nextQty = Math.max(0, Math.min(maxAllowed, sel.quantity + delta));
        return { ...sel, quantity: nextQty };
      })
    );
  };

  const handleContinueToDetails = () => {
    if (breakdown.totalTickets === 0) return;
    setStep(2);
  };

  const handleContinueToPayment = () => {
    const errors = validateAttendeeInput({ name: attendeeName, email, phone });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setPaymentError(null);
    setStep(3);
  };

  const finalizeBooking = async (paymentId: string, method: string) => {
    setProcessing(true);
    setPaymentError(null);
    try {
      const booking = await createConfirmedBooking({
        attendeeName,
        email,
        phone,
        selections,
        paymentId,
        paymentMethod: method,
      });
      setConfirmedBooking(booking);
      setStep(4);
      onBookingCompleted(booking);
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Unable to finalize booking.');
    } finally {
      setProcessing(false);
    }
  };

  const handleLiveRazorpayPay = async () => {
    setProcessing(true);
    setPaymentError(null);
    await openLiveRazorpayCheckout({
      amountInr: breakdown.totalInr,
      attendeeName,
      email,
      phone,
      description: breakdown.items.map((i) => `${i.tierName} x${i.quantity}`).join(', '),
      onSuccess: (paymentId, method) => {
        void finalizeBooking(paymentId, method);
      },
      onFailure: (message) => {
        setProcessing(false);
        setPaymentError(message);
      },
    });
  };

  const handleSimulatedSuccess = () => {
    const fakePayId = `pay_Test${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
    const methodLabel = paymentTab === 'upi' ? `UPI · ${upiId.trim() || 'Test'}` : 'Card · Visa Demo';
    void finalizeBooking(fakePayId, methodLabel);
  };

  const handleSimulatedFailure = () => {
    setPaymentError(
      'Payment declined (simulated test failure). No amount was charged — retry using Simulate Success.'
    );
  };

  const stepLabels = ['Select Passes', 'Attendee Details', 'Payment', 'Your Pass'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Book festival tickets"
      className="fixed inset-0 z-50 bg-[#0B1228]/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={() => {
        if (!processing) onClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl bg-[#FBF8F1] rounded-t-3xl sm:rounded-2xl border border-[#101A3B]/15 shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-5 py-4 bg-[#101A3B] text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-lg font-bold leading-tight">
              {step === 4 ? 'Digital Entry Pass' : `Book ${EVENT_CONFIG.shortName} Passes`}
            </h2>
            <p className="text-xs text-white/70 mt-0.5">
              Step {step} of 4 · {stepLabels[step - 1]}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close booking dialog"
            onClick={onClose}
            disabled={processing}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-[#101A3B]/10 shrink-0">
          <div
            className="h-full bg-[#EA580C] transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {/* STEP 1: Select Passes */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="divide-y divide-[#101A3B]/10 border-y border-[#101A3B]/10">
                {tiers.map((tier) => {
                  const sel = selections.find((s) => s.tierId === tier.id);
                  const qty = sel?.quantity ?? 0;
                  const remaining = getRemainingSeats(tier);
                  const isSoldOut = remaining === 0;
                  const maxAllowed = Math.min(remaining, EVENT_CONFIG.maxPassesPerOrder);

                  return (
                    <div
                      key={tier.id}
                      className="py-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <h3 className="font-semibold text-base text-[#101A3B]">
                            {tier.name}
                          </h3>
                          {tier.isPopular && (
                            <span className="text-xs font-semibold text-[#EA580C]">
                              Most Popular
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#101A3B]/65 mt-0.5">
                          Admits {tier.personsPerPass} · {tier.kiteKitSummary}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs">
                          <span className="font-mono tabular-nums text-sm font-bold text-[#101A3B]">
                            {formatInr(tier.priceInr)}
                          </span>
                          <span
                            className={`font-mono tabular-nums ${
                              isSoldOut ? 'text-[#B91C1C]' : 'text-[#0F766E]'
                            }`}
                          >
                            {isSoldOut ? 'Sold out' : `${remaining} left`}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${tier.name}`}
                          disabled={qty === 0}
                          onClick={() => updateQty(tier.id, -1)}
                          className="w-10 h-10 rounded-xl border border-[#101A3B]/20 bg-white flex items-center justify-center text-[#101A3B] hover:bg-[#F2ECDE] disabled:opacity-35 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span
                          className="w-7 text-center font-mono tabular-nums font-semibold text-base"
                          data-testid={`qty-${tier.id}`}
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${tier.name}`}
                          disabled={isSoldOut || qty >= maxAllowed}
                          onClick={() => updateQty(tier.id, 1)}
                          className="w-10 h-10 rounded-xl border border-[#101A3B] bg-[#101A3B] text-white flex items-center justify-center hover:bg-[#182654] disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Breakdown */}
              <div className="rounded-xl bg-white border border-[#101A3B]/10 p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#101A3B]/72">
                  <span>
                    Subtotal ({breakdown.totalTickets} pass{breakdown.totalTickets === 1 ? '' : 'es'} · {breakdown.totalAttendees} guest{breakdown.totalAttendees === 1 ? '' : 's'})
                  </span>
                  <span className="font-mono tabular-nums">{formatInr(breakdown.subtotalInr)}</span>
                </div>
                <div className="flex justify-between text-[#101A3B]/72">
                  <span>Convenience Fee (2%)</span>
                  <span className="font-mono tabular-nums">{formatInr(breakdown.platformFeeInr)}</span>
                </div>
                <div className="pt-2 border-t border-[#101A3B]/10 flex justify-between font-bold text-base text-[#101A3B]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums" data-testid="booking-total">
                    {formatInr(breakdown.totalInr)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Attendee Details */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-[#101A3B]/70">
                Enter the primary ticket holder&apos;s details. Your QR pass and receipt will be linked to this email and mobile number.
              </p>

              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-sm font-medium text-[#101A3B] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={attendeeName}
                  onChange={(e) => {
                    setAttendeeName(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="As on government ID"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white border border-[#101A3B]/20 text-sm text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
                />
                {fieldErrors.name && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C] mt-1">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-email"
                  className="block text-sm font-medium text-[#101A3B] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="you@example.in"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white border border-[#101A3B]/20 text-sm text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
                />
                {fieldErrors.email && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C] mt-1">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-sm font-medium text-[#101A3B] mb-1.5"
                >
                  10-Digit Indian Mobile / WhatsApp
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3.5 rounded-l-xl bg-[#F2ECDE] border border-r-0 border-[#101A3B]/20 text-sm font-mono text-[#101A3B]/80">
                    +91
                  </span>
                  <input
                    id="booking-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={14}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="98250 12345"
                    className="flex-1 min-h-[46px] px-3.5 py-2.5 rounded-r-xl bg-white border border-[#101A3B]/20 text-sm font-mono text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                {fieldErrors.phone && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C] mt-1">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-[#F2ECDE] p-4 text-xs text-[#101A3B]/75 space-y-1">
                <p className="font-semibold text-[#101A3B]">Order Summary</p>
                {breakdown.items.map((item) => (
                  <div key={item.tierId} className="flex justify-between">
                    <span>
                      {item.tierName} × {item.quantity}
                    </span>
                    <span className="font-mono tabular-nums">{formatInr(item.lineTotalInr)}</span>
                  </div>
                ))}
                <div className="pt-1.5 border-t border-[#101A3B]/12 flex justify-between font-bold text-[#101A3B]">
                  <span>Total (incl. 2% fee)</span>
                  <span className="font-mono tabular-nums">{formatInr(breakdown.totalInr)}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Razorpay Checkout (Live or Interactive Demo) */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden border border-[#101A3B]/20 bg-white">
                {/* Razorpay-styled Checkout Header */}
                <div className="bg-[#0C2454] text-white px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-white/75">{EVENT_CONFIG.eventName}</p>
                    <p className="font-mono tabular-nums text-2xl font-bold mt-0.5">
                      {formatInr(breakdown.totalInr)}
                    </p>
                  </div>
                  <div className="text-right text-xs text-white/80">
                    <span className="inline-flex items-center gap-1 font-medium text-[#93C5FD]">
                      <ShieldCheck className="w-4 h-4" />
                      {isLiveRazorpayConfigured ? 'Razorpay Live' : 'Test Checkout'}
                    </span>
                    <p className="mt-0.5 text-white/60">{phone}</p>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {isLiveRazorpayConfigured ? (
                    <div className="space-y-4">
                      <p className="text-sm text-[#101A3B]/75">
                        Proceed to the secure Razorpay window to pay via UPI, Debit/Credit Card, Netbanking, or Wallet.
                      </p>
                      <button
                        type="button"
                        onClick={handleLiveRazorpayPay}
                        disabled={processing}
                        className="w-full min-h-[48px] rounded-xl bg-[#0C2454] hover:bg-[#101A3B] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
                      >
                        {processing ? 'Opening Razorpay...' : `Pay ${formatInr(breakdown.totalInr)} with Razorpay`}
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-[#101A3B]/65">
                        Preview mode is active (no Razorpay live keys configured). Simulate a UPI or Card payment below to generate a real QR pass.
                      </p>

                      {/* Payment Method Tabs */}
                      <div className="grid grid-cols-2 gap-2 p-1 bg-[#F2ECDE] rounded-xl">
                        <button
                          type="button"
                          onClick={() => setPaymentTab('upi')}
                          className={`min-h-[42px] rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer ${
                            paymentTab === 'upi'
                              ? 'bg-white text-[#101A3B] shadow-sm'
                              : 'text-[#101A3B]/65'
                          }`}
                        >
                          <Smartphone className="w-4 h-4" />
                          UPI / QR
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentTab('card')}
                          className={`min-h-[42px] rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer ${
                            paymentTab === 'card'
                              ? 'bg-white text-[#101A3B] shadow-sm'
                              : 'text-[#101A3B]/65'
                          }`}
                        >
                          <CreditCard className="w-4 h-4" />
                          Card
                        </button>
                      </div>

                      {paymentTab === 'upi' ? (
                        <div>
                          <label
                            htmlFor="demo-upi"
                            className="block text-xs font-medium text-[#101A3B]/75 mb-1.5"
                          >
                            UPI ID (Test)
                          </label>
                          <input
                            id="demo-upi"
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/18 text-sm font-mono text-[#101A3B]"
                          />
                        </div>
                      ) : (
                        <div className="rounded-xl bg-[#FBF8F1] border border-[#101A3B]/15 p-3.5 text-sm space-y-1">
                          <p className="font-mono text-[#101A3B]">4111 •••• •••• 1111</p>
                          <p className="text-xs text-[#101A3B]/60">
                            Visa Test Card · Exp 12/29 · CVV •••
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={handleSimulatedSuccess}
                          disabled={processing}
                          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
                        >
                          {processing ? 'Verifying...' : 'Simulate Payment Success'}
                        </button>
                        <button
                          type="button"
                          onClick={handleSimulatedFailure}
                          disabled={processing}
                          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#FEE2E2]/50 border border-[#B91C1C]/35 text-[#B91C1C] font-semibold text-sm cursor-pointer disabled:opacity-60"
                        >
                          Simulate Failure
                        </button>
                      </div>
                    </>
                  )}

                  {paymentError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#FEE2E2]/70 border border-[#B91C1C]/25 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#991B1B]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{paymentError}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Instant Confirmation & Digital Entry Pass */}
          {step === 4 && confirmedBooking && (
            <DigitalPassCard booking={confirmedBooking} showConfirmationBanner />
          )}
        </div>

        {/* Sticky Footer Controls */}
        <div className="px-5 py-4 bg-white border-t border-[#101A3B]/10 flex items-center justify-between gap-3 shrink-0">
          {step === 1 && (
            <>
              <div>
                <p className="text-xs text-[#101A3B]/60">Total Payable</p>
                <p className="font-mono tabular-nums text-lg font-bold text-[#101A3B]">
                  {formatInr(breakdown.totalInr)}
                </p>
              </div>
              <button
                type="button"
                disabled={breakdown.totalTickets === 0}
                onClick={handleContinueToDetails}
                className="min-h-[46px] px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[46px] px-4 rounded-xl border border-[#101A3B]/20 text-[#101A3B] font-medium text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleContinueToPayment}
                className="min-h-[46px] px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Proceed to Pay {formatInr(breakdown.totalInr)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                disabled={processing}
                onClick={() => setStep(2)}
                className="min-h-[46px] px-4 rounded-xl border border-[#101A3B]/20 text-[#101A3B] font-medium text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Edit Details</span>
              </button>
              <span className="text-xs text-[#101A3B]/55">
                256-bit TLS secured checkout
              </span>
            </>
          )}

          {step === 4 && (
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] rounded-xl bg-[#101A3B] hover:bg-[#182654] text-white font-semibold text-sm cursor-pointer"
            >
              Done · Back to Event
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

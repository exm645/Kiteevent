export type PassTierId = 'early-bird' | 'couple-pass' | 'group-five' | 'vip-rooftop';

export type GalleryCategory = 'All' | 'Previous Highlights' | 'Venue Setup' | 'Kite Kits';

export type QueryCategory =
  | 'Ticket Issue'
  | 'Bulk/Group Booking'
  | 'Food Stall / Sponsorship'
  | 'General';

export type PolicySlug =
  | 'privacy-policy'
  | 'terms'
  | 'refund-policy'
  | 'contact-info';

export type AppRoute =
  | { view: 'home' }
  | { view: 'admin' }
  | { view: 'policy'; slug: PolicySlug };

export interface TicketTier {
  id: PassTierId;
  name: string;
  subtitle: string;
  priceInr: number;
  originalPriceInr?: number;
  personsPerPass: number;
  maxCapacity: number;
  soldCount: number;
  isPopular?: boolean;
  kiteKitSummary: string;
  inclusions: string[];
  accentTone: 'indigo' | 'saffron' | 'teal' | 'ivory';
}

export interface ScheduleItem {
  time: string;
  title: string;
  zone: string;
  description: string;
  category: 'Entry' | 'Flying' | 'Music' | 'Competition' | 'Food';
}

export interface EventHighlight {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  detail: string;
  image?: string;
}

export interface SafetyRule {
  title: string;
  description: string;
  isCritical?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: Exclude<GalleryCategory, 'All'>;
  imageUrl: string;
  aspect: 'wide' | 'standard';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BookingSelection {
  tierId: PassTierId;
  quantity: number;
}

export interface BookingLineItem {
  tierId: PassTierId;
  tierName: string;
  unitPriceInr: number;
  quantity: number;
  personsPerPass: number;
  lineTotalInr: number;
}

export interface BookingRecord {
  id: string;
  ticketId: string;
  verificationToken: string;
  attendeeName: string;
  email: string;
  phone: string;
  items: BookingLineItem[];
  totalTickets: number;
  totalAttendees: number;
  subtotalInr: number;
  platformFeeInr: number;
  amountPaidInr: number;
  paymentId: string;
  paymentMethod: string;
  paymentStatus: 'paid' | 'failed' | 'refunded';
  emailStatus: 'sent' | 'queued';
  checkedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
}

export interface ContactQuery {
  id: string;
  name: string;
  phone: string;
  email: string;
  category: QueryCategory;
  message: string;
  resolved: boolean;
  createdAt: string;
}

export interface CheckInResult {
  status: 'valid' | 'already_used' | 'invalid';
  message: string;
  booking?: BookingRecord;
  checkedInAt?: string;
}

export interface OrganizerInfo {
  legalName: string;
  ownerName: string;
  developerName: string;
  brandName: string;
  cinOrRegNo: string;
  gstin: string;
  registeredAddress: string;
  supportPhone: string;
  supportEmail: string;
  grievanceOfficer: string;
  operatingHours: string;
}

export interface EventConfig {
  eventName: string;
  shortName: string;
  editionYear: number;
  tagline: string;
  description: string;
  dateDisplay: string;
  dayAndTimeDisplay: string;
  countdownTargetIso: string;
  gatesOpenTime: string;
  gatesCloseTime: string;
  venueName: string;
  venueCity: string;
  venueAddress: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappDefaultMessage: string;
  supportEmail: string;
  instagramHandle: string;
  heroImage: string;
  demoAdminPin: string;
  platformFeeRate: number;
  maxPassesPerOrder: number;
  ticketTiers: TicketTier[];
  highlights: EventHighlight[];
  safetyRules: SafetyRule[];
  schedule: ScheduleItem[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  organizer: OrganizerInfo;
}

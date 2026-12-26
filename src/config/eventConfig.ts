import type { BookingRecord, ContactQuery, EventConfig } from '../types/event';

function assetPath(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' &&
    typeof import.meta.env?.BASE_URL === 'string' &&
    import.meta.env.BASE_URL.length > 0
      ? import.meta.env.BASE_URL
      : './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

export const EVENT_CONFIG: EventConfig = {
  eventName: 'SkyFest Kite Carnival 2027',
  shortName: 'SkyFest',
  editionYear: 2027,
  tagline: 'Makar Sankranti over the riverfront — kites, folk dhol, regional kitchens, and sunset skies.',
  description:
    'Join 8,000+ flyers at Lalkothi, Jaipur for a full day of safe cotton-thread patang flying, judged sky battles, regional chai & festive food stalls, and an open-air sunset DJ stage.',
  dateDisplay: '14 January 2027',
  dayAndTimeDisplay: 'Thursday, 14 Jan 2027 · 8:00 AM – 8:30 PM',
  countdownTargetIso: '2027-01-14T08:00:00+05:30',
  gatesOpenTime: '7:30 AM',
  gatesCloseTime: '6:30 PM',
  venueName: 'Lalkothi Festival Grounds',
  venueCity: 'Jaipur',
  venueAddress: 'Lalkothi, Tonk Road, Jaipur, Rajasthan 302015',
  googleMapsUrl: 'https://maps.google.com/?q=Lal+Kothi+Jaipur+Rajasthan',
  googleMapsEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=75.792%2C26.879%2C75.822%2C26.901&layer=mapnik&marker=26.8897%2C75.8065',
  whatsappNumber: '919825012027',
  whatsappDisplay: '+91 98250 12027',
  whatsappDefaultMessage:
    'Hi SkyFest 2027 Team! I have a question regarding tickets and event entry.',
  supportEmail: 'hello@skyfest2027.in',
  instagramHandle: '@skyfestindia',
  heroImage: assetPath('src/assets/images/hero_kite_festival_1798302796361.jpg'),
  demoAdminPin: '2027',
  platformFeeRate: 0.02,
  maxPassesPerOrder: 10,

  ticketTiers: [
    {
      id: 'early-bird',
      name: 'Early Bird Pass',
      subtitle: 'Solo General Arena Entry',
      priceInr: 499,
      originalPriceInr: 699,
      personsPerPass: 1,
      maxCapacity: 300,
      soldCount: 214,
      kiteKitSummary: '2 paper kites + 1 cotton spool',
      accentTone: 'ivory',
      inclusions: [
        'Full-day access to Main Riverfront Lawn (8 AM – 8:30 PM)',
        '2 handcrafted paper patang kites & 1 cotton thread charkhi',
        'Access to Folk Music & Sunset DJ Stage',
        'Entry to regional Food Court & craft bazaar',
        'Eligible for Afternoon Amateur Kite Battle',
      ],
    },
    {
      id: 'couple-pass',
      name: 'Couple Pass',
      subtitle: 'Entry for 2 Adults',
      priceInr: 899,
      originalPriceInr: 1299,
      personsPerPass: 2,
      maxCapacity: 200,
      soldCount: 158,
      isPopular: true,
      kiteKitSummary: '5 kites + 2 spools + 2 chai vouchers',
      accentTone: 'saffron',
      inclusions: [
        'Admits 2 guests with fast-track QR check-in lane',
        '5 designer paper kites & 2 wooden charkhis (100% cotton thread)',
        '2 complimentary kulhad chai & festive snack vouchers',
        'Reserved shaded lawn seating zone access',
        'Priority photo booth portrait by event crew',
      ],
    },
    {
      id: 'group-five',
      name: 'Group of 5',
      subtitle: 'Friends & Family Squad Pack',
      priceInr: 1999,
      originalPriceInr: 2495,
      personsPerPass: 5,
      maxCapacity: 100,
      soldCount: 64,
      kiteKitSummary: '15 kites + 4 spools + ₹500 food credit',
      accentTone: 'teal',
      inclusions: [
        'Admits 5 guests together on a single digital QR pass',
        '15 assorted paper kites & 4 full-size cotton thread spools',
        '₹500 redeemable Food Court dining credit card',
        'Dedicated team slot in the SkyFest Squad Battle',
        'Complimentary sunscreen & cotton finger-tape pouch',
      ],
    },
    {
      id: 'vip-rooftop',
      name: 'VIP Rooftop Pass',
      subtitle: 'Elevated Deck & Hospitality',
      priceInr: 2499,
      originalPriceInr: 3499,
      personsPerPass: 1,
      maxCapacity: 60,
      soldCount: 41,
      kiteKitSummary: '6 artisan kites + buffet + lounge deck',
      accentTone: 'indigo',
      inclusions: [
        'Elevated riverside rooftop canopy deck with prime sunset view',
        'Unlimited traditional Gujarati lunch & evening hi-tea buffet',
        '6 artisan silk-paper kites & 2 pro cotton charkhis',
        'Dedicated valet parking & separate VIP entry gate',
        'Front-row balcony view of Main Stage & Award Ceremony',
      ],
    },
  ],

  highlights: [
    {
      number: '01',
      title: 'Kite & Eco-Cotton Kit',
      subtitle: 'Included with every pass',
      description:
        'Pick up balanced bamboo-frame patang kites and 100% natural cotton thread wound on wooden charkhis right at the kit counter inside Gate A.',
      detail: 'Zero glass-coated or synthetic string permitted',
      image: assetPath('src/assets/images/gallery_kite_kits_1798302799159.jpg'),
    },
    {
      number: '02',
      title: 'Folk Dhol & Sunset DJ',
      subtitle: 'Live stage 10 AM – 8:30 PM',
      description:
        'Start the morning with acoustic Rajasthani folk ensembles, build energy with afternoon dhol tasha, and close the sky under a headline sunset DJ set.',
      detail: 'Open-air sound system tuned to riverfront acoustics',
      image: assetPath('src/assets/images/gallery_sunset_dj_1798302800667.jpg'),
    },
    {
      number: '03',
      title: 'Regional Food Court',
      subtitle: '24+ curated kitchen stalls',
      description:
        'Hot undhiyu with puri, saffron jalebi, stuffed chaat platters, roasted peanuts, chikki hampers, and masala kulhad chai poured fresh all day.',
      detail: 'Vegetarian, Jain & vegan counters clearly marked',
      image: assetPath('src/assets/images/gallery_food_court_1798302800442.jpg'),
    },
    {
      number: '04',
      title: '₹1,50,000 Prize Pool',
      subtitle: 'Three judged sky divisions',
      description:
        'Compete in Longest Flight, Most Creative Handcrafted Kite, and the crowd-favorite Squad Sky Battle with trophies awarded at dusk.',
      detail: 'Registration opens at 9:30 AM at the Judge Tent',
      image: assetPath('src/assets/images/gallery_kite_crowd_1798302799708.jpg'),
    },
  ],

  safetyRules: [
    {
      title: 'Chinese Manjha Strictly Banned',
      description:
        'Nylon, plastic, or glass-coated synthetic thread is strictly prohibited by law and confiscated at bag check. Only official 100% cotton thread is allowed inside.',
      isCritical: true,
    },
    {
      title: 'Valid Government Photo ID',
      description:
        'Carry a physical or DigiLocker Aadhaar, PAN, Driving Licence, or Passport matching the booking name for smooth wristband exchange.',
    },
    {
      title: 'Gate & Re-Entry Timings',
      description:
        'Gates open at 7:30 AM and last entry closes at 6:30 PM. Wristbands must remain intact for single re-entry privileges before 5:00 PM.',
    },
    {
      title: 'Child & Bird Safety Zone',
      description:
        'Children under 6 enter free with a ticketed adult. On-site avian rescue volunteers and first-aid paramedics are stationed at Gates A and C.',
    },
  ],

  schedule: [
    {
      time: '07:30 AM',
      title: 'Gates Open & Kit Distribution',
      zone: 'Gates A, B & VIP Deck',
      description: 'QR ticket scan, wristband issue, and pick up your complimentary paper kites and cotton charkhi.',
      category: 'Entry',
    },
    {
      time: '09:00 AM',
      title: 'Inaugural Sky Release & Folk Dhol',
      zone: 'Central Riverfront Lawn',
      description: 'Synchronized launch of 500 saffron and indigo kites accompanied by live Gujarati folk drums.',
      category: 'Flying',
    },
    {
      time: '11:00 AM',
      title: 'Artisan Kite-Making Workshop',
      zone: 'Heritage Pavilion',
      description: 'Master kite makers from Khambhat demonstrate bamboo balancing and paper craft for families and kids.',
      category: 'Flying',
    },
    {
      time: '12:30 PM',
      title: 'Undhiyu & Chai Festive Lunch',
      zone: 'Main Food Court & VIP Terrace',
      description: 'All 24 culinary counters open in full swing alongside chilled sugarcane juice and freshly fried jalebi.',
      category: 'Food',
    },
    {
      time: '02:30 PM',
      title: 'SkyFest Squad Battle — Preliminaries',
      zone: 'Arena North & South',
      description: 'Timed cotton-thread flying rounds adjudicated by certified kite officials with live scoreboard updates.',
      category: 'Competition',
    },
    {
      time: '04:30 PM',
      title: 'Golden Hour Free-Fly & DJ Warmup',
      zone: 'Promenade Main Stage',
      description: 'Deep house meets live tabla as the western breeze picks up across the riverfront.',
      category: 'Music',
    },
    {
      time: '06:00 PM',
      title: 'Sunset Headline DJ & Lantern Glow',
      zone: 'Promenade Main Stage',
      description: 'High-energy sunset showcase with eco-friendly LED kite displays illuminating the twilight sky.',
      category: 'Music',
    },
    {
      time: '07:45 PM',
      title: 'Prize Distribution & Closing Set',
      zone: 'Main Stage',
      description: 'Trophies and ₹1,50,000 cash prizes presented to competition winners, followed by final music set till 8:30 PM.',
      category: 'Competition',
    },
  ],

  gallery: [
    {
      id: 'gal-1',
      title: 'Golden Hour Riverfront Sky',
      caption: 'Over 4,000 diamond kites hovering above the heritage riverfront arches during last edition.',
      category: 'Previous Highlights',
      imageUrl: assetPath('src/assets/images/hero_kite_festival_1798302796361.jpg'),
      aspect: 'wide',
    },
    {
      id: 'gal-2',
      title: 'Three Generations on the Lawn',
      caption: 'Families, college groups, and veteran flyers sharing cotton spools across the main green.',
      category: 'Previous Highlights',
      imageUrl: assetPath('src/assets/images/gallery_kite_crowd_1798302799708.jpg'),
      aspect: 'standard',
    },
    {
      id: 'gal-3',
      title: 'VIP Rooftop Canopy Lounge',
      caption: 'Indigo shaded canopies, marigold garlands, and warm twilight views reserved for rooftop pass holders.',
      category: 'Venue Setup',
      imageUrl: assetPath('src/assets/images/gallery_venue_rooftop_1798302798908.jpg'),
      aspect: 'standard',
    },
    {
      id: 'gal-4',
      title: 'Official Cotton Kite Kit',
      caption: 'Hand-selected bamboo patangs paired with wooden charkhis wrapped in safe, eco-friendly cotton thread.',
      category: 'Kite Kits',
      imageUrl: assetPath('src/assets/images/gallery_kite_kits_1798302799159.jpg'),
      aspect: 'standard',
    },
    {
      id: 'gal-5',
      title: 'Dhol Meets Sunset DJ',
      caption: 'Twilight acoustics blending live Punjabi dhol rhythms with festival electronics as kites drift overhead.',
      category: 'Previous Highlights',
      imageUrl: assetPath('src/assets/images/gallery_sunset_dj_1798302800667.jpg'),
      aspect: 'standard',
    },
    {
      id: 'gal-6',
      title: 'Chai & Chaat Pavilion',
      caption: 'Artisanal street food stalls lit with brass lanterns serving kulhad chai, jalebi, and seasonal delicacies.',
      category: 'Venue Setup',
      imageUrl: assetPath('src/assets/images/gallery_food_court_1798302800442.jpg'),
      aspect: 'wide',
    },
  ],

  faqs: [
    {
      question: 'Is parking available at Lalkothi Festival Grounds?',
      answer:
        'Yes. Dedicated paid two-wheeler and four-wheeler parking lots operate adjacent to Gate B (Lalkothi Tonk Road entrance). VIP Rooftop Pass holders receive complimentary valet parking at Gate C.',
    },
    {
      question: 'What is the age limit and policy for children?',
      answer:
        'SkyFest is a family-friendly festival open to all ages. Children aged 5 and below enter free when accompanied by a ticketed parent or guardian. Ages 6 and above require a standard pass.',
    },
    {
      question: 'Do I need to bring my own kites and thread?',
      answer:
        'No — every pass includes complimentary paper kites and official cotton thread spools. Additional artisan kites and spools are also available inside at fixed fair-trade prices. Outside synthetic or Chinese manjha is strictly confiscated at security.',
    },
    {
      question: 'Are outside food and water bottles permitted?',
      answer:
        'Sealed personal water bottles and infant food are welcome. Outside commercial food and glass containers are not allowed because 24+ vetted food stalls (including Jain and vegan options) and free chilled RO water stations operate inside.',
    },
    {
      question: 'What is your refund and transfer policy?',
      answer:
        'Tickets cancelled up to 7 days before the event (by 7 Jan 2027) receive an 85% refund to the original payment method. Passes are transferable to a friend or family member at any time by updating the attendee name via our support desk.',
    },
    {
      question: 'How does QR gate entry work?',
      answer:
        'After payment, you receive an instant Digital Entry Pass with a unique scannable QR code on screen and via email. Simply show the QR code on your phone (or a printed copy) at the gate along with a valid government ID. Each QR code scans once for entry.',
    },
  ],

  organizer: {
    legalName: 'SkyFest Cultural Experiences Pvt. Ltd.',
    ownerName: 'Narendra Kajla',
    developerName: 'Rahul Yadav',
    brandName: 'SkyFest Kite Carnival 2027',
    cinOrRegNo: 'U92412RJ2024PTC148920 (Placeholder — update before live KYC)',
    gstin: '08AABCS1234F1Z5 (Placeholder — update before live KYC)',
    registeredAddress: 'Lalkothi, Tonk Road, Jaipur, Rajasthan 302015',
    supportPhone: '+91 98250 12027',
    supportEmail: 'hello@skyfest2027.in',
    grievanceOfficer: 'Narendra Kajla (Owner & Organizer)',
    operatingHours: 'Mon – Sun, 10:00 AM – 7:00 PM IST',
  },
};

export const SEED_BOOKINGS: BookingRecord[] = [
  {
    id: 'bk-seed-1',
    ticketId: 'SKYFEST-2027-A4K9',
    verificationToken: 'SF27-TOK-A4K9-8821',
    attendeeName: 'Ananya Patel',
    email: 'ananya.patel@example.in',
    phone: '9825044112',
    items: [
      {
        tierId: 'couple-pass',
        tierName: 'Couple Pass',
        unitPriceInr: 899,
        quantity: 1,
        personsPerPass: 2,
        lineTotalInr: 899,
      },
    ],
    totalTickets: 1,
    totalAttendees: 2,
    subtotalInr: 899,
    platformFeeInr: 18,
    amountPaidInr: 917,
    paymentId: 'pay_DemoQ9xL2mR801',
    paymentMethod: 'UPI · GPay',
    paymentStatus: 'paid',
    emailStatus: 'sent',
    checkedIn: false,
    checkedInAt: null,
    createdAt: '2026-12-20T09:15:00.000Z',
  },
  {
    id: 'bk-seed-2',
    ticketId: 'SKYFEST-2027-G7M2',
    verificationToken: 'SF27-TOK-G7M2-4503',
    attendeeName: 'Vikramaditya Mehta',
    email: 'vikram.mehta@example.in',
    phone: '9904012876',
    items: [
      {
        tierId: 'group-five',
        tierName: 'Group of 5',
        unitPriceInr: 1999,
        quantity: 1,
        personsPerPass: 5,
        lineTotalInr: 1999,
      },
    ],
    totalTickets: 1,
    totalAttendees: 5,
    subtotalInr: 1999,
    platformFeeInr: 40,
    amountPaidInr: 2039,
    paymentId: 'pay_DemoK3vB9wN412',
    paymentMethod: 'Card · HDFC',
    paymentStatus: 'paid',
    emailStatus: 'sent',
    checkedIn: true,
    checkedInAt: '2026-12-25T08:42:00.000Z',
    createdAt: '2026-12-21T14:30:00.000Z',
  },
  {
    id: 'bk-seed-3',
    ticketId: 'SKYFEST-2027-V8R5',
    verificationToken: 'SF27-TOK-V8R5-1934',
    attendeeName: 'Neha Kulkarni',
    email: 'neha.kulkarni@example.in',
    phone: '9727088321',
    items: [
      {
        tierId: 'vip-rooftop',
        tierName: 'VIP Rooftop Pass',
        unitPriceInr: 2499,
        quantity: 2,
        personsPerPass: 1,
        lineTotalInr: 4998,
      },
    ],
    totalTickets: 2,
    totalAttendees: 2,
    subtotalInr: 4998,
    platformFeeInr: 100,
    amountPaidInr: 5098,
    paymentId: 'pay_DemoP6tC5yJ788',
    paymentMethod: 'UPI · PhonePe',
    paymentStatus: 'paid',
    emailStatus: 'sent',
    checkedIn: false,
    checkedInAt: null,
    createdAt: '2026-12-24T18:05:00.000Z',
  },
];

export const SEED_QUERIES: ContactQuery[] = [
  {
    id: 'qr-seed-1',
    name: 'Siddharth Shah',
    phone: '9898112233',
    email: 'siddharth.shah@techcorp.in',
    category: 'Bulk/Group Booking',
    message:
      'We are a design studio of 28 people looking to reserve a dedicated rooftop corner with lunch vouchers. Do you offer corporate GST invoicing?',
    resolved: false,
    createdAt: '2026-12-23T11:20:00.000Z',
  },
  {
    id: 'qr-seed-2',
    name: 'Meera Joshi',
    phone: '9824509811',
    email: 'meera.joshi@artisanfoods.in',
    category: 'Food Stall / Sponsorship',
    message:
      'Interested in setting up a traditional Kathiyawadi snacks and saffron lassi stall at the food court. Please share stall dimensions and electricity availability.',
    resolved: false,
    createdAt: '2026-12-25T16:40:00.000Z',
  },
];

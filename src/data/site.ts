/**
 * All the wording on the home page, in one place. The page and the search both read these strings,
 * so what you search for is exactly what is shown. Change a line here and it changes everywhere.
 */
export const SITE = {
  nav: { search: 'Search…', home: 'Home', about: 'About', contact: 'Contact', book: 'Book', other: 'Other', signUp: 'Sign up', logOut: 'Log out' },
  hero: {
    url: 'www.kasamatourismo.com',
    tagline: 'Travel with a Kasama',
    blurb: 'Country guides for Filipino travelers: entry rules, money, getting around, and what to watch out for.',
    explore: 'Explore destinations',
    bookNow: 'Book now!',
  },
  map: {
    eyebrow: 'Where to?',
    title: 'Choose your own destination',
    blurb: 'Pick a country to see its entry rules, money tips, transport, hotels and what to watch out for.',
  },
  about: {
    eyebrow: 'Who we are',
    title: 'About us',
    tagline: 'Your kasama in travel—from airport prep to arrival.',
    blurb: 'We help first-time Filipino travelers explore Southeast Asia with confidence, combining clear country guides with real human support before and during your trip.',
    features: [
      { key: 'prep', label: 'Offload-Proof Prep', text: 'Live mock immigration sessions and document checks before you fly.' },
      { key: 'planning', label: 'Tailored Planning', text: 'Vetted flight and hotel bookings plus realistic day-by-day itineraries.' },
      { key: 'support', label: 'Real-Time Ground Support', text: 'Direct chat assistance abroad, backed by local Destination Management Companies.' },
    ],
  },
  membership: {
    eyebrow: 'Premium',
    title: 'Membership/premium tour',
    blurb: 'Premium tours and memberships are coming soon. This prototype shows where they will live.',
    badge: 'Paid feature · Coming soon',
    plans: {
      eyebrow: 'Plans',
      mockup: 'Mockup only: payments are not available yet.',
      bundle: { title: 'All-In Kasama Bundle', price: '₱1,499', per: 'for up to 7 days', note: 'Includes all services', cta: 'Get the bundle' },
      aCarte: {
        title: 'A La Carte Services',
        blurb: 'For those who want to avail one service without needing the bundle.',
        items: [
          { key: 'booking', name: 'Booking Assistance', price: '₱250', per: 'booking', detail: '₱400 for Flight + Hotel' },
          { key: 'immigration', name: 'Mock Immigration Session', price: '₱650', per: 'session', detail: '30–45 mins + doc audit' },
          { key: 'itinerary', name: 'Personalized Day-by-Day Itinerary', price: '₱600', per: 'itinerary', detail: 'up to 5 days, +₱100 per extra day' },
        ],
      },
    },
  },
  contact: {
    eyebrow: 'Say hello',
    title: 'Contact us',
    items: [
      { key: 'phone', label: 'Call us', value: '+63 012 3456' },
      { key: 'email', label: 'Email', value: 'Kasamatourismo@gmail.com' },
      { key: 'social', label: 'Social', value: '@kasamatourismocial' },
    ],
  },
} as const

/** Short messages shown in the small pop-up note. */
export const MESSAGES = {
  book: 'Booking and premium tours are coming soon. This is a prototype.',
  other: 'This section is coming soon.',
  philippines: 'The Philippines is our home country, so there is no guide for it.',
  plans: 'Payments are not available yet. This is a mockup.',
  signup: 'This is a mockup, so no account was created. Use the demo login to explore the site.',
} as const

/** What the search can find on the home page itself. */
export interface SitePage { id: string; title: string; text: string; target?: string; action?: 'book' | 'other' | 'philippines' }
export const SITE_PAGES: SitePage[] = [
  { id: 'home', title: SITE.nav.home, text: `${SITE.hero.tagline}. ${SITE.hero.blurb}`, target: 'top' },
  { id: 'map', title: SITE.map.title, text: SITE.map.blurb, target: 'destinations' },
  { id: 'about', title: SITE.about.title, text: `${SITE.about.tagline} ${SITE.about.blurb}`, target: 'about' },
  ...SITE.about.features.map((f) => ({ id: f.key, title: f.label, text: f.text, target: 'about' })),
  { id: 'membership', title: SITE.membership.title, text: `${SITE.membership.blurb} ${SITE.membership.badge}`, target: 'membership' },
  { id: 'plans', title: SITE.membership.plans.bundle.title, text: `${SITE.membership.plans.bundle.price} ${SITE.membership.plans.bundle.per}. ${SITE.membership.plans.bundle.note}`, target: 'plans' },
  { id: 'acarte', title: SITE.membership.plans.aCarte.title, text: SITE.membership.plans.aCarte.blurb, target: 'plans' },
  ...SITE.membership.plans.aCarte.items.map((i) => ({ id: `svc-${i.key}`, title: i.name, text: `${i.price}/${i.per}. ${i.detail}`.trim(), target: 'plans' })),
  { id: 'contact', title: SITE.contact.title, text: SITE.contact.items.map((c) => `${c.label} ${c.value}`).join(' '), target: 'contact' },
  ...SITE.contact.items.map((c) => ({ id: c.key, title: c.label, text: c.value, target: 'contact' })),
  { id: 'book', title: SITE.nav.book, text: MESSAGES.book, action: 'book' },
]

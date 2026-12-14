import type { SiteConfig } from './site-config.model';

/**
 * Content lives here (never in templates): navigation, contacts, policies,
 * promotions. Announcements carry start/end dates so expired offers can never
 * render — filtering happens at request time, not at module load.
 */
export const SITE_CONFIG: SiteConfig = {
  brandName: 'ROR',
  legalName: 'ROR Specialty Coffee',
  tagline: {
    ar: 'قهوة مختصة، محمّصة أسبوعيًا في القاهرة.',
    en: 'Specialty coffee, roasted weekly in Cairo.',
    fr: 'Café de spécialité, torréfié chaque semaine au Caire.',
  },
  description: {
    ar: 'قهوة مختصة من أصول مفردة، تُحمّص أسبوعيًا وتُشحن لكل محافظات مصر في 2–5 أيام.',
    en: 'Single-origin specialty coffee, roasted weekly and shipped across Egypt in 2–5 days.',
    fr: 'Café de spécialité mono-origine, torréfié chaque semaine et livré partout en Égypte en 2 à 5 jours.',
  },
  contact: {
    phoneDisplay: '+20 100 123 4567',
    phoneHref: 'tel:+201001234567',
    whatsappHref: 'https://wa.me/201001234567',
    email: 'hello@ror.coffee',
    address: {
      ar: 'الزمالك، القاهرة، مصر',
      en: 'Zamalek, Cairo, Egypt',
      fr: 'Zamalek, Le Caire, Égypte',
    },
    hours: {
      ar: 'السبت – الخميس · 9 ص – 7 م',
      en: 'Sat – Thu · 9am – 7pm',
      fr: 'Sam – Jeu · 9h – 19h',
    },
  },
  socials: [
    { label: 'Instagram', href: 'https://instagram.com/ror.coffee', icon: 'instagram' },
    { label: 'Facebook', href: 'https://facebook.com/ror.coffee', icon: 'facebook' },
    { label: 'TikTok', href: 'https://tiktok.com/@ror.coffee', icon: 'tiktok' },
  ],
  nav: [
    { labelKey: 'layout.nav.shop', path: 'shop', icon: 'bag' },
    { labelKey: 'layout.nav.boxes', path: 'boxes', icon: 'box' },
    { labelKey: 'layout.nav.b2b', path: 'b2b', icon: 'spark' },
    { labelKey: 'layout.nav.courses', path: 'courses', icon: 'star' },
    { labelKey: 'layout.nav.about', path: 'about', icon: 'bean' },
    { labelKey: 'layout.nav.faq', path: 'faq', icon: 'globe' },
    { labelKey: 'layout.nav.contact', path: 'contact', icon: 'mail' },
  ],
  bottomNav: [
    { labelKey: 'layout.nav.home', path: '', icon: 'home' },
    { labelKey: 'layout.nav.shop', path: 'shop', icon: 'grid' },
    { labelKey: 'layout.nav.buildBox', path: 'build-box', icon: 'box' },
    { labelKey: 'layout.nav.cart', path: 'cart', icon: 'cart' },
    { labelKey: 'layout.nav.account', path: 'account', icon: 'user' },
  ],
  footerGroups: [
    {
      titleKey: 'layout.footer.shopTitle',
      links: [
        { labelKey: 'layout.nav.shop', path: 'shop' },
        { labelKey: 'layout.nav.boxes', path: 'boxes' },
        { labelKey: 'layout.nav.buildBox', path: 'build-box' },
        { labelKey: 'layout.nav.courses', path: 'courses' },
      ],
    },
    {
      titleKey: 'layout.footer.companyTitle',
      links: [
        { labelKey: 'layout.nav.about', path: 'about' },
        { labelKey: 'layout.nav.b2b', path: 'b2b' },
        { labelKey: 'layout.nav.faq', path: 'faq' },
        { labelKey: 'layout.nav.contact', path: 'contact' },
      ],
    },
    {
      titleKey: 'layout.footer.supportTitle',
      links: [
        { labelKey: 'layout.footer.shipping', path: 'shipping' },
        { labelKey: 'layout.footer.returns', path: 'returns' },
        { labelKey: 'layout.footer.privacy', path: 'privacy' },
        { labelKey: 'layout.nav.account', path: 'account' },
      ],
    },
  ],
  announcements: [
    {
      id: 'shipping-2026',
      text: {
        ar: 'شحن مجاني للطلبات فوق 1,500 ج.م — لكل المحافظات',
        en: 'Free shipping over EGP 1,500 — all governorates',
        fr: 'Livraison offerte dès 1 500 EGP — tout le pays',
      },
      href: 'shipping',
      startAt: '2026-01-01T00:00:00+02:00',
      endAt: '2027-12-31T23:59:59+02:00',
      priority: 10,
    },
    {
      id: 'b2b-2026',
      text: {
        ar: 'أسعار جملة للمقاهي — اطلب عرض B2B',
        en: 'Wholesale pricing for cafés — request a B2B quote',
        fr: 'Tarifs pros pour les cafés — demandez un devis',
      },
      href: 'b2b',
      startAt: '2026-01-01T00:00:00+02:00',
      endAt: '2027-12-31T23:59:59+02:00',
      priority: 30,
    },
    {
      id: 'roast-2026',
      text: {
        ar: 'تحميص طازج كل يوم أحد · تواريخ تحميص على كل كيس',
        en: 'Fresh roast every Sunday · roast date on every bag',
        fr: 'Torréfaction chaque dimanche · date sur chaque sachet',
      },
      startAt: '2026-01-01T00:00:00+02:00',
      endAt: '2027-12-31T23:59:59+02:00',
      priority: 40,
    },
    {
      id: 'box-20-2026',
      text: {
        ar: 'خصم 20% على علبة 4 أنواع — حتى نفاد الكمية',
        en: '20% off the 4-bean box — while stock lasts',
        fr: '20 % sur la box 4 cafés — jusqu’à épuisement',
      },
      href: 'build-box',
      startAt: '2026-11-01T00:00:00+02:00',
      endAt: '2027-01-31T23:59:59+02:00',
      priority: 20,
    },
    {
      id: 'spring-expired',
      text: {
        ar: 'عرض الربيع — خصم 15% (منتهي)',
        en: 'Spring offer — 15% off (expired)',
        fr: 'Offre de printemps — 15 % (expirée)',
      },
      startAt: '2026-02-01T00:00:00+02:00',
      endAt: '2026-05-31T23:59:59+02:00',
      priority: 1,
    },
  ],
  featured: {
    slug: 'brazil-natural-chocolate',
    name: {
      ar: 'برازيل ناتشرال شوكولاتة',
      en: 'Brazil Natural Chocolate',
      fr: 'Brésil Natural Chocolat',
    },
    notes: {
      ar: 'شوكولاتة داكنة · بندق · كراميل',
      en: 'Dark chocolate · hazelnut · caramel',
      fr: 'Chocolat noir · noisette · caramel',
    },
    priceEgp: 600,
    image: '/assets/mock/hero/beans-768.webp',
  },
  defaultOgImage: '/assets/mock/hero/hero-pour-768.webp',
  policies: [
    { labelKey: 'layout.footer.shipping', path: 'shipping' },
    { labelKey: 'layout.footer.returns', path: 'returns' },
    { labelKey: 'layout.footer.privacy', path: 'privacy' },
  ],
};

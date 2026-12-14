import type {
  LocalizedBoxDto,
  LocalizedCourseDto,
  LocalizedProductDto,
  Product,
} from './catalog.models';
import {
  SORT_STRATEGIES,
  lowestPrice,
  localized,
  toBox,
  toCourse,
  toProduct,
} from './catalog.mapper';

const productDto: LocalizedProductDto = {
  id: 'p1',
  slug: 'ethiopia-natural',
  name: { ar: 'إثيوبيا ناتشرال', en: 'Ethiopia Natural', fr: 'Éthiopie Natural' },
  notes: { ar: 'فراولة', en: 'Strawberry', fr: 'Fraise' },
  description: { ar: 'وصف', en: 'Description', fr: 'Description' },
  origin: { ar: 'إثيوبيا', en: 'Ethiopia', fr: 'Éthiopie' },
  process: { ar: 'مجفف', en: 'Natural', fr: 'Nature' },
  roast: { ar: 'فاتح', en: 'Light', fr: 'Clair' },
  score: 88,
  image: '/assets/ethiopia.jpg',
  variants: [
    { size: '250g', priceEgp: 320 },
    { size: '1kg', priceEgp: 980 },
  ],
};

const boxDto: LocalizedBoxDto = {
  id: 'b1',
  slug: 'espresso-box',
  name: { ar: 'علبة إسبريسو', en: 'Espresso box', fr: 'Box espresso' },
  description: { ar: 'وصف', en: 'Description', fr: 'Description' },
  image: '/assets/box.jpg',
  itemSlugs: ['ethiopia-natural'],
  priceEgp: 1200,
  compareAtEgp: 1400,
};

const courseDto: LocalizedCourseDto = {
  id: 'c1',
  slug: 'brewing-basics',
  title: { ar: 'أساسيات التحضير', en: 'Brewing basics', fr: 'Bases du café' },
  level: 'beginner',
  summary: { ar: 'ملخص', en: 'Summary', fr: 'Résumé' },
  durationHours: 4,
  priceEgp: 1800,
  seats: 8,
  nextDate: '2026-01-18',
};

describe('catalog mapper', () => {
  it('localizes fields and falls back to English', () => {
    expect(localized(productDto.name, 'ar')).toBe('إثيوبيا ناتشرال');
    expect(localized(productDto.name, 'fr')).toBe('Éthiopie Natural');
    expect(localized({ ar: '', en: 'Only English', fr: '' }, 'ar')).toBe('Only English');
    expect(toProduct(productDto, 'fr').origin).toBe('Éthiopie');
  });

  it('maps box and course DTOs without leaking localized records', () => {
    const box = toBox(boxDto, 'ar');
    const course = toCourse(courseDto, 'en');

    expect(box.name).toBe('علبة إسبريسو');
    expect(box.compareAtEgp).toBe(1400);
    expect(typeof box.name).toBe('string');
    expect(course.title).toBe('Brewing basics');
    expect(course.durationHours).toBe(4);
  });

  it('finds the lowest variant price and sorts deterministically', () => {
    expect(lowestPrice(productDto.variants)).toBe(320);

    const cheap: Product = { ...toProduct(productDto, 'en'), score: 84 };
    const scoreHigh: Product = {
      ...toProduct(productDto, 'en'),
      score: 91,
      variants: [{ size: '250g', priceEgp: 500 }],
    };

    expect([scoreHigh, cheap].sort(SORT_STRATEGIES['price-asc'])[0]).toBe(cheap);
    expect([cheap, scoreHigh].sort(SORT_STRATEGIES.score)[0]).toBe(scoreHigh);
    expect(SORT_STRATEGIES.featured(cheap, scoreHigh)).toBe(0);
  });
});

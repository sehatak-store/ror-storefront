import { TestBed } from '@angular/core/testing';
import type { CatalogDto, LocalizedProductDto } from './catalog.models';
import { MockCatalogSource } from './mock-catalog.source';
import { MockProductsApi } from './products.mock';

function product(
  id: string,
  slug: string,
  score: number,
  priceEgp: number,
  notes: string,
): LocalizedProductDto {
  return {
    id,
    slug,
    name: { ar: `قهوة ${id}`, en: `Coffee ${id}`, fr: `Café ${id}` },
    notes: { ar: notes, en: notes, fr: notes },
    description: { ar: notes, en: notes, fr: notes },
    origin: { ar: 'إثيوبيا', en: 'Ethiopia', fr: 'Éthiopie' },
    process: { ar: 'مجفف', en: 'Natural', fr: 'Nature' },
    roast: { ar: 'فاتح', en: 'Light', fr: 'Clair' },
    score,
    image: `/assets/${id}.jpg`,
    variants: [{ size: '250g', priceEgp }],
  };
}

const catalog: CatalogDto = {
  products: [
    product('p1', 'first', 88, 300, 'Strawberry chocolate'),
    product('p2', 'second', 84, 250, 'Citrus floral'),
    product('p3', 'third', 90, 420, 'Chocolate caramel'),
  ],
  boxes: [],
  courses: [],
};

describe('MockProductsApi', () => {
  let api: MockProductsApi;
  let shouldFail = false;

  beforeEach(() => {
    shouldFail = false;
    TestBed.configureTestingModule({
      providers: [
        MockProductsApi,
        {
          provide: MockCatalogSource,
          useValue: {
            load: async () => {
              if (shouldFail) throw new Error('MOCK_NETWORK');
              return catalog;
            },
          },
        },
      ],
    });
    api = TestBed.inject(MockProductsApi);
  });

  it('paginates and reports the full total', async () => {
    const result = await api.list('en', { page: 2, pageSize: 2 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.items).toHaveLength(1);
    expect(result.data.items[0]?.slug).toBe('third');
    expect(result.data.total).toBe(3);
  });

  it('searches across localized name, notes and origin', async () => {
    const byNotes = await api.list('en', { search: 'caramel' });
    const byOrigin = await api.list('ar', { search: 'إثيوبيا' });

    expect(byNotes.ok && byNotes.data.items.map((item) => item.slug)).toEqual(['third']);
    expect(byOrigin.ok && byOrigin.data.total).toBe(3);
  });

  it('sorts by score and price without mutating the catalogue', async () => {
    const score = await api.list('fr', { sort: 'score' });
    const price = await api.list('fr', { sort: 'price-asc' });

    expect(score.ok && score.data.items.map((item) => item.slug)).toEqual([
      'third',
      'first',
      'second',
    ]);
    expect(price.ok && price.data.items.map((item) => item.slug)).toEqual([
      'second',
      'first',
      'third',
    ]);
    expect(catalog.products.map((item) => item.slug)).toEqual(['first', 'second', 'third']);
  });

  it('finds one product by slug and fails with a 404 otherwise', async () => {
    const found = await api.bySlug('ar', 'second');
    const missing = await api.bySlug('ar', 'missing');

    expect(found.ok && found.data.name).toBe('قهوة p2');
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.error.status).toBe(404);
  });

  it('turns loader failures into a Result instead of throwing', async () => {
    shouldFail = true;
    const result = await api.list('en');

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('catalogue_unavailable');
  });
});

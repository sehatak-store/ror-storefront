import { TestBed } from '@angular/core/testing';
import type { CatalogDto } from './catalog.models';
import { MockAuthApi } from './auth.mock';
import { MockBoxesApi } from './boxes.mock';
import { MockContentApi } from './content.mock';
import { MockCatalogSource } from './mock-catalog.source';
import { MockOrdersApi } from './orders.mock';

const catalog: CatalogDto = {
  products: [],
  boxes: [
    {
      id: 'b1',
      slug: 'espresso-box',
      name: { ar: 'علبة إسبريسو', en: 'Espresso box', fr: 'Box espresso' },
      description: { ar: 'وصف', en: 'Description', fr: 'Description' },
      image: '/assets/box.jpg',
      itemSlugs: [],
      priceEgp: 1200,
    },
  ],
  courses: [
    {
      id: 'c1',
      slug: 'basics',
      title: { ar: 'أساسيات', en: 'Basics', fr: 'Bases' },
      level: 'beginner',
      summary: { ar: 'ملخص', en: 'Summary', fr: 'Résumé' },
      durationHours: 3,
      priceEgp: 1500,
      seats: 8,
      nextDate: '2026-01-18',
    },
  ],
};

describe('mock API contracts', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MockBoxesApi,
        MockContentApi,
        { provide: MockCatalogSource, useValue: { load: async () => catalog } },
      ],
    });
  });

  it('localizes boxes and reports a missing slug', async () => {
    const api = TestBed.inject(MockBoxesApi);
    const list = await api.list('fr');
    const missing = await api.bySlug('en', 'missing');

    expect(list.ok && list.data[0]?.name).toBe('Box espresso');
    expect(missing.ok).toBe(false);
  });

  it('localizes courses and validates inquiry email', async () => {
    const api = TestBed.inject(MockContentApi);
    const courses = await api.courses('ar');
    const invalid = await api.submitInquiry('contact', { email: 'nope' });
    const valid = await api.submitInquiry('contact', { email: 'hello@ror.coffee' });

    expect(courses.ok && courses.data[0]?.title).toBe('أساسيات');
    expect(invalid.ok).toBe(false);
    expect(valid.ok && valid.data.reference).toMatch(/^REQ-/);
  });

  it('accepts any six-character password in the demo auth', async () => {
    const api = new MockAuthApi();
    const invalid = await api.login({ email: 'bad', password: '123' });
    const valid = await api.login({ email: 'nour.hassan@ror.coffee', password: '123456' });

    expect(invalid.ok).toBe(false);
    expect(valid.ok && valid.data.name).toBe('Nour Hassan');
  });

  it('rejects empty orders and confirms a real one', async () => {
    const api = new MockOrdersApi();
    const empty = await api.place({
      customerName: 'Nour',
      phone: '01012345678',
      governorate: 'cairo',
      address: 'Zamalek',
      payment: 'cod',
      lines: [],
      subtotalEgp: 0,
      shippingEgp: 0,
      discountEgp: 0,
      totalEgp: 0,
    });
    const placed = await api.place({
      customerName: 'Nour',
      phone: '01012345678',
      governorate: 'cairo',
      address: 'Zamalek',
      payment: 'cod',
      lines: [{ name: 'Ethiopia', qty: 1, unitPriceEgp: 320 }],
      subtotalEgp: 320,
      shippingEgp: 60,
      discountEgp: 0,
      totalEgp: 380,
    });

    expect(empty.ok).toBe(false);
    expect(placed.ok && placed.data.status).toBe('confirmed');
    expect(placed.ok && placed.data.number).toMatch(/^ROR-/);
  });
});

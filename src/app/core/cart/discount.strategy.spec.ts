import type { CartLine } from '@core/api/commerce.models';
import { BundleDiscountStrategy } from './discount.strategy';

function line(kind: CartLine['kind'], qty: number, unitPriceEgp = 400): CartLine {
  return {
    id: `${kind}-${qty}-${unitPriceEgp}`,
    kind,
    refId: 'ref',
    slug: 'slug',
    name: 'Coffee',
    image: '/assets/coffee.jpg',
    unitPriceEgp,
    qty,
  };
}

describe('BundleDiscountStrategy', () => {
  const strategy = new BundleDiscountStrategy();

  it('does not discount fewer than four bean bags', () => {
    expect(strategy.discount([line('bean', 3)], 1200)).toBe(0);
    expect(strategy.discount([line('bean', 2), line('bean', 1)], 1200)).toBe(0);
  });

  it('applies 10% once four bean bags are in the cart', () => {
    expect(strategy.discount([line('bean', 4)], 1600)).toBe(160);
    expect(strategy.discount([line('bean', 2), line('bean', 2)], 2000)).toBe(200);
  });

  it('ignores box lines and caps the perk at EGP 300', () => {
    expect(strategy.discount([line('box', 4, 900)], 3600)).toBe(0);
    expect(strategy.discount([line('bean', 8, 1000)], 8000)).toBe(300);
  });
});

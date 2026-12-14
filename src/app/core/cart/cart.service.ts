import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import type { BeanSize, Box, Product } from '@core/api/catalog.models';
import type { CartLine, Grind } from '@core/api/commerce.models';
import { BundleDiscountStrategy } from './discount.strategy';
import { lineFromBox, lineFromProduct } from './cart-line.factory';

const STORAGE_KEY = 'ror_cart_v1';
const FREE_SHIPPING_EGP = 1500;
const FLAT_SHIPPING_EGP = 60;

/** Client-owned cart state: signals for reads, localStorage for continuity. */
@Injectable({ providedIn: 'root' })
export class CartService {
  readonly #doc = inject(DOCUMENT);
  readonly #browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly #discount = inject(BundleDiscountStrategy);
  readonly #lines = signal<readonly CartLine[]>([]);

  readonly lines = this.#lines.asReadonly();
  readonly itemCount = computed(() => this.#lines().reduce((sum, line) => sum + line.qty, 0));
  readonly subtotalEgp = computed(() =>
    this.#lines().reduce((sum, line) => sum + line.unitPriceEgp * line.qty, 0),
  );
  readonly discountEgp = computed(() => this.#discount.discount(this.#lines(), this.subtotalEgp()));
  readonly shippingEgp = computed(() => {
    if (this.#lines().length === 0) return 0;
    return this.subtotalEgp() - this.discountEgp() >= FREE_SHIPPING_EGP ? 0 : FLAT_SHIPPING_EGP;
  });
  readonly totalEgp = computed(() => this.subtotalEgp() - this.discountEgp() + this.shippingEgp());
  readonly freeShippingGapEgp = computed(() =>
    Math.max(0, FREE_SHIPPING_EGP - (this.subtotalEgp() - this.discountEgp())),
  );

  constructor() {
    if (!this.#browser) return;
    this.#lines.set(this.#restore());
    effect(() => this.#persist(this.#lines()));
  }

  addProduct(product: Product, size: BeanSize, grind: Grind): boolean {
    const line = lineFromProduct(product, size, grind);
    if (!line) return false;
    this.#merge(line);
    return true;
  }

  addBox(box: Box): void {
    this.#merge(lineFromBox(box));
  }

  setQty(lineId: string, qty: number): void {
    const next = Math.min(99, Math.max(0, Math.trunc(qty)));
    this.#lines.update((lines) =>
      next === 0
        ? lines.filter((line) => line.id !== lineId)
        : lines.map((line) => (line.id === lineId ? { ...line, qty: next } : line)),
    );
  }

  remove(lineId: string): void {
    this.#lines.update((lines) => lines.filter((line) => line.id !== lineId));
  }

  clear(): void {
    this.#lines.set([]);
  }

  #merge(line: CartLine): void {
    this.#lines.update((lines) => {
      const existing = lines.find((item) => item.id === line.id);
      if (!existing) return [...lines, line];
      return lines.map((item) =>
        item.id === line.id ? { ...item, qty: Math.min(99, item.qty + line.qty) } : item,
      );
    });
  }

  #restore(): readonly CartLine[] {
    try {
      const raw = this.#doc.defaultView?.localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isCartLine);
    } catch {
      return [];
    }
  }

  #persist(lines: readonly CartLine[]): void {
    try {
      if (lines.length === 0) {
        this.#doc.defaultView?.localStorage.removeItem(STORAGE_KEY);
      } else {
        this.#doc.defaultView?.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
      }
    } catch {
      // Storage can be disabled; the cart still works for this session.
    }
  }
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line['id'] === 'string' &&
    (line['kind'] === 'bean' || line['kind'] === 'box') &&
    typeof line['name'] === 'string' &&
    typeof line['unitPriceEgp'] === 'number' &&
    typeof line['qty'] === 'number'
  );
}

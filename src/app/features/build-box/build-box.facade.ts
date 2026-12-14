import { Injectable, computed, effect, inject, signal } from '@angular/core';
import type { BeanSize, Product } from '@core/api/catalog.models';
import { ProductsApi } from '@core/api/products.api';
import { CartService } from '@core/cart/cart.service';
import type { Grind } from '@core/api/commerce.models';
import { LanguageService } from '@core/i18n/language.service';

const MAX_BEANS = 4;

/** Box builder: pick exactly four beans, one size and one grind, then batch-add. */
@Injectable()
export class BuildBoxFacade {
  readonly #api = inject(ProductsApi);
  readonly #cart = inject(CartService);
  readonly #language = inject(LanguageService);

  readonly products = signal<readonly Product[]>([]);
  readonly selected = signal<readonly string[]>([]);
  readonly size = signal<BeanSize>('250g');
  readonly grind = signal<Grind>('whole');
  readonly loading = signal(true);
  readonly added = signal(false);
  #timer?: ReturnType<typeof setTimeout>;

  readonly count = computed(() => this.selected().length);
  readonly ready = computed(() => this.count() === MAX_BEANS);
  readonly selectedProducts = computed(() =>
    this.products().filter((product) => this.selected().includes(product.id)),
  );
  readonly subtotalEgp = computed(() =>
    this.selectedProducts().reduce((sum, product) => sum + this.priceOf(product), 0),
  );
  readonly discountEgp = computed(() => (this.ready() ? Math.round(this.subtotalEgp() * 0.15) : 0));
  readonly shippingEgp = computed(() =>
    this.count() === 0 || this.subtotalEgp() - this.discountEgp() >= 1500 ? 0 : 60,
  );
  readonly totalEgp = computed(() => this.subtotalEgp() - this.discountEgp() + this.shippingEgp());

  constructor() {
    effect(() => {
      this.#language.activeLang();
      void this.load();
    });
  }

  async load(): Promise<void> {
    this.loading.set(true);
    const result = await this.#api.list(this.#language.activeLang(), { pageSize: 50 });
    if (result.ok) this.products.set(result.data.items);
    this.loading.set(false);
  }

  toggle(product: Product): void {
    this.added.set(false);
    this.selected.update((ids) => {
      if (ids.includes(product.id)) return ids.filter((id) => id !== product.id);
      return ids.length >= MAX_BEANS ? ids : [...ids, product.id];
    });
  }

  priceOf(product: Product): number {
    return product.variants.find((variant) => variant.size === this.size())?.priceEgp ?? 0;
  }

  setSize(size: BeanSize): void {
    this.size.set(size);
  }

  setGrind(grind: Grind): void {
    this.grind.set(grind);
  }

  add(): boolean {
    if (!this.ready()) return false;
    for (const product of this.selectedProducts()) {
      this.#cart.addProduct(product, this.size(), this.grind());
    }
    this.added.set(true);
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.added.set(false), 3500);
    return true;
  }
}

import { Injectable, computed, inject, signal } from '@angular/core';
import type { BeanSize, Product } from '@core/api/catalog.models';
import { lowestPrice } from '@core/api/catalog.mapper';
import { ProductsApi } from '@core/api/products.api';
import { CartService } from '@core/cart/cart.service';
import type { Grind } from '@core/api/commerce.models';
import { LanguageService } from '@core/i18n/language.service';

/** Product detail state: selection, price and a short “added” acknowledgement. */
@Injectable()
export class ProductFacade {
  readonly #api = inject(ProductsApi);
  readonly #cart = inject(CartService);
  readonly #language = inject(LanguageService);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly size = signal<BeanSize>('250g');
  readonly grind = signal<Grind>('whole');
  readonly added = signal(false);
  #timer?: ReturnType<typeof setTimeout>;

  readonly priceEgp = computed(() => {
    const variants = this.product()?.variants ?? [];
    return variants.find((item) => item.size === this.size())?.priceEgp ?? lowestPrice(variants);
  });

  async load(slug: string): Promise<void> {
    this.loading.set(true);
    this.notFound.set(false);
    const result = await this.#api.bySlug(this.#language.activeLang(), slug);
    if (result.ok) {
      this.product.set(result.data);
      if (!result.data.variants.some((variant) => variant.size === this.size())) {
        this.size.set(result.data.variants[0]?.size ?? '250g');
      }
    } else {
      this.product.set(null);
      this.notFound.set(true);
    }
    this.loading.set(false);
  }

  setSize(size: BeanSize): void {
    this.size.set(size);
  }

  setGrind(grind: Grind): void {
    this.grind.set(grind);
  }

  add(): void {
    const product = this.product();
    if (!product) return;
    if (this.#cart.addProduct(product, this.size(), this.grind())) {
      this.added.set(true);
      clearTimeout(this.#timer);
      this.#timer = setTimeout(() => this.added.set(false), 3200);
    }
  }
}

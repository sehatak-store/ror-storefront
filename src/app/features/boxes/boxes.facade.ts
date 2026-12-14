import { Injectable, computed, effect, inject, signal } from '@angular/core';
import type { Box, Product } from '@core/api/catalog.models';
import { BoxesApi } from '@core/api/boxes.api';
import { ProductsApi } from '@core/api/products.api';
import { CartService } from '@core/cart/cart.service';
import { LanguageService } from '@core/i18n/language.service';

@Injectable()
export class BoxesFacade {
  readonly #boxes = inject(BoxesApi);
  readonly #products = inject(ProductsApi);
  readonly #cart = inject(CartService);
  readonly #language = inject(LanguageService);

  readonly items = signal<readonly Box[]>([]);
  readonly beans = signal<readonly Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly addedId = signal<string | null>(null);
  #timer?: ReturnType<typeof setTimeout>;

  readonly beanNames = computed(() => {
    const map = new Map(this.beans().map((bean) => [bean.slug, bean.name]));
    return map;
  });

  constructor() {
    effect(() => {
      this.#language.activeLang();
      void this.load();
    });
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    const [boxes, products] = await Promise.all([
      this.#boxes.list(this.#language.activeLang()),
      this.#products.list(this.#language.activeLang(), { pageSize: 50 }),
    ]);
    if (boxes.ok) this.items.set(boxes.data);
    else this.error.set(true);
    if (products.ok) this.beans.set(products.data.items);
    this.loading.set(false);
  }

  nameOf(slug: string): string {
    return this.beanNames().get(slug) ?? slug;
  }

  add(box: Box): void {
    this.#cart.addBox(box);
    this.addedId.set(box.id);
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.addedId.set(null), 2800);
  }
}

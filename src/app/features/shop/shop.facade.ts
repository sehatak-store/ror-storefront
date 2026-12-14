import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { MockCatalogSource } from '@core/api/mock-catalog.source';
import { ProductsApi } from '@core/api/products.api';
import { toProduct } from '@core/api/catalog.mapper';
import type { Product, ProductQuery, ProductSort } from '@core/api/catalog.models';
import { LanguageService } from '@core/i18n/language.service';

const PAGE_SIZE = 6;

/** Shop state: query signals in, product page out. Debounces text search. */
@Injectable()
export class ShopFacade {
  readonly #api = inject(ProductsApi);
  readonly #catalog = inject(MockCatalogSource, { optional: true });
  readonly #language = inject(LanguageService);

  readonly products = signal<readonly Product[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly pageSize = PAGE_SIZE;
  readonly search = signal('');
  readonly sort = signal<ProductSort>('featured');
  readonly loading = signal(true);
  readonly error = signal(false);

  readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));
  readonly hasResults = computed(() => this.products().length > 0);
  #debounce?: ReturnType<typeof setTimeout>;

  constructor() {
    // First paint only: if the server shipped the catalogue, show its first
    // page immediately so hydration finds the same cards the HTML already has.
    const seed = this.#catalog?.peek();
    if (seed) {
      const items = seed.products.map((dto) => toProduct(dto, this.#language.activeLang()));
      this.products.set(items.slice(0, PAGE_SIZE));
      this.total.set(items.length);
      this.loading.set(false);
    }

    effect(() => {
      this.#language.activeLang();
      void this.load();
    });
  }

  init(query: ProductQuery): void {
    this.search.set(query.search ?? '');
    this.sort.set(query.sort ?? 'featured');
    this.page.set(query.page ?? 1);
  }

  setSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
    clearTimeout(this.#debounce);
    this.#debounce = setTimeout(() => void this.load(), 280);
  }

  setSort(value: ProductSort): void {
    this.sort.set(value);
    this.page.set(1);
    void this.load();
  }

  setPage(page: number): void {
    this.page.set(Math.min(this.pages(), Math.max(1, page)));
    void this.load();
  }

  clear(): void {
    this.search.set('');
    this.sort.set('featured');
    this.page.set(1);
    void this.load();
  }

  retry(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    const result = await this.#api.list(this.#language.activeLang(), {
      search: this.search(),
      sort: this.sort(),
      page: this.page(),
      pageSize: PAGE_SIZE,
    });
    if (result.ok) {
      this.products.set(result.data.items);
      this.total.set(result.data.total);
    } else {
      this.error.set(true);
      this.products.set([]);
      this.total.set(0);
    }
    this.loading.set(false);
  }
}

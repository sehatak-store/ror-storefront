import { inject, Injectable } from '@angular/core';
import type { Lang } from '@core/i18n/languages';
import { fail, ok, type Result } from './api-result';
import { SORT_STRATEGIES, toProduct } from './catalog.mapper';
import type { Page, Product, ProductQuery, ProductSort } from './catalog.models';
import { MockCatalogSource } from './mock-catalog.source';
import { ProductsApi } from './products.api';

@Injectable()
export class MockProductsApi extends ProductsApi {
  readonly #source = inject(MockCatalogSource);

  async list(lang: Lang, query: ProductQuery = {}): Promise<Result<Page<Product>>> {
    try {
      const catalog = await this.#source.load();
      const search = query.search?.trim().toLocaleLowerCase() ?? '';
      const pageSize = query.pageSize ?? 6;
      const page = Math.max(1, query.page ?? 1);
      const sort = query.sort ?? 'featured';

      let items = catalog.products.map((dto) => toProduct(dto, lang));
      if (search) {
        items = items.filter((item) =>
          `${item.name} ${item.notes} ${item.origin}`.toLocaleLowerCase().includes(search),
        );
      }
      items = this.#sort(items, sort);

      const total = items.length;
      const start = (page - 1) * pageSize;
      return ok({ items: items.slice(start, start + pageSize), total, page, pageSize });
    } catch {
      return fail('catalogue_unavailable', 'The coffee catalogue could not be loaded.');
    }
  }

  async bySlug(lang: Lang, slug: string): Promise<Result<Product>> {
    try {
      const catalog = await this.#source.load();
      const dto = catalog.products.find((item) => item.slug === slug);
      return dto
        ? ok(toProduct(dto, lang))
        : fail('product_not_found', 'This coffee is no longer available.', 404);
    } catch {
      return fail('catalogue_unavailable', 'The coffee catalogue could not be loaded.');
    }
  }

  #sort(items: Product[], sort: ProductSort): Product[] {
    const strategy = SORT_STRATEGIES[sort];
    return sort === 'featured' ? items : [...items].sort(strategy);
  }
}

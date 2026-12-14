import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Lang } from '@core/i18n/languages';
import { firstValueFrom } from 'rxjs';
import { fail, ok, type Result } from './api-result';
import type { Page, Product, ProductQuery } from './catalog.models';
import { ProductsApi } from './products.api';

@Injectable()
export class HttpProductsApi extends ProductsApi {
  readonly #http = inject(HttpClient);

  async list(lang: Lang, query: ProductQuery = {}): Promise<Result<Page<Product>>> {
    try {
      const params: Record<string, string | number> = { lang };
      if (query.search) params['search'] = query.search;
      if (query.sort) params['sort'] = query.sort;
      if (query.page) params['page'] = query.page;
      if (query.pageSize) params['pageSize'] = query.pageSize;

      const data = await firstValueFrom(this.#http.get<Page<Product>>('/api/products', { params }));
      return ok(data);
    } catch {
      return fail('catalogue_unavailable', 'The coffee catalogue could not be loaded.');
    }
  }

  async bySlug(lang: Lang, slug: string): Promise<Result<Product>> {
    try {
      const data = await firstValueFrom(
        this.#http.get<Product>(`/api/products/${slug}`, { params: { lang } }),
      );
      return ok(data);
    } catch {
      return fail('product_not_found', 'This coffee is no longer available.', 404);
    }
  }
}

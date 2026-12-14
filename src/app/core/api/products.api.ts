import type { Lang } from '@core/i18n/languages';
import type { Result } from './api-result';
import type { Page, Product, ProductQuery } from './catalog.models';

/** Catalogue repository boundary: mock and HTTP implementations are interchangeable. */
export abstract class ProductsApi {
  abstract list(lang: Lang, query?: ProductQuery): Promise<Result<Page<Product>>>;
  abstract bySlug(lang: Lang, slug: string): Promise<Result<Product>>;
}

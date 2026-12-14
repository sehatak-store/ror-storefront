import type { Lang } from '@core/i18n/languages';

export type Localized = Readonly<Record<Lang, string>>;
export type BeanSize = '250g' | '500g' | '1kg';
export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'score';
export type ProductBadge = 'bestSeller' | 'new' | 'limited';

export interface ProductVariant {
  readonly size: BeanSize;
  readonly priceEgp: number;
}

export interface Product {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly notes: string;
  readonly description: string;
  readonly origin: string;
  readonly process: string;
  readonly roast: string;
  readonly score: number;
  readonly image: string;
  readonly badge?: ProductBadge;
  readonly variants: readonly ProductVariant[];
}

export interface ProductQuery {
  readonly search?: string;
  readonly sort?: ProductSort;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface Page<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

export interface Box {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly image: string;
  readonly itemSlugs: readonly string[];
  readonly priceEgp: number;
  readonly compareAtEgp?: number;
  readonly badge?: ProductBadge;
}

export interface Course {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly level: 'beginner' | 'intermediate' | 'pro';
  readonly summary: string;
  readonly durationHours: number;
  readonly priceEgp: number;
  readonly seats: number;
  readonly nextDate: string;
}

/** Shape of `/mock-data/catalog.json`: one file, localized values selected per request. */
export interface CatalogDto {
  readonly products: readonly LocalizedProductDto[];
  readonly boxes: readonly LocalizedBoxDto[];
  readonly courses: readonly LocalizedCourseDto[];
}

export interface LocalizedProductDto {
  readonly id: string;
  readonly slug: string;
  readonly name: Localized;
  readonly notes: Localized;
  readonly description: Localized;
  readonly origin: Localized;
  readonly process: Localized;
  readonly roast: Localized;
  readonly score: number;
  readonly image: string;
  readonly badge?: ProductBadge;
  readonly variants: readonly ProductVariant[];
}

export interface LocalizedBoxDto {
  readonly id: string;
  readonly slug: string;
  readonly name: Localized;
  readonly description: Localized;
  readonly image: string;
  readonly itemSlugs: readonly string[];
  readonly priceEgp: number;
  readonly compareAtEgp?: number;
  readonly badge?: ProductBadge;
}

export interface LocalizedCourseDto {
  readonly id: string;
  readonly slug: string;
  readonly title: Localized;
  readonly level: Course['level'];
  readonly summary: Localized;
  readonly durationHours: number;
  readonly priceEgp: number;
  readonly seats: number;
  readonly nextDate: string;
}

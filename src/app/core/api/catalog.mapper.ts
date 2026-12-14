import type { Lang } from '@core/i18n/languages';
import type {
  Box,
  Course,
  Localized,
  LocalizedBoxDto,
  LocalizedCourseDto,
  LocalizedProductDto,
  Product,
  ProductSort,
} from './catalog.models';

export function localized(value: Localized, lang: Lang): string {
  const text = value[lang];
  return text && text.trim().length > 0 ? text : value.en;
}

export function lowestPrice(variants: Product['variants']): number {
  return variants.reduce(
    (min, variant) => Math.min(min, variant.priceEgp),
    Number.POSITIVE_INFINITY,
  );
}

export function toProduct(dto: LocalizedProductDto, lang: Lang): Product {
  return {
    id: dto.id,
    slug: dto.slug,
    name: localized(dto.name, lang),
    notes: localized(dto.notes, lang),
    description: localized(dto.description, lang),
    origin: localized(dto.origin, lang),
    process: localized(dto.process, lang),
    roast: localized(dto.roast, lang),
    score: dto.score,
    image: dto.image,
    badge: dto.badge,
    variants: dto.variants,
  };
}

export function toBox(dto: LocalizedBoxDto, lang: Lang): Box {
  return {
    ...dto,
    name: localized(dto.name, lang),
    description: localized(dto.description, lang),
  };
}

export function toCourse(dto: LocalizedCourseDto, lang: Lang): Course {
  return {
    ...dto,
    title: localized(dto.title, lang),
    summary: localized(dto.summary, lang),
  };
}

/** Strategy table for catalogue sorting; keeps the API query language-agnostic. */
export const SORT_STRATEGIES: Readonly<Record<ProductSort, (a: Product, b: Product) => number>> = {
  featured: () => 0,
  'price-asc': (a, b) => lowestPrice(a.variants) - lowestPrice(b.variants),
  'price-desc': (a, b) => lowestPrice(b.variants) - lowestPrice(a.variants),
  score: (a, b) => b.score - a.score,
};

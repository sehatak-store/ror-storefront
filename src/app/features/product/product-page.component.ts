import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SelectComponent } from '@shared/ui/select/select.component';
import type { BeanSize } from '@core/api/catalog.models';
import type { Grind } from '@core/api/commerce.models';
import { lowestPrice } from '@core/api/catalog.mapper';
import { environment } from '@env/environment';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { StatePageComponent } from '@shared/ui/state-page/state-page.component';
import { ProductFacade } from './product.facade';

const GRINDS: readonly Grind[] = ['whole', 'espresso', 'filter', 'moka'];

@Component({
  selector: 'ror-product-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProductFacade],
  imports: [
    NgOptimizedImage,
    FormsModule,
    RouterLink,
    TranslocoPipe,
    SelectComponent,
    IconComponent,
    StatePageComponent,
  ],
  templateUrl: './product-page.component.html',
  styleUrl: './product-page.component.scss',
})
export class ProductPageComponent {
  readonly slug = input.required<string>();
  protected readonly facade = inject(ProductFacade);
  readonly #language = inject(LanguageService);
  readonly #format = inject(FormatService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly grindOptions = computed(() => {
    this.#language.activeLang();
    return GRINDS.map((value) => ({
      value,
      label: this.#transloco.translate(`product.grindOptions.${value}`),
    }));
  });

  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);
  protected readonly homeLink = computed(() => `/${this.#language.activeLang()}`);

  constructor() {
    effect(() => {
      const slug = this.slug();
      this.#language.activeLang();
      void this.facade.load(slug);
    });

    effect(() => {
      const product = this.facade.product();
      const lang = this.#language.activeLang();
      const t = (key: string, params?: Record<string, unknown>): string =>
        this.#transloco.translate(key, params);
      const site = environment.siteUrl;

      if (!product) {
        this.#seo.update({
          title: t('product.notFound.title'),
          description: t('product.notFound.body'),
          path: `/${lang}/shop`,
          noindex: true,
        });
        return;
      }

      this.#seo.update({
        title: t('product.seo.title', { name: product.name }),
        description: t('product.seo.description', {
          name: product.name,
          origin: product.origin,
          notes: product.notes,
          score: product.score,
        }),
        path: `/${lang}/shop/${product.slug}`,
        image: product.image,
        jsonLd: [
          {
            '@type': 'Product',
            '@id': `${site}/${lang}/shop/${product.slug}#product`,
            name: product.name,
            description: product.description,
            image: `${site}${product.image}`,
            category: 'Coffee',
            brand: { '@type': 'Brand', name: 'ROR' },
            offers: {
              '@type': 'AggregateOffer',
              priceCurrency: 'EGP',
              lowPrice: lowestPrice(product.variants),
              highPrice: Math.max(...product.variants.map((variant) => variant.priceEgp)),
              offerCount: product.variants.length,
              availability: 'https://schema.org/InStock',
              url: `${site}/${lang}/shop/${product.slug}`,
            },
          },
        ],
      });
    });
  }

  protected money(value: number): string {
    return this.#format.money(value, this.#language.activeLang());
  }

  protected onGrind(value: unknown): void {
    if (typeof value === 'string' && GRINDS.includes(value as Grind)) {
      this.facade.setGrind(value as Grind);
    }
  }

  protected setSize(size: BeanSize): void {
    this.facade.setSize(size);
  }
}

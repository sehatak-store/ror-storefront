import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SelectComponent } from '@shared/ui/select/select.component';
import type { ProductSort } from '@core/api/catalog.models';
import { environment } from '@env/environment';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { ProductCardComponent } from '@shared/ui/product-card/product-card.component';
import { ShopFacade } from './shop.facade';

const SORTS: readonly ProductSort[] = ['featured', 'price-asc', 'price-desc', 'score'];

@Component({
  selector: 'ror-shop-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ShopFacade],
  imports: [
    FormsModule,
    TranslocoPipe,
    SelectComponent,
    IconComponent,
    PageHeroComponent,
    ProductCardComponent,
  ],
  templateUrl: './shop-page.component.html',
  styleUrl: './shop-page.component.scss',
})
export class ShopPageComponent {
  protected readonly facade = inject(ShopFacade);
  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);
  readonly #route = inject(ActivatedRoute);

  protected readonly sortOptions = computed(() => {
    this.#language.activeLang();
    return [
      { label: this.#transloco.translate('shop.sort.featured'), value: 'featured' },
      { label: this.#transloco.translate('shop.sort.priceAsc'), value: 'price-asc' },
      { label: this.#transloco.translate('shop.sort.priceDesc'), value: 'price-desc' },
      { label: this.#transloco.translate('shop.sort.score'), value: 'score' },
    ];
  });

  constructor() {
    const params = this.#route.snapshot.queryParamMap;
    const sort = params.get('sort') as ProductSort | null;
    this.facade.init({
      search: params.get('q') ?? '',
      sort: sort && SORTS.includes(sort) ? sort : 'featured',
    });

    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('shop.seo.title'),
        description: t('shop.seo.description'),
        path: `/${lang}/shop`,
        jsonLd: [
          {
            '@type': 'CollectionPage',
            '@id': `${environment.siteUrl}/${lang}/shop#page`,
            name: t('shop.hero.title'),
            description: t('shop.seo.description'),
            inLanguage: lang,
            isPartOf: { '@id': `${environment.siteUrl}/#website` },
          },
        ],
      });
    });
  }

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.facade.setSearch(input.value);
  }

  protected onSort(value: unknown): void {
    if (typeof value === 'string' && SORTS.includes(value as ProductSort)) {
      this.facade.setSort(value as ProductSort);
    }
  }
}

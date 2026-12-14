import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SelectComponent } from '@shared/ui/select/select.component';
import type { BeanSize, Product } from '@core/api/catalog.models';
import type { Grind } from '@core/api/commerce.models';
import { environment } from '@env/environment';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { BuildBoxFacade } from './build-box.facade';

const SIZES: readonly BeanSize[] = ['250g', '500g', '1kg'];
const GRINDS: readonly Grind[] = ['whole', 'espresso', 'filter', 'moka'];

@Component({
  selector: 'ror-build-box-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BuildBoxFacade],
  imports: [
    NgOptimizedImage,
    FormsModule,
    RouterLink,
    TranslocoPipe,
    SelectComponent,
    IconComponent,
    PageHeroComponent,
  ],
  templateUrl: './build-box-page.component.html',
  styleUrl: './build-box-page.component.scss',
})
export class BuildBoxPageComponent {
  protected readonly facade = inject(BuildBoxFacade);
  readonly #language = inject(LanguageService);
  readonly #format = inject(FormatService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly sizes = SIZES;
  protected readonly cartLink = computed(() => `/${this.#language.activeLang()}/cart`);
  protected readonly grindOptions = computed(() => {
    this.#language.activeLang();
    return GRINDS.map((value) => ({
      value,
      label: this.#transloco.translate(`buildBox.grindOptions.${value}`),
    }));
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('buildBox.seo.title'),
        description: t('buildBox.seo.description'),
        path: `/${lang}/build-box`,
        image: '/assets/mock/hero/hero-pour.jpg',
        jsonLd: [
          {
            '@type': 'WebPage',
            '@id': `${environment.siteUrl}/${lang}/build-box#page`,
            name: t('buildBox.hero.title'),
            description: t('buildBox.seo.description'),
            inLanguage: lang,
            isPartOf: { '@id': `${environment.siteUrl}/#website` },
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

  protected isSelected(product: Product): boolean {
    return this.facade.selected().includes(product.id);
  }
}

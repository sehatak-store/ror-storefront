import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import type { Box } from '@core/api/catalog.models';
import { environment } from '@env/environment';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { BoxesFacade } from './boxes.facade';

@Component({
  selector: 'ror-boxes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BoxesFacade],
  imports: [NgOptimizedImage, RouterLink, TranslocoPipe, IconComponent, PageHeroComponent],
  templateUrl: './boxes-page.component.html',
  styleUrl: './boxes-page.component.scss',
})
export class BoxesPageComponent {
  protected readonly facade = inject(BoxesFacade);
  readonly #language = inject(LanguageService);
  readonly #format = inject(FormatService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly buildLink = computed(() => `/${this.#language.activeLang()}/build-box`);
  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('boxes.seo.title'),
        description: t('boxes.seo.description'),
        path: `/${lang}/boxes`,
        image: '/assets/mock/hero/beans-768.webp',
        jsonLd: [
          {
            '@type': 'CollectionPage',
            '@id': `${environment.siteUrl}/${lang}/boxes#page`,
            name: t('boxes.hero.title'),
            description: t('boxes.seo.description'),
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

  protected save(box: Box): string {
    return box.compareAtEgp ? this.money(box.compareAtEgp - box.priceEgp) : '';
  }
}

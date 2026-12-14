import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { environment } from '@env/environment';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

/** Brand story: one editorial split, three non-negotiables, one closing CTA. */
@Component({
  selector: 'ror-about-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, RouterLink, TranslocoPipe, IconComponent, PageHeroComponent],
  templateUrl: './about-page.component.html',
  styleUrl: './about-page.component.scss',
})
export class AboutPageComponent {
  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly contactLink = computed(() => `/${this.#language.activeLang()}/contact`);
  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('content.about.seo.title'),
        description: t('content.about.seo.description'),
        path: `/${lang}/about`,
        image: '/assets/mock/hero/hero-pour.jpg',
        jsonLd: [
          {
            '@type': 'AboutPage',
            '@id': `${environment.siteUrl}/${lang}/about#page`,
            name: t('content.about.hero.title'),
            description: t('content.about.seo.description'),
            inLanguage: lang,
            isPartOf: { '@id': `${environment.siteUrl}/#website` },
            about: { '@id': `${environment.siteUrl}/#organization` },
          },
        ],
      });
    });
  }
}

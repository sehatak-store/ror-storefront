import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { environment } from '@env/environment';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { HeroComponent } from './hero/hero.component';
import { TickerComponent } from './ticker/ticker.component';

/** Home: cinematic hero, date-filtered ticker, box-builder teaser. */
@Component({
  selector: 'ror-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgOptimizedImage,
    RouterLink,
    TranslocoPipe,
    IconComponent,
    HeroComponent,
    TickerComponent,
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent {
  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly homeLink = `/${this.#language.activeLang()}`;

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const site = environment.siteUrl;
      const t = (key: string): string => this.#transloco.translate(key);

      this.#seo.update({
        title: t('home.seo.title'),
        description: t('home.seo.description'),
        path: `/${lang}`,
        jsonLd: [
          {
            '@type': 'WebSite',
            '@id': `${site}/#website`,
            url: site,
            name: 'ROR',
            inLanguage: lang,
            publisher: { '@id': `${site}/#organization` },
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: `${site}/${lang}/shop?q={search_term_string}`,
              },
              'query-input': 'required name=search_term_string',
            },
          },
        ],
      });
    });
  }

  protected link(path: string): string {
    const lang = this.#language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }
}

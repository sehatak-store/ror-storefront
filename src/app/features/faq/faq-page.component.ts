import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from 'primeng/accordion';
import { environment } from '@env/environment';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

const FAQ_COUNT = 6;

@Component({
  selector: 'ror-faq-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslocoPipe,
    Accordion,
    AccordionPanel,
    AccordionHeader,
    AccordionContent,
    IconComponent,
    PageHeroComponent,
  ],
  templateUrl: './faq-page.component.html',
  styleUrl: './faq-page.component.scss',
})
export class FaqPageComponent {
  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly openPanels = ['0'];
  protected readonly contactLink = computed(() => `/${this.#language.activeLang()}/contact`);
  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);

  protected readonly items = computed<readonly FaqItem[]>(() => {
    this.#language.activeLang();
    return Array.from({ length: FAQ_COUNT }, (_, index) => {
      const number = index + 1;
      return {
        id: String(index),
        question: this.#transloco.translate(`content.faq.q${number}`),
        answer: this.#transloco.translate(`content.faq.a${number}`),
      };
    });
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('content.faq.seo.title'),
        description: t('content.faq.seo.description'),
        path: `/${lang}/faq`,
        jsonLd: [
          {
            '@type': 'FAQPage',
            '@id': `${environment.siteUrl}/${lang}/faq#page`,
            name: t('content.faq.hero.title'),
            inLanguage: lang,
            mainEntity: this.items().map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          },
        ],
      });
    });
  }
}

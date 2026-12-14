import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { environment } from '@env/environment';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

export type PolicyKey = 'shipping' | 'returns' | 'privacy';

interface PolicySection {
  readonly id: string;
  readonly title: string;
  readonly body: string;
}

const SECTION_KEYS: Record<PolicyKey, readonly string[]> = {
  shipping: ['timing', 'rates', 'coverage', 'cod'],
  returns: ['damaged', 'taste', 'opened'],
  privacy: ['data', 'use', 'sharing', 'rights'],
};

/** One component, three legal pages: the route's `policy` data picks the copy. */
@Component({
  selector: 'ror-policy-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe, IconComponent, PageHeroComponent],
  templateUrl: './policy-page.component.html',
  styleUrl: './policy-page.component.scss',
})
export class PolicyPageComponent {
  readonly policy = input.required<PolicyKey>();

  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly contactLink = computed(() => `/${this.#language.activeLang()}/contact`);
  protected readonly homeLink = computed(() => `/${this.#language.activeLang()}`);

  protected readonly sections = computed<readonly PolicySection[]>(() => {
    this.#language.activeLang();
    return SECTION_KEYS[this.policy()].map((id) => ({
      id,
      title: this.#transloco.translate(`content.policy.${this.policy()}.sections.${id}.title`),
      body: this.#transloco.translate(`content.policy.${this.policy()}.sections.${id}.body`),
    }));
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const policy = this.policy();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t(`content.policy.${policy}.seoTitle`),
        description: t(`content.policy.${policy}.seoDescription`),
        path: `/${lang}/${policy}`,
        jsonLd: [
          {
            '@type': 'WebPage',
            '@id': `${environment.siteUrl}/${lang}/${policy}#page`,
            name: t(`content.policy.${policy}.title`),
            description: t(`content.policy.${policy}.seoDescription`),
            inLanguage: lang,
            isPartOf: { '@id': `${environment.siteUrl}/#website` },
          },
        ],
      });
    });
  }
}

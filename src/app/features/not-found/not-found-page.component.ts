import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  RESPONSE_INIT,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { StatePageComponent } from '@shared/ui/state-page/state-page.component';

/** Localized 404. Never indexed; always offers a way back into the store. */
@Component({
  selector: 'ror-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatePageComponent, TranslocoPipe],
  template: `
    <ror-state-page
      code="404"
      icon="bean"
      [eyebrow]="'layout.notFound.eyebrow' | transloco"
      [title]="'layout.notFound.title' | transloco"
      [body]="'layout.notFound.body' | transloco"
      [primaryLabel]="'layout.notFound.cta' | transloco"
      [primaryLink]="homeLink()"
      [secondaryLabel]="'core.actions.shopBeans' | transloco"
      [secondaryLink]="shopLink()"
    />
  `,
})
export class NotFoundPageComponent {
  readonly #language = inject(LanguageService);
  readonly #transloco = inject(TranslocoService);
  readonly #seo = inject(SeoService);

  protected readonly homeLink = computed(() => `/${this.#language.activeLang()}`);
  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);

  constructor() {
    // The router still resolves unknown URLs to this page, so the SSR response
    // must carry a real 404 status for crawlers and monitoring.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) {
      response.status = 404;
    }

    effect(() => {
      const lang = this.#language.activeLang();
      this.#seo.update({
        title: this.#transloco.translate('layout.notFound.seoTitle'),
        description: this.#transloco.translate('layout.notFound.seoDescription'),
        path: `/${lang}/404`,
        noindex: true,
      });
    });
  }
}

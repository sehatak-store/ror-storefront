import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { StatePageComponent } from '@shared/ui/state-page/state-page.component';

/**
 * Temporary page for routes delivered in later milestones. It is `noindex`
 * and reads its label/path from route data, so one component serves them all.
 */
@Component({
  selector: 'ror-placeholder-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatePageComponent, TranslocoPipe],
  template: `
    <ror-state-page
      [eyebrow]="'layout.placeholder.eyebrow' | transloco"
      [title]="title()"
      [body]="body()"
      [primaryLabel]="'core.actions.shopBeans' | transloco"
      [primaryLink]="link('shop')"
      [secondaryLabel]="'core.actions.backHome' | transloco"
      [secondaryLink]="link('')"
    />
  `,
})
export class PlaceholderPageComponent {
  readonly #route = inject(ActivatedRoute);
  readonly #language = inject(LanguageService);
  readonly #transloco = inject(TranslocoService);
  readonly #seo = inject(SeoService);

  readonly #data = toSignal(this.#route.data, { initialValue: this.#route.snapshot.data });

  protected readonly label = computed(() => {
    this.#language.activeLang();
    return this.#transloco.translate(this.#string('pageKey', 'layout.nav.shop'));
  });

  protected readonly title = computed(() =>
    this.#transloco.translate('layout.placeholder.title', { page: this.label() }),
  );

  protected readonly body = computed(() => {
    this.#language.activeLang();
    return this.#transloco.translate('layout.placeholder.body');
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const label = this.label();
      const path = this.#string('path', 'shop');

      this.#seo.update({
        title: this.#transloco.translate('layout.placeholder.seoTitle', { page: label }),
        description: this.#transloco.translate('layout.placeholder.seoDescription', {
          page: label,
        }),
        path: `/${lang}/${path}`,
        noindex: true,
      });
    });
  }

  protected link(path: string): string {
    const lang = this.#language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }

  #string(key: string, fallback: string): string {
    const value = this.#data()[key];
    return typeof value === 'string' ? value : fallback;
  }
}

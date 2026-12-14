import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { AccountFacade } from './account.facade';

@Component({
  selector: 'ror-account-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountFacade],
  imports: [ReactiveFormsModule, RouterLink, TranslocoPipe, IconComponent, PageHeroComponent],
  templateUrl: './account-page.component.html',
  styleUrl: './account-page.component.scss',
})
export class AccountPageComponent {
  protected readonly facade = inject(AccountFacade);
  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);
  readonly #fb = inject(FormBuilder);

  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);

  protected readonly form = this.#fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('account.seo.title'),
        description: t('account.seo.description'),
        path: `/${lang}/account`,
        noindex: true,
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    void this.facade.login(value.email, value.password);
  }
}

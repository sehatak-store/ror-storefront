import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SelectComponent } from '@shared/ui/select/select.component';
import { environment } from '@env/environment';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { InquiryFacade } from '@shared/content/inquiry.facade';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

const VOLUMES = ['small', 'medium', 'large'] as const;

@Component({
  selector: 'ror-b2b-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [InquiryFacade],
  imports: [ReactiveFormsModule, TranslocoPipe, SelectComponent, IconComponent, PageHeroComponent],
  templateUrl: './b2b-page.component.html',
  styleUrl: './b2b-page.component.scss',
})
export class B2bPageComponent {
  protected readonly inquiry = inject(InquiryFacade);
  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);
  readonly #fb = inject(FormBuilder);

  protected readonly volumeOptions = computed(() => {
    this.#language.activeLang();
    return VOLUMES.map((value) => ({
      value,
      label: this.#transloco.translate(`content.b2b.form.volumeOptions.${value}`),
    }));
  });

  protected readonly form = this.#fb.nonNullable.group({
    business: ['', Validators.required],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    volume: ['small', Validators.required],
    message: [''],
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('content.b2b.seo.title'),
        description: t('content.b2b.seo.description'),
        path: `/${lang}/b2b`,
        jsonLd: [
          {
            '@type': 'Service',
            '@id': `${environment.siteUrl}/${lang}/b2b#service`,
            name: t('content.b2b.hero.title'),
            description: t('content.b2b.seo.description'),
            provider: { '@id': `${environment.siteUrl}/#organization` },
            areaServed: 'EG',
          },
        ],
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.inquiry.submit('b2b', { ...this.form.getRawValue() });
  }
}

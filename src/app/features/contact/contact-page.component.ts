import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SelectComponent } from '@shared/ui/select/select.component';
import { environment } from '@env/environment';
import { ConfigService } from '@core/config/config.service';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { InquiryFacade } from '@shared/content/inquiry.facade';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

const TOPICS = ['order', 'wholesale', 'courses', 'other'] as const;

@Component({
  selector: 'ror-contact-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [InquiryFacade],
  imports: [ReactiveFormsModule, TranslocoPipe, SelectComponent, IconComponent, PageHeroComponent],
  templateUrl: './contact-page.component.html',
  styleUrl: './contact-page.component.scss',
})
export class ContactPageComponent {
  protected readonly inquiry = inject(InquiryFacade);
  protected readonly config = inject(ConfigService);
  readonly #language = inject(LanguageService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);
  readonly #fb = inject(FormBuilder);

  protected readonly address = computed(() => {
    const lang = this.#language.activeLang();
    return this.config.localized(this.config.site.contact.address, lang);
  });

  protected readonly hours = computed(() => {
    const lang = this.#language.activeLang();
    return this.config.localized(this.config.site.contact.hours, lang);
  });

  protected readonly topicOptions = computed(() => {
    this.#language.activeLang();
    return TOPICS.map((value) => ({
      value,
      label: this.#transloco.translate(`content.contact.form.topics.${value}`),
    }));
  });

  protected readonly form = this.#fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    topic: ['order', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('content.contact.seo.title'),
        description: t('content.contact.seo.description'),
        path: `/${lang}/contact`,
        jsonLd: [
          {
            '@type': 'ContactPage',
            '@id': `${environment.siteUrl}/${lang}/contact#page`,
            name: t('content.contact.hero.title'),
            description: t('content.contact.seo.description'),
            inLanguage: lang,
            isPartOf: { '@id': `${environment.siteUrl}/#website` },
            about: { '@id': `${environment.siteUrl}/#organization` },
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
    void this.inquiry.submit('contact', { ...this.form.getRawValue() });
  }
}

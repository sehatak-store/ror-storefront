import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import type { ElementRef } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SelectComponent } from '@shared/ui/select/select.component';
import type { Course } from '@core/api/catalog.models';
import { environment } from '@env/environment';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { InquiryFacade } from '@shared/content/inquiry.facade';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { CoursesFacade } from './courses.facade';

@Component({
  selector: 'ror-courses-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CoursesFacade, InquiryFacade],
  imports: [ReactiveFormsModule, TranslocoPipe, SelectComponent, IconComponent, PageHeroComponent],
  templateUrl: './courses-page.component.html',
  styleUrl: './courses-page.component.scss',
})
export class CoursesPageComponent {
  protected readonly facade = inject(CoursesFacade);
  protected readonly inquiry = inject(InquiryFacade);
  readonly #language = inject(LanguageService);
  readonly #format = inject(FormatService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);
  readonly #fb = inject(FormBuilder);
  protected readonly booking = viewChild<ElementRef<HTMLElement>>('booking');

  protected readonly courseOptions = computed(() =>
    this.facade.courses().map((course) => ({ value: course.slug, label: course.title })),
  );

  protected readonly form = this.#fb.nonNullable.group({
    course: ['', Validators.required],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('content.courses.seo.title'),
        description: t('content.courses.seo.description'),
        path: `/${lang}/courses`,
        jsonLd: [
          {
            '@type': 'CollectionPage',
            '@id': `${environment.siteUrl}/${lang}/courses#page`,
            name: t('content.courses.hero.title'),
            description: t('content.courses.seo.description'),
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

  protected date(value: string): string {
    return this.#format.date(value, this.#language.activeLang());
  }

  protected choose(course: Course): void {
    this.form.controls.course.setValue(course.slug);
    this.booking()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.inquiry.submit('course', { ...this.form.getRawValue() });
  }
}

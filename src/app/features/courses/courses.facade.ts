import { Injectable, effect, inject, signal } from '@angular/core';
import type { Course } from '@core/api/catalog.models';
import { ContentApi } from '@core/api/content.api';
import { LanguageService } from '@core/i18n/language.service';

@Injectable()
export class CoursesFacade {
  readonly #api = inject(ContentApi);
  readonly #language = inject(LanguageService);

  readonly courses = signal<readonly Course[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    effect(() => {
      this.#language.activeLang();
      void this.load();
    });
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    const result = await this.#api.courses(this.#language.activeLang());
    if (result.ok) this.courses.set(result.data);
    else this.error.set(true);
    this.loading.set(false);
  }
}

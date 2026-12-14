import { inject, Injectable } from '@angular/core';
import type { Lang } from '@core/i18n/languages';
import { fail, ok, type Result } from './api-result';
import { toCourse } from './catalog.mapper';
import type { Course } from './catalog.models';
import { ContentApi, type InquiryKind } from './content.api';
import { MockCatalogSource } from './mock-catalog.source';

@Injectable()
export class MockContentApi extends ContentApi {
  readonly #source = inject(MockCatalogSource);

  async courses(lang: Lang): Promise<Result<readonly Course[]>> {
    try {
      const catalog = await this.#source.load();
      return ok(catalog.courses.map((dto) => toCourse(dto, lang)));
    } catch {
      return fail('courses_unavailable', 'The course schedule could not be loaded.');
    }
  }

  async submitInquiry(
    _kind: InquiryKind,
    payload: Readonly<Record<string, string>>,
  ): Promise<Result<{ readonly reference: string }>> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (!payload['email']?.includes('@')) {
      return fail('invalid_email', 'Enter a valid email address.', 422);
    }
    return ok({ reference: `REQ-${Date.now().toString(36).toUpperCase()}` });
  }
}

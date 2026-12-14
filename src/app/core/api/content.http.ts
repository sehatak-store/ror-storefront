import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Lang } from '@core/i18n/languages';
import { firstValueFrom } from 'rxjs';
import { fail, ok, type Result } from './api-result';
import type { Course } from './catalog.models';
import { ContentApi, type InquiryKind } from './content.api';

@Injectable()
export class HttpContentApi extends ContentApi {
  readonly #http = inject(HttpClient);

  async courses(lang: Lang): Promise<Result<readonly Course[]>> {
    try {
      const data = await firstValueFrom(
        this.#http.get<readonly Course[]>('/api/courses', { params: { lang } }),
      );
      return ok(data);
    } catch {
      return fail('courses_unavailable', 'The course schedule could not be loaded.');
    }
  }

  async submitInquiry(
    kind: InquiryKind,
    payload: Readonly<Record<string, string>>,
  ): Promise<Result<{ readonly reference: string }>> {
    try {
      const data = await firstValueFrom(
        this.#http.post<{ reference: string }>(`/api/${kind}`, payload),
      );
      return ok(data);
    } catch {
      return fail('inquiry_failed', 'The message could not be sent. Please try again.');
    }
  }
}

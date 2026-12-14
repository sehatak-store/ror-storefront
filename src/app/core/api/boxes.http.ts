import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Lang } from '@core/i18n/languages';
import { firstValueFrom } from 'rxjs';
import { fail, ok, type Result } from './api-result';
import { BoxesApi } from './boxes.api';
import type { Box } from './catalog.models';

@Injectable()
export class HttpBoxesApi extends BoxesApi {
  readonly #http = inject(HttpClient);

  async list(lang: Lang): Promise<Result<readonly Box[]>> {
    try {
      const data = await firstValueFrom(
        this.#http.get<readonly Box[]>('/api/boxes', { params: { lang } }),
      );
      return ok(data);
    } catch {
      return fail('boxes_unavailable', 'The boxes could not be loaded.');
    }
  }

  async bySlug(lang: Lang, slug: string): Promise<Result<Box>> {
    try {
      const data = await firstValueFrom(
        this.#http.get<Box>(`/api/boxes/${slug}`, { params: { lang } }),
      );
      return ok(data);
    } catch {
      return fail('box_not_found', 'This box is no longer available.', 404);
    }
  }
}

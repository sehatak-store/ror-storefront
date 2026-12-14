import { inject, Injectable } from '@angular/core';
import type { Lang } from '@core/i18n/languages';
import { fail, ok, type Result } from './api-result';
import { toBox } from './catalog.mapper';
import type { Box } from './catalog.models';
import { BoxesApi } from './boxes.api';
import { MockCatalogSource } from './mock-catalog.source';

@Injectable()
export class MockBoxesApi extends BoxesApi {
  readonly #source = inject(MockCatalogSource);

  async list(lang: Lang): Promise<Result<readonly Box[]>> {
    try {
      const catalog = await this.#source.load();
      return ok(catalog.boxes.map((dto) => toBox(dto, lang)));
    } catch {
      return fail('boxes_unavailable', 'The boxes could not be loaded.');
    }
  }

  async bySlug(lang: Lang, slug: string): Promise<Result<Box>> {
    try {
      const catalog = await this.#source.load();
      const dto = catalog.boxes.find((item) => item.slug === slug);
      return dto
        ? ok(toBox(dto, lang))
        : fail('box_not_found', 'This box is no longer available.', 404);
    } catch {
      return fail('boxes_unavailable', 'The boxes could not be loaded.');
    }
  }
}

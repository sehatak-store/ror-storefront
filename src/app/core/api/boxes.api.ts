import type { Lang } from '@core/i18n/languages';
import type { Result } from './api-result';
import type { Box } from './catalog.models';

export abstract class BoxesApi {
  abstract list(lang: Lang): Promise<Result<readonly Box[]>>;
  abstract bySlug(lang: Lang, slug: string): Promise<Result<Box>>;
}

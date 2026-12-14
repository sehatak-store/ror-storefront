import type { Lang } from '@core/i18n/languages';
import type { Result } from './api-result';
import type { Course } from './catalog.models';

export type InquiryKind = 'b2b' | 'contact' | 'course';

/** Editorial + lead-capture boundary. Forms post through this, never directly. */
export abstract class ContentApi {
  abstract courses(lang: Lang): Promise<Result<readonly Course[]>>;
  abstract submitInquiry(
    kind: InquiryKind,
    payload: Readonly<Record<string, string>>,
  ): Promise<Result<{ readonly reference: string }>>;
}

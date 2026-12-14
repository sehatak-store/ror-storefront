import type { Translation } from 'primeng/api';
import type { Lang } from '../i18n/languages';
import { PRIME_TRANSLATIONS_AR } from './prime-locale.ar';
import { PRIME_TRANSLATIONS_EN } from './prime-locale.en';
import { PRIME_TRANSLATIONS_FR } from './prime-locale.fr';

/** PrimeNG's own UI strings (listboxes, datepickers) per locale. */
export const PRIME_TRANSLATIONS: Record<Lang, Translation> = {
  ar: PRIME_TRANSLATIONS_AR,
  en: PRIME_TRANSLATIONS_EN,
  fr: PRIME_TRANSLATIONS_FR,
};

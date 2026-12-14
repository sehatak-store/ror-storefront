/** The three launch locales. Adding a language = one entry here + one JSON folder. */
export const LANGUAGES = [
  {
    code: 'ar',
    label: 'العربية',
    dir: 'rtl',
    htmlLang: 'ar',
    locale: 'ar-EG-u-nu-latn',
  },
  {
    code: 'en',
    label: 'English',
    dir: 'ltr',
    htmlLang: 'en',
    locale: 'en-GB',
  },
  {
    code: 'fr',
    label: 'Français',
    dir: 'ltr',
    htmlLang: 'fr',
    locale: 'fr-FR',
  },
] as const;

export type Lang = (typeof LANGUAGES)[number]['code'];
export type LanguageMeta = (typeof LANGUAGES)[number];

export const DEFAULT_LANG: Lang = 'ar';
export const FALLBACK_LANG: Lang = 'en';
export const LANGUAGE_COOKIE = 'ror_lang';
export const LANGUAGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const LANG_CODES: readonly Lang[] = LANGUAGES.map((item) => item.code);

export function isLang(value: string | null | undefined): value is Lang {
  return value != null && (LANG_CODES as readonly string[]).includes(value);
}

export function languageOf(lang: Lang): LanguageMeta {
  return LANGUAGES.find((item) => item.code === lang) ?? LANGUAGES[0];
}

export function localeOf(lang: Lang): string {
  return languageOf(lang).locale;
}

/** Extract a validated language from a pathname such as `/en/shop`. */
export function langFromPath(pathname: string): Lang | null {
  const first = pathname.split('/').find((segment) => segment.length > 0);
  return isLang(first) ? first : null;
}

/** Whether the path points at the localized home page (`/ar` or `/ar/`). */
export function isHomePath(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  return segments.length <= 1;
}

/** Build `/fr/shop` from `shop` or `/en/shop`, preserving deeper segments. */
export function localizePath(path: string, lang: Lang): string {
  const segments = path.split('/').filter(Boolean);
  if (segments.length > 0 && isLang(segments[0])) {
    segments[0] = lang;
  } else {
    segments.unshift(lang);
  }
  return `/${segments.join('/')}`;
}

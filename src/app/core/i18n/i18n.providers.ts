import { inject, isDevMode, PLATFORM_ID, provideAppInitializer, REQUEST } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';
import { isPlatformBrowser, PlatformLocation } from '@angular/common';
import { provideTransloco } from '@jsverse/transloco';
import { environment } from '@env/environment';
import { LanguageService } from './language.service';
import { langFromPath, LANG_CODES, DEFAULT_LANG, FALLBACK_LANG, type Lang } from './languages';
import { RorTranslocoLoader } from './transloco.loader';

export function provideRorI18n(): EnvironmentProviders[] {
  return provideTransloco({
    config: {
      availableLangs: [...LANG_CODES],
      defaultLang: DEFAULT_LANG,
      fallbackLang: FALLBACK_LANG,
      reRenderOnLangChange: true,
      prodMode: !isDevMode(),
      missingHandler: {
        logMissingKey: !environment.production,
        useFallbackTranslation: true,
      },
    },
    loader: RorTranslocoLoader,
  });
}

/**
 * Runs before bootstrap on server and browser: resolves the locale from the URL
 * (falling back to the cookie) and awaits core/layout JSON so SSR HTML and
 * hydration render identical text. Skipped during static route extraction,
 * where no request exists and PlatformLocation is intentionally unavailable.
 */
export function provideI18nBootstrap(): EnvironmentProviders {
  return provideAppInitializer(async () => {
    const request = inject(REQUEST, { optional: true });
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    if (!request && !isBrowser) {
      return;
    }

    const pathname = request
      ? new URL(request.url, 'http://localhost').pathname
      : inject(PlatformLocation).pathname;
    const language = inject(LanguageService);
    const lang: Lang = langFromPath(pathname) ?? language.preferredLang;
    await language.use(lang);
  });
}

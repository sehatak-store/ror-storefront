import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { PrimeNG } from 'primeng/config';
import { firstValueFrom, forkJoin, tap } from 'rxjs';
import { CookieService } from '../platform/cookie.service';
import { PRIME_TRANSLATIONS } from '../design/prime-locale';
import {
  DEFAULT_LANG,
  isLang,
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE,
  languageOf,
  LANG_CODES,
  type Lang,
} from './languages';

/**
 * The single source of truth for the active locale.
 * SSR-safe: document access goes through DOCUMENT and cookie reads via CookieService.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly #transloco = inject(TranslocoService);
  readonly #prime = inject(PrimeNG);
  readonly #router = inject(Router);
  readonly #cookie = inject(CookieService);
  readonly #doc = inject(DOCUMENT);
  readonly #platformId = inject(PLATFORM_ID);

  readonly #activeLang = signal<Lang>(DEFAULT_LANG);
  readonly #loaded = new Set<string>();

  readonly activeLang = this.#activeLang.asReadonly();
  readonly dir = computed(() => languageOf(this.#activeLang()).dir);
  readonly isRtl = computed(() => this.dir() === 'rtl');
  readonly languages = LANG_CODES;

  /** Cookie preference, validated; used for `/` redirects and first paint. */
  readonly preferredLang: Lang = this.#readPreferred();

  /** Apply a locale, sync <html lang/dir>, PrimeNG strings and lazy scopes. */
  async use(lang: Lang, scopes: readonly string[] = ['core', 'layout']): Promise<void> {
    const safeLang = isLang(lang) ? lang : DEFAULT_LANG;

    if (this.#activeLang() !== safeLang) {
      this.#activeLang.set(safeLang);
      this.#transloco.setActiveLang(safeLang);
    }

    this.#applyDocument(safeLang);
    this.#prime.setTranslation(PRIME_TRANSLATIONS[safeLang]);

    if (isPlatformBrowser(this.#platformId)) {
      this.#cookie.set(LANGUAGE_COOKIE, safeLang, LANGUAGE_COOKIE_MAX_AGE);
    }

    const missing = scopes.filter((scope) => !this.#loaded.has(`${safeLang}/${scope}`));
    if (missing.length === 0) {
      return;
    }

    await firstValueFrom(
      forkJoin(
        missing.map((scope) =>
          this.#transloco
            .load(`${scope}/${safeLang}`)
            .pipe(tap(() => this.#loaded.add(`${safeLang}/${scope}`))),
        ),
      ),
    );
  }

  /** Switch language while preserving the current route and query string. */
  switchTo(lang: Lang): void {
    if (lang === this.#activeLang()) {
      return;
    }

    this.#cookie.set(LANGUAGE_COOKIE, lang, LANGUAGE_COOKIE_MAX_AGE);

    const [path = '/', query] = this.#router.url.split('?');
    const segments = path.split('/').filter(Boolean);
    const rest = segments.length > 0 && isLang(segments[0]) ? segments.slice(1) : segments;
    const target = `/${[lang, ...rest].join('/')}${query ? `?${query}` : ''}`;

    void this.#router.navigateByUrl(target);
  }

  #applyDocument(lang: Lang): void {
    const meta = languageOf(lang);
    const root = this.#doc.documentElement;
    root.lang = meta.htmlLang;
    root.dir = meta.dir;
    root.classList.add('ror-dark');
  }

  #readPreferred(): Lang {
    const stored = this.#cookie.get(LANGUAGE_COOKIE);
    return isLang(stored) ? stored : DEFAULT_LANG;
  }
}

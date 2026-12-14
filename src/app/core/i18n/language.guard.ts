import { inject } from '@angular/core';
import type { ActivatedRouteSnapshot, CanActivateChildFn, CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import { LanguageService } from './language.service';
import { DEFAULT_LANG, isLang } from './languages';

/** Locale scopes that every page needs, plus the deepest feature scope it declares. */
function scopesOf(route: ActivatedRouteSnapshot): string[] {
  const scopes = ['core', 'layout'];
  let child = route.firstChild;

  while (child) {
    const scope = child.data['scope'];
    if (typeof scope === 'string' && !scopes.includes(scope)) {
      scopes.push(scope);
    }
    child = child.firstChild;
  }

  return scopes;
}

/** Validates `:lang`, applies the locale, and preserves the rest of the URL. */
export const languageGuard: CanActivateFn = async (route) => {
  const lang = route.paramMap.get('lang');
  const router = inject(Router);

  if (!isLang(lang)) {
    const [pathPart = '/', query] = router.url.split('?');
    const rest = pathPart.split('/').filter(Boolean).slice(1);
    const target = `/${DEFAULT_LANG}${rest.length > 0 ? `/${rest.join('/')}` : ''}${
      query ? `?${query}` : ''
    }`;
    return router.parseUrl(target);
  }

  await inject(LanguageService).use(lang, scopesOf(route));
  return true;
};

/** Root redirect: cookie preference, otherwise Arabic. */
export const rootLanguageGuard: CanActivateFn = () => {
  const lang = inject(LanguageService).preferredLang;
  return inject(Router).parseUrl(`/${lang}`);
};

/**
 * Loads the translation scope of the page being activated.
 *
 * The `:lang` route stays activated while moving between sibling pages, so its
 * `canActivate` guard does not run again. Loading scopes in `canActivateChild`
 * is what keeps every client-side navigation fully translated.
 */
export const pageScopeGuard: CanActivateChildFn = async (route) => {
  const lang = route.paramMap.get('lang') ?? route.parent?.paramMap.get('lang');
  if (!isLang(lang)) {
    return true;
  }

  const scope = route.data['scope'];
  const scopes =
    typeof scope === 'string' ? ['core', 'layout', scope] : ['core', 'layout'];
  await inject(LanguageService).use(lang, scopes);
  return true;
};

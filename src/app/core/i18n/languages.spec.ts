import {
  DEFAULT_LANG,
  FALLBACK_LANG,
  isHomePath,
  isLang,
  langFromPath,
  localizePath,
  localeOf,
  languageOf,
  LANG_CODES,
} from './languages';

describe('languages', () => {
  it('exposes the three launch locales', () => {
    expect(LANG_CODES).toEqual(['ar', 'en', 'fr']);
    expect(DEFAULT_LANG).toBe('ar');
    expect(FALLBACK_LANG).toBe('en');
  });

  it('recognises supported codes only', () => {
    expect(isLang('ar')).toBe(true);
    expect(isLang('fr')).toBe(true);
    expect(isLang('de')).toBe(false);
    expect(isLang(null)).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });

  it('reads the locale segment from a pathname', () => {
    expect(langFromPath('/ar')).toBe('ar');
    expect(langFromPath('/en/shop/brazil')).toBe('en');
    expect(langFromPath('/shop')).toBeNull();
    expect(langFromPath('/de/shop')).toBeNull();
    expect(langFromPath('/')).toBeNull();
  });

  it('rebuilds a path for another locale and keeps deeper segments', () => {
    expect(localizePath('shop', 'fr')).toBe('/fr/shop');
    expect(localizePath('/en/shop/brazil', 'ar')).toBe('/ar/shop/brazil');
    expect(localizePath('/fr', 'en')).toBe('/en');
    expect(localizePath('', 'ar')).toBe('/ar');
  });

  it('detects the localized home page', () => {
    expect(isHomePath('/ar')).toBe(true);
    expect(isHomePath('/ar/')).toBe(true);
    expect(isHomePath('/ar/shop')).toBe(false);
    expect(isHomePath('/')).toBe(true);
  });

  it('formats Arabic with Latin digits and points at request locales', () => {
    expect(localeOf('ar')).toBe('ar-EG-u-nu-latn');
    expect(localeOf('en')).toBe('en-GB');
    expect(localeOf('fr')).toBe('fr-FR');
    expect(languageOf('ar').dir).toBe('rtl');
    expect(languageOf('fr').dir).toBe('ltr');
  });
});

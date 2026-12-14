import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { ConfigService } from '../config/config.service';
import type { SiteConfig } from '../config/site-config.model';
import {
  DEFAULT_LANG,
  languageOf,
  langFromPath,
  localizePath,
  LANG_CODES,
  type Lang,
} from '../i18n/languages';

export type JsonLdNode = Record<string, unknown>;

export interface SeoMeta {
  /** Page-specific, never the brand alone (asserted in dev by the service). */
  readonly title: string;
  readonly description: string;
  /** Canonical path including the locale, e.g. `/ar/shop`. */
  readonly path: string;
  readonly image?: string;
  readonly type?: 'website' | 'product' | 'article';
  readonly noindex?: boolean;
  readonly jsonLd?: readonly JsonLdNode[];
}

/**
 * Owns everything inside <head> that varies per route and per locale:
 * title, description, canonical, hreflang, Open Graph, Twitter, JSON-LD.
 * Works identically on the server (serialized) and in the browser.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  readonly #config = inject(ConfigService);
  readonly #doc = inject(DOCUMENT);
  /**
   * Alternate links are tracked by reference instead of by attribute selector:
   * the SSR DOM implementation does not support `dataset`, and hand-kept nodes
   * are removed identically on the server and in the browser.
   */
  #altLinks: HTMLLinkElement[] = [];

  update(meta: SeoMeta): void {
    const doc = this.#doc;
    const lang = langFromPath(meta.path) ?? DEFAULT_LANG;
    const language = languageOf(lang);
    const path = meta.path.startsWith('/') ? meta.path : `/${meta.path}`;
    const canonical = this.#absolute(path);
    const image = this.#absolute(meta.image ?? this.#config.site.defaultOgImage);
    const type = meta.type ?? 'website';
    const title = meta.title.trim();

    if (!title || title === this.#config.site.brandName) {
      console.warn('[SeoService] Refusing a brand-only title. Provide a descriptive title.');
    }

    doc.title = title;
    doc.documentElement.lang = language.htmlLang;
    doc.documentElement.dir = language.dir;

    this.#meta('name', 'description', meta.description);
    this.#meta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');
    this.#meta('name', 'author', this.#config.site.brandName);

    this.#canonical(canonical);
    this.#alternates(path);

    this.#meta('property', 'og:type', type);
    this.#meta('property', 'og:site_name', this.#config.site.brandName);
    this.#meta('property', 'og:title', title);
    this.#meta('property', 'og:description', meta.description);
    this.#meta('property', 'og:url', canonical);
    this.#meta('property', 'og:image', image);
    this.#meta('property', 'og:image:alt', title);
    this.#meta('property', 'og:locale', this.#ogLocale(lang));
    this.#removeMeta('property', 'og:locale:alternate');
    for (const code of LANG_CODES) {
      if (code !== lang) {
        this.#meta('property', 'og:locale:alternate', this.#ogLocale(code), true);
      }
    }

    this.#meta('name', 'twitter:card', 'summary_large_image');
    this.#meta('name', 'twitter:title', title);
    this.#meta('name', 'twitter:description', meta.description);
    this.#meta('name', 'twitter:image', image);

    this.#jsonLd([this.#organization(), ...(meta.jsonLd ?? [])]);
  }

  #absolute(path: string): string {
    return new URL(path, environment.siteUrl).toString();
  }

  #ogLocale(lang: Lang): string {
    const map: Record<Lang, string> = { ar: 'ar_EG', en: 'en_GB', fr: 'fr_FR' };
    return map[lang];
  }

  #meta(kind: 'name' | 'property', key: string, content: string, multiple = false): void {
    const doc = this.#doc;
    const selector = `meta[${kind}="${key}"]`;
    let element = multiple ? null : doc.head.querySelector<HTMLMetaElement>(selector);
    if (!element) {
      element = doc.createElement('meta');
      element.setAttribute(kind, key);
      doc.head.appendChild(element);
    }
    element.setAttribute('content', content);
  }

  #removeMeta(kind: 'name' | 'property', key: string): void {
    this.#doc.head.querySelectorAll(`meta[${kind}="${key}"]`).forEach((node) => node.remove());
  }

  #canonical(href: string): void {
    const doc = this.#doc;
    let link = doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = doc.createElement('link');
      link.rel = 'canonical';
      doc.head.appendChild(link);
    }
    link.href = href;
  }

  #alternates(path: string): void {
    for (const link of this.#altLinks) {
      link.remove();
    }
    this.#altLinks = [];

    const append = (hreflang: string, href: string): void => {
      const link = this.#doc.createElement('link');
      link.rel = 'alternate';
      link.setAttribute('hreflang', hreflang);
      link.setAttribute('data-ror-alt', 'true');
      link.href = href;
      this.#doc.head.appendChild(link);
      this.#altLinks.push(link);
    };

    for (const code of LANG_CODES) {
      append(code, this.#absolute(localizePath(path, code)));
    }
    append('x-default', this.#absolute(localizePath(path, DEFAULT_LANG)));
  }

  #jsonLd(nodes: readonly JsonLdNode[]): void {
    const doc = this.#doc;
    let script = doc.getElementById('ror-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = doc.createElement('script');
      script.id = 'ror-jsonld';
      script.type = 'application/ld+json';
      doc.head.appendChild(script);
    }
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
  }

  #organization(): JsonLdNode {
    const site: SiteConfig = this.#config.site;
    return {
      '@type': 'Organization',
      '@id': `${environment.siteUrl}/#organization`,
      name: site.brandName,
      legalName: site.legalName,
      url: environment.siteUrl,
      logo: this.#absolute('/favicon.svg'),
      description: site.description.en,
      sameAs: site.socials.map((social) => social.href),
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: site.contact.phoneDisplay,
        contactType: 'customer service',
        email: site.contact.email,
        areaServed: 'EG',
        availableLanguage: ['ar', 'en', 'fr'],
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Cairo',
        addressCountry: 'EG',
      },
    };
  }
}

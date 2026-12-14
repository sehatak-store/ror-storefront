import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env/environment';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let seo: SeoService;
  let doc: Document;

  const meta = (selector: string): string | null =>
    doc.head.querySelector<HTMLMetaElement>(selector)?.getAttribute('content') ?? null;
  const url = (path: string): string => new URL(path, environment.siteUrl).toString();

  beforeEach(() => {
    TestBed.configureTestingModule({});
    doc = TestBed.inject(DOCUMENT);
    // jsdom keeps <head> between tests; start each case from a clean document.
    doc.head.innerHTML = '';
    seo = TestBed.inject(SeoService);
  });

  it('writes title, language direction, description and canonical', () => {
    seo.update({
      title: 'المتجر — قهوة مختصة | ROR',
      description: 'أكثر من ثمانية بنات من أصول مفردة.',
      path: '/ar/shop',
    });

    expect(doc.title).toBe('المتجر — قهوة مختصة | ROR');
    expect(doc.documentElement.lang).toBe('ar');
    expect(doc.documentElement.dir).toBe('rtl');
    expect(meta('meta[name="description"]')).toBe('أكثر من ثمانية بنات من أصول مفردة.');
    expect(meta('meta[name="robots"]')).toBe('index, follow');
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      url('/ar/shop'),
    );
  });

  it('emits one alternate per locale plus x-default', () => {
    seo.update({ title: 'Shop — Coffee | ROR', description: 'Beans.', path: '/en/shop' });

    const links = [...doc.head.querySelectorAll('link[data-ror-alt="true"]')];
    expect(links).toHaveLength(4);
    expect(links.map((link) => link.getAttribute('hreflang'))).toEqual([
      'ar',
      'en',
      'fr',
      'x-default',
    ]);
    expect(links[0]?.getAttribute('href')).toBe(url('/ar/shop'));
    expect(links[3]?.getAttribute('href')).toBe(url('/ar/shop'));
  });

  it('replaces alternates instead of appending on navigation', () => {
    seo.update({ title: 'Shop — Coffee | ROR', description: 'Beans.', path: '/en/shop' });
    seo.update({ title: 'Boxes — Coffee | ROR', description: 'Boxes.', path: '/fr/boxes' });

    expect(doc.head.querySelectorAll('link[data-ror-alt="true"]')).toHaveLength(4);
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      url('/fr/boxes'),
    );
  });

  it('writes Open Graph and Twitter tags', () => {
    seo.update({
      title: 'Build your box — Coffee | ROR',
      description: 'Pick four beans.',
      path: '/fr/build-box',
      image: '/assets/mock/hero/beans-768.webp',
    });

    expect(meta('meta[property="og:title"]')).toBe('Build your box — Coffee | ROR');
    expect(meta('meta[property="og:url"]')).toBe(url('/fr/build-box'));
    expect(meta('meta[property="og:image"]')).toBe(url('/assets/mock/hero/beans-768.webp'));
    expect(meta('meta[property="og:locale"]')).toBe('fr_FR');
    expect(doc.head.querySelectorAll('meta[property="og:locale:alternate"]')).toHaveLength(2);
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
  });

  it('marks private routes noindex', () => {
    seo.update({ title: 'Cart — ROR', description: 'Your cart.', path: '/ar/cart', noindex: true });
    expect(meta('meta[name="robots"]')).toBe('noindex, nofollow');
  });

  it('serialises Organization plus page JSON-LD into one graph', () => {
    seo.update({
      title: 'Shop — Coffee | ROR',
      description: 'Beans.',
      path: '/en/shop',
      jsonLd: [{ '@type': 'WebPage', name: 'Shop' }],
    });

    const script = doc.getElementById('ror-jsonld') as HTMLScriptElement | null;
    expect(script?.type).toBe('application/ld+json');

    const payload = JSON.parse(script?.textContent ?? '{}') as {
      '@context': string;
      '@graph': { '@type': string }[];
    };
    expect(payload['@context']).toBe('https://schema.org');
    expect(payload['@graph'].map((node) => node['@type'])).toEqual(['Organization', 'WebPage']);
  });
});

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, REQUEST } from '@angular/core';

/**
 * SSR-aware cookie access. Reads the incoming Cookie header on the server and
 * document.cookie in the browser; writes are browser-only.
 */
@Injectable({ providedIn: 'root' })
export class CookieService {
  readonly #doc = inject(DOCUMENT);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #request = inject(REQUEST, { optional: true });

  get(name: string): string | null {
    const header = this.#request
      ? (this.#request.headers.get('cookie') ?? '')
      : isPlatformBrowser(this.#platformId)
        ? this.#doc.cookie
        : '';

    if (!header) {
      return null;
    }
    for (const part of header.split(';')) {
      const [key, ...rest] = part.trim().split('=');
      if (key === name) {
        return decodeURIComponent(rest.join('='));
      }
    }
    return null;
  }

  set(name: string, value: string, maxAgeSeconds: number): void {
    if (this.#request || !isPlatformBrowser(this.#platformId)) {
      return;
    }
    const secure = this.#doc.defaultView?.location.protocol === 'https:' ? '; Secure' : '';
    this.#doc.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
  }
}

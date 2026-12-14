import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { MockCatalogSource } from '@core/api/mock-catalog.source';
import { environment } from '@env/environment';
import { LanguageService } from '@core/i18n/language.service';

/** Scopes the bottom-bar destinations need, in the order they are tapped. */
const WARM_SCOPES = ['shop', 'product', 'boxes', 'buildBox', 'cart', 'account'];

/**
 * Delay after the `load` event before warming starts. Anything sooner competes
 * with the hero photograph and the headline font, which measurably pushed LCP
 * back and re-introduced a layout shift when the font swapped in late.
 */
const WARM_DELAY_MS = 3000;

/**
 * Loads the destination chunks of the bottom navigation once the phone is idle.
 *
 * Why: a client-side tap has to download the page chunk, its translation scope
 * and the catalogue before it can draw anything, which on a phone reads as a
 * blank pause. Warming the four thumb-zone destinations removes that from the
 * tap path while leaving the first paint alone - it only starts after the
 * `load` event, it is skipped on data-saver and 2G, and it never touches the
 * server render.
 */
@Injectable({ providedIn: 'root' })
export class PrefetchService {
  readonly #platformId = inject(PLATFORM_ID);
  readonly #transloco = inject(TranslocoService);
  readonly #language = inject(LanguageService);
  readonly #catalog = inject(MockCatalogSource);

  start(): void {
    if (!isPlatformBrowser(this.#platformId) || this.#metered()) {
      return;
    }
    const run = (): void => void this.#warm();
    const afterLoad = (): void => {
      setTimeout(() => {
        const idle = (
          globalThis as {
            requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
          }
        ).requestIdleCallback;
        if (typeof idle === 'function') {
          idle(run, { timeout: 4000 });
        } else {
          run();
        }
      }, WARM_DELAY_MS);
    };

    if (document.readyState === 'complete') {
      afterLoad();
    } else {
      addEventListener('load', afterLoad, { once: true });
    }
  }

  /** Save-data or a 2G-class link: leave the user's data alone. */
  #metered(): boolean {
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    if (!connection) {
      return false;
    }
    return (
      connection.saveData === true ||
      connection.effectiveType === 'slow-2g' ||
      connection.effectiveType === '2g'
    );
  }

  async #warm(): Promise<void> {
    // Same modules the router lazily imports: warming here fills the same
    // browser cache entry, so the tap has nothing left to download.
    const chunks = [
      import('@features/shop/shop-page.component'),
      import('@features/product/product-page.component'),
      import('@features/boxes/boxes-page.component'),
      import('@features/build-box/build-box-page.component'),
      import('@features/cart/cart-page.component'),
      import('@features/account/account-page.component'),
    ];
    const lang = this.#language.activeLang();
    await Promise.allSettled([
      ...chunks,
      ...WARM_SCOPES.map((scope) => firstValueFrom(this.#transloco.load(`${scope}/${lang}`))),
      environment.useMockApi ? this.#catalog.load() : Promise.resolve(),
    ]);
  }
}

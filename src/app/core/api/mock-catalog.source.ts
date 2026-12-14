import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, makeStateKey, PLATFORM_ID, signal, TransferState } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { CatalogDto } from './catalog.models';

/** Catalogue payload handed from the server render to the browser. */
const CATALOG_KEY = makeStateKey<CatalogDto>('ror.catalog');

/**
 * Single cached loader for the mock catalogue.
 *
 * The server render puts the catalogue into TransferState, so the browser can
 * answer the first request synchronously instead of waiting for a simulated
 * round trip: that wait is what left the shop grid empty for a second after
 * the page had already painted. The simulated latency now only applies to a
 * cold client-side fetch (a second visit in the same session).
 */
@Injectable({ providedIn: 'root' })
export class MockCatalogSource {
  readonly #http = inject(HttpClient);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #browser = isPlatformBrowser(this.#platformId);
  readonly #transfer = inject(TransferState);
  #cache?: Promise<CatalogDto>;

  /** Set before a call to exercise the error UI (used by tests/devtools). */
  readonly failNext = signal(false);

  load(): Promise<CatalogDto> {
    this.#cache ??= this.#fetch();
    return this.#cache;
  }

  /** Catalogue already available without waiting, if the render shipped one. */
  peek(): CatalogDto | null {
    return this.#transfer.get(CATALOG_KEY, null);
  }

  async #fetch(): Promise<CatalogDto> {
    const transferred = this.peek();
    if (transferred) {
      this.#transfer.remove(CATALOG_KEY);
      return transferred;
    }

    if (this.#browser) {
      await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 400));
    }
    if (this.failNext()) {
      this.failNext.set(false);
      throw new Error('MOCK_NETWORK');
    }
    const catalog = await firstValueFrom(this.#http.get<CatalogDto>('/mock-data/catalog.json'));
    if (isPlatformServer(this.#platformId)) {
      this.#transfer.set(CATALOG_KEY, catalog);
    }
    return catalog;
  }
}

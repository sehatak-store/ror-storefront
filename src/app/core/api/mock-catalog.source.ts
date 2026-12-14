import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { CatalogDto } from './catalog.models';

/**
 * Single cached loader for the mock catalogue. Latency is browser-only so SSR
 * streams real content instead of skeletons; `failNext` toggles error states.
 */
@Injectable({ providedIn: 'root' })
export class MockCatalogSource {
  readonly #http = inject(HttpClient);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #browser = isPlatformBrowser(this.#platformId);
  #cache?: Promise<CatalogDto>;

  /** Set before a call to exercise the error UI (used by tests/devtools). */
  readonly failNext = signal(false);

  load(): Promise<CatalogDto> {
    this.#cache ??= this.#fetch();
    return this.#cache;
  }

  async #fetch(): Promise<CatalogDto> {
    if (this.#browser) {
      await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 400));
    }
    if (this.failNext()) {
      this.failNext.set(false);
      throw new Error('MOCK_NETWORK');
    }
    return firstValueFrom(this.#http.get<CatalogDto>('/mock-data/catalog.json'));
  }
}

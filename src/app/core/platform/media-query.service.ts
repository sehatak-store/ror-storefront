import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';

/** Cached, SSR-safe matchMedia signals. Server evaluates to `false`. */
@Injectable({ providedIn: 'root' })
export class MediaQueryService {
  readonly #doc = inject(DOCUMENT);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #destroyRef = inject(DestroyRef);
  readonly #cache = new Map<string, WritableSignal<boolean>>();

  matches(query: string): Signal<boolean> {
    const cached = this.#cache.get(query);
    if (cached) {
      return cached.asReadonly();
    }

    const state = signal(false);
    this.#cache.set(query, state);

    if (!isPlatformBrowser(this.#platformId)) {
      return state.asReadonly();
    }

    const view = this.#doc.defaultView;
    if (!view?.matchMedia) {
      return state.asReadonly();
    }

    const mql = view.matchMedia(query);
    state.set(mql.matches);
    const onChange = (event: MediaQueryListEvent): void => state.set(event.matches);
    mql.addEventListener('change', onChange);
    this.#destroyRef.onDestroy(() => mql.removeEventListener('change', onChange));

    return state.asReadonly();
  }
}

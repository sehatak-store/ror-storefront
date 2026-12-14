import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  DestroyRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';

/** Passive scroll observer, rAF-throttled so the header can shrink smoothly. */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  readonly #doc = inject(DOCUMENT);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #destroyRef = inject(DestroyRef);

  readonly scrolled = signal(false);
  readonly progress = signal(0);

  constructor() {
    if (!isPlatformBrowser(this.#platformId)) {
      return;
    }

    afterNextRender(() => {
      const view = this.#doc.defaultView;
      if (!view) {
        return;
      }

      let frame = 0;
      const measure = (): void => {
        frame = 0;
        const y = view.scrollY;
        const max = this.#doc.documentElement.scrollHeight - view.innerHeight;
        this.scrolled.set(y > 24);
        this.progress.set(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
      };
      const onScroll = (): void => {
        if (frame === 0) {
          frame = view.requestAnimationFrame(measure);
        }
      };

      measure();
      view.addEventListener('scroll', onScroll, { passive: true });
      this.#destroyRef.onDestroy(() => {
        view.removeEventListener('scroll', onScroll);
        view.cancelAnimationFrame(frame);
      });
    });
  }
}

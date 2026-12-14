import { Injectable, inject } from '@angular/core';
import { MediaQueryService } from './media-query.service';

/** Central motion policy: every animation entry point asks this service first. */
@Injectable({ providedIn: 'root' })
export class MotionService {
  readonly #media = inject(MediaQueryService);

  readonly reducedMotion = this.#media.matches('(prefers-reduced-motion: reduce)');
  readonly finePointer = this.#media.matches('(pointer: fine)');
  readonly hoverCapable = this.#media.matches('(hover: hover)');
}

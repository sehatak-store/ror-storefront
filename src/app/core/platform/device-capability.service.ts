import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

/** What the device told us about itself; nothing is sniffed from the UA. */
export interface DeviceSignals {
  readonly memoryGb: number | null;
  readonly cores: number | null;
  readonly effectiveType: string | null;
  readonly saveData: boolean;
  readonly reducedMotion: boolean;
}

/**
 * Decides, before the first paint, whether this device gets the full design or
 * the light one.
 *
 * The decision is taken by a tiny inline script in `index.html` (it has to run
 * before the stylesheet paints, or the page renders heavy and then strips
 * itself down). This service only reads that verdict and exposes the signals
 * behind it, so components can skip their own JS work - parallax, the largest
 * image - without a second guess at the thresholds.
 */
@Injectable({ providedIn: 'root' })
export class DeviceCapabilityService {
  readonly #doc = inject(DOCUMENT);
  readonly #platformId = inject(PLATFORM_ID);

  readonly signals = signal<DeviceSignals>({
    memoryGb: null,
    cores: null,
    effectiveType: null,
    saveData: false,
    reducedMotion: false,
  });

  readonly lite = signal(false);
  readonly mode = computed(() => (this.lite() ? 'lite' : 'full'));

  constructor() {
    if (!isPlatformBrowser(this.#platformId)) {
      return;
    }
    const root = this.#doc.documentElement;
    this.lite.set(root.getAttribute('data-device') === 'lite');

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { effectiveType?: string; saveData?: boolean };
    };
    this.signals.set({
      memoryGb: nav.deviceMemory ?? null,
      cores: nav.hardwareConcurrency ?? null,
      effectiveType: nav.connection?.effectiveType ?? null,
      saveData: nav.connection?.saveData ?? false,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  }
}

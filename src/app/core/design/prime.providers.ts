import type { EnvironmentProviders } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import { environment } from '@env/environment';
import { PRIME_TRANSLATIONS } from './prime-locale';
import { RorPreset } from './ror-preset';

/**
 * Single PrimeNG integration point. Components import only wrappers from
 * shared/ui, never vendor modules directly.
 */
export function provideRorPrimeNg(): EnvironmentProviders {
  return providePrimeNG({
    license: environment.primeNgLicense || undefined,
    theme: {
      preset: RorPreset,
      options: {
        darkModeSelector: '.ror-dark',
        cssLayer: { name: 'primeng', order: 'primeng' },
      },
    },
    ripple: true,
    inputVariant: 'filled',
    overlayAppendTo: 'body',
    translation: PRIME_TRANSLATIONS.ar,
  });
}

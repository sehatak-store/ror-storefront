import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ConfigService } from '@core/config/config.service';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { DeviceCapabilityService } from '@core/platform/device-capability.service';
import { MotionService } from '@core/platform/motion.service';
import { IconComponent } from '@shared/ui/icon/icon.component';

/**
 * Cinematic hero: masked word-by-word headline, warm photo orb with SVG steam,
 * floating bean shapes and a light pointer parallax (opt-out via reduced motion).
 */
@Component({
  selector: 'ror-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, RouterLink, TranslocoPipe, IconComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  readonly #config = inject(ConfigService);
  readonly #language = inject(LanguageService);
  readonly #transloco = inject(TranslocoService);
  readonly #format = inject(FormatService);

  protected readonly words = computed(() => {
    this.#language.activeLang();
    return this.#transloco.translate('home.hero.title').split(/\s+/).filter(Boolean);
  });

  protected readonly featured = computed(() => {
    const lang = this.#language.activeLang();
    const item = this.#config.site.featured;
    return {
      slug: item.slug,
      name: this.#config.localized(item.name, lang),
      notes: this.#config.localized(item.notes, lang),
      price: this.#format.money(item.priceEgp, lang),
    };
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    const motion = inject(MotionService);
    const capability = inject(DeviceCapabilityService);

    afterNextRender(() => {
      const view = document.defaultView;
      if (!view) {
        return;
      }

      // Weak devices: the smallest photograph, and no pointer parallax at all.
      if (capability.lite()) {
        const photo = host.nativeElement.querySelector<HTMLImageElement>('.hero__photo');
        if (photo) {
          photo.srcset = '/assets/mock/hero/hero-pour-grade-480.webp 480w';
          photo.sizes = '90vw';
        }
        return;
      }

      if (motion.reducedMotion() || !motion.finePointer()) {
        return;
      }

      let frame = 0;
      let x = 0;
      let y = 0;

      const paint = (): void => {
        frame = 0;
        host.nativeElement.style.setProperty('--mx', x.toFixed(3));
        host.nativeElement.style.setProperty('--my', y.toFixed(3));
      };

      const onPointerMove = (event: PointerEvent): void => {
        x = event.clientX / view.innerWidth - 0.5;
        y = event.clientY / view.innerHeight - 0.5;
        if (frame === 0) {
          frame = view.requestAnimationFrame(paint);
        }
      };

      view.addEventListener('pointermove', onPointerMove, { passive: true });
      destroyRef.onDestroy(() => {
        view.removeEventListener('pointermove', onPointerMove);
        view.cancelAnimationFrame(frame);
      });
    });
  }

  protected link(path: string): string {
    const lang = this.#language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }
}

import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ConfigService } from '@core/config/config.service';
import { LanguageService } from '@core/i18n/language.service';
import { IconComponent } from '@shared/ui/icon/icon.component';

interface TickerItem {
  readonly id: string;
  readonly text: string;
}

/**
 * CSS-only marquee fed by date-filtered announcements. Keyboard users can pause
 * it, and reduced-motion users get a scrollable static strip instead.
 */
@Component({
  selector: 'ror-ticker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe, IconComponent],
  template: `
    <section
      class="ticker"
      [class.ticker--paused]="paused()"
      [class.ticker--offscreen]="offscreen()"
      [attr.aria-label]="'home.ticker.aria' | transloco"
    >
      <div class="container ticker__inner">
        <div class="ticker__viewport">
          <div class="ticker__track">
            @for (copy of copies; track $index) {
              <div class="ticker__group" [attr.aria-hidden]="copy === 1 ? 'true' : null">
                @for (item of items(); track item.id) {
                  <span class="ticker__item" dir="auto">
                    <span class="ticker__dot" aria-hidden="true"></span>
                    {{ item.text }}
                  </span>
                }
              </div>
            }
          </div>
        </div>

        <button
          class="ticker__toggle"
          type="button"
          [attr.aria-pressed]="paused()"
          [attr.aria-label]="(paused() ? 'home.ticker.play' : 'home.ticker.pause') | transloco"
          (click)="paused.set(!paused())"
        >
          <ror-icon [name]="paused() ? 'play' : 'pause'" [size]="14" />
        </button>
      </div>
    </section>
  `,
  styleUrl: './ticker.component.scss',
})
export class TickerComponent {
  readonly #config = inject(ConfigService);
  readonly #language = inject(LanguageService);
  readonly #transloco = inject(TranslocoService);

  protected readonly copies = [0, 1] as const;
  protected readonly paused = signal(false);
  /** True while the strip is outside the viewport: its animation is parked. */
  protected readonly offscreen = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const view = inject(DOCUMENT).defaultView;
    const destroyRef = inject(DestroyRef);

    // An infinite marquee keeps the compositor busy for as long as the page is
    // open, even when nobody can see it. Park it off-screen.
    afterNextRender(() => {
      if (!view || typeof IntersectionObserver === 'undefined') {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => this.offscreen.set(!(entries[0]?.isIntersecting ?? true)),
        { rootMargin: '200px' },
      );
      observer.observe(host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected readonly items = computed<readonly TickerItem[]>(() => {
    const lang = this.#language.activeLang();
    const active = this.#config.activeAnnouncements();

    if (active.length > 0) {
      return active.map((item) => ({
        id: item.id,
        text: this.#config.localized(item.text, lang),
      }));
    }

    return ['home.hero.trust.shipping', 'home.hero.trust.roast', 'home.hero.trust.score'].map(
      (key) => ({ id: key, text: this.#transloco.translate(key) }),
    );
  });
}

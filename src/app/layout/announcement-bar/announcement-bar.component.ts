import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ConfigService } from '@core/config/config.service';
import { LanguageService } from '@core/i18n/language.service';
import { IconComponent } from '@shared/ui/icon/icon.component';

/** Date-filtered promo strip. The offer disappears the moment it expires. */
@Component({
  selector: 'ror-announcement-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe, IconComponent],
  template: `
    @if (announcement(); as item) {
      <div class="ann" role="region" [attr.aria-label]="'layout.announcement.aria' | transloco">
        <div class="container ann__inner">
          <span class="ann__dot" aria-hidden="true"></span>
          @if (link(); as href) {
            <a class="ann__text" [routerLink]="href">{{ text() }}</a>
          } @else {
            <span class="ann__text">{{ text() }}</span>
          }
          <ror-icon class="ann__spark" name="spark" [size]="13" />
        </div>
      </div>
    }
  `,
  styles: `
    .ann {
      position: relative;
      z-index: 2;
      background:
        linear-gradient(90deg, rgba(255, 107, 74, 0.12), rgba(47, 107, 255, 0.08)), var(--bg-deep);
      border-block-end: 1px solid var(--line-soft);
      color: var(--paper);
    }

    .ann__inner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.55rem;
      min-block-size: 2.35rem;
      padding-block: 0.35rem;
      font-size: 0.8rem;
      text-align: center;
    }

    .ann__dot {
      inline-size: 0.4rem;
      block-size: 0.4rem;
      border-radius: 50%;
      background: var(--coral);
      box-shadow: 0 0 0 3px rgba(255, 107, 74, 0.18);
      flex: none;
    }

    .ann__text {
      color: var(--mist-strong);
      text-decoration: none;
      transition: color var(--dur-fast) ease;
    }

    a.ann__text:hover {
      color: var(--coral);
    }

    .ann__spark {
      color: var(--coral);
      opacity: 0.8;
    }

    @media (max-width: 520px) {
      .ann__spark {
        display: none;
      }

      .ann__inner {
        font-size: 0.74rem;
      }
    }
  `,
})
export class AnnouncementBarComponent {
  readonly #config = inject(ConfigService);
  readonly #language = inject(LanguageService);

  protected readonly announcement = computed(() => {
    this.#language.activeLang();
    return this.#config.primaryAnnouncement();
  });

  protected readonly text = computed(() => {
    const item = this.announcement();
    return item ? this.#config.localized(item.text, this.#language.activeLang()) : '';
  });

  protected readonly link = computed(() => {
    const item = this.announcement();
    const lang = this.#language.activeLang();
    return item?.href ? `/${lang}/${item.href}` : null;
  });
}

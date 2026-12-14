import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ConfigService } from '@core/config/config.service';
import { LanguageService } from '@core/i18n/language.service';
import { IconComponent } from '@shared/ui/icon/icon.component';

/** Thumb-zone navigation, mobile only. Hidden from screen readers on desktop. */
@Component({
  selector: 'ror-bottom-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, TranslocoPipe, IconComponent],
  template: `
    <nav class="bottom-nav" [attr.aria-label]="'layout.bottomNav.aria' | transloco">
      <ul class="bottom-nav__list">
        @for (item of config.site.bottomNav; track item.path) {
          <li>
            <a
              class="bottom-nav__link"
              [routerLink]="link(item.path)"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: item.path === '' }"
              ariaCurrentWhenActive="page"
            >
              <ror-icon [name]="item.icon" [size]="21" />
              <span>{{ item.labelKey | transloco }}</span>
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
  styles: `
    .bottom-nav {
      position: fixed;
      inset-block-end: 0;
      inset-inline: 0;
      z-index: var(--z-bottom-nav);
      display: none;
      padding-block-end: env(safe-area-inset-bottom, 0);
      border-block-start: 1px solid var(--line);
      background: rgba(4, 9, 18, 0.94);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
    }

    .bottom-nav__list {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      min-block-size: var(--bottom-nav-h);
    }

    .bottom-nav__link {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.22rem;
      block-size: 100%;
      padding-block: 0.4rem;
      color: var(--mist);
      font-size: 0.66rem;
      font-weight: 500;
      transition: color var(--dur-fast) ease;
    }

    .bottom-nav__link.is-active {
      color: var(--coral);
    }

    .bottom-nav__link.is-active ror-icon {
      filter: drop-shadow(0 0 10px rgba(255, 107, 74, 0.45));
    }

    @media (max-width: 899px) {
      .bottom-nav {
        display: block;
      }
    }
  `,
})
export class BottomNavComponent {
  protected readonly config = inject(ConfigService);
  protected readonly language = inject(LanguageService);

  protected link(path: string): string {
    const lang = this.language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }
}

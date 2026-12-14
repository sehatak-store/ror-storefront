import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ConfigService } from '@core/config/config.service';
import { LanguageService } from '@core/i18n/language.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { LogoComponent } from '@shared/ui/logo/logo.component';
import { LanguageSwitcherComponent } from './language-switcher.component';

/** Why the drawer closed: `navigate` keeps focus on the new route, `dismiss` returns it. */
export type MenuCloseReason = 'dismiss' | 'navigate';

/** Drawer content for small screens: full navigation, contact and socials. */
@Component({
  selector: 'ror-mobile-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe, IconComponent, LogoComponent, LanguageSwitcherComponent],
  templateUrl: './mobile-menu.component.html',
  styleUrl: './mobile-menu.component.scss',
})
export class MobileMenuComponent {
  readonly closed = output<MenuCloseReason>();

  protected readonly config = inject(ConfigService);
  protected readonly language = inject(LanguageService);

  protected link(path: string): string {
    const lang = this.language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }
}

import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Drawer } from 'primeng/drawer';
import { CartService } from '@core/cart/cart.service';
import { ConfigService } from '@core/config/config.service';
import { LanguageService } from '@core/i18n/language.service';
import { ScrollService } from '@core/platform/scroll.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { LogoComponent } from '@shared/ui/logo/logo.component';
import { LanguageSwitcherComponent } from './language-switcher.component';
import type { MenuCloseReason } from './mobile-menu.component';
import { MobileMenuComponent } from './mobile-menu.component';

/**
 * Floating pill header. Sticks to the viewport, shrinks after 24px of scroll,
 * and hands navigation to the bottom bar / drawer on small screens.
 */
@Component({
  selector: 'ror-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    TranslocoPipe,
    Drawer,
    IconComponent,
    LogoComponent,
    LanguageSwitcherComponent,
    MobileMenuComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  protected readonly config = inject(ConfigService);
  protected readonly cart = inject(CartService);
  protected readonly language = inject(LanguageService);
  protected readonly scroll = inject(ScrollService);

  protected readonly menuOpen = signal(false);
  protected readonly homeLink = computed(() => `/${this.language.activeLang()}`);
  protected readonly menuPosition = computed<'left' | 'right'>(() =>
    this.language.isRtl() ? 'left' : 'right',
  );

  /** PrimeNG's drawer ships as a complementary landmark; we present it as a dialog. */
  protected readonly drawerPt = {
    root: {
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'ror-menu-title',
    },
  };

  private readonly burger = viewChild<ElementRef<HTMLButtonElement>>('burger');
  private readonly menuPanel = viewChild<ElementRef<HTMLElement>>('menuPanel');

  protected link(path: string): string {
    const lang = this.language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }

  /** Moves focus into the panel so the focus trap engages and Escape works as expected. */
  protected onDrawerShown(): void {
    this.menuPanel()?.nativeElement.querySelector<HTMLElement>('.menu__close')?.focus();
  }

  /** Escape and backdrop clicks close through PrimeNG's own visibleChange. */
  protected onDrawerVisibility(visible: boolean): void {
    this.menuOpen.set(visible);
    if (!visible) {
      this.restoreFocus();
    }
  }

  protected onMenuClosed(reason: MenuCloseReason): void {
    this.menuOpen.set(false);
    if (reason === 'dismiss') {
      this.restoreFocus();
    }
  }

  /**
   * Returns focus to the trigger. The drawer owns focus only while open, so the
   * trigger can be focused immediately, before the leave animation finishes.
   */
  private restoreFocus(): void {
    this.burger()?.nativeElement.focus();
  }
}

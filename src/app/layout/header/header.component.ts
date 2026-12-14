import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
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
 *
 * The menu panel is a plain element rather than a vendor drawer: it keeps the
 * bundle small, renders nothing on the server, and lets the animation live in
 * our own SCSS. It is announced as a modal dialog and returns focus on close.
 */
@Component({
  selector: 'ror-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    TranslocoPipe,
    IconComponent,
    LogoComponent,
    LanguageSwitcherComponent,
    MobileMenuComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class HeaderComponent {
  protected readonly config = inject(ConfigService);
  protected readonly cart = inject(CartService);
  protected readonly language = inject(LanguageService);
  protected readonly scroll = inject(ScrollService);

  protected readonly menuOpen = signal(false);
  protected readonly homeLink = computed(() => `/${this.language.activeLang()}`);

  readonly #doc = inject(DOCUMENT);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #destroyRef = inject(DestroyRef);

  private readonly burger = viewChild<ElementRef<HTMLButtonElement>>('burger');
  private readonly menuPanel = viewChild<ElementRef<HTMLElement>>('menuPanel');

  constructor() {
    // Scroll lock is a document-level class, so it is toggled through DOCUMENT
    // and only in the browser: SSR must never touch it.
    effect(() => {
      const open = this.menuOpen();
      if (!isPlatformBrowser(this.#platformId)) {
        return;
      }
      this.#doc.documentElement.classList.toggle('ror-menu-open', open);
    });

    // Focus moves into the panel as soon as it exists, so the keyboard starts
    // inside the dialog and Escape has somewhere to return from.
    effect(() => {
      const panel = this.menuPanel();
      panel?.nativeElement.querySelector<HTMLElement>('.menu__close')?.focus();
    });

    this.#destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.#platformId)) {
        this.#doc.documentElement.classList.remove('ror-menu-open');
      }
    });
  }

  protected link(path: string): string {
    const lang = this.language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }

  protected openMenu(): void {
    this.menuOpen.set(true);
  }

  protected closeMenu(reason: MenuCloseReason): void {
    if (!this.menuOpen()) {
      return;
    }
    this.menuOpen.set(false);
    if (reason === 'dismiss') {
      this.restoreFocus();
    }
  }

  protected onEscape(): void {
    this.closeMenu('dismiss');
  }

  protected onMenuClosed(reason: MenuCloseReason): void {
    this.closeMenu(reason);
  }

  /** Returns focus to the trigger once the panel is gone. */
  private restoreFocus(): void {
    this.burger()?.nativeElement.focus();
  }
}

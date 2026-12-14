import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { CartService } from '@core/cart/cart.service';
import type { CartLine } from '@core/api/commerce.models';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ror-cart-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, RouterLink, TranslocoPipe, IconComponent, PageHeroComponent],
  templateUrl: './cart-page.component.html',
  styleUrl: './cart-page.component.scss',
})
export class CartPageComponent {
  protected readonly cart = inject(CartService);
  readonly #language = inject(LanguageService);
  readonly #format = inject(FormatService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);

  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);
  protected readonly boxLink = computed(() => `/${this.#language.activeLang()}/build-box`);
  protected readonly checkoutLink = computed(() => `/${this.#language.activeLang()}/checkout`);

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('cart.seo.title'),
        description: t('cart.seo.description'),
        path: `/${lang}/cart`,
        noindex: true,
      });
    });
  }

  protected money(value: number): string {
    return this.#format.money(value, this.#language.activeLang());
  }

  protected grindLabel(line: CartLine): string {
    return line.grind ? this.#transloco.translate(`cart.grindOptions.${line.grind}`) : '';
  }

  protected lineLink(line: CartLine): string {
    const lang = this.#language.activeLang();
    return line.kind === 'box' ? `/${lang}/boxes` : `/${lang}/shop/${line.slug}`;
  }
}

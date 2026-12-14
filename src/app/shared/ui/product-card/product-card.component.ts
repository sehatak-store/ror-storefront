import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import type { Product } from '@core/api/catalog.models';
import { lowestPrice } from '@core/api/catalog.mapper';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { IconComponent } from '../icon/icon.component';

/** Presentational bean card: no data fetching, only a product input. */
@Component({
  selector: 'ror-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, RouterLink, TranslocoPipe, IconComponent],
  template: `
    <article class="card">
      <a class="card__media" [routerLink]="link()" [attr.aria-label]="product().name">
        <img
          [ngSrc]="product().image"
          width="480"
          height="480"
          [alt]="product().name"
          loading="lazy"
        />
        @if (badgeKey(); as key) {
          <span class="card__badge">{{ key | transloco }}</span>
        }
        <span class="card__score">{{ product().score }} SCA</span>
      </a>

      <div class="card__body">
        <p class="card__origin">{{ product().origin }} · {{ product().process }}</p>
        <h3 class="card__name">
          <a [routerLink]="link()">{{ product().name }}</a>
        </h3>
        <p class="card__notes">{{ product().notes }}</p>
        <div class="card__foot">
          <span class="card__price">
            {{ 'shop.card.from' | transloco }}
            <strong>{{ money(lowest()) }}</strong>
          </span>
          <a class="card__cta" [routerLink]="link()">
            {{ 'shop.card.cta' | transloco }}
            <ror-icon class="icon-arrow" name="arrow" [size]="15" />
          </a>
        </div>
      </div>
    </article>
  `,
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  readonly product = input.required<Product>();

  readonly #lang = inject(LanguageService).activeLang;
  readonly #format = inject(FormatService);

  protected readonly lowest = computed(() => lowestPrice(this.product().variants));
  protected readonly link = computed(() => `/${this.#lang()}/shop/${this.product().slug}`);
  protected readonly badgeKey = computed(() => {
    const badge = this.product().badge;
    return badge ? `shop.badges.${badge}` : null;
  });

  protected money(value: number): string {
    return this.#format.money(value, this.#lang());
  }
}

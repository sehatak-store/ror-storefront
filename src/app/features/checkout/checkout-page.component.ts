import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SelectComponent } from '@shared/ui/select/select.component';
import type { Governorate } from '@core/api/commerce.models';
import { CartService } from '@core/cart/cart.service';
import { FormatService } from '@core/i18n/format.service';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { CheckoutFacade } from './checkout.facade';
import { CheckoutUnitOfWork } from './checkout.unit-of-work';

const GOVERNORATES: readonly Governorate[] = [
  'cairo',
  'giza',
  'alexandria',
  'delta',
  'upperEgypt',
  'canal',
  'redSea',
  'sinai',
];

@Component({
  selector: 'ror-checkout-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CheckoutFacade, CheckoutUnitOfWork],
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslocoPipe,
    SelectComponent,
    IconComponent,
    PageHeroComponent,
  ],
  templateUrl: './checkout-page.component.html',
  styleUrl: './checkout-page.component.scss',
})
export class CheckoutPageComponent {
  protected readonly facade = inject(CheckoutFacade);
  protected readonly cart = inject(CartService);
  readonly #language = inject(LanguageService);
  readonly #format = inject(FormatService);
  readonly #seo = inject(SeoService);
  readonly #transloco = inject(TranslocoService);
  readonly #fb = inject(FormBuilder);

  protected readonly shopLink = computed(() => `/${this.#language.activeLang()}/shop`);

  protected readonly form = this.#fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^01[0125]\d{8}$/)]],
    email: ['', [Validators.email]],
    governorate: this.#fb.control<Governorate | null>(null, Validators.required),
    address: ['', [Validators.required, Validators.minLength(8)]],
    notes: [''],
  });

  protected readonly governorates = computed(() => {
    this.#language.activeLang();
    return GOVERNORATES.map((value) => ({
      value,
      label: this.#transloco.translate(`checkout.governorates.${value}`),
    }));
  });

  constructor() {
    effect(() => {
      const lang = this.#language.activeLang();
      const t = (key: string): string => this.#transloco.translate(key);
      this.#seo.update({
        title: t('checkout.seo.title'),
        description: t('checkout.seo.description'),
        path: `/${lang}/checkout`,
        noindex: true,
      });
    });
  }

  protected money(value: number): string {
    return this.#format.money(value, this.#language.activeLang());
  }

  protected onGovernorate(value: unknown): void {
    if (typeof value === 'string' && GOVERNORATES.includes(value as Governorate)) {
      this.form.controls.governorate.setValue(value as Governorate);
      this.form.controls.governorate.markAsTouched();
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    if (!value.governorate) return;
    void this.facade.place({
      name: value.name ?? '',
      phone: value.phone ?? '',
      email: value.email ?? '',
      governorate: value.governorate,
      address: value.address ?? '',
      notes: value.notes ?? '',
    });
  }
}

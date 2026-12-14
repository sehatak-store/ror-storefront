import { Injectable, inject, signal } from '@angular/core';
import type { Governorate, Order, OrderRequest } from '@core/api/commerce.models';
import { CartService } from '@core/cart/cart.service';
import { CheckoutUnitOfWork } from './checkout.unit-of-work';

export interface CheckoutFormValue {
  readonly name: string;
  readonly phone: string;
  readonly email: string;
  readonly governorate: Governorate;
  readonly address: string;
  readonly notes: string;
}

@Injectable()
export class CheckoutFacade {
  readonly #cart = inject(CartService);
  readonly #uow = inject(CheckoutUnitOfWork);

  readonly placing = signal(false);
  readonly error = signal(false);
  readonly order = signal<Order | null>(null);

  async place(value: CheckoutFormValue): Promise<void> {
    this.placing.set(true);
    this.error.set(false);

    const request: Omit<OrderRequest, 'lines'> = {
      customerName: value.name.trim(),
      phone: value.phone.trim(),
      email: value.email.trim() || undefined,
      governorate: value.governorate,
      address: value.address.trim(),
      notes: value.notes.trim() || undefined,
      payment: 'cod',
      subtotalEgp: this.#cart.subtotalEgp(),
      shippingEgp: this.#cart.shippingEgp(),
      discountEgp: this.#cart.discountEgp(),
      totalEgp: this.#cart.totalEgp(),
    };

    const result = await this.#uow.place(request);
    if (result.ok) this.order.set(result.data);
    else this.error.set(true);
    this.placing.set(false);
  }

  reset(): void {
    this.order.set(null);
    this.error.set(false);
  }
}

import { Injectable, inject } from '@angular/core';
import type { Result } from '@core/api/api-result';
import { fail } from '@core/api/api-result';
import type { Order, OrderRequest } from '@core/api/commerce.models';
import { OrdersApi } from '@core/api/orders.api';
import { CartService } from '@core/cart/cart.service';

/**
 * Checkout unit of work: one place that validates the cart, creates the order
 * and only then clears local state. If the API fails, the cart survives.
 */
@Injectable()
export class CheckoutUnitOfWork {
  readonly #orders = inject(OrdersApi);
  readonly #cart = inject(CartService);

  async place(request: Omit<OrderRequest, 'lines'>): Promise<Result<Order>> {
    if (this.#cart.lines().length === 0) {
      return fail('empty_cart', 'Your cart is empty.');
    }

    const lines = this.#cart.lines().map((line) => ({
      name: line.name,
      qty: line.qty,
      unitPriceEgp: line.unitPriceEgp,
      size: line.size,
      grind: line.grind,
    }));

    const result = await this.#orders.place({ ...request, lines });
    if (result.ok) {
      this.#cart.clear();
    }
    return result;
  }
}

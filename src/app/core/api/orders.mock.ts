import { Injectable } from '@angular/core';
import { fail, ok, type Result } from './api-result';
import type { Order, OrderRequest } from './commerce.models';
import { OrdersApi } from './orders.api';

@Injectable()
export class MockOrdersApi extends OrdersApi {
  readonly #orders: Order[] = [];

  async place(request: OrderRequest): Promise<Result<Order>> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (!request.lines.length) {
      return fail('empty_cart', 'Your cart is empty.');
    }

    const order: Order = {
      id: `order-${this.#orders.length + 1}`,
      number: `ROR-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      totalEgp: request.totalEgp,
      governorate: request.governorate,
    };
    this.#orders.push(order);
    return ok(order);
  }
}

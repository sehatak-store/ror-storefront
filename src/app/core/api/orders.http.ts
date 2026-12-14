import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { fail, ok, type Result } from './api-result';
import type { Order, OrderRequest } from './commerce.models';
import { OrdersApi } from './orders.api';

@Injectable()
export class HttpOrdersApi extends OrdersApi {
  readonly #http = inject(HttpClient);

  async place(request: OrderRequest): Promise<Result<Order>> {
    try {
      const data = await firstValueFrom(this.#http.post<Order>('/api/orders', request));
      return ok(data);
    } catch {
      return fail('order_failed', 'The order could not be placed. Please try again.');
    }
  }
}

import type { Result } from './api-result';
import type { Order, OrderRequest } from './commerce.models';

export abstract class OrdersApi {
  abstract place(request: OrderRequest): Promise<Result<Order>>;
}

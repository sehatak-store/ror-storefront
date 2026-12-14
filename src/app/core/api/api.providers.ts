import type { Provider } from '@angular/core';
import { environment } from '@env/environment';
import { AuthApi } from './auth.api';
import { HttpAuthApi } from './auth.http';
import { MockAuthApi } from './auth.mock';
import { BoxesApi } from './boxes.api';
import { HttpBoxesApi } from './boxes.http';
import { MockBoxesApi } from './boxes.mock';
import { ContentApi } from './content.api';
import { HttpContentApi } from './content.http';
import { MockContentApi } from './content.mock';
import { OrdersApi } from './orders.api';
import { HttpOrdersApi } from './orders.http';
import { MockOrdersApi } from './orders.mock';
import { ProductsApi } from './products.api';
import { HttpProductsApi } from './products.http';
import { MockProductsApi } from './products.mock';

/**
 * The only place that knows whether data comes from `/mock-data` or ASP.NET.
 * Flip `environment.useMockApi`; no feature code changes.
 */
export function provideRorApi(): Provider[] {
  const mock = environment.useMockApi;
  return [
    { provide: ProductsApi, useClass: mock ? MockProductsApi : HttpProductsApi },
    { provide: BoxesApi, useClass: mock ? MockBoxesApi : HttpBoxesApi },
    { provide: OrdersApi, useClass: mock ? MockOrdersApi : HttpOrdersApi },
    { provide: AuthApi, useClass: mock ? MockAuthApi : HttpAuthApi },
    { provide: ContentApi, useClass: mock ? MockContentApi : HttpContentApi },
  ];
}

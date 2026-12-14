import { inject } from '@angular/core';
import type { HttpInterceptorFn } from '@angular/common/http';
import { REQUEST } from '@angular/core';

/**
 * On the server, fetch()-based HttpClient needs an absolute origin for relative
 * URLs such as `/i18n/ar/core.json` and `/mock-data/products.json`.
 * In the browser, relative URLs are left untouched.
 */
export const apiOriginInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/')) {
    return next(request);
  }

  const serverRequest = inject(REQUEST, { optional: true });
  if (!serverRequest) {
    return next(request);
  }

  const origin = new URL(serverRequest.url, 'http://localhost').origin;
  return next(request.clone({ url: `${origin}${request.url}` }));
};

import { RenderMode, type ServerRoute } from '@angular/ssr';

/**
 * Every localized page is rendered per request (announcements are date-filtered).
 * Account, cart and checkout are client-only: they are user state, not content.
 */
export const serverRoutes: ServerRoute[] = [
  { path: ':lang/cart', renderMode: RenderMode.Client },
  { path: ':lang/checkout', renderMode: RenderMode.Client },
  { path: ':lang/account', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];

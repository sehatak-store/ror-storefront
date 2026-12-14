import type { Routes } from '@angular/router';
import { languageGuard, pageScopeGuard, rootLanguageGuard } from '@core/i18n/language.guard';

const HOME = () => import('@features/home/home-page.component').then((m) => m.HomePageComponent);
const SHOP = () => import('@features/shop/shop-page.component').then((m) => m.ShopPageComponent);
const PRODUCT = () =>
  import('@features/product/product-page.component').then((m) => m.ProductPageComponent);
const BOXES = () =>
  import('@features/boxes/boxes-page.component').then((m) => m.BoxesPageComponent);
const BUILD_BOX = () =>
  import('@features/build-box/build-box-page.component').then((m) => m.BuildBoxPageComponent);
const CART = () => import('@features/cart/cart-page.component').then((m) => m.CartPageComponent);
const CHECKOUT = () =>
  import('@features/checkout/checkout-page.component').then((m) => m.CheckoutPageComponent);
const ACCOUNT = () =>
  import('@features/account/account-page.component').then((m) => m.AccountPageComponent);
const B2B = () => import('@features/b2b/b2b-page.component').then((m) => m.B2bPageComponent);
const COURSES = () =>
  import('@features/courses/courses-page.component').then((m) => m.CoursesPageComponent);
const ABOUT = () =>
  import('@features/about/about-page.component').then((m) => m.AboutPageComponent);
const FAQ = () => import('@features/faq/faq-page.component').then((m) => m.FaqPageComponent);
const CONTACT = () =>
  import('@features/contact/contact-page.component').then((m) => m.ContactPageComponent);
const POLICY = () =>
  import('@features/policy/policy-page.component').then((m) => m.PolicyPageComponent);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [rootLanguageGuard],
    children: [],
  },
  {
    path: ':lang',
    canActivate: [languageGuard],
    canActivateChild: [pageScopeGuard],
    children: [
      { path: '', pathMatch: 'full', data: { scope: 'home' }, loadComponent: HOME },
      { path: 'shop', data: { scope: 'shop' }, loadComponent: SHOP },
      {
        path: 'shop/:slug',
        data: { scope: 'product' },
        loadComponent: PRODUCT,
      },
      { path: 'boxes', data: { scope: 'boxes' }, loadComponent: BOXES },
      { path: 'build-box', data: { scope: 'buildBox' }, loadComponent: BUILD_BOX },
      { path: 'cart', data: { scope: 'cart' }, loadComponent: CART },
      { path: 'checkout', data: { scope: 'checkout' }, loadComponent: CHECKOUT },
      { path: 'account', data: { scope: 'account' }, loadComponent: ACCOUNT },
      { path: 'b2b', data: { scope: 'content' }, loadComponent: B2B },
      { path: 'courses', data: { scope: 'content' }, loadComponent: COURSES },
      { path: 'about', data: { scope: 'content' }, loadComponent: ABOUT },
      { path: 'faq', data: { scope: 'content' }, loadComponent: FAQ },
      { path: 'contact', data: { scope: 'content' }, loadComponent: CONTACT },
      {
        path: 'shipping',
        data: { scope: 'content', policy: 'shipping' },
        loadComponent: POLICY,
      },
      {
        path: 'returns',
        data: { scope: 'content', policy: 'returns' },
        loadComponent: POLICY,
      },
      {
        path: 'privacy',
        data: { scope: 'content', policy: 'privacy' },
        loadComponent: POLICY,
      },
      {
        path: '**',
        loadComponent: () =>
          import('@features/not-found/not-found-page.component').then(
            (m) => m.NotFoundPageComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    canActivate: [rootLanguageGuard],
    children: [],
  },
];

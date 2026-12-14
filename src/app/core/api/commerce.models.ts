import type { BeanSize, Localized } from './catalog.models';

export type Grind = 'whole' | 'espresso' | 'filter' | 'moka';
export type CartLineKind = 'bean' | 'box';

/** Immutable cart line created only through `createCartLine`. */
export interface CartLine {
  readonly id: string;
  readonly kind: CartLineKind;
  readonly refId: string;
  readonly slug: string;
  readonly name: string;
  readonly image: string;
  readonly size?: BeanSize;
  readonly grind?: Grind;
  readonly unitPriceEgp: number;
  readonly qty: number;
}

export interface OrderLine {
  readonly name: string;
  readonly qty: number;
  readonly unitPriceEgp: number;
  readonly size?: BeanSize;
  readonly grind?: Grind;
}

export type Governorate =
  'cairo' | 'giza' | 'alexandria' | 'delta' | 'upperEgypt' | 'canal' | 'redSea' | 'sinai';

export interface OrderRequest {
  readonly customerName: string;
  readonly phone: string;
  readonly email?: string;
  readonly governorate: Governorate;
  readonly address: string;
  readonly notes?: string;
  readonly payment: 'cod';
  readonly lines: readonly OrderLine[];
  readonly subtotalEgp: number;
  readonly shippingEgp: number;
  readonly discountEgp: number;
  readonly totalEgp: number;
}

export interface Order {
  readonly id: string;
  readonly number: string;
  readonly createdAt: string;
  readonly status: 'confirmed';
  readonly totalEgp: number;
  readonly governorate: Governorate;
}

export interface User {
  readonly id: string;
  readonly name: string;
  readonly email: string;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface LocalizedOption {
  readonly value: Governorate;
  readonly label: Localized;
}

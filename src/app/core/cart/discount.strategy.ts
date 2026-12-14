import { Injectable } from '@angular/core';
import type { CartLine } from '@core/api/commerce.models';

export interface DiscountStrategy {
  readonly id: string;
  discount(lines: readonly CartLine[], subtotalEgp: number): number;
}

/** 10% on four or more bean bags in one order, capped so it stays a perk. */
@Injectable({ providedIn: 'root' })
export class BundleDiscountStrategy implements DiscountStrategy {
  readonly id = 'bundle-10';

  discount(lines: readonly CartLine[], subtotalEgp: number): number {
    const bags = lines
      .filter((line) => line.kind === 'bean')
      .reduce((sum, line) => sum + line.qty, 0);
    return bags >= 4 ? Math.min(300, Math.round(subtotalEgp * 0.1)) : 0;
  }
}

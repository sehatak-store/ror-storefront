import { Injectable } from '@angular/core';
import { localeOf, type Lang } from './languages';

/** Runtime locale formatting (EGP, numbers, dates) — no static LOCALE_ID. */
@Injectable({ providedIn: 'root' })
export class FormatService {
  readonly #money = new Map<Lang, Intl.NumberFormat>();
  readonly #numbers = new Map<Lang, Intl.NumberFormat>();
  readonly #dates = new Map<Lang, Intl.DateTimeFormat>();

  money(value: number, lang: Lang, currency = 'EGP'): string {
    const formatter = this.#money.get(lang) ?? this.#createMoney(lang, currency);
    return formatter.format(value);
  }

  number(value: number, lang: Lang): string {
    const formatter = this.#numbers.get(lang) ?? new Intl.NumberFormat(localeOf(lang));
    this.#numbers.set(lang, formatter);
    return formatter.format(value);
  }

  date(value: Date | string, lang: Lang): string {
    const formatter =
      this.#dates.get(lang) ??
      new Intl.DateTimeFormat(localeOf(lang), {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Africa/Cairo',
      });
    this.#dates.set(lang, formatter);
    const date = value instanceof Date ? value : new Date(value);
    return formatter.format(date);
  }

  #createMoney(lang: Lang, currency: string): Intl.NumberFormat {
    const formatter = new Intl.NumberFormat(localeOf(lang), {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    });
    this.#money.set(lang, formatter);
    return formatter;
  }
}

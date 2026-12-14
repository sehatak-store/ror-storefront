import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { isLang, LANGUAGES, type Lang } from '@core/i18n/languages';

/**
 * Language picker wired to the URL-based locale; labels stay in their own language.
 *
 * Deliberately a plain `<select>`: the shared `ror-select` implements
 * ControlValueAccessor, and importing it here would pull `@angular/forms` into
 * the initial bundle for every visitor. This one needs no forms module.
 */
@Component({
  selector: 'ror-language-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  template: `
    <span class="lang">
      <select
        [value]="language.activeLang()"
        (change)="onSelect($event)"
        [attr.aria-label]="'core.a11y.language' | transloco"
      >
        @for (option of options; track option.value) {
          <option [value]="option.value" [selected]="option.value === language.activeLang()">
            {{ option.label }}
          </option>
        }
      </select>
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .lang {
      position: relative;
      display: inline-flex;
    }

    select {
      appearance: none;
      inline-size: 8.6rem;
      padding-block: 0.62rem;
      padding-inline: 0.95rem 2.3rem;
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: rgba(10, 24, 48, 0.72);
      color: var(--paper);
      font: inherit;
      font-size: 0.86rem;
      cursor: pointer;
    }

    select:hover {
      border-color: var(--coral-line);
    }

    option {
      background: var(--card);
      color: var(--paper);
    }

    .lang::after {
      content: '';
      position: absolute;
      inset-block-start: 50%;
      inset-inline-end: 1rem;
      inline-size: 0.46rem;
      block-size: 0.46rem;
      border-inline-end: 1.6px solid var(--mist);
      border-block-end: 1.6px solid var(--mist);
      transform: translateY(-70%) rotate(45deg);
      pointer-events: none;
    }
  `,
})
export class LanguageSwitcherComponent {
  /** Lets mobile menu close itself after the locale changes. */
  readonly changed = output<Lang>();

  protected readonly language = inject(LanguageService);
  protected readonly options = LANGUAGES.map((item) => ({ value: item.code, label: item.label }));

  protected onSelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isLang(value) && value !== this.language.activeLang()) {
      this.language.switchTo(value);
      this.changed.emit(value);
    }
  }
}

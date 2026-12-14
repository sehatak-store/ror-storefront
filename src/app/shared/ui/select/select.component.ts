import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { ControlValueAccessor } from '@angular/forms';

/** One option of a `ror-select`. `value` is what the form model stores. */
export interface SelectOption {
  readonly label: string;
  readonly value: string;
}

/**
 * Native `<select>` dressed as a pill field.
 *
 * Native on purpose: keyboard, screen-reader and mobile pickers are the ones
 * the platform already gets right, nothing is rendered in an overlay (so SSR
 * output is complete) and there is no third-party runtime to license.
 * Implements ControlValueAccessor, so it drops into template-driven and
 * reactive forms exactly like the vendor component it replaces.
 */
@Component({
  selector: 'ror-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  template: `
    <span class="select">
      <select
        [id]="inputId() || null"
        [attr.aria-label]="ariaLabel() || null"
        [value]="current()"
        (change)="onSelect($event)"
        (blur)="touch()"
      >
        @for (option of options(); track option.value) {
          <option [value]="option.value" [selected]="option.value === current()">
            {{ option.label }}
          </option>
        }
      </select>
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      min-inline-size: 0;
    }

    .select {
      position: relative;
      display: inline-flex;
      inline-size: 100%;
    }

    select {
      appearance: none;
      inline-size: 100%;
      padding-block: 0.62rem;
      padding-inline: 0.95rem 2.3rem;
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: rgba(10, 24, 48, 0.72);
      color: var(--paper);
      font: inherit;
      font-size: 0.86rem;
      cursor: pointer;
      transition:
        border-color var(--dur-fast) var(--ease),
        background var(--dur-fast) var(--ease);
    }

    select:hover {
      border-color: var(--coral-line);
      background: rgba(11, 29, 58, 0.9);
    }

    option {
      background: var(--card);
      color: var(--paper);
    }

    /* Chevron drawn with borders: no icon font, no extra request. */
    .select::after {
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
export class SelectComponent implements ControlValueAccessor {
  readonly options = input.required<readonly SelectOption[]>();
  readonly ariaLabel = input<string>('');
  readonly inputId = input<string>('');
  /** Two-way use: pass a value and listen to `valueChange` (no forms module). */
  readonly value = input<string | null>(null);
  readonly valueChange = output<string>();

  protected readonly current = computed(() => this.value() ?? this.#inner());

  #inner = signal('');

  #onChange: (value: string) => void = () => undefined;
  protected touch: () => void = () => undefined;

  writeValue(value: string | null): void {
    this.#inner.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.#onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.touch = fn;
  }

  protected onSelect(event: Event): void {
    const next = (event.target as HTMLSelectElement).value;
    this.#inner.set(next);
    this.#onChange(next);
    this.valueChange.emit(next);
  }
}

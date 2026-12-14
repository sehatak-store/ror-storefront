import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { Select } from 'primeng/select';
import { LanguageService } from '@core/i18n/language.service';
import { isLang, LANGUAGES, type Lang } from '@core/i18n/languages';

interface LanguageOption {
  readonly code: Lang;
  readonly label: string;
}

/** PrimeNG Select wired to the URL-based locale; labels stay in their own language. */
@Component({
  selector: 'ror-language-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Select, TranslocoPipe],
  template: `
    <p-select
      styleClass="ror-lang-select"
      size="small"
      [options]="options"
      optionLabel="label"
      optionValue="code"
      [ngModel]="language.activeLang()"
      (onChange)="onSelect($event.value)"
      [ariaLabel]="'core.a11y.language' | transloco"
    />
  `,
  styles: `
    :host {
      display: inline-flex;
    }
  `,
})
export class LanguageSwitcherComponent {
  /** Lets mobile menu close itself after the locale changes. */
  readonly changed = output<Lang>();

  protected readonly language = inject(LanguageService);
  protected readonly options: LanguageOption[] = LANGUAGES.map((item) => ({
    code: item.code,
    label: item.label,
  }));

  protected onSelect(value: unknown): void {
    const next = typeof value === 'string' ? value : null;
    if (isLang(next) && next !== this.language.activeLang()) {
      this.language.switchTo(next);
      this.changed.emit(next);
    }
  }
}

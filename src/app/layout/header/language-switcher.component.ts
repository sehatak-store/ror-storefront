import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { isLang, LANGUAGES, type Lang } from '@core/i18n/languages';
import { SelectComponent, type SelectOption } from '@shared/ui/select/select.component';

/** Language picker wired to the URL-based locale; labels stay in their own language. */
@Component({
  selector: 'ror-language-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, SelectComponent, TranslocoPipe],
  template: `
    <ror-select
      class="ror-lang-select"
      [options]="options"
      [ngModel]="language.activeLang()"
      (valueChange)="onSelect($event)"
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
  protected readonly options: SelectOption[] = LANGUAGES.map((item) => ({
    value: item.code,
    label: item.label,
  }));

  protected onSelect(value: string): void {
    if (isLang(value) && value !== this.language.activeLang()) {
      this.language.switchTo(value);
      this.changed.emit(value);
    }
  }
}

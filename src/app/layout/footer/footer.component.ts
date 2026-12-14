import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ConfigService } from '@core/config/config.service';
import { LanguageService } from '@core/i18n/language.service';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { LogoComponent } from '@shared/ui/logo/logo.component';

/** Sitemap, contact details and legal strip. Content comes from site.config.ts. */
@Component({
  selector: 'ror-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe, IconComponent, LogoComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  protected readonly config = inject(ConfigService);
  protected readonly language = inject(LanguageService);
  protected readonly year = new Date().getFullYear();

  protected readonly tagline = computed(() =>
    this.config.localized(this.config.site.tagline, this.language.activeLang()),
  );

  protected readonly address = computed(() =>
    this.config.localized(this.config.site.contact.address, this.language.activeLang()),
  );

  protected readonly hours = computed(() =>
    this.config.localized(this.config.site.contact.hours, this.language.activeLang()),
  );

  protected link(path: string): string {
    const lang = this.language.activeLang();
    return path ? `/${lang}/${path}` : `/${lang}`;
  }
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { IconName } from '@core/config/icon-name';
import { IconComponent } from '../icon/icon.component';

/** Shared empty/error state used by placeholder routes and the 404 page. */
@Component({
  selector: 'ror-state-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent],
  template: `
    <section class="state">
      <span class="glow glow--blue state__glow" aria-hidden="true"></span>
      <span class="glow glow--coral state__glow state__glow--coral" aria-hidden="true"></span>

      <div class="container state__inner">
        @if (code(); as value) {
          <span class="state__code" aria-hidden="true">{{ value }}</span>
        }
        <span class="state__icon" aria-hidden="true">
          <ror-icon [name]="icon()" [size]="30" />
        </span>
        <p class="eyebrow">
          <span class="eyebrow__dot" aria-hidden="true"></span>
          {{ eyebrow() }}
        </p>
        <h1 class="state__title">{{ title() }}</h1>
        <p class="state__body">{{ body() }}</p>
        <div class="state__actions">
          <a class="btn btn--primary" [routerLink]="primaryLink()">{{ primaryLabel() }}</a>
          <a class="btn btn--outline" [routerLink]="secondaryLink()">{{ secondaryLabel() }}</a>
        </div>
      </div>
    </section>
  `,
  styleUrl: './state-page.component.scss',
})
export class StatePageComponent {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly body = input.required<string>();
  readonly primaryLabel = input.required<string>();
  readonly primaryLink = input.required<string>();
  readonly secondaryLabel = input.required<string>();
  readonly secondaryLink = input.required<string>();
  readonly code = input<string | null>(null);
  readonly icon = input<IconName>('bean');
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Compact editorial header shared by every inner page (no data, just copy). */
@Component({
  selector: 'ror-page-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-hero">
      <span class="page-hero__grid" aria-hidden="true"></span>
      <span class="glow glow--blue page-hero__glow" aria-hidden="true"></span>
      <div class="container page-hero__inner">
        <p class="eyebrow">
          <span class="eyebrow__dot" aria-hidden="true"></span>
          {{ eyebrow() }}
        </p>
        <h1 class="page-hero__title">{{ title() }}</h1>
        <p class="page-hero__body">{{ body() }}</p>
        <ng-content />
      </div>
    </section>
  `,
  styleUrl: './page-hero.component.scss',
})
export class PageHeroComponent {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly body = input.required<string>();
}

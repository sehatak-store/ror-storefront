import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { IconName } from '@core/config/icon-name';

const PATHS: Record<IconName, readonly string[]> = {
  home: ['M3 10.8 12 3l9 7.8V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  grid: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  bag: ['M6 8h12l1 12H5L6 8Z', 'M9 8V6a3 3 0 0 1 6 0v2'],
  cart: [
    'M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6',
    'M9.5 20a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z',
    'M19.5 20a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z',
  ],
  box: ['m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z', 'M4 7.5 12 12l8-4.5', 'M12 12v9'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M4 21a8 8 0 0 1 16 0'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  close: ['m6 6 12 12', 'M18 6 6 18'],
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  globe: [
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    'M3 12h18',
    'M12 3c2.5 2.4 2.5 15.6 0 18',
    'M12 3c-2.5 2.4-2.5 15.6 0 18',
  ],
  phone: [
    'M6.6 3h3l1.5 4-2 1.3a13 13 0 0 0 6.6 6.6l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3Z',
  ],
  mail: ['M3 6h18v12H3z', 'm3 7 9 6 9-6'],
  pin: [
    'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11Z',
    'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  ],
  check: ['m5 13 4 4L19 7'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  trash: ['M4 7h16', 'M9 7V5h6v2', 'M7 7l1 13h8l1-13', 'M10 10v6', 'M14 10v6'],
  truck: [
    'M3 6h11v10H3z',
    'M14 9h4l3 3v4h-7',
    'M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
    'M18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  ],
  lock: ['M6 10h12v10H6z', 'M9 10V7a3 3 0 0 1 6 0v3'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  pause: ['M9 5v14', 'M15 5v14'],
  play: ['M8 5v14l11-7z'],
  star: ['m12 3 2.7 5.6 6.2.9-4.5 4.4 1.1 6.1L12 17l-5.5 3 1.1-6.1L3.1 9.5l6.2-.9L12 3Z'],
  spark: [
    'M12 3v4',
    'M12 17v4',
    'M3 12h4',
    'M17 12h4',
    'M6 6l2.3 2.3',
    'M15.7 15.7 18 18',
    'M18 6l-2.3 2.3',
    'M8.3 15.7 6 18',
  ],
  bean: ['M6 18c-3-3 0-9 5-12s10 0 7 5-9 10-12 7Z', 'M8 16c2-4 5-6 8-7'],
  instagram: [
    'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z',
    'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    'M17.2 6.9a.6.6 0 1 0 1.2 0 .6.6 0 0 0-1.2 0Z',
  ],
  facebook: ['M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z'],
  tiktok: ['M14 4v9.5a3.5 3.5 0 1 1-3-3.5', 'M14 4c.4 2.4 1.8 3.8 4 4.2'],
  whatsapp: [
    'M12 21a9 9 0 1 0-7.8-4.5L3 21l4.6-1.2A9 9 0 0 0 12 21Z',
    'M8.5 8.2c.3 2.8 2.5 5 5.3 5.3l1.2-1.3 1.9.9c-.2 1.4-1.5 2.2-2.8 2.1-3.7-.3-6.7-3.3-7-7-.1-1.3.7-2.6 2.1-2.8l.9 1.9-1.6.9Z',
  ],
};

@Component({
  selector: 'ror-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @for (path of paths(); track $index) {
        <path [attr.d]="path" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      line-height: 0;
      flex: none;
    }
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(20);
  readonly strokeWidth = input(1.7);

  protected readonly paths = computed(() => PATHS[this.name()]);
}

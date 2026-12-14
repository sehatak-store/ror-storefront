import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ror-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="logo">
      <svg class="logo__mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path
          d="M9 29c-4.5-4.5-.8-14 7.5-18.4 8.2-4.4 16.3-1.5 13.3 5.9C26.8 24 16.5 34 9 29Z"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
        <path
          d="M12 26c3.7-6 9-9.7 15-11.2"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
        />
      </svg>
      <span class="logo__word" dir="ltr">ROR<span class="logo__dot">.</span></span>
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .logo {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
    }

    .logo__mark {
      inline-size: 2.1rem;
      block-size: 2.1rem;
      color: var(--coral);
      filter: drop-shadow(0 4px 14px rgba(255, 107, 74, 0.35));
    }

    .logo__word {
      font-family: 'Poppins', sans-serif;
      font-size: 1.32rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: var(--paper);
      line-height: 1;
    }

    .logo__dot {
      color: var(--coral);
    }
  `,
})
export class LogoComponent {}

import { Injectable, inject, signal } from '@angular/core';
import { ContentApi, type InquiryKind } from '@core/api/content.api';

/** Shared lead-capture state for B2B, contact and course reservations. */
@Injectable()
export class InquiryFacade {
  readonly #api = inject(ContentApi);

  readonly sending = signal(false);
  readonly error = signal(false);
  readonly reference = signal<string | null>(null);

  async submit(kind: InquiryKind, payload: Readonly<Record<string, string>>): Promise<void> {
    this.sending.set(true);
    this.error.set(false);
    const result = await this.#api.submitInquiry(kind, payload);
    if (result.ok) this.reference.set(result.data.reference);
    else this.error.set(true);
    this.sending.set(false);
  }

  reset(): void {
    this.reference.set(null);
    this.error.set(false);
  }
}

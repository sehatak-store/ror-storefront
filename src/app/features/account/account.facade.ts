import { Injectable, inject, signal } from '@angular/core';
import { AuthApi } from '@core/api/auth.api';
import type { User } from '@core/api/commerce.models';

@Injectable()
export class AccountFacade {
  readonly #api = inject(AuthApi);

  readonly user = signal<User | null>(null);
  readonly loading = signal(false);
  readonly error = signal(false);

  async login(email: string, password: string): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    const result = await this.#api.login({ email, password });
    if (result.ok) this.user.set(result.data);
    else this.error.set(true);
    this.loading.set(false);
  }

  signOut(): void {
    this.user.set(null);
    this.error.set(false);
  }
}

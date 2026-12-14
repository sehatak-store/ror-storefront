import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { fail, ok, type Result } from './api-result';
import { AuthApi } from './auth.api';
import type { LoginRequest, User } from './commerce.models';

@Injectable()
export class HttpAuthApi extends AuthApi {
  readonly #http = inject(HttpClient);

  async login(request: LoginRequest): Promise<Result<User>> {
    try {
      const data = await firstValueFrom(this.#http.post<User>('/api/auth/login', request));
      return ok(data);
    } catch {
      return fail('invalid_credentials', 'Check your email and password.', 401);
    }
  }
}

import { Injectable } from '@angular/core';
import { fail, ok, type Result } from './api-result';
import { AuthApi } from './auth.api';
import type { LoginRequest, User } from './commerce.models';

@Injectable()
export class MockAuthApi extends AuthApi {
  async login(request: LoginRequest): Promise<Result<User>> {
    await new Promise((resolve) => setTimeout(resolve, 260));
    const email = request.email.trim().toLowerCase();
    if (!email.includes('@') || request.password.length < 6) {
      return fail('invalid_credentials', 'Check your email and password.', 401);
    }

    const name = email.split('@')[0]?.replaceAll('.', ' ') || 'ROR customer';
    return ok({
      id: `user-${email}`,
      name: name.replace(/\b\w/g, (letter) => letter.toUpperCase()),
      email,
    });
  }
}

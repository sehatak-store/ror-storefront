import type { Result } from './api-result';
import type { LoginRequest, User } from './commerce.models';

export abstract class AuthApi {
  abstract login(request: LoginRequest): Promise<Result<User>>;
}

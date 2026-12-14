import { PRIME_LICENSE_KEY } from './prime-license.generated';

export const environment = {
  production: false,
  useMockApi: true,
  siteUrl: 'http://localhost:4200',
  primeNgLicense: PRIME_LICENSE_KEY,
} as const;

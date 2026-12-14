/**
 * Production defaults. Runtime configuration is injected through services,
 * never read from `window` inside components (SSR-safe by design).
 */
export const environment = {
  production: true,
  /** Flip to `false` once the .NET API implements api-contract/openapi.yaml. */
  useMockApi: true,
  /** Public origin used for canonical URLs, hreflang and JSON-LD. */
  siteUrl: 'https://ror.coffee',
} as const;

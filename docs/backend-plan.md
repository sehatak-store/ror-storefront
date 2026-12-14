# ROR back end plan (ASP.NET Core)

> **Status: not implemented.** The storefront runs on a typed mock layer. This document is the
> agreed shape of the real API so the front end can switch without redesign.

## Goals

- Serve the same contract the mock API implements, so `environment.useMockApi = false` is the
  only front-end change.
- Contract-first: `api-contract/openapi.yaml` is the source of truth. DTOs and generated clients
  come from it, and contract tests keep mock and server in sync.
- Egypt-first: EGP currency, `Africa/Cairo` dates, Arabic-first content with English and French
  translations, cash on delivery plus card/wallet payments.

## Solution layout

```
backend/
  ROR.Api/             ASP.NET Core host: endpoints, auth, DI, OpenAPI, health
  ROR.Domain/          Entities, value objects, pricing/discount rules, order state machine
  ROR.Infrastructure/  EF Core, payments, SMS/WhatsApp, email, caching, file storage
  ROR.Contracts/       DTOs generated from openapi.yaml (client + server share this)
  ROR.Tests/           Unit tests (domain) + integration tests (WebApplicationFactory)
```

Stack: .NET 10, minimal APIs grouped by feature, EF Core 10 with SQL Server, FluentValidation,
OpenTelemetry, Serilog, ASP.NET Core rate limiting and output caching.

## Data model

| Entity                      | Notes                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------- |
| `Bean`                      | slug, origin, process, altitude, roast level, score, body/acidity, hero image         |
| `BeanTranslation`           | `(beanId, lang)` name, story, tasting notes                                           |
| `BeanVariant`               | size (250g/500g/1kg), grind (whole/ espresso/ filter/ moka), price in piastres, stock |
| `FlavorNote` / `BeanFlavor` | controlled vocabulary for radar + filters                                             |
| `Box` / `BoxSlot`           | curated box (4 slots, discount tier); builder boxes reference variants                |
| `DiscountCode`              | percentage/fixed, window, min subtotal, usage limit                                   |
| `Order` / `OrderLine`       | snapshot of price/name at purchase, status, totals, idempotency key                   |
| `Customer` / `Address`      | phone-first identity, saved Cairo addresses                                           |
| `RefreshToken`              | hashed, rotated, revoked on logout                                                    |
| `Payment`                   | provider, intent id, state, webhook payload hash                                      |
| `Course` / `Enrollment`     | schedule, seats, price, attendee                                                      |
| `WholesaleLead`             | B2B quote request (café, volume, contact)                                             |
| `ContactMessage`            | support inbox, spam score                                                             |
| `Announcement`              | localized text, href, `StartsAt`/`EndsAt`, priority                                   |

Money is stored as integer **piastres** (`long`); API exposes `{ amount, currency: "EGP" }` or
integer minor units. All timestamps are UTC ISO-8601; the client formats in `Africa/Cairo`.

## API surface

Base path `/api/v1`. Every response carries `Content-Language` and localized payloads chosen by
`?lang=` then `Accept-Language` (fallback `ar`).

| Method | Path                          | Purpose                                                    |
| ------ | ----------------------------- | ---------------------------------------------------------- |
| GET    | `/beans`                      | filter (origin, process, roast, notes), sort, search, page |
| GET    | `/beans/{slug}`               | product detail with variants and related beans             |
| GET    | `/boxes`                      | curated boxes with contents and savings                    |
| POST   | `/boxes/quote`                | price a builder box (slots → discount tier)                |
| GET    | `/content/{key}`              | FAQ, about, shipping, returns, policies                    |
| POST   | `/orders`                     | place order (unit of work, idempotent via header)          |
| GET    | `/orders/{token}`             | order status by opaque tracking token                      |
| POST   | `/auth/otp` / `/auth/verify`  | phone OTP login, returns access + refresh tokens           |
| POST   | `/auth/refresh`               | rotate refresh token                                       |
| GET    | `/account/orders`             | authenticated order history                                |
| POST   | `/b2b/leads`                  | wholesale quote request                                    |
| POST   | `/courses/{slug}/enrollments` | reserve a seat                                             |
| POST   | `/contact`                    | support message                                            |
| POST   | `/payments/webhook`           | provider callback (signed, idempotent)                     |

Error shape matches `Result<T>` on the client:

```json
{ "code": "stock_unavailable", "message": "...", "field": "variantId", "traceId": "..." }
```

Validation errors return `422` with a `fields` map; conflicts (`409`) cover stock and idempotency;
auth failures are `401`/`403`; unknown resources `404`.

## Business rules

- **Pricing strategies** (same rule ids as the client): line price × quantity, box discount
  tiers (5% for 4 slots, 10% for 6, 15% for 8 — final tiers confirmed with ROR), promo codes,
  free shipping at EGP 1,500.
- **Order lifecycle:** `pending → confirmed → roasting → shipped → delivered`, plus `cancelled`
  and `refunded`; transitions are explicit and audited.
- **Inventory:** optimistic concurrency (`rowversion`) on variants; reserve on order creation,
  release on cancel/timeout. Never oversell the roast batch.
- **Idempotency:** `Idempotency-Key` header stored with the order; retries return the original
  result.
- **Roast batches:** weekly Sunday roast; orders after cutoff join the next batch. Expose
  `nextRoastAt` so the storefront can show it.

## Localization

- Translation tables keyed `(entityId, lang)` with `Lang` as `ar | en | fr`. Fallback chain
  `requested → ar → en`, flagged in the response (`isFallback`) so the UI can surface a notice.
- Content is written in Arabic first; English and French are required before publish (admin
  validation).
- SEO slugs are unique per language (`/ar/shop/brazil-natural`); the API returns the localized
  slug and canonical alternates.
- No machine translation at request time; admin-managed copy only.

## Auth and security

- Phone OTP (SMS/WhatsApp provider, pluggable), short-lived JWT access tokens (15 min) and
  rotating refresh tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
- Guest checkout allowed; account creation is optional and merges the guest order by phone.
- Rate limiting per IP and per phone on OTP, orders and contact; CAPTCHA only on abuse signals.
- OWASP baseline: input validation via FluentValidation, parameterized EF queries, CSP and HSTS
  at the edge, secrets in a vault (never appsettings), PII minimized and purged on request.
- Payment webhooks verified by HMAC and replay-protected by event id.

## Payments and delivery

- **Paymob** (cards, wallets, Fawry) plus cash on delivery. Payment state is separate from order
  state and reconciled by webhook + polling job.
- Shipping zones by governorate with flat/weight-based fees; Cairo/Giza same-day where feasible.
  Integrate a courier API later behind `IShippingProvider`; manual fulfilment first.

## Caching and performance

- Output cache on `GET /beans`, `/beans/{slug}`, `/boxes`, `/content/{key}` keyed by language and
  query, invalidated on catalog publish; `ETag` + `If-None-Match`.
- Response compression, HTTP/2, connection pooling, compiled EF queries on hot paths.
- Target p95 < 200 ms for catalog reads from Cairo; cache-friendly headers for the SSR front end.

## Observability and operations

- OpenTelemetry traces (HTTP, EF, outbound payments/SMS), Serilog JSON logs with trace ids,
  `/health/live` and `/health/ready`.
- Background jobs (Hangfire or Quartz): abandoned-cart release, payment reconciliation, roast
  reminders, review requests.
- Environments: local (Docker SQL Server), staging, production. EF Core migrations applied by a
  release job, never at startup in production.

## Delivery phases (mirrors the front-end milestones)

1. **Catalog** — beans, variants, boxes, filters, box quote; image pipeline; seed data matches
   `public/mock-data`.
2. **Cart and checkout** — order creation, pricing, shipping fees, COW/COD, confirmation email.
3. **Auth and account** — OTP, refresh rotation, order history, addresses.
4. **Content and B2B** — FAQ/about/shipping/returns, wholesale leads, contact inbox.
5. **Courses** — schedules, seats, enrollment and payment.
6. **Hardening** — load tests, security review, backups/restore drill, runbooks.

## Contract workflow

1. Change `api-contract/openapi.yaml` and regenerate client types.
2. Implement/adjust `MockProductsApi` (or sibling mock) so the front end keeps working offline.
3. Implement the endpoint and contract tests against the same OpenAPI document.
4. Flip `environment.useMockApi` in the front end; no component changes.

## Open questions

- Final box discount tiers and whether promo codes stack with box pricing.
- Courier partner and same-day cut-off per governorate.
- Roast batch capacity vs. expected launch volume.
- Arabic content workflow: in-house copywriter vs. agency, and review SLA per language.

# ROR — Egyptian specialty coffee storefront

Front-end for **ROR**, a specialty coffee roaster in Cairo. Angular 22 with server-side
rendering, trilingual content (Arabic, English, French) and a mock API layer designed to be
swapped for the .NET back end described in [docs/backend-plan.md](docs/backend-plan.md).

Milestone 1 delivers the foundation: design system, i18n, SEO, layout shell, animated home
hero and ticker. Product, cart, checkout and account pages are routed placeholders that will be
implemented one milestone at a time.

## Requirements

- Node `^22.22.3` or `^24.15.0`
- npm 10+

## Quick start

```bash
npm install

# PrimeNG 22 needs a free Community license key.
# Put it in .env.local, never in git:
#   PRIME_LICENSE_KEY=...
npm start                 # http://localhost:4200  (redirects to /ar)
```

| Script                  | Purpose                                                      |
| ----------------------- | ------------------------------------------------------------ |
| `npm start`             | Dev server with HMR (`prestart` syncs the PrimeNG license)   |
| `npm run build`         | Production build (browser + server) into `dist/ror`          |
| `npm run serve:ssr:ror` | Serve the built app with Node (`PORT` env var, default 4000) |
| `npm run preview`       | Build, then serve the SSR bundle                             |
| `npm test`              | Unit tests (Vitest via the Angular unit-test builder)        |
| `npm run lint`          | ESLint, including Angular template accessibility rules       |
| `npm run format`        | Prettier over the repository                                 |

`npm run build` on Windows may exit with status 1 while printing
`Application bundle generation complete`. That is PowerShell surfacing the PrimeUI license
warning on stderr; the build output is valid. Adding a license key removes the warning.

## Architecture

```
src/
  app/
    core/            config (typed site content), i18n, seo, platform services
    features/        one folder per lazy page; smart pages + dumb components
    layout/          announcement bar, header, mobile menu, footer, bottom nav
    shared/ui/       icon, logo, state-page and other presentation primitives
  environments/      runtime config + generated PrimeNG license module
  server.ts          Express server, SSR engine, localized client-shell HTML
  styles/            tokens, reset, typography, base, motion, a11y partials
public/
  fonts/             self-hosted Poppins + IBM Plex Sans Arabic
  i18n/{ar,en,fr}/   lazy translation scopes (core, layout, home)
  assets/mock/       warm placeholder photography
```

- **Standalone components, signals, `@if/@for/@defer`, `OnPush` everywhere.**
- **Smart vs dumb:** routed pages own state/SEO; children take inputs and emit events.
- **Repository/API abstraction:** features depend on `ProductsApi`, `BoxesApi`, `OrdersApi`,
  `AuthApi`, `ContentApi`. Mock and HTTP implementations are bound in one provider switch
  (`environment.useMockApi`). The interfaces and mock implementations arrive with Milestone 2;
  the home page currently reads typed content from `core/config/site.config.ts`.
- **Facades** expose signals/computed state per feature, **mappers** translate DTOs to view
  models, pricing/sorting rules use **Strategy**, cart lines use a **Factory**, checkout uses a
  **Unit of Work**, errors return `Result<T>` unions instead of throw/catch.
- No direct `window`, `document`, `localStorage` or `matchMedia` access in components — wrap it
  in `core/platform` services (`CookieService`, `ScrollService`, `MediaQueryService`,
  `MotionService`), which are SSR-safe and browser-guarded.

## Rendering and SSR

`src/app/app.routes.server.ts` renders everything on the server **except** `:lang/cart`,
`:lang/checkout` and `:lang/account`, which are client-only user state. The home page is
server-rendered per request (not prerendered) because the announcement bar filters offers by
date, so a static HTML file would go stale.

Client-only routes return the raw `index.html`; `src/server.ts` therefore rewrites their
`<html lang dir>`, title, description, Open Graph/Twitter tags, `noindex` and cache headers per
URL. Locale alternates are omitted there on purpose.

Hydration uses `provideClientHydration(withEventReplay())`. The app is zoneless.

Deployment notes:

- Set `PORT` (the Express server reads it) and keep the `allowedHosts` list in `angular.json`
  in sync with the public domain, otherwise SSR rejects the Host header.
- `environment.siteUrl` drives canonical URLs, hreflang, sitemap and JSON-LD. Change it before
  shipping to a different origin.
- `/robots.txt` and `/sitemap.xml` live in `public/` and are served as static files. Extend the
  sitemap when new indexable routes ship.

## Internationalization

- URLs carry the locale: `/ar`, `/en`, `/fr`, defaulting to Arabic. `/` redirects using the
  `ror_lang` cookie (one year) and then the `Accept-Language` header; an unknown locale prefix
  redirects to `/ar`.
- `LanguageService` switches the active locale, sets `<html lang dir>`, persists the cookie,
  localizes PrimeNG strings and loads the route's Transloco scope (`data.scope`).
- One JSON file per language per feature scope, loaded lazily. `transloco.loader.ts` serves
  `public/i18n/<lang>/<scope>.json`.
- Formatting goes through `FormatService` (`Intl`): EGP prices, numbers and dates in
  `Africa/Cairo`, with `ar-EG-u-nu-latn` so Arabic keeps Latin digits next to prices.
- Copy rules: never ALL CAPS for headings, product names or FAQ; titles are always descriptive
  (SEO refuses brand-only titles).

### Add a language

1. Add its entry to `LANGUAGES` in `src/app/core/i18n/languages.ts` (code, native label, `dir`,
   `locale`). `LANG_CODES` drives hreflang, alternate links and the switcher automatically.
2. Create `public/i18n/<code>/` with `core.json`, `layout.json` and every feature scope.
3. Fill the new language in the `LocalizedText` values of `site.config.ts` — TypeScript will
   list every missing string.
4. Add the shell copy used for client-rendered routes in `src/server.ts` (`SHELL_COPY`).
5. Add PrimeNG translations in `src/app/core/primeng/prime-locale.ts`.
6. Add the locale's URLs to `public/sitemap.xml`.

### Add a page

1. Create `src/app/features/<name>/` with a routed component (template + SCSS files, `OnPush`).
2. Register a lazy route in `src/app/app.routes.ts`; add `data.scope` for translations and keep
   `noindex` off only when the page is real content.
3. Call `SeoService.update()` from an `effect()` with a descriptive title, description, path and
   page JSON-LD. The service adds Organization JSON-LD and all locale alternates itself.
4. Add the translation keys to all three language folders and, if needed, a nav/footer entry in
   `site.config.ts`.

## SEO

`SeoService` owns `<head>` on both server and browser: title, description, robots, canonical,
`hreflang` (`ar`, `en`, `fr`, `x-default`), Open Graph, Twitter and one JSON-LD `@graph`
containing the Organization plus page nodes. It replaces alternate links on every navigation
instead of appending, and it tracks them by reference because the SSR DOM has no `dataset`.

Unknown URLs return the localized 404 with HTTP 404 and `noindex`. Placeholder routes are
`noindex, nofollow` until their milestone ships.

## Design system

- CSS variables in `src/styles/_tokens.scss`; logical properties only (`margin-inline`,
  `padding-block`); mobile-first breakpoints; cards 24px radius, buttons/pills 999px,
  easing `cubic-bezier(.2,.8,.2,1)`.
- Dark navy surfaces (`--bg`, `--card`, `--mid`), warm paper text, coral primary and electric
  blue accent. One coral CTA per screen, outline secondary, hover lift with coral-tinted
  borders, radial glows and a faint vertical hero grid.
- PrimeNG 22 is used for behavior and accessibility (Drawer, Select, Accordion, Dialog, Toast,
  Skeleton, form controls) behind `shared/ui` wrappers; the custom hero, marquee, tilt and radar
  are hand-built. The theme is a `definePreset` mapping in `src/app/core/primeng/`, no
  `::ng-deep`.
- Fonts are self-hosted and preloaded: Poppins + IBM Plex Sans Arabic.

## Accessibility and motion

- WCAG AA contrast, coral focus ring, skip link, keyboard-operable drawer and marquee pause
  button, semantic landmarks and localized ARIA labels.
- `prefers-reduced-motion: reduce` disables the hero reveal, parallax, marquee and all
  transitions; the ticker becomes a static scrollable strip.
- ESLint template accessibility rules run in CI via `npm run lint`.

## PrimeNG license

PrimeNG 22 requires a (free) PrimeUI Community license. `scripts/prime-license.mjs` reads
`PRIME_LICENSE_KEY` from the environment or `.env.local` before start/build and writes the
gitignored `src/environments/prime-license.generated.ts`. Without a key the app still builds,
but PrimeNG shows a vendor notice in the browser.

## Verification

With an SSR build running:

```powershell
$env:PORT='4013'; npm run serve:ssr:ror   # PowerShell
PORT=4013 npm run serve:ssr:ror           # macOS / Linux
```

then, in a second terminal:

```bash
npm run verify:ssr       # status codes, lang/dir, titles, hreflang, JSON-LD, noindex
npm run verify:content   # translations rendered, expired offers filtered, hero/ticker
node scripts/check-encoding.mjs  # guards against U+FFFD encoding damage in sources
```

Unit tests cover locale path helpers, EGP/date formatting, announcement date filtering and the
SEO head/JSON-LD output.

## Roadmap

M1 foundation (done) → shop + product + mock API → box builder + boxes → cart + checkout →
B2B + courses + about + FAQ + contact → account → motion polish + performance hardening.

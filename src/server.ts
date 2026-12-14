import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { DEFAULT_LANG, isLang, languageOf, type Lang } from './app/core/i18n/languages';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Routes rendered as a client-only shell (see `app.routes.server.ts`). The SSR
 * engine serves the static `index.html` for them, so the locale and robots meta
 * are applied here to keep `<html lang dir>` correct before hydration.
 */
const CLIENT_SHELL_SEGMENTS = new Set(['cart', 'checkout', 'account']);

const SHELL_COPY: Record<Lang, { title: string; description: string }> = {
  ar: {
    title: 'السلة والدفع والحساب — ROR',
    description: 'راجع سلة مشترياتك، أكمل الدفع وأدر حسابك في متجر ROR للقهوة المختصة في مصر.',
  },
  en: {
    title: 'Cart, checkout and account — ROR',
    description:
      'Review your cart, complete checkout and manage your account at the ROR specialty coffee store in Egypt.',
  },
  fr: {
    title: 'Panier, paiement et compte — ROR',
    description:
      'Consultez votre panier, finalisez votre commande et gérez votre compte ROR, café de spécialité en Égypte.',
  },
};

const OG_LOCALES: Record<Lang, string> = { ar: 'ar_EG', en: 'en_GB', fr: 'fr_FR' };

function escapeAttribute(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** Rewrites the shell's document language, title and meta for a locale. */
function localizeShell(html: string, lang: Lang): string {
  const meta = languageOf(lang);
  const copy = SHELL_COPY[lang];
  const title = escapeAttribute(copy.title);
  const description = escapeAttribute(copy.description);
  const head = [
    `<meta name="robots" content="noindex, follow">`,
    `<meta name="description" content="${description}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:locale" content="${OG_LOCALES[lang]}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('');

  return html
    .replace(/<html\b[^>]*>/, `<html lang="${meta.htmlLang}" dir="${meta.dir}" class="ror-dark">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/?>/, '')
    .replace('</head>', `${head}</head>`);
}

/** Applies locale copy to client-rendered shells; other responses pass through. */
async function localizeResponse(request: express.Request, response: Response): Promise<Response> {
  const url = new URL(request.originalUrl, `http://${request.headers.host ?? 'localhost'}`);
  const [, langSegment = '', pageSegment = ''] = url.pathname.split('/');

  if (
    !CLIENT_SHELL_SEGMENTS.has(pageSegment) ||
    !(response.headers.get('content-type') ?? '').includes('text/html')
  ) {
    return response;
  }

  const lang: Lang = isLang(langSegment) ? langSegment : DEFAULT_LANG;
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.set('content-language', languageOf(lang).htmlLang);
  headers.set('cache-control', 'no-store');

  return new Response(localizeShell(await response.text(), lang), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * Serve static files from /browser.
 *
 * Only content-hashed bundles are immutable for a year. Translation JSON and
 * the metadata files must revalidate, otherwise copy updates never reach a
 * returning visitor who cached the previous build.
 */
app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, filePath) => {
      const path = filePath.replaceAll('\\', '/');

      if (path.includes('/i18n/')) {
        res.setHeader('cache-control', 'no-cache');
      } else if (/\.(?:js|mjs|css|woff2?)$/i.test(path)) {
        res.setHeader('cache-control', 'public, max-age=31536000, immutable');
      } else if (/\.(?:html|json|xml|txt|svg)$/i.test(path)) {
        res.setHeader('cache-control', 'public, max-age=300');
      } else {
        res.setHeader('cache-control', 'public, max-age=2592000');
      }
    },
  }),
);

/**
 * Missing translation JSON must fail fast: falling through to the Angular
 * renderer would issue another same-origin request and recurse forever.
 */
app.use('/i18n', (_req, res) => {
  res.status(404).json({ error: 'Unknown translation scope' });
});

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then(async (response) => {
      if (!response) {
        next();
        return;
      }
      writeResponseToNodeResponse(await localizeResponse(req, response), res);
    })
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);

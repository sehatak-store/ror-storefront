/**
 * Smoke-checks SSR output for every route/language combination that Milestone 1
 * must support. Run with the production server listening on PORT (default 4012).
 *
 * Usage: node scripts/verify-ssr.mjs
 */
import process from 'node:process';

const origin = `http://localhost:${process.env.PORT ?? 4012}`;

/**
 * `shell: true` marks client-rendered routes: they must carry a localized
 * `<html lang dir>`, a descriptive title and `noindex`, but not crawlable
 * alternates or structured data.
 */
const expectations = [
  { path: '/ar', lang: 'ar', dir: 'rtl' },
  { path: '/en', lang: 'en', dir: 'ltr' },
  { path: '/fr', lang: 'fr', dir: 'ltr' },
  { path: '/ar/shop', lang: 'ar', dir: 'rtl' },
  { path: '/en/shop', lang: 'en', dir: 'ltr' },
  { path: '/de/shop', finalPath: '/ar', lang: 'ar', dir: 'rtl' },
  { path: '/ar/checkout', lang: 'ar', dir: 'rtl', shell: true },
  { path: '/en/checkout', lang: 'en', dir: 'ltr', shell: true },
  { path: '/fr/cart', lang: 'fr', dir: 'ltr', shell: true },
];

const REQUIRED_HREFLANGS = ['ar', 'en', 'fr', 'x-default'];
const problems = [];

for (const test of expectations) {
  let response;
  let html;
  try {
    response = await fetch(`${origin}${test.path}`, { redirect: 'follow' });
    html = await response.text();
  } catch (error) {
    problems.push(`${test.path}: request failed (${error.message})`);
    continue;
  }

  const finalPath = new URL(response.url).pathname;
  const expectedPath = test.finalPath ?? test.path;
  const langMatch = html.match(/<html lang="([^"]+)" dir="([^"]+)"/);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const hreflangs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map(
    (m) => m[1],
  );
  const jsonLd = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)];
  const label = `${test.path} -> ${finalPath}`;

  if (finalPath !== expectedPath) {
    problems.push(`${label}: expected final path ${expectedPath}`);
  }
  if (response.status !== 200) {
    problems.push(`${label}: expected status 200, got ${response.status}`);
  }
  if (!langMatch) {
    problems.push(`${label}: missing <html lang dir>`);
  } else if (langMatch[1] !== test.lang || langMatch[2] !== test.dir) {
    problems.push(
      `${label}: expected lang=${test.lang} dir=${test.dir}, got lang=${langMatch[1]} dir=${langMatch[2]}`,
    );
  }
  if (title.trim().length < 12) {
    problems.push(`${label}: title missing or too short (${JSON.stringify(title)})`);
  }
  if (test.lang === 'ar' && !/[\u0600-\u06FF]/.test(title)) {
    problems.push(`${label}: Arabic title has no Arabic characters (${JSON.stringify(title)})`);
  }
  if (description.trim().length < 40) {
    problems.push(`${label}: description missing or too short`);
  }
  if (!/property="og:title"/.test(html) || !/name="twitter:card"/.test(html)) {
    problems.push(`${label}: missing OG/Twitter tags`);
  }

  if (test.shell) {
    if (!/<meta name="robots" content="noindex/.test(html)) {
      problems.push(`${label}: client shell must be noindex`);
    }
  } else {
    if (!canonical) {
      problems.push(`${label}: missing canonical`);
    }
    for (const required of REQUIRED_HREFLANGS) {
      if (!hreflangs.includes(required)) {
        problems.push(`${label}: missing hreflang ${required} (found ${hreflangs.join(', ')})`);
      }
    }
    if (jsonLd.length === 0) {
      problems.push(`${label}: no JSON-LD blocks`);
    }
    for (const block of jsonLd) {
      try {
        JSON.parse(block[1]);
      } catch {
        problems.push(`${label}: invalid JSON-LD block`);
      }
    }
    if (!/property="og:url" href|property="og:url" content="https:\/\/ror\.coffee/.test(html)) {
      problems.push(`${label}: og:url missing`);
    }
  }

  if (html.includes('NaN') || html.includes('undefined</')) {
    problems.push(`${label}: output contains NaN or an undefined binding`);
  }

  console.log(
    `${response.status} ${label} | lang=${langMatch?.[1]}/${langMatch?.[2]} | title=${JSON.stringify(
      title,
    )} | hreflang=${hreflangs.join(',')} | ld=${jsonLd.length}`,
  );
}

if (problems.length > 0) {
  console.error('\nProblems:');
  for (const problem of problems) {
    console.error(` - ${problem}`);
  }
  process.exitCode = 1;
} else {
  console.log('\nAll SSR checks passed.');
}

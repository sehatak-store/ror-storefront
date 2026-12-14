/**
 * Content checks for the rendered home page: translations actually filled in,
 * expired announcements filtered out, hero/ticker markup present.
 *
 * Usage: node scripts/verify-content.mjs
 */
import process from 'node:process';

const origin = `http://localhost:${process.env.PORT ?? 4013}`;
const problems = [];

const pages = {
  ar: {
    contains: ['قهوة', 'محمّصة', 'ROR'],
    notContains: ['spring-expired', '{{', 'transloco'],
  },
  en: {
    contains: ['Specialty', 'roasted', 'ROR'],
    notContains: ['spring-expired', '{{', 'transloco'],
  },
  fr: {
    contains: ['café', 'torréfié', 'ROR'],
    notContains: ['spring-expired', '{{', 'transloco'],
  },
};

for (const [lang, page] of Object.entries(pages)) {
  const html = await (await fetch(`${origin}/${lang}`)).text();
  const text = html
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/g, ' ');

  for (const needle of page.contains) {
    if (!text.includes(needle)) {
      problems.push(`/${lang}: expected text ${JSON.stringify(needle)}`);
    }
  }
  for (const needle of page.notContains) {
    if (text.includes(needle)) {
      problems.push(`/${lang}: unexpected text ${JSON.stringify(needle)}`);
    }
  }

  const tickerItems = (text.match(/ticker__item/g) ?? []).length;
  const heroWords = (text.match(/hero__word-inner/g) ?? []).length;
  const announcements = (text.match(/class="ann__text"/g) ?? []).length;
  console.log(
    `/${lang}: heroWords=${heroWords} tickerItems=${tickerItems} announcementLinks=${announcements}`,
  );

  if (heroWords < 3) {
    problems.push(`/${lang}: hero words missing (<3)`);
  }
  if (tickerItems < 3) {
    problems.push(`/${lang}: ticker items missing (<3)`);
  }
  if (announcements > 2) {
    problems.push(`/${lang}: expected at most 2 announcement links, found ${announcements}`);
  }
  if (!/class="ror-dark"/.test(html)) {
    problems.push(`/${lang}: missing ror-dark class on <html>`);
  }
}

if (problems.length > 0) {
  console.error('\nProblems:');
  for (const problem of problems) {
    console.error(` - ${problem}`);
  }
  process.exitCode = 1;
} else {
  console.log('\nAll content checks passed.');
}

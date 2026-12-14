/** Scans text sources for U+FFFD replacement characters (encoding damage). */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const targets = ['src', 'public/i18n', 'scripts', 'docs', 'README.md', 'package.json'];
const bad = [];

function walk(path) {
  if (!existsSync(path)) return;
  if (statSync(path).isFile()) {
    if (
      /\.(ts|json|html|scss|md|mjs)$/.test(path) &&
      readFileSync(path, 'utf8').includes('\uFFFD')
    ) {
      bad.push(path);
    }
    return;
  }
  for (const entry of readdirSync(path)) walk(join(path, entry));
}

for (const target of targets) walk(join(root, target));
console.log(bad.length ? `Damaged files:\n${bad.join('\n')}` : 'No replacement characters found.');

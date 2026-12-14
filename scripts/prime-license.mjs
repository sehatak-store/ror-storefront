/**
 * Keeps the PrimeNG (PrimeUI) license key out of version control.
 * Reads PRIME_LICENSE_KEY from the environment or `.env.local`, then writes a
 * generated module consumed by `environment.ts`. Missing key is not fatal:
 * PrimeNG will show its "Invalid PrimeUI License" notice until one is added.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envFile = resolve(root, '.env.local');
const target = resolve(root, 'src/environments/prime-license.generated.ts');

let key = process.env.PRIME_LICENSE_KEY?.trim() ?? '';

if (!key && existsSync(envFile)) {
  const line = readFileSync(envFile, 'utf8')
    .split(/\r?\n/)
    .find((entry) => entry.trim().startsWith('PRIME_LICENSE_KEY='));
  key =
    line
      ?.split('=')
      .slice(1)
      .join('=')
      .trim()
      .replace(/^["']|["']$/g, '') ?? '';
}

const module = `/**
 * GENERATED FILE — do not edit, do not commit.
 * Source: PRIME_LICENSE_KEY (environment or .env.local).
 */
export const PRIME_LICENSE_KEY = ${JSON.stringify(key)};
`;

writeFileSync(target, module, 'utf8');

if (!key) {
  console.warn(
    '\n[ror] PRIME_LICENSE_KEY is empty. PrimeNG will render an invalid-license badge.\n' +
      '[ror] Get a Community key at https://primeui.dev/licenses and put it in .env.local.\n',
  );
}

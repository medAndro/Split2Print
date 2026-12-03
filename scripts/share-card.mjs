import { readFile, writeFile } from 'node:fs/promises';
import { locales, message } from '../src/i18n/messages.js';
import { escapeMarkup } from './site-pages.mjs';

const [locale, destination] = process.argv.slice(2);
if (!locales.includes(locale) || !destination) {
  console.error('Usage: node scripts/share-card.mjs <ko|en> <output.svg>');
  process.exitCode = 1;
} else {
  const source = await readFile(new URL('../src/assets/share/home.svg', import.meta.url), 'utf8');
  const font = await readFile(new URL('../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2', import.meta.url));
  const svg = source.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    key === 'fontData' ? font.toString('base64') : escapeMarkup(key === 'locale' ? locale : message(locale, key)));
  await writeFile(destination, svg);
}

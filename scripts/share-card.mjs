import { readFile, writeFile } from 'node:fs/promises';
import { message } from '../src/i18n/messages.js';
import { languages, locales } from '../src/i18n/locales.js';
import { escapeMarkup } from './site-pages.mjs';
import { fontFacesForText, localeFonts } from './site-fonts.mjs';

const [locale, destination] = process.argv.slice(2);
if (!locales.includes(locale) || !destination) {
  console.error(`Usage: node scripts/share-card.mjs <${locales.join('|')}> <output.svg>`);
  process.exitCode = 1;
} else {
  const source = await readFile(new URL('../src/assets/share/home.svg', import.meta.url), 'utf8');
  const font = localeFonts[locale];
  const fontFamily = font?.family ?? 'Pretendard Variable';
  const cardKeys = ['siteName', 'cardTitle1', 'cardTitle2', 'cardTitle3', 'cardCaption'];
  let fontCss;
  if (font) {
    const text = cardKeys.map((key) => message(locale, key)).join(' ');
    fontCss = await fontFacesForText(font.id, text, true);
  } else {
    const bytes = await readFile(new URL('../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2', import.meta.url));
    fontCss = `@font-face { font-family: '${fontFamily}'; font-style: normal; font-weight: 45 920;
      src: url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2'); }`;
  }
  const settings = { locale: languages[locale].tag, fontFamily };
  const svg = source.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (key === 'fontCss') return fontCss;
    return escapeMarkup(Object.hasOwn(settings, key) ? settings[key] : message(locale, key));
  });
  await writeFile(destination, svg);
}

import { readFile } from 'node:fs/promises';
import { defaultPaper } from '../src/editor/layout.js';
import { message } from '../src/i18n/messages.js';
import { languages, locales } from '../src/i18n/locales.js';
import { fontFacesForText, localeFonts } from './site-fonts.mjs';

const siteUrl = 'https://split2print.com';

export const sitePages = new Map([
  ['index.html', { name: 'index', locale: 'ko', detectLocale: true }],
  ['licenses.html', { name: 'licenses', locale: 'ko' }],
]);
for (const locale of locales) {
  sitePages.set(`${locale}/index.html`, { name: 'index', locale });
  sitePages.set(`${locale}/licenses.html`, { name: 'licenses', locale });
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeMarkup = (value) => value.replace(/[&<>"']/g, (character) => entities[character]);

export async function renderPage({ name, locale, detectLocale }) {
  const homePath = `/${locale}/`;
  const language = languages[locale];
  const font = localeFonts[locale];
  const menuFontRules = name === 'index'
    ? (await Promise.all(Object.entries(localeFonts).filter(([code]) => code !== locale).map(([code, { id }]) =>
      fontFacesForText(id, languages[code].name)))).join('\n')
    : '';
  const settings = {
    locale: language.tag,
    homePath,
    canonical: siteUrl + homePath,
    ogLocale: language.region,
    shareImage: `${siteUrl}/share/home-${locale}.png`,
    licensesPath: `${homePath}licenses.html`,
    pageFont: font ? `/vendor/${font.id}/index.css` : '/vendor/pretendard/pretendardvariable-dynamic-subset.css',
    paperSize: defaultPaper.name,
    paperSizeLabel: message(locale, 'paperSizeButton', { paper: defaultPaper.name }),
    print: message(locale, 'print', { paper: defaultPaper.name }),
  };
  const fragments = {
    menuFonts: menuFontRules ? `<style>\n${menuFontRules}\n</style>` : '',
    detectScript: detectLocale ? '<script type="module" src="/i18n/detect.js"></script>' : '',
    alternates: locales.map((code) =>
      `<link rel="alternate" hreflang="${languages[code].tag}" href="${siteUrl}/${code}/">`).join('\n  ')
      + `\n  <link rel="alternate" hreflang="x-default" href="${siteUrl}/">`,
    ogAlternates: locales.filter((code) => code !== locale).map((code) =>
      `<meta property="og:locale:alternate" content="${languages[code].region}">`).join('\n  '),
    languageOptions: [locale, ...locales.filter((code) => code !== locale)].map((code) => {
      const option = languages[code];
      const current = code === locale ? ' aria-current="page"' : '';
      return `<li><a href="/${code}/" lang="${option.tag}" hreflang="${option.tag}" rel="noopener"${current}>${escapeMarkup(option.name)}</a></li>`;
    }).join('\n          '),
  };
  const template = await readFile(new URL(`../src/pages/${name}.html`, import.meta.url), 'utf8');
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (Object.hasOwn(fragments, key)) return fragments[key];
    return escapeMarkup(Object.hasOwn(settings, key) ? settings[key] : message(locale, key));
  });
}

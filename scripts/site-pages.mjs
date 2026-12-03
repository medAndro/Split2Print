import { readFile } from 'node:fs/promises';
import { locales, message } from '../src/i18n/messages.js';

const siteUrl = 'https://split2print.com';

export const sitePages = new Map([
  ['index.html', { name: 'index', locale: 'ko' }],
  ['licenses.html', { name: 'licenses', locale: 'ko' }],
]);
for (const locale of locales) {
  sitePages.set(`${locale}/index.html`, { name: 'index', locale });
  sitePages.set(`${locale}/licenses.html`, { name: 'licenses', locale });
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeMarkup = (value) => value.replace(/[&<>"']/g, (character) => entities[character]);

export async function renderPage({ name, locale }) {
  const otherLocale = locale === 'ko' ? 'en' : 'ko';
  const homePath = `/${locale}/`;
  const settings = {
    locale,
    otherLocale,
    homePath,
    canonical: siteUrl + homePath,
    ogLocale: locale === 'ko' ? 'ko_KR' : 'en_US',
    ogAlternate: locale === 'ko' ? 'en_US' : 'ko_KR',
    shareImage: `${siteUrl}/share/home-${locale}.png`,
    otherHome: `/${otherLocale}/`,
    otherLanguageName: otherLocale === 'ko' ? '한국어' : 'English',
    licensesPath: `${homePath}licenses.html`,
  };
  const template = await readFile(new URL(`../src/pages/${name}.html`, import.meta.url), 'utf8');
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    escapeMarkup(Object.hasOwn(settings, key) ? settings[key] : message(locale, key)));
}

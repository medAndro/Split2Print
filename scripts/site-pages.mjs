import { readFile } from 'node:fs/promises';
import { defaultPaper } from '../src/editor/layout.js';
import { message } from '../src/i18n/messages.js';
import { languages, locales } from '../src/i18n/locales.js';
import { siteInfo } from '../src/i18n/site-info.js';
import { fontFacesForText, localeFonts } from './site-fonts.mjs';

const siteUrl = 'https://split2print.com';
const contactEmail = 'admin@split2print.com';
const menuCopyByFont = new Map();
for (const [code, { id }] of Object.entries(localeFonts)) {
  const names = menuCopyByFont.get(id) ?? [];
  names.push(languages[code].name);
  menuCopyByFont.set(id, names);
}

export const sitePages = new Map([
  ['index.html', { name: 'index', locale: 'ko', detectLocale: true }],
  ['licenses.html', { name: 'licenses', locale: 'ko' }],
]);
for (const locale of locales) {
  sitePages.set(`${locale}/index.html`, { name: 'index', locale });
  sitePages.set(`${locale}/licenses.html`, { name: 'licenses', locale });
}
for (const [section, translations] of Object.entries(siteInfo)) {
  for (const locale of Object.keys(translations)) {
    sitePages.set(`${locale}/${section}/index.html`, { name: 'information', locale, section });
  }
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeMarkup = (value) => value.replace(/[&<>"']/g, (character) => entities[character]);

function renderPrintExample({ image, stillImage, width, height, alt, caption }) {
  const imagePath = `/guide-assets/${escapeMarkup(image)}`;
  const picture = `<img src="${imagePath}" alt="${escapeMarkup(alt)}" width="${width}" height="${height}" loading="lazy">`;
  return `<figure class="print-example">
    ${stillImage ? `<picture><source media="(prefers-reduced-motion: reduce)" srcset="/guide-assets/${escapeMarkup(stillImage)}">${picture}</picture>` : picture}
    ${caption ? `<figcaption>${escapeMarkup(caption)}</figcaption>` : ''}
  </figure>`;
}

const sitemapUrls = [...sitePages.keys()]
  .filter((path) => path !== 'index.html' && path !== 'licenses.html')
  .map((path) => `  <url><loc>${escapeMarkup(siteUrl + '/' + path.replace(/index\.html$/, ''))}</loc></url>`);

export const siteDiscovery = new Map([
  ['robots.txt', {
    type: 'text/plain; charset=utf-8',
    body: `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
  }],
  ['sitemap.xml', {
    type: 'application/xml; charset=utf-8',
    body: ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...sitemapUrls, '</urlset>', ''].join('\n'),
  }],
]);

export async function renderPage({ name, locale, detectLocale, section }) {
  const homePath = `/${locale}/`;
  const information = section ? siteInfo[section][locale] : null;
  const alternateLocales = section ? Object.keys(siteInfo[section]) : locales;
  const pagePath = (code) => `/${code}/${section ? section + '/' : name === 'licenses' ? 'licenses.html' : ''}`;
  const language = languages[locale];
  const font = localeFonts[locale];
  const showLanguageMenu = section !== 'privacy';
  const menuFontRules = showLanguageMenu
    ? (await Promise.all([...menuCopyByFont].filter(([id]) => id !== font?.id).map(([id, names]) =>
      fontFacesForText(id, names.join(' '))))).join('\n')
    : '';
  const settings = {
    locale: language.tag,
    homePath,
    canonical: siteUrl + pagePath(locale),
    ogLocale: language.region,
    shareImage: `${siteUrl}/share/home-${locale}.png`,
    licensesPath: `${homePath}licenses.html`,
    aboutPath: `${homePath}about/`,
    guidePath: `${homePath}guide/`,
    noticesPath: `${homePath}notices/`,
    privacyPath: `${homePath}privacy/`,
    contactEmail,
    pageFont: font ? `/vendor/${font.id}/index.css` : '/vendor/pretendard/pretendardvariable-dynamic-subset.css',
    paperSize: defaultPaper.name,
    paperSizeLabel: message(locale, 'paperSizeButton', { paper: defaultPaper.name }),
    print: message(locale, 'print', { paper: defaultPaper.name }),
  };
  if (information) {
    settings.infoTitle = information.title;
    settings.infoIntro = information.intro;
  }
  const fragments = {
    menuFonts: menuFontRules ? `<style>\n${menuFontRules}\n</style>` : '',
    detectScript: detectLocale ? '<script type="module" src="/i18n/detect.js"></script>' : '',
    documentLanguageScript: showLanguageMenu ? '<script type="module" src="/i18n/detect.js"></script>' : '',
    alternates: alternateLocales.map((code) =>
      `<link rel="alternate" hreflang="${languages[code].tag}" href="${siteUrl}${pagePath(code)}">`).join('\n  ')
      + `\n  <link rel="alternate" hreflang="x-default" href="${siteUrl}${name === 'index' ? '/' : pagePath('en')}">`,
    ogAlternates: locales.filter((code) => code !== locale).map((code) =>
      `<meta property="og:locale:alternate" content="${languages[code].region}">`).join('\n  '),
    languageOptions: [locale, ...alternateLocales.filter((code) => code !== locale)].map((code) => {
      const option = languages[code];
      const current = code === locale ? ' aria-current="page"' : '';
      return `<li><a href="${pagePath(code)}" lang="${option.tag}" hreflang="${option.tag}" rel="noopener"${current}>${escapeMarkup(option.name)}</a></li>`;
    }).join('\n          '),
  };
  fragments.documentLanguagePicker = showLanguageMenu ? `<details class="language-picker">
        <summary aria-label="${escapeMarkup(message(locale, 'language'))}"><img src="/language.svg" alt="" width="26" height="24"></summary>
        <ul class="language-options">
          ${fragments.languageOptions}
        </ul>
      </details>` : '';
  if (information) {
    fragments.infoSections = information.sections.map(([heading, paragraph, examples = []]) =>
      `<section><h2>${escapeMarkup(heading)}</h2><p>${escapeMarkup(paragraph)}</p>${examples.map(renderPrintExample).join('')}</section>`).join('\n    ');
    fragments.infoEditor = `<a class="info-editor-button" href="${homePath}">${escapeMarkup(message(locale, 'openEditor'))}</a>`;
    fragments.infoContact = section === 'privacy'
      ? `<p class="info-contact"><a href="mailto:${contactEmail}">${contactEmail}</a></p>`
      : '';
    fragments.infoGuide = section === 'about'
      ? `<p class="info-contact"><a href="${settings.guidePath}">${escapeMarkup(message(locale, 'guide'))}</a></p>`
      : '';
  }
  const template = await readFile(new URL(`../src/pages/${name}.html`, import.meta.url), 'utf8');
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (Object.hasOwn(fragments, key)) return fragments[key];
    return escapeMarkup(Object.hasOwn(settings, key) ? settings[key] : message(locale, key));
  });
}

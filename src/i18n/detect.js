import { languages, preferredLocale } from './locales.js';
import { readPreferences, savePreferences } from '../preferences.js';

if (location.pathname === '/' || location.pathname === '/index.html') {
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language].filter(Boolean);
  const { locale: savedLocale } = readPreferences();
  const locale = typeof savedLocale === 'string' && Object.hasOwn(languages, savedLocale)
    ? savedLocale : preferredLocale(preferences);
  location.replace(`/${locale}/${location.search}${location.hash}`);
} else {
  for (const link of document.querySelectorAll('.info-document-nav .language-options a')) {
    link.addEventListener('click', () => savePreferences({ locale: link.hreflang.toLowerCase() }));
  }
}

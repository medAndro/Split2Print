import { preferredLocale } from './locales.js';

if (location.pathname === '/' || location.pathname === '/index.html') {
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language].filter(Boolean);
  const locale = preferredLocale(preferences);
  location.replace(`/${locale}/${location.search}${location.hash}`);
}

export const languages = {
  ko: { tag: 'ko', name: '한국어', region: 'ko_KR' },
  en: { tag: 'en', name: 'English', region: 'en_US' },
  ja: { tag: 'ja', name: '日本語', region: 'ja_JP' },
  'zh-hans': { tag: 'zh-Hans', name: '简体中文', region: 'zh_CN' },
  es: { tag: 'es', name: 'Español', region: 'es_ES' },
  'pt-br': { tag: 'pt-BR', name: 'Português', region: 'pt_BR' },
  de: { tag: 'de', name: 'Deutsch', region: 'de_DE' },
  fr: { tag: 'fr', name: 'Français', region: 'fr_FR' },
  ru: { tag: 'ru', name: 'Русский', region: 'ru_RU' },
  it: { tag: 'it', name: 'Italiano', region: 'it_IT' },
  id: { tag: 'id', name: 'Bahasa Indonesia', region: 'id_ID' },
  nl: { tag: 'nl', name: 'Nederlands', region: 'nl_NL' },
  pl: { tag: 'pl', name: 'Polski', region: 'pl_PL' },
  tr: { tag: 'tr', name: 'Türkçe', region: 'tr_TR' },
};

export const locales = Object.keys(languages);

const aliases = { zh: 'zh-hans', pt: 'pt-br', in: 'id' };

export function preferredLocale(preferences) {
  for (const preference of preferences) {
    const tag = preference.toLowerCase();
    if (Object.hasOwn(languages, tag)) return tag;
    const primary = tag.split('-')[0];
    if (primary === 'zh' && /-(hant|tw|hk|mo)(-|$)/.test(tag)) continue;
    const match = Object.hasOwn(aliases, primary) ? aliases[primary] : primary;
    if (Object.hasOwn(languages, match)) return match;
  }
  return 'en';
}

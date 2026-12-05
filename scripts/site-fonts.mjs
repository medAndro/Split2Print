import { readFile } from 'node:fs/promises';

const notoSans = { id: 'noto-sans', family: 'Noto Sans Variable' };

export const localeFonts = {
  ja: { id: 'noto-sans-jp', family: 'Noto Sans JP Variable' },
  'zh-hans': { id: 'noto-sans-sc', family: 'Noto Sans SC Variable' },
  ru: notoSans,
  nl: notoSans,
  pl: notoSans,
  tr: notoSans,
};

const fontRules = new Map();
const sourceRoot = (id) => new URL(`../node_modules/@fontsource-variable/${id}/`, import.meta.url);

function readFontRules(id) {
  if (!fontRules.has(id)) {
    const rules = readFile(new URL('index.css', sourceRoot(id)), 'utf8').then((css) =>
      [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map(([rule]) => {
        const file = rule.match(/url\(\.\/([^)]*)\)/)[1];
        const ranges = rule.match(/unicode-range:\s*([^;]+);/)[1].split(',').map((range) => {
          const [start, end = start] = range.trim().slice(2).split('-');
          return [parseInt(start.replaceAll('?', '0'), 16), parseInt(end.replaceAll('?', 'F'), 16)];
        });
        return { rule, file, ranges };
      }));
    fontRules.set(id, rules);
  }
  return fontRules.get(id);
}

export async function fontFacesForText(id, text, embed = false) {
  const codePoints = [...new Set([...text].map((character) => character.codePointAt(0)))];
  const rules = await readFontRules(id);
  const matching = rules.filter(({ ranges }) =>
    codePoints.some((code) => ranges.some(([first, last]) => code >= first && code <= last)));

  return (await Promise.all(matching.map(async ({ rule, file }) => {
    if (!embed) return rule.replace(`./${file}`, `/vendor/${id}/${file}`);
    const bytes = await readFile(new URL(file, sourceRoot(id)));
    return rule.replace(`./${file}`, `data:font/woff2;base64,${bytes.toString('base64')}`);
  }))).join('\n');
}

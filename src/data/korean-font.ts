import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';
import { hero } from './site';

// Hangul and arrows are not in Inter, so each device used to pick its own font
// for them. This cuts Pretendard down to just the characters the site uses.
const characters = [...new Set(hero.word + hero.ko + '←→↗')].filter(c => c > '\u00ff').sort().join('');

const source = createRequire(import.meta.url).resolve('pretendard/dist/web/static/woff2/Pretendard-Light.woff2');

export const koreanFont = readFile(source).then(font => subsetFont(font, characters, { targetFormat: 'woff2' }));

export const koreanFontUrl = koreanFont.then(
    font => `/fonts/pretendard.${createHash('sha256').update(font).digest('hex').slice(0, 8)}.woff2`,
);

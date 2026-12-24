// ページのURLと題名
import { EN, JA } from '../data/pages.js';
import { FILES, TITLES } from '../data/site.js';

export function url(key, lang = 'ja') {
  if (lang === 'en') {
    if (key === 'home' || key === 'english') return 'index.html?lang=en';
    if (key === 'news') return 'news.html?lang=en';
    return `page.html?p=${key}&lang=en`;
  }
  return FILES[key] ?? `page.html?p=${key}`;
}

export function newsUrl(item, lang = 'ja') {
  if (lang === 'en') return `news.html?id=${item.id}&lang=en`;
  return item.to ? url(item.to) : `news.html?id=${item.id}`;
}

export function titleOf(key, lang = 'ja') {
  if (lang === 'en') return key === 'news' ? 'News' : EN[key].title;
  return TITLES[key] ?? JA[key].title;
}

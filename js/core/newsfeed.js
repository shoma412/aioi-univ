// 進み具合に合わせたお知らせの一覧
import { ADDED, CHANGED, NEWS, UNLISTED } from '../data/news.js';
import { shows } from './flow.js';
import { normalize } from './text.js';

const ready = (progress) => (item) => (item.term ? item.term === progress.term : shows(progress, item.after));

// 件数は増やさず、増えた分だけ一番古いものを外す
export function newsFor(progress) {
  const titles = new Map(CHANGED.filter(ready(progress)).map((c) => [c.id, c.title]));
  const list = NEWS.map((n) => (titles.has(n.id) ? { ...n, title: titles.get(n.id) } : n));
  return [...ADDED.filter(ready(progress)), ...list].slice(0, NEWS.length);
}

export function unlistedFor(progress) {
  return UNLISTED.filter(ready(progress));
}

export function searchUnlisted(progress, query) {
  const q = normalize(query).replace(/\s/g, '');
  return unlistedFor(progress).filter((n) => q.includes(n.words));
}

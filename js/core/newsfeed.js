// 進み具合に合わせたお知らせの一覧
import { ADDED, CHANGED, NEWS, UNLISTED } from '../data/news.js';
import { shows } from './flow.js';
import { normalize } from './text.js';

const ready = (progress) => (item) => (item.term ? item.term === progress.term : shows(progress, item.after));

// 件数は増やさず、増えた分だけ一番古いものを外す
export function newsFor(progress) {
  return [...ADDED.filter(ready(progress)), ...change(CHANGED.filter(ready(progress)))].slice(0, NEWS.length);
}

// 英語版は進み具合では変わらない。学期による違いだけを反映する
export function englishNewsFor(progress) {
  return change(CHANGED.filter((c) => c.term === progress.term));
}

function change(changes) {
  const byId = new Map(changes.map(({ id, title, en }) => [id, en ? { title, en, changed: true } : { title, changed: true }]));
  return NEWS.map((n) => (byId.has(n.id) ? { ...n, ...byId.get(n.id) } : n));
}

export function unlistedFor(progress) {
  return UNLISTED.filter(ready(progress));
}

export function searchUnlisted(progress, query) {
  const q = normalize(query).replace(/\s/g, '');
  return unlistedFor(progress).filter((n) => q.includes(n.words));
}

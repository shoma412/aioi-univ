// 進み具合に合わせたお知らせの一覧
import { ADDED, CHANGED, NEWS, UNLISTED } from '../data/news.js';
import { has, shows } from './flow.js';
import { postedHints, readHint, unreadHints } from './hints.js';
import { normalize } from './text.js';

const ready = (progress) => (item) => (item.term
  ? item.term === progress.term && (!item.after || has(progress, item.after))
  : shows(progress, item.after));

export function newsFor(progress) {
  return [...postedHints(progress), ...ADDED.filter(ready(progress)), ...change(CHANGED.filter(ready(progress)))];
}

// 増えたお知らせのうち、まだ開いていないもの。題名が変わるだけのものは数えない
export function unopenedNews(progress) {
  return [...unreadHints(progress), ...ADDED.filter(ready(progress))
    .filter((n) => !progress.opened.includes(String(n.id)) && !(n.step && has(progress, n.step)))];
}

export function openNews(progress, id) {
  readHint(progress, id);
  if (unopenedNews(progress).some((n) => String(n.id) === id)) progress.opened.push(id);
}

// 英語版は進み具合では変わらない。学期による違いだけを反映する
export function englishNewsFor(progress) {
  return change(CHANGED.filter((c) => c.term === progress.term));
}

function change(changes) {
  const byId = new Map(changes.map(({ id, after, term, ...parts }) => [id, { ...parts, changed: true }]));
  return NEWS.map((n) => (byId.has(n.id) ? { ...n, ...byId.get(n.id) } : n));
}

export function unlistedFor(progress) {
  return UNLISTED.filter(ready(progress));
}

export function searchUnlisted(progress, query) {
  const q = normalize(query).replace(/\s/g, '');
  return unlistedFor(progress).filter((n) => q.includes(n.words));
}

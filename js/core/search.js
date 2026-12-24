// サイト内検索。題名に一致するものを返す
import { normalize } from './text.js';

export function search(items, query) {
  const q = normalize(query).toLowerCase();
  if (!q) return [];
  return items.filter((item) => normalize(item.title).toLowerCase().includes(q));
}

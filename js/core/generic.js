// 文章だけの一般ページと、「見つからない」表示
import { EN, JA } from '../data/pages.js';
import { h } from './dom.js';
import { term } from './lap.js';
import { titleOf, url } from './links.js';
import { lang, render } from './shell.js';

export function rows(list) {
  return h('dl', { class: 'rows' }, list.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
}

// 値が関数のものは、学期に合わせて決める
const fill = (list) => list.map(([k, v]) => [k, typeof v === 'function' ? v(term()) : v]);

// more は、進み具合で増える行とリンク（extra は URL と題名の組）
export function genericPage(key, more = {}) {
  const page = (lang === 'en' ? EN : JA)[key];
  if (!page || !Object.hasOwn(lang === 'en' ? EN : JA, key)) return notFound();
  return render({
    title: page.title,
    body: [
      h('h1', {}, page.title),
      page.img && h('img', { class: 'wide', src: `img/${page.img}.jpg`, alt: '' }),
      page.text.map((p) => h('p', {}, p)),
      (page.rows || more.rows) && rows(fill([...(page.rows ?? []), ...(more.rows ?? [])])),
      h('div', { class: 'links' }, [...page.links, ...(more.links ?? [])].map((k) => h('a', { href: url(k, lang) }, `${titleOf(k, lang)} →`)),
        more.extra?.map(([href, name]) => h('a', { href }, `${name} →`))),
    ],
  });
}

// まだ開けないページ
export function denied() {
  if (lang === 'en') return notFound();
  const title = 'ページが表示できません';
  render({ title, body: [h('h1', {}, title), h('p', { class: 'deny' }, 'あなたは、まだそれを知らないはずです。')] });
  return undefined;
}

export function notFound() {
  const title = lang === 'en' ? 'Page not available' : 'ページが表示できません';
  render({ title, body: [h('h1', {}, title),
    h('p', { class: 'deny' }, lang === 'en' ? 'No matching record was found.' : '該当する記録は見つかりません。')] });
}

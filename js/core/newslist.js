// お知らせの題名と、前後のお知らせへ飛ぶ欄
import { dot, h } from './dom.js';
import { noisyNews } from './garble.js';
import { newsUrl, url } from './links.js';
import { englishNewsFor, newsFor, unopenedNews } from './newsfeed.js';
import { lang } from './shell.js';
import { progress } from './state.js';

const en = lang === 'en';
const t = (ja, english) => (en ? english : ja);

export const allNews = () => (en ? englishNewsFor : newsFor)(progress());
export const newsTitle = (item) => (en ? item.en : item.title);

// 一覧と前後の欄に出す題名。新しく増えたものには点が付く
export const listTitle = (item) => h('span', { class: 'title' },
  noisyNews(item, newsTitle(item)), unopenedNews(progress()).includes(item) && dot());

// お知らせの下に置く欄。id はお知らせの番号で、お知らせから来ていなければ null
export function newsFoot(id) {
  if (id === null) return null;
  const list = allNews();
  const at = list.findIndex((n) => String(n.id) === id);
  const go = (item, kind, name) => item && h('a', { class: kind, href: newsUrl(item, lang) }, h('small', {}, name), listTitle(item));
  return [
    at >= 0 && h('nav', { class: 'news-nav', 'aria-label': t('前後のお知らせ', 'More news') },
      go(list[at - 1], 'prev', t('← 前のお知らせ', '← Previous')), go(list[at + 1], 'next', t('次のお知らせ →', 'Next →'))),
    h('p', { class: 'back' }, h('a', { href: url('news', lang) }, t('お知らせ一覧へ戻る', 'Back to News'))),
  ];
}

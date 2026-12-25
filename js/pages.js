// トップ、一般ページ、お知らせ、掲示板、検索
import { drawLower, linkOpened, post } from './board.js';
import { dot, h, params, svg } from './core/dom.js';
import { noisy, noisyNews } from './core/garble.js';
import { genericPage, notFound } from './core/generic.js';
import { postedHints, readHints, unreadHints } from './core/hints.js';
import { term, viewers } from './core/lap.js';
import { newsUrl, titleOf, url } from './core/links.js';
import { englishNewsFor, newsFor, openNews, searchUnlisted, unlistedFor, unopenedNews } from './core/newsfeed.js';
import { search } from './core/search.js';
import { boot, lang, render } from './core/shell.js';
import { has, isOpen, isReload, mark, progress, shows, update } from './core/state.js';
import { misread, normalizeNumber } from './core/text.js';
import { LAST_POST, POSTS } from './data/board.js';
import { CATEGORIES } from './data/news.js';
import { EN, JA } from './data/pages.js';
import { CARD } from './data/record.js';
import { FILES, TITLES } from './data/site.js';
import { SUBJECTS } from './data/subjects.js';
import { leftWord, wordBox } from './ending.js';

const en = lang === 'en';
const t = (ja, english) => (en ? english : ja);
const catName = (cat) => (en ? CATEGORIES.find(([ja]) => ja === cat)[1] : cat);
const newsTitle = (item) => (en ? item.en : item.title);
const allNews = () => (en ? englishNewsFor : newsFor)(progress());

function newsRow(item) {
  return h('a', { class: 'news-row', href: newsUrl(item, lang) },
    h('span', { class: 'date' }, item.date),
    h('span', { class: 'cat' }, catName(item.cat)),
    h('span', { class: 'title' }, noisyNews(item, newsTitle(item)), unopenedNews(progress()).includes(item) && dot()));
}

function chips(current, pick) {
  return h('div', { class: 'chips' }, [null, ...CATEGORIES.map(([ja]) => ja)].map((cat) =>
    h('button', { type: 'button', 'aria-pressed': String(cat === current), onclick: () => pick(cat) },
      cat ? catName(cat) : t('すべて', 'All'))));
}

/* トップ */

const ICONS = {
  rishu: '<path d="M6 4h12v18H6zM9 9h6M9 13h6M9 17h4"/>',
  jikanwari: '<path d="M4 6h18v16H4zM4 11h18M10 6v16M16 6v16"/>',
  meibo: '<circle cx="10" cy="10" r="4"/><path d="M3 22c0-5 14-5 14 0M17 8h6M17 13h6"/>',
  board: '<path d="M4 5h18v13H12l-5 4v-4H4zM8 10h10M8 14h6"/>',
};

function heading(ja, english) {
  return h('div', { class: 'heading' }, h('h2', {}, ja), h('span', {}, english));
}

function card(key, img, title, text) {
  return h('a', { class: 'card', href: url(key) }, h('img', { src: `img/${img}.jpg`, alt: '' }),
    h('div', {}, h('strong', {}, title), h('p', {}, text)));
}

function home() {
  if (en) return genericPage('english');
  const quick = (key, name, note) => h('a', { href: url(key) },
    svg(`<svg width="30" height="30" viewBox="0 0 26 26" aria-hidden="true">${ICONS[key]}</svg>`),
    h('span', {}, h('strong', {}, name), h('small', {}, note)));
  const newsBox = h('div');
  const drawNews = (cat) => newsBox.replaceChildren(chips(cat, drawNews),
    ...allNews().filter((n) => !cat || n.cat === cat).slice(0, 8).map(newsRow));
  drawNews(null);
  return render({
    body: [
      h('section', { class: 'wrap hero' },
        h('img', { id: 'hero', src: has('message') ? 'img/night.jpg' : 'img/hero.jpg', alt: '藍生大学の正門と並木道' }),
        h('div', {}, h('h1', {}, noisy('学び、つながり、未来へ。')), h('p', {}, noisy('藍生大学は、創立50周年を迎えました。')))),
      h('section', { class: 'wrap' },
        h('div', { class: 'visits' }, `閲覧者数：${viewers()}`),
        h('div', { class: 'alert' }, h('strong', {}, '重要'),
          h('span', {}, '在学生の方へ：後期の履修登録内容の確認は ', h('b', {}, `${term().limitDay}まで`), ' です。')),
        h('div', { class: 'quick-title' }, '在学生向けメニュー'),
        h('div', { class: 'quick' },
          quick('rishu', '履修登録の確認', '後期の登録内容を確認'),
          quick('jikanwari', '時間割', '曜日・時限ごとの一覧'),
          quick('meibo', '学生名簿', '学内のみ閲覧できます'),
          quick('board', '学生掲示板', '学生どうしの情報交換'))),
      h('section', { class: 'wrap' }, heading('お知らせ', 'NEWS'), newsBox,
        h('div', { class: 'more' }, h('a', { href: url('news') }, 'お知らせ一覧へ →'))),
      h('section', { class: 'wrap' }, heading('学部・大学院', 'FACULTY'), h('div', { class: 'cards' },
        card('kyosei', 'kyosei', '共生科学部', '多様な存在がともに暮らす社会を考える。'),
        card('joho', 'joho', '情報科学部', noisy('人と計算機の関わりを学ぶ。')),
        card('graduate', 'graduate', '大学院 総合研究科', noisy('分野を越えた研究を進める。')))),
      h('section', { class: 'wrap' }, heading('創立50周年', '50th ANNIVERSARY'), h('div', { class: 'feature' },
        h('img', { src: 'img/history.jpg', alt: '創立当時の校舎' }),
        h('div', {}, h('strong', {}, '半世紀の学びを、次の世代へ。'), h('p', {}, '開学から半世紀。記念誌と年表を公開しています。'),
          h('a', { class: 'button', href: url('history') }, '沿革を見る →')))),
      h('section', { class: 'wrap' }, heading('キャンパスライフ', 'CAMPUS LIFE'), h('div', { class: 'cards' },
        card('library', 'library', '図書館', '平日は夜まで開館。個人席とグループ席があります。'),
        card('life', 'cafeteria', '学生食堂', '日替わり定食を手ごろな価格で。'),
        card('life', 'courtyard', '中庭', noisy('授業の合間に、多くの学生が集まる場所です。')))),
      h('section', { class: 'wrap' }, heading('入試情報', 'ADMISSIONS'), h('a', { class: 'visit', href: url('opencampus') },
        h('img', { src: 'img/visit.jpg', alt: 'キャンパスを訪れる高校生' }),
        h('span', {}, h('strong', {}, 'オープンキャンパス'), h('small', {}, '模擬授業と学内見学を予定しています。')))),
    ],
  });
}

/* 一般ページ */

function general() {
  const key = params.get('p');
  // 専用のファイルがあるページは、そちらを開く
  if (!en && Object.hasOwn(FILES, key ?? '')) return location.replace(url(key));
  if (!en && params.get('ref') === 'board' && document.referrer.includes('board.html')) linkOpened();
  if (en && key === 'research' && has('lablink')) return genericPage(key, { links: ['lab_taiwa'] });
  if (en && key === 'lab_taiwa') {
    if (!has('lablink')) return notFound();
    return genericPage(key, { rows: has('message') ? [['Current term', '7']] : null });
  }
  if (!en && key === 'life' && shows('login')) {
    return genericPage(key, { extra: [['meals.html', '学生食堂の利用履歴'], ['reissue.html', '学生証の再発行']] });
  }
  return genericPage(key);
}

/* お知らせ */

const PER_PAGE = 20;

function news() {
  const id = params.get('id');
  if (id !== null) return newsDetail(id);

  const title = t('お知らせ', 'News');
  const view = {
    cat: CATEGORIES.some(([ja]) => ja === params.get('cat')) ? params.get('cat') : null,
    q: params.get('q') ?? '',
    page: Number(params.get('page')) || 1,
  };
  const chipBox = h('div');
  const listBox = h('div', { class: 'news-list' });
  const pageBox = h('div', { class: 'pager' });

  const draw = () => {
    const inCat = allNews().filter((n) => !view.cat || n.cat === view.cat);
    const hit = view.q.trim() ? search(inCat.map((n) => ({ title: newsTitle(n), n })), view.q).map((x) => x.n) : inCat;
    const total = Math.max(1, Math.ceil(hit.length / PER_PAGE));
    view.page = Math.min(Math.max(1, Math.trunc(view.page)), total);
    chipBox.replaceChildren(chips(view.cat, (cat) => go({ cat, page: 1 })));
    listBox.replaceChildren(...hit.slice((view.page - 1) * PER_PAGE, view.page * PER_PAGE).map(newsRow));
    if (!hit.length) listBox.append(h('p', {}, t('該当するお知らせはありません。', 'There is no matching news.')));
    pageBox.replaceChildren(...Array.from({ length: total }, (_, i) =>
      h('button', { type: 'button', 'aria-current': i + 1 === view.page && 'page',
        onclick: () => { go({ page: i + 1 }); window.scrollTo(0, 0); } }, String(i + 1))));
  };
  // 本文を読んで戻ったときに、同じ場所へ戻れるようにする
  const go = (change) => {
    Object.assign(view, change);
    draw();
    const next = new URLSearchParams();
    if (en) next.set('lang', 'en');
    if (view.cat) next.set('cat', view.cat);
    if (view.q.trim()) next.set('q', view.q);
    if (view.page > 1) next.set('page', view.page);
    const text = next.toString();
    history.replaceState(null, '', location.pathname + (text ? `?${text}` : ''));
  };
  draw();
  const label = t('お知らせを検索', 'Search news');
  return render({ title, body: [
    h('h1', {}, t('お知らせ一覧', 'News')),
    h('input', { class: 'news-find', type: 'text', value: view.q, placeholder: label, 'aria-label': label,
      autocomplete: 'off', oninput: (e) => go({ q: e.target.value, page: 1 }) }),
    chipBox, listBox, pageBox] });
}

function newsDetail(id) {
  const item = [...allNews(), ...(en ? [] : unlistedFor(progress()))].find((n) => String(n.id) === id);
  if (!item) return notFound();
  if (!en) update((p) => openNews(p, id));
  if (item.step) mark(item.step);
  if (item.to && !en) return location.replace(newsUrl(item));
  const title = newsTitle(item);
  const body = en ? [`${title}. Please contact the office in charge for details.`] : item.body;
  return render({ title, crumbs: [[t('お知らせ', 'News'), url('news', lang)]], body: [
    h('h1', {}, title),
    h('p', { class: 'meta' }, `${item.date}${t('　', ' / ')}${catName(item.cat)}`),
    item.img && h('img', { class: 'photo', src: `img/${item.img}.jpg`, alt: '' }),
    body.map((p) => h('p', {}, p)),
    h('p', { class: 'back' }, h('a', { href: url('news', lang) }, t('← お知らせ一覧へ戻る', '← Back to News'))),
  ] });
}

/* 掲示板 */

function board() {
  if (en) return genericPage('board');
  const fresh = unreadHints(progress());
  update((p) => {
    readHints(p);
    if (!isReload()) p.count.board += 1;
  });
  const last = progress().ending && progress().posted;
  const shown = (x) => post(last && x.fades ? { ...x, text: misread(x.text.replace(/。$/, '')) } : x);
  render({ title: '学生掲示板', body: [
    h('h1', {}, '学生掲示板'),
    progress().ending ? wordBox() : leftWord(),
    last && post(LAST_POST),
    postedHints(progress()).reverse().map((x) => post({ ...x, date: '12.24', fresh: fresh.includes(x.id) })),
    POSTS.filter((x) => !x.after || shows(x.after)).map(shown),
  ] });
  if (shows('login')) drawLower();
  return undefined;
}

/* 検索 */

function searchItems() {
  const newsItems = allNews().map((n) => ({ title: newsTitle(n), href: newsUrl(n, lang) }));
  if (en) {
    return [...Object.keys(EN).filter((k) => k !== 'english' && k !== 'lab_taiwa').map((k) => ({ title: EN[k].title, href: url(k, 'en') })), ...newsItems];
  }
  const keys = [...Object.keys(TITLES), ...Object.keys(JA)];
  const subjects = has('login') ? SUBJECTS.filter((s) => s.code) : [];
  return [
    ...keys.map((k) => ({ title: titleOf(k), href: url(k) })),
    ...subjects.map((s) => ({ title: s.name, href: `subject.html?code=${s.code}` })),
    ...newsItems,
  ];
}

function searchPage() {
  const q = (params.get('q') ?? '').trim();
  const hit = search(searchItems(), q);
  if (!en) hit.push(...searchUnlisted(progress(), q).map((n) => ({ title: n.title, href: `news.html?id=${n.id}` })));
  if (!en && normalizeNumber(q).replace(/\s/g, '') === CARD.no && isOpen('daishi')) {
    mark('daishi');
    hit.push({ title: CARD.found, href: 'record.html?id=07-118' });
  }
  const title = t('検索結果', 'Search Results');
  const count = hit.length
    ? t(`「${q}」の検索結果：${hit.length}件`, `Results for "${q}": ${hit.length}`)
    : t('該当するページは見つかりません。', 'No matching pages were found.');
  return render({ title, body: [
    h('h1', {}, title), h('p', {}, count),
    h('div', { class: 'links' }, hit.map((x) => h('a', { href: x.href }, `${x.title} →`))),
  ] });
}

boot({
  home,
  page: general,
  news,
  board,
  search: searchPage,
  missing: notFound,
});

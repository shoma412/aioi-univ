// 全ページ共通の枠（上の帯、ロゴと検索、メニュー、下の項目）
import { FOOT, NAV, TOP } from '../data/site.js';
import { watchEmblem } from './devtool.js';
import { dot, h, params, svg } from './dom.js';
import { sleep } from './end.js';
import { noise } from './garble.js';
import { goalFor, goalMoves, isFresh } from './goal.js';
import { term } from './lap.js';
import { titleOf, url } from './links.js';
import { unopenedNews } from './newsfeed.js';
import { opening } from './opening.js';
import { has, progress, restart, startClock } from './state.js';
import { garbled } from './text.js';

export const lang = params.get('lang') === 'en' ? 'en' : 'ja';
const en = lang === 'en';
const t = (ja, english) => (en ? english : ja);

const EMBLEM = `<svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
<circle cx="26" cy="26" r="25" fill="#17456b"/>
<path d="M26 40V24" stroke="#fff" stroke-width="3" fill="none"/>
<path d="M26 27C16 28 12 21 12 15C21 14 26 19 26 27zM26 27C36 28 40 21 40 15C31 14 26 19 26 27z" fill="#fff"/>
</svg>`;

const newsDot = dot();

const goalBox = h('div', { class: 'wrap' });
let goalNow;

// 「重要」の欄。用件が替わったときだけ作り直す
function showGoal(p) {
  const goal = goalFor(p);
  if (en || goal === goalNow) return;
  goalNow = goal;
  if (!goalMoves(p) && document.body.dataset.page !== 'home') {
    goalBox.replaceChildren();
    return;
  }
  const [before, after] = goal.text.split('{limit}');
  // 今いるページへは案内しない
  const href = goal.to && new URL(goal.to, document.baseURI).href !== location.href ? goal.to : null;
  goalBox.replaceChildren(h(href ? 'a' : 'div', { class: 'alert', href }, h('strong', {}, '重要'),
    h('span', {}, before, after !== undefined && [h('b', {}, `${term().limitDay}まで`), after]),
    href && h('span', { class: 'go' }, goal.go)));
}

function showNew() {
  const p = progress();
  newsDot.hidden = !unopenedNews(p).length;
  showGoal(p);
}

function band(english) {
  return h('div', { class: 'band' }, h('div', { class: 'wrap' },
    TOP.map(([key, ja, english]) => h('a', { href: url(key, lang) }, t(ja, english))),
    en ? h('a', { href: url('home'), lang: 'ja' }, '日本語') : h('a', { href: url(english, 'en'), lang: 'en' }, 'English')));
}

function brand() {
  const emblem = h('span', { id: 'emblem' }, svg(EMBLEM));
  if (!en) watchEmblem(emblem);
  return h('div', { class: 'wrap brand' },
    h('div', { class: 'logo' },
      emblem,
      h('a', { href: url('home', lang) },
        en ? h('span', { class: 'name' }, 'AIOI UNIVERSITY')
          : [h('span', { class: 'name' }, '藍生大学'), h('span', { class: 'sub' }, 'AIOI UNIVERSITY')])),
    h('form', { class: 'find', action: 'search.html', role: 'search' },
      en && h('input', { type: 'hidden', name: 'lang', value: 'en' }),
      h('input', { type: 'text', name: 'q', autocomplete: 'off',
        placeholder: t('サイト内検索', 'Search this site'), 'aria-label': t('サイト内検索', 'Search this site'),
        value: document.body.dataset.page === 'search' ? params.get('q') : null }),
      h('button', {}, t('検索', 'Search'))));
}

function nav() {
  return h('nav', { class: 'nav' }, h('div', { class: 'wrap' },
    NAV.map(([key, ja, english]) => h('a', { href: url(key, lang) }, t(ja, english), !en && key === 'news' && newsDot))));
}

// 在学生向けのメニュー。英語版には出さない
function studentMenu() {
  if (en) return [];
  const login = has('login');
  const keys = login ? ['jikanwari', 'meibo', 'board'] : ['board'];
  return [
    login && h('div', { class: 'greet' }, h('div', { class: 'wrap' }, h('span', { id: 'greet' }, 'ようこそ'), '、日向 律 さん')),
    h('nav', { class: 'student' }, h('div', { class: 'wrap' },
      keys.map((key) => h('a', { href: url(key) }, titleOf(key))))),
  ];
}

// 先に乱れる項目。後の段階ではすべて乱れる
const FIRST_NOISE = ['大学案内', 'president', 'idea', 'request'];

function footer() {
  const level = noise();
  const show = (key, text) => (level === 2 || (level === 1 && FIRST_NOISE.includes(key)) ? garbled(text) : text);
  return h('footer', { class: 'foot' },
    h('div', { class: 'wrap cols' }, FOOT.map(([ja, english, keys]) => h('div', {},
      h('div', { class: 'head' }, show(ja, t(ja, english))),
      keys.map((key) => h('a', { href: url(key, lang) }, show(key, titleOf(key, lang))))))),
    h('div', { class: 'wrap legal' },
      h('span', {}, t('© 藍生大学', '© Aioi University')),
      h('span', { class: 'note' }, t('このサイトはゲーム用の架空の大学です。実在の団体とは関係ありません。',
        'This is a fictional university made for a game. It is not related to any real organization.')),
      h('button', { type: 'button', id: 'restart', onclick: askRestart }, t('最初から遊ぶ', 'Start over'))));
}

export function askRestart() {
  if (!window.confirm(t('進み具合を消して、最初から始めます。よろしいですか？', 'Your progress will be cleared. Start over?'))) return;
  restart();
  location.href = url('home', lang);
}

// crumbs は [題名, URL] の並び。URLがないものは文字だけになる。english は英語版の行き先
export function render({ title, crumbs = [], english = 'home', body }) {
  document.documentElement.lang = lang;
  const site = t('藍生大学', 'Aioi University');
  document.title = title ? `${title}${t('｜', ' | ')}${site}` : t('藍生大学 公式サイト', 'Aioi University Official Site');
  const trail = [[t('ホーム', 'Home'), url('home', lang)], ...crumbs, [title]];
  document.getElementById('app').replaceChildren(
    h('header', {}, band(english), brand(), nav(), studentMenu(), goalBox),
    h('main', { class: title ? 'wrap' : 'home' },
      title && h('div', { class: 'crumbs' }, trail.map(([name, href], i) => [
        i > 0 && t(' ＞ ', ' > '), href ? h('a', { href }, name) : name])),
      body),
    footer());
  showNew();
}

// あいさつを一瞬だけ変える
export function greetOnce() {
  const greet = document.getElementById('greet');
  const usual = greet.textContent;
  greet.textContent = 'おかえりなさい';
  setTimeout(() => { greet.textContent = usual; }, 900);
}

// data-page に対応する処理を動かす
export function boot(pages) {
  // 戻るボタンで復元されたときに表示を合わせる
  window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  const { page } = document.body.dataset;
  if (progress().ending === 'done') {
    sleep();
    return;
  }
  const run = () => {
    pages[page]();
    startClock(showNew);
    // ほかのタブで変わったときに表示を合わせる
    window.addEventListener('storage', showNew);
  };
  if (page === 'home' && !en && isFresh(progress())) opening(run);
  else run();
}

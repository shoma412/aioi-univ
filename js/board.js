// 掲示板の投稿と、小窓のある下の欄
import { dot, h } from './core/dom.js';
import { draggable } from './core/drag.js';
import { has, mark, progress, update } from './core/state.js';
import { AWAY_TITLE, LOWER, LOWER_TITLE, NOTICE, RECORD, SUMMARY } from './data/board.js';

export function post({ who, date, title, text, link, trace, fresh }) {
  return h('article', { class: 'post' },
    h('div', { class: 'meta' }, [who, date, title].filter(Boolean).join('　'), fresh && dot()),
    h('p', {}, text,
      link && h('a', { href: link[1], target: '_blank' }, link[0]),
      trace && h('span', { class: 'trace' }, trace)));
}

// 掲示板のリンクを開いたとき。時刻は記録が出るまでの間だけ書き換える
export function linkOpened() {
  mark('window');
  if (has('log')) return;
  update((p) => { p.linkAt = new Date().toTimeString().slice(0, 5); });
}

function overlap(one, two) {
  const a = one.getBoundingClientRect();
  const b = two.getBoundingClientRect();
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

const narrow = window.matchMedia('(max-width: 700px)');

export function drawLower() {
  const main = document.querySelector('main');
  const under = h('div', {}, LOWER.map(post));
  const late = h('div');
  const pane = h('aside', { class: 'pane' }, h('div', { class: 'bar' }, NOTICE.title), h('div', { class: 'text' }, NOTICE.text.map((t) => h('p', {}, t))));
  const area = h('div', { class: 'lower' }, under, late, pane);

  main.append(h('h2', { class: 'lower-title' }, LOWER_TITLE), area);

  const link = under.querySelector('a');
  link.addEventListener('click', linkOpened);
  link.addEventListener('auxclick', (e) => { if (e.button === 1) linkOpened(); });

  const drawLate = () => {
    const p = progress();
    if (p.linkAt) mark('log');
    if (!has('log') || late.childElementCount) return;
    late.append(
      h('div', { class: 'record' }, RECORD(p.linkAt).map((line) => h('p', {}, line))),
      h('article', { class: 'post summary' },
        h('div', { class: 'meta' }, `${SUMMARY.who}　${SUMMARY.date}　${SUMMARY.title}`),
        h('p', {}, SUMMARY.lines.map((line) => h('span', {}, line)))));
  };

  // 狭い幅で、まとめの行がすべて画面に入ったら読んだとみなす
  const checkRead = () => {
    const text = late.querySelector('.summary p');
    if (!text || !narrow.matches || document.visibilityState !== 'visible' || overlap(pane, text)) return;
    const box = text.getBoundingClientRect();
    if (box.top >= 0 && box.bottom <= window.innerHeight) mark('acro');
  };

  const check = (dragged) => {
    const covered = overlap(pane, link);
    link.tabIndex = covered ? -1 : 0;
    if (!covered && dragged) mark('window');
    checkRead();
  };
  draggable(pane, {
    spot: progress().spot ?? [0, 0],
    limits: () => [0, main.getBoundingClientRect().top - area.getBoundingClientRect().top,
      area.clientWidth - pane.offsetWidth, area.clientHeight - pane.offsetHeight],
    onmove: () => check(true),
    ondrop: (spot) => update((p) => { p.spot = spot; }),
  });
  check(false);

  const usual = document.title;
  document.addEventListener('visibilitychange', () => {
    const hidden = document.visibilityState === 'hidden';
    document.title = hidden && progress().linkAt ? AWAY_TITLE : usual;
    if (hidden) return;
    drawLate();
    checkRead();
  });
  drawLate();
  checkRead();
  window.addEventListener('scroll', checkRead, { passive: true });
  window.addEventListener('resize', () => check(false));
}

// 4章の画面
import { h, params } from './core/dom.js';
import { draggable } from './core/drag.js';
import { firstTime, shake } from './core/effects.js';
import { denied, genericPage, rows } from './core/generic.js';
import { url } from './core/links.js';
import { boot, lang, render } from './core/shell.js';
import { countAddress, has, mark, progress } from './core/state.js';
import { normalize, normalizeNumber } from './core/text.js';
import { watch } from './core/trail.js';
import { CARD, GUIDE, LAST_CODE, OLD_RECORD, RECORD_ITEMS } from './data/record.js';
import { STUDENTS } from './data/roster.js';
import { finalRecord, pastRecord } from './ending.js';

const OWN = 'record.html?id=07-118';
const lines = (list) => list.map((line) => h('p', {}, line));

/* 学生名簿 */

let trail;

function members() {
  if (lang === 'en' || !has('message')) return genericPage('meibo');
  render({ title: '学生名簿', crumbs: [['学生生活', url('life')]], body: [
    h('h1', {}, '学生名簿'),
    h('table', { class: 'roster' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, '学籍番号'), h('th', { scope: 'col' }, '氏名'))),
      h('tbody', {}, STUDENTS.map(([no, name]) => h('tr', no === '26-06-118' && { class: 'own', oncontextmenu: openMenu, onclick: (e) => has('fix') && openMenu(e) },
        h('td', {}, no), h('td', {}, name))))),
  ] });
  // 表示に直した後は、普通に押しても開ける
  const ready = () => document.querySelector('.roster .own').classList.toggle('open', has('fix'));
  ready();
  window.addEventListener('record-items', ready);
  if (!has('observe')) trail = watch('members');
  return undefined;
}

function openMenu(e) {
  e.preventDefault();
  document.querySelector('.menu')?.remove();
  const item = (name, onclick) => h('button', { type: 'button', role: 'menuitem', onclick }, name);
  const menu = h('div', { class: 'menu', role: 'menu' },
    item('詳細を表示'),
    has('fix') && item('観察する', () => {
      mark('observe');
      trail?.keep();
      location.href = OWN;
    }));
  document.body.append(menu);
  menu.style.left = `${Math.min(e.clientX, window.innerWidth - menu.offsetWidth)}px`;
  menu.style.top = `${Math.min(e.clientY, window.innerHeight - menu.offsetHeight)}px`;
  const gone = new AbortController();
  const close = () => { menu.remove(); gone.abort(); };
  const { signal } = gone;
  menu.addEventListener('click', close, { signal });
  window.addEventListener('pointerdown', (p) => { if (!menu.contains(p.target)) close(); }, { signal });
  window.addEventListener('wheel', close, { signal });
  window.addEventListener('blur', close, { signal });
  window.addEventListener('keydown', (k) => { if (k.key === 'Escape') close(); }, { signal });
}

/* 観察記録 */

const page = (id, body, crumbs = [['学生名簿', url('meibo')]]) => render({ title: `観察記録　${id}`, crumbs,
  body: [h('h1', {}, `観察記録　${id}`), body] });

function record() {
  countAddress();
  const id = normalizeNumber(params.get('id'));
  if (lang !== 'en' && progress().term !== 7 && has('timetable') && id === '07-118') {
    return page(id, pastRecord(), [['時間割', url('jikanwari')], ['受講者名簿', 'roster.html?subject=kansatsu']]);
  }
  if (lang === 'en' || !has('observe')) return denied();
  if (id === '07-118') return ownRecord();
  if (id === '06-118' && has('cover')) return oldRecord();
  if (id === '08-118') return page(id, h('div', { class: 'blank' }, h('p', {}, '準備中'), h('p', {}, '作成予定：12月26日')));
  return denied();
}

function ownRecord() {
  if (has('record6')) return page('07-118', finalRecord());
  const area = h('div', { class: 'guide' }, grid(GUIDE.lines.map((line) => [...line])));
  page('07-118', [
    rows([['対象', '日向 律'], ['状態', '観察中'], ['行動記録', '現在も記録しています。']]),
    h('h2', { class: 'subhead' }, GUIDE.title), h('p', {}, GUIDE.note), area,
  ]);
  if (has('daishi')) addCard(area);
  return undefined;
}

const grid = (cells) => h('div', { class: 'grid' }, cells.flat().map((c) => h('span', {}, c)));

const CELL = 36;

function addCard(area) {
  const { holes, title } = CARD;
  const body = grid(GUIDE.lines.map((line) => [...line].map(() => '')));
  holes.forEach(([row, col]) => body.children[row * 10 + col].classList.add('hole'));
  const card = h('div', { class: 'card-sheet' }, h('div', { class: 'bar' }, title), body);
  area.append(card);
  const main = document.querySelector('main');
  draggable(card, {
    spot: has('cover') ? [0, 0] : [CELL * 5, CELL * 7 + 12],
    limits: () => [-CELL * 2, -CELL * 2, main.clientWidth - card.offsetWidth - CELL * 4, area.clientHeight - body.offsetHeight - CELL],
    // 放したときに、いちばん近いマスへ合わせる
    ondrop: ([x, y]) => {
      const fit = [Math.round(x / CELL) * CELL, Math.round(y / CELL) * CELL];
      if (fit[0] === 0 && fit[1] === 0) mark('cover');
      return fit;
    },
  });
}

function oldRecord() {
  const last = h('div');
  const showLast = () => last.replaceChildren(...lines(OLD_RECORD.last), h('a', { class: 'button', href: OWN }, OLD_RECORD.next));
  if (has('record6')) showLast();
  else last.append(lastForm(showLast));
  const content = { action: lines(OLD_RECORD.action), note: lines(OLD_RECORD.note), last };
  const draw = () => {
    const { shown } = progress();
    page('06-118', rows([['対象', '日向 律'], ['状態', '観察終了'],
      ...RECORD_ITEMS.filter(([key]) => shown.includes(key)).map(([key, name]) => [name, content[key]])]));
  };
  draw();
  window.addEventListener('record-items', draw);
  if (firstTime('shake-old')) shake(600);
}

function lastForm(done) {
  const input = h('input', { type: 'text', 'aria-label': '閲覧コード', autocomplete: 'off' });
  const error = h('p', { class: 'error', role: 'alert' });
  input.addEventListener('input', () => { error.textContent = ''; });
  return h('form', { onsubmit: (e) => {
    e.preventDefault();
    if (normalize(input.value).toUpperCase() !== LAST_CODE) {
      error.textContent = '閲覧コードが正しくありません。';
      return;
    }
    mark('record6');
    done();
  } }, h('p', {}, 'この記録の閲覧には閲覧コードが必要です。'), h('div', { class: 'entry' }, input, h('button', {}, '送信')), error);
}

boot({ meibo: members, record });

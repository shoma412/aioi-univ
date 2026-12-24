// 学生生活のページから開ける、ログイン後の画面
import { h } from './core/dom.js';
import { notFound, rows } from './core/generic.js';
import { term } from './core/lap.js';
import { url } from './core/links.js';
import { boot, lang, render } from './core/shell.js';
import { shows } from './core/state.js';
import { CARD_FORM, MEALS } from './data/campus.js';

const crumbs = [['学生生活', url('life')]];
const forStudents = (page) => () => (lang === 'en' || !shows('login') ? notFound() : page());

function meals() {
  const title = '学生食堂の利用履歴';
  render({ title, crumbs, body: [
    h('h1', {}, title),
    h('table', { class: 'roster' },
      h('thead', {}, h('tr', {}, ['日付', '学籍番号', 'メニュー'].map((name) => h('th', { scope: 'col' }, name)))),
      h('tbody', {}, MEALS.map((row) => h('tr', {}, row.map((cell) => h('td', {}, cell)))))),
  ] });
}

function reissue() {
  render({ title: CARD_FORM.title, crumbs, body: [
    h('h1', { class: 'screen' }, CARD_FORM.title),
    h('p', { class: 'screen' }, CARD_FORM.lead),
    h('div', { class: 'application' },
      h('h2', {}, CARD_FORM.heading),
      h('div', { class: 'fields' },
        rows([['氏名', '日向 律'], ['学籍番号', term().id]]),
        h('div', { class: 'face' }, h('div', {}, '顔写真'), h('div', { class: 'frame' }, h('span', {}, CARD_FORM.photo))))),
  ] });
}

boot({ meals: forStudents(meals), reissue: forStudents(reissue) });

// 2章の画面
import { h, params } from './core/dom.js';
import { firstTime, seenBefore, shake } from './core/effects.js';
import { finish } from './core/end.js';
import { genericPage, notFound, rows } from './core/generic.js';
import { mySubjects } from './core/lap.js';
import { url } from './core/links.js';
import { askRestart, boot, greetOnce, lang, render } from './core/shell.js';
import { countAddress, has, isOpen, isReload, mark, progress } from './core/state.js';
import { STUDENTS } from './data/roster.js';
import { SUBJECTS } from './data/subjects.js';

const term = () => (params.get('term') ?? '').normalize('NFKC').trim().toLowerCase();

function timetable() {
  if (lang === 'en' || !has('login')) return genericPage('jikanwari');
  if (params.has('term') && term() !== 'kouki') return notFound();
  mark('timetable');
  const days = ['月', '火', '水', '木', '金'];
  const cell = (day, slot) => {
    const s = mySubjects().find((x) => x.day === day && x.slot === slot);
    return h('td', {}, s && h('a', { href: s.href ?? `subject.html?code=${s.code}` }, s.name));
  };
  return render({ title: '時間割', crumbs: [['学生生活', url('life')]], body: [
    h('h1', {}, '時間割（後期）'),
    h('table', { class: 'timetable' },
      h('thead', {}, h('tr', {}, h('th'), days.map((d) => h('th', { scope: 'col' }, d)))),
      h('tbody', {}, [1, 2, 3, 4, 5].map((n) => h('tr', {}, h('th', { scope: 'row' }, String(n)), days.map((d) => cell(d, n)))))),
  ] });
}

function subject() {
  if (lang === 'en') return genericPage('jikanwari');
  if (!has('login')) return notFound();
  countAddress();
  const crumbs = [['時間割', url('jikanwari')]];
  const s = SUBJECTS.find((x) => x.code && x.code === params.get('code'));
  if (s) {
    return render({ title: s.name, crumbs, body: [
      h('h1', {}, s.name),
      rows([['担当', s.teacher], ['曜日・時限', `${s.day}曜${s.slot}限`], ['教室', s.room], ['授業の概要', s.about]]),
    ] });
  }
  const later = progress().term === 8;
  if (term() === 'zenki' || (later && term() === 'kouki')) {
    mark('timetable');
    render({ title: '観察実習', crumbs, body: [
      h('h1', {}, '観察実習'), h('p', {}, 'この科目の詳細は準備中です。')] });
    if (later) finish(askRestart);
    return undefined;
  }
  if (term() === 'kouki' && isOpen('roster')) {
    render({ title: '観察実習', crumbs, body: [
      h('h1', {}, '観察実習（後期）'),
      rows([['担当', '藤崎 修一'], ['曜日・時限', '木曜4限'], ['教室', '記載なし']]),
      h('div', { class: 'links' }, h('a', { href: 'roster.html?subject=kansatsu' }, '受講者名簿を見る →')),
    ] });
    if (firstTime('greet')) greetOnce();
    return undefined;
  }
  return notFound();
}

function roster() {
  if (lang === 'en') return genericPage('meibo');
  if (!isOpen('roster') || params.get('subject') !== 'kansatsu') return notFound();
  const list = [...STUDENTS];
  // 一度きりの表示
  if (has('log')) {
    const first = firstTime('row');
    if (!first && isReload()) firstTime('row-gone');
    if (first || !seenBefore('row-gone')) list.splice(14, 0, ['26-　　-118', '日向 律']);
    if (first) shake(150);
  }
  mark('roster');
  return render({ title: '受講者名簿', crumbs: [['時間割', url('jikanwari')], ['観察実習', 'subject.html?term=kouki']], body: [
    h('h1', {}, '受講者名簿：観察実習'),
    h('table', { class: 'roster' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, '学籍番号'), h('th', { scope: 'col' }, '氏名'))),
      h('tbody', {}, list.map(([no, name]) => h('tr', {}, h('td', {}, no), h('td', {}, name))))),
  ] });
}

boot({ jikanwari: timetable, subject, roster });

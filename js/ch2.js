// 2章の画面
import { h, params } from './core/dom.js';
import { firstTime, seenBefore, shake } from './core/effects.js';
import { genericPage, notFound, rows } from './core/generic.js';
import { mySubjects, students } from './core/lap.js';
import { url } from './core/links.js';
import { boot, greetOnce, lang, render } from './core/shell.js';
import { countAddress, has, isOpen, isReload, mark, progress, skipTo } from './core/state.js';
import { SUBJECTS } from './data/subjects.js';

const term = () => (params.get('term') ?? '').normalize('NFKC').trim().toLowerCase();

const isLater = () => progress().term !== 7;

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
  if (isLater() && ['zenki', 'kouki'].includes(term())) {
    mark('timetable');
    return location.replace('roster.html?subject=kansatsu');
  }
  if (term() === 'zenki') {
    mark('timetable');
    return render({ title: '観察実習', crumbs, body: [
      h('h1', {}, '観察実習'), h('p', {}, 'この科目の詳細は準備中です。')] });
  }
  if (term() === 'kouki') skipTo('roster');
  if (term() === 'kouki' && isOpen('roster')) {
    const slots = mySubjects().filter((x) => x.name === '観察実習').map((x) => `${x.slot}限`).join('・');
    render({ title: '観察実習', crumbs, body: [
      h('h1', {}, '観察実習（後期）'),
      rows([['担当', '藤崎 修一'], ['曜日・時限', `木曜${slots}`], ['教室', '記載なし']]),
      h('div', { class: 'links' }, h('a', { href: 'roster.html?subject=kansatsu' }, '受講者名簿を見る →')),
    ] });
    if (firstTime('greet')) greetOnce();
    return undefined;
  }
  return notFound();
}

function roster() {
  if (lang === 'en') return genericPage('meibo');
  const later = isLater();
  if (has('login') && params.get('subject') === 'kansatsu') skipTo('roster');
  if (!(later ? has('timetable') : isOpen('roster')) || params.get('subject') !== 'kansatsu') return notFound();
  const list = students();
  // 一度きりの表示
  if (has('log')) {
    const first = firstTime('row');
    if (!first && isReload()) firstTime('row-gone');
    if (first || !seenBefore('row-gone')) list.splice(14, 0, ['26-　　-118', '日向 律']);
    if (first) shake(150);
  }
  mark('roster');
  const crumbs = [['時間割', url('jikanwari')], !later && ['観察実習', 'subject.html?term=kouki']].filter(Boolean);
  // 後の学期だけ開ける行
  const cell = (no, name) => (later && no === '26-07-118' ? h('a', { href: 'record.html?id=07-118' }, name) : name);
  return render({ title: '受講者名簿', crumbs, body: [
    h('h1', {}, '受講者名簿：観察実習'),
    h('table', { class: 'roster' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, '学籍番号'), h('th', { scope: 'col' }, '氏名'))),
      h('tbody', {}, list.map(([no, name]) => h('tr', {}, h('td', {}, no), h('td', {}, cell(no, name)))))),
  ] });
}

boot({ jikanwari: timetable, subject, roster });

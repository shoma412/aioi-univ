// 2章の画面
import { h, params } from './core/dom.js';
import { genericPage, notFound, rows } from './core/generic.js';
import { url } from './core/links.js';
import { boot, lang, render } from './core/shell.js';
import { has, mark } from './core/state.js';
import { SUBJECTS } from './data/subjects.js';

const term = () => (params.get('term') ?? '').normalize('NFKC').trim().toLowerCase();

function timetable() {
  if (lang === 'en' || !has('login')) return genericPage('jikanwari');
  if (params.has('term') && term() !== 'kouki') return notFound();
  mark('timetable');
  const days = ['月', '火', '水', '木', '金'];
  const cell = (day, slot) => {
    const s = SUBJECTS.find((x) => x.day === day && x.slot === slot);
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
  const crumbs = [['時間割', url('jikanwari')]];
  const s = SUBJECTS.find((x) => x.code && x.code === params.get('code'));
  if (s) {
    return render({ title: s.name, crumbs, body: [
      h('h1', {}, s.name),
      rows([['担当', s.teacher], ['曜日・時限', `${s.day}曜${s.slot}限`], ['教室', s.room], ['授業の概要', s.about]]),
    ] });
  }
  if (term() === 'zenki') {
    return render({ title: '観察実習', crumbs, body: [
      h('h1', {}, '観察実習'), h('p', {}, 'この科目の詳細は準備中です。')] });
  }
  return notFound();
}

boot({ jikanwari: timetable, subject });

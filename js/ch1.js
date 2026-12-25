// 1章の画面
import { h, params } from './core/dom.js';
import { genericPage, rows } from './core/generic.js';
import { mySubjects, pending, term } from './core/lap.js';
import { url } from './core/links.js';
import { newsFoot } from './core/newslist.js';
import { boot, lang, render } from './core/shell.js';
import { has, isOpen, mark, progress, skipTo } from './core/state.js';
import { normalizeNumber } from './core/text.js';
import { watch } from './core/trail.js';

const COURSE = '共生科学部 社会共生学科';

function login() {
  if (has('login')) return registered();
  const input = h('input', { type: 'text', id: 'student-id', placeholder: '00-00-000', autocomplete: 'off' });
  const error = h('p', { class: 'error', role: 'alert' });
  let trail;
  const send = (e) => {
    e.preventDefault();
    const right = normalizeNumber(input.value) === term().id;
    if (right) skipTo('login');
    if (right && isOpen('login')) {
      mark('login');
      trail.keep();
      registered();
      window.scrollTo(0, 0);
    } else {
      error.textContent = '該当する記録は見つかりません。';
    }
  };
  input.addEventListener('input', () => { error.textContent = ''; });
  render({ title: '履修登録の確認', crumbs: [['学生生活', url('life')]], body: [
    h('h1', {}, '履修登録の確認'),
    h('p', { class: 'notice' }, `【重要】後期履修登録の確認期限は${term().limit}です。期限までに学籍番号を入力して確認してください。`),
    h('form', { class: 'panel', onsubmit: send },
      h('label', { for: 'student-id' }, '学籍番号'),
      h('p', {}, '学籍番号は「年度-学科番号-個人番号」の形式で入力してください。'),
      h('div', { class: 'entry' }, input, h('button', {}, '確認する')),
      error),
  ] });
  trail = watch('login');
  return undefined;
}

function registered() {
  const order = '月火水木金';
  const list = [...mySubjects()].sort((a, b) => order.indexOf(a.day) - order.indexOf(b.day) || a.slot - b.slot);
  const [first] = pending();
  return render({ title: '履修登録内容', crumbs: [['学生生活', url('life')]], body: [
    h('h1', {}, '履修登録内容'),
    h('p', {}, `日向 律　${term().id}　${COURSE}`),
    progress().term === 7 && h('p', {}, '詳細を準備中の科目：',
      h('a', { href: first.href }, `${first.name}（${pending().map((s) => `${s.day}${s.slot}`).join('・')}）`)),
    rows(list.map((s) => [`${s.day}${s.slot}`, h('a', { href: s.href ?? `subject.html?code=${s.code}` }, s.name)])),
    h('p', { class: 'notice' }, `確認期限：${term().limitDay}`),
  ] });
}

function history() {
  mark('history');
  return render({ title: '沿革', crumbs: [['大学案内', url('about')]], body: [
    h('h1', {}, '沿革'),
    h('div', { class: 'pair' },
      h('img', { src: 'img/history.jpg', alt: '創立当時の校舎' }),
      h('img', { src: 'img/anniversary.jpg', alt: '創立50周年記念誌' })),
    rows([['1976年', '藍生大学 創立'], ['1998年', '大学院 総合研究科を設置'], ['2012年', '共生科学部を設置']]),
    newsFoot(params.get('news')),
  ] });
}

function faculty() {
  mark('faculty');
  return render({ title: '学部・学科一覧', crumbs: [['学部・大学院']], body: [
    h('h1', {}, '学部・学科一覧'),
    h('p', {}, '学科番号は、学籍番号などの学内手続きで使用します。'),
    rows([
      ['学科番号 05', '共生科学部 人間社会学科'],
      ['学科番号 06', '情報科学部 情報科学科'],
      [`学科番号 ${term().department}`, COURSE],
    ]),
    h('div', { class: 'links' }, [['kyosei', '共生科学部'], ['joho', '情報科学部'], ['graduate', '大学院 総合研究科']]
      .map(([key, name]) => h('a', { href: url(key) }, `${name} →`))),
    newsFoot(params.get('news')),
  ] });
}

function notice() {
  mark('notice');
  return render({ title: '合格通知（再閲覧）', crumbs: [['教務']], body: [
    h('h1', {}, '合格通知（再閲覧）'),
    h('div', { class: 'letter' },
      h('h2', {}, '合格通知書'),
      h('p', {}, '日向 律 様　受験番号 118'),
      h('p', {}, COURSE),
      h('p', {}, '本学創立50周年の節目に、あなたをお迎えできることを嬉しく思います。'),
      h('p', {}, '今年こそ、良い一年になりますように。')),
    newsFoot(params.get('news')),
  ] });
}

const pages = { rishu: login, history, faculty, notice };

// 英語版では、同じ題名の案内だけを出す
boot(lang === 'en'
  ? Object.fromEntries(Object.keys(pages).map((key) => [key, () => genericPage(key)]))
  : pages);

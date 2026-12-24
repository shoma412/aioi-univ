// 3章の画面
import { h } from './core/dom.js';
import { firstTime, seenBefore, shake } from './core/effects.js';
import { denied, genericPage } from './core/generic.js';
import { url } from './core/links.js';
import { boot, greetOnce, lang, render } from './core/shell.js';
import { has, isOpen, mark } from './core/state.js';
import { normalize } from './core/text.js';
import { CODES, DOCUMENT, LAB } from './data/lab.js';

const LABS = [
  ['lab_chiiki', '地域共生研究室'],
  ['lab_comm', 'コミュニケーション研究室'],
  ['lab_seikatsu', '生活環境研究室'],
];

function heading(ja, english) {
  return h('div', { class: 'heading' }, h('h2', {}, ja), h('span', {}, english));
}

function kyosei() {
  if (lang === 'en') return genericPage('kyosei');
  const feature = (name, text) => h('div', {}, h('strong', {}, name), h('p', {}, text));
  const last = isOpen('lablink') && h('a', { class: 'last', href: 'lab.html', tabindex: '-1' }, LAB.name);
  render({ title: '共生科学部', crumbs: [['学部・大学院', url('faculty')]], body: [
    h('h1', {}, '共生科学部'),
    h('img', { class: 'wide', src: 'img/kyosei.jpg', alt: '共生科学部の授業風景' }),
    h('p', { class: 'lead' }, '多様な存在がともに暮らす社会を考える。'),
    h('p', {}, '共生科学部は、立場や背景の異なる者どうしが、対話を通して理解を深める方法を学ぶ学部です。少人数の演習と、実際の現場での観察実習を重視しています。'),
    heading('学びの特色', 'FEATURES'),
    h('div', { class: 'features' },
      feature('対話演習', '少人数で話し合い、相手の考えを言葉にします。'),
      feature('観察実習', '日々の記録から、行動の変化を読み取ります。'),
      feature('共生支援', '支え合う仕組みを、地域と一緒に考えます。')),
    heading('研究室', 'LABORATORY'),
    h('ul', { class: 'labs' }, LABS.map(([key, name]) => h('li', {}, h('a', { href: url(key) }, name))),
      last && h('li', {}, last)),
  ] });
  if (!last) return;
  const found = () => {
    const picked = getSelection();
    if (!picked.isCollapsed && picked.containsNode(last, true)) mark('lablink');
  };
  document.addEventListener('selectionchange', found);
  last.addEventListener('click', () => mark('lablink'));
  last.addEventListener('auxclick', () => mark('lablink'));
}

// コードの入力欄。正しければ done を呼ぶ
function codeForm({ lead, hint, wrong, code, done }) {
  const input = h('input', { type: 'text', placeholder: hint, 'aria-label': hint, autocomplete: 'off' });
  const error = h('p', { class: 'error', role: 'alert' });
  input.addEventListener('input', () => { error.textContent = ''; });
  return h('form', { class: 'panel', onsubmit: (e) => {
    e.preventDefault();
    if (normalize(input.value) === code) done(input);
    else error.textContent = wrong;
  } }, h('p', {}, lead), h('div', { class: 'entry' }, input, h('button', {}, '送信')), error);
}

function lab() {
  if (lang === 'en' || !has('lablink')) return denied();
  const other = h('img', { class: 'other', src: 'img/prof_b.jpg', alt: '' });
  render({ title: LAB.name, crumbs: [['学部・大学院', url('faculty')], ['共生科学部', url('kyosei')]], body: [
    h('h1', {}, LAB.name),
    h('div', { class: 'greeting' },
      h('div', { class: 'portrait' }, h('img', { src: 'img/prof_a.jpg', alt: LAB.professor }), other),
      h('div', {}, h('h2', {}, `${LAB.professor}からのメッセージ`), h('p', {}, LAB.message))),
    heading('研究概要', 'OVERVIEW'),
    h('figure', { class: 'diagram' },
      h('div', { class: 'steps' }, LAB.steps.map((s, i) => [i > 0 && h('span', {}, '→'), h('div', {}, s)])),
      h('figcaption', {}, LAB.caption),
      h('div', { class: 'fine' }, h('span', { 'data-text': LAB.fine }))),
    h('img', { class: 'scene', src: 'img/lab.jpg', alt: '研究室の様子' }),
    heading('公開資料', 'DOCUMENTS'),
    codeForm({ ...LAB.form, code: CODES.document, done: () => {
      mark('doc');
      location.href = 'document.html';
    } }),
  ] });
  glance(other);
  return undefined;
}

// 写真の顔の部分が、画面の中に入っているか
function faceInView(photo) {
  const { left, top, width, height } = photo.getBoundingClientRect();
  return left + width * 0.38 >= 0 && left + width * 0.58 <= window.innerWidth
    && top + height * 0.1 >= 0 && top + height * 0.47 <= window.innerHeight;
}

// 見えている時間だけを数え、数秒たったら一度だけ写真を切り替える
function glance(photo) {
  if (seenBefore('glance')) return;
  const [step, wait, length] = [100, 3000, 1200];
  let shown = 0;
  const timer = setInterval(() => {
    if (document.visibilityState !== 'visible' || !photo.complete || !faceInView(photo)) return;
    shown += step;
    if (shown < wait) return;
    clearInterval(timer);
    if (!firstTime('glance')) return;
    photo.parentElement.classList.add('on');
    setTimeout(() => photo.parentElement.classList.remove('on'), length);
  }, step);
}

function publicDocument() {
  if (lang === 'en' || !has('doc')) return denied();
  const section = ([no, name, text]) => h('p', {}, h('strong', {}, `${no}. ${name}`), `　${text}`);
  const sheet = (list, n) => h('div', { class: `sheet sheet-${n}` },
    n === 1 && [h('div', { class: 'no' }, DOCUMENT.no), h('h1', {}, DOCUMENT.title)],
    list.map(section), h('div', { class: 'page' }, `${n} / ${DOCUMENT.pages.length}`));
  const viewers = h('p', { class: 'viewers' }, `閲覧者数：${seenBefore('viewers') ? 2 : 0}`);
  const note = h('div', { class: 'reply', role: 'status' });
  const showNote = () => note.replaceChildren(...DOCUMENT.reply.map((line) => h('p', {}, line)));
  if (has('message')) showNote();
  render({ title: DOCUMENT.title, crumbs: [[LAB.name, 'lab.html']], body: [
    h('div', { class: 'document' }, DOCUMENT.pages.map((list, i) => sheet(list, i + 1))),
    viewers,
    codeForm({ ...DOCUMENT.form, code: CODES.contact, done: (input) => {
      if (has('message')) return;
      mark('message');
      showNote();
      greetOnce();
      shake(250);
      setTimeout(() => { input.value = 'ただいま'; }, 1800);
    } }),
    note,
  ] });
  if (firstTime('viewers')) setTimeout(() => { viewers.textContent = '閲覧者数：2'; }, 1500);
  // 表示の切り替えは CSS で行う。ここでは一度きりの記録だけを残す
  window.addEventListener('beforeprint', () => firstTime('print'));
  return undefined;
}

boot({ kyosei, lab, document: publicDocument });

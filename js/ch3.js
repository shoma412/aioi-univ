// 3章の画面
import { h } from './core/dom.js';
import { genericPage } from './core/generic.js';
import { url } from './core/links.js';
import { boot, lang, render } from './core/shell.js';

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
  return render({ title: '共生科学部', crumbs: [['学部・大学院', url('faculty')]], body: [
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
    h('ul', { class: 'labs' }, LABS.map(([key, name]) => h('li', {}, h('a', { href: url(key) }, name)))),
  ] });
}

boot({ kyosei });

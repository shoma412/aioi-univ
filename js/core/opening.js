// 始まりの画面。閉じると run を呼ぶ
import { OPENING } from '../data/goal.js';
import { h } from './dom.js';
import { firstTime } from './effects.js';

export function opening(run) {
  const begin = () => {
    firstTime('opening');
    run();
  };
  document.getElementById('app').replaceChildren(h('main', { class: 'opening' }, h('div', {},
    OPENING.lines.map((line) => h('p', {}, line)),
    h('p', { class: 'aim' }, h('strong', {}, OPENING.aim[0]), OPENING.aim[1]),
    h('button', { type: 'button', class: 'button', onclick: begin }, OPENING.start),
    h('p', { class: 'note' }, OPENING.note))));
}

// しるしから開く小さな道具。本物の開発者ツールとは関係ない
import { RECORD_ITEMS } from '../data/record.js';
import { h } from './dom.js';
import { firstTime, shake } from './effects.js';
import { isOpen, mark, progress, update } from './state.js';

const TAPS = 3;
const FORGET = 3000;

export function watchEmblem(emblem) {
  let taps = 0;
  let timer;
  emblem.addEventListener('click', () => {
    if (!isOpen('devtool')) return;
    clearTimeout(timer);
    timer = setTimeout(() => { taps = 0; }, FORGET);
    taps += 1;
    if (taps < TAPS) return;
    taps = 0;
    openTool();
  });
}

function openTool() {
  mark('devtool');
  document.querySelector('.devtool')?.remove();
  const rows = h('div');
  const draw = () => {
    const { shown } = progress();
    rows.replaceChildren(...RECORD_ITEMS.map(([id, name]) => {
      const on = shown.includes(id);
      return h('div', { class: 'row' }, h('span', {}, name),
        h('button', { type: 'button', 'aria-pressed': String(on), onclick: () => flip(id) }, on ? '表示' : '非表示 ▼'));
    }), ...(shown.length === RECORD_ITEMS.length ? [h('div', { class: 'to' }, '反映先：学生名簿')] : []));
  };
  const flip = (id) => {
    update((p) => { p.shown = p.shown.includes(id) ? p.shown.filter((x) => x !== id) : [...p.shown, id]; });
    draw();
    if (progress().shown.length === RECORD_ITEMS.length) {
      mark('fix');
      if (firstTime('shake-fix')) shake(400);
    }
    window.dispatchEvent(new Event('record-items'));
  };
  draw();
  const panel = h('section', { class: 'devtool', 'aria-label': '開発者ツール' },
    h('div', { class: 'bar' }, h('strong', {}, '開発者ツール'),
      h('button', { type: 'button', 'aria-label': '閉じる', onclick: () => panel.remove() }, '✕')),
    h('div', { class: 'text' }, h('div', {}, 'record_06 の表示設定'), rows));
  document.body.append(panel);
}

// 最後の記録と、選んだ後の掲示板
import { post } from './board.js';
import { h } from './core/dom.js';
import { finish, sleep, stop } from './core/end.js';
import { newProgress, STEP_IDS } from './core/flow.js';
import { rows } from './core/generic.js';
import { askRestart } from './core/shell.js';
import { memory, progress, update, updateMemory } from './core/state.js';
import { clock } from './core/time.js';
import { replay } from './core/trail.js';
import { CLOSED, PAST, QUESTION, REMARK, SHARE, TRAIL, WORD } from './data/ending.js';
import { LEFT_NOTE } from './data/term.js';

// 実際に数えた値だけを並べる。0回のものは出さない
export function actions(p) {
  const [hour, minute] = (p.linkAt ?? '').split(':').map(Number);
  return [
    p.count.board > 0 && `掲示板を${p.count.board}回開いた。`,
    p.linkAt && `掲示板のリンクを新しいタブで開いた。（${hour}時${minute}分）`,
    p.count.address > 0 && `アドレスを${p.count.address}回書き換えた。`,
    p.once.includes('print') && '資料の印刷を確認した。',
    p.flags.includes('roster') && '名簿の同じ名前を確認した。',
    p.flags.includes('record6') && '一つ前の対象の記録を、最後まで読んだ。',
  ].filter(Boolean);
}

const toSeconds = (ms) => Math.floor(ms / 1000);

export function finalRecord() {
  const p = progress();
  const time = clock(toSeconds(p.active));
  const button = (name, onclick) => h('button', { type: 'button', class: 'button', onclick }, name);
  const go = (href) => { location.href = href; };
  const shared = h('div', { class: 'shared', role: 'status' });
  const share = async () => {
    const text = SHARE.text(time, p.read.length, new URL('./', location.href).href);
    const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
    shared.replaceChildren(h('p', {}, ok ? SHARE.done : SHARE.failed), h('pre', {}, text));
  };
  const moves = replay();
  return [
    rows([['対象', '日向 律'], ['行動記録', actions(p).map((line) => h('p', {}, line))],
      ...(moves ? [[TRAIL.title, moves]] : []), ['経過時間', time], ['他者の助言を参照', `${p.read.length}回`], ['備考', REMARK]]),
    button('この記録を共有する', share), shared,
    h('div', { class: 'question' }, QUESTION.map((line) => h('p', {}, line)),
      h('div', { class: 'choices' },
        button('確定する', () => { update((x) => { x.ending = 'done'; }); sleep(actions(p)); }),
        button('確定しない', () => { update((x) => { x.ending = 'stay'; x.posted = false; }); go('board.html'); }))),
  ];
}

// 後の学期の記録ページ。古い保存データで時間が分からなければ、時間は出さない
export function pastRecord() {
  const p = memory().last ?? { ...newProgress(), flags: STEP_IDS };
  const before = p.active > 0 && clock(toSeconds(p.active));
  const start = () => {
    const now = progress().active;
    finish(askRestart, before && { before, now: clock(toSeconds(now)), sooner: now < p.active });
  };
  return [
    rows([['対象', '日向 律'], ['状態', PAST.state], ['行動記録', actions(p).map((line) => h('p', {}, line))],
      ['経過時間', before || PAST.none], ['他者の助言を参照', `${p.read.length}回`],
      ['備考', PAST.remark], ['最後の記録', PAST.none]]),
    h('button', { type: 'button', class: 'button', onclick: start }, PAST.start),
  ];
}

// 前の周で残した一言
export function leftWord() {
  const { word } = memory();
  return word && [post({ who: '日向 律', date: LEFT_NOTE.date, text: word }), h('p', { class: 'left-note' }, LEFT_NOTE.after)];
}

// 確定しなかった後だけ、掲示板の一番上に出る欄
export function wordBox() {
  const box = h('div', { class: 'word' });
  const draw = () => {
    if (progress().posted) {
      box.replaceChildren(h('p', {}, CLOSED), post({ who: '日向 律', date: '12.24', text: memory().word }));
      return;
    }
    const input = h('input', { type: 'text', placeholder: WORD.hint, 'aria-label': WORD.hint, maxlength: String(WORD.max), autocomplete: 'off' });
    box.replaceChildren(h('p', {}, CLOSED), h('form', { class: 'entry', onsubmit: (e) => {
      e.preventDefault();
      const word = input.value.trim();
      if (!word) return;
      updateMemory((m) => { m.word = word; });
      update((p) => { p.posted = true; });
      stop(askRestart);
    } }, input, h('button', {}, WORD.send)));
  };
  draw();
  return box;
}

// 画面の一瞬の変化
import { progress, update } from './state.js';

export const seenBefore = (id) => progress().once.includes(id);

// 初めて呼ばれたときだけ true。最初から遊ぶと元に戻る
export function firstTime(id) {
  if (seenBefore(id)) return false;
  update((p) => { p.once.push(id); });
  return true;
}

// 文字と画像を横にずらす。点滅はさせない
export function shake(ms) {
  setTimeout(() => {
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), ms);
  }, 400);
}

// area が返す範囲が画面に入っている間だけ時間を数え、wait に達したら run を呼ぶ
export function afterShown(area, wait, run) {
  const step = 100;
  let shown = 0;
  const timer = setInterval(() => {
    const { left, top, right, bottom } = area();
    if (document.visibilityState !== 'visible' || left < 0 || top < 0
      || right > window.innerWidth || bottom > window.innerHeight) return;
    shown += step;
    if (shown < wait) return;
    clearInterval(timer);
    run();
  }, step);
}

// 1つの部品だけを小さく震わせる
export function tremble(el, ms) {
  el.classList.add('tremble');
  setTimeout(() => el.classList.remove('tremble'), ms);
}

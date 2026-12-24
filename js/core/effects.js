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

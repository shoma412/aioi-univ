// 掲示板に増える投稿の判定。画面に依存しない処理だけを置く
import { nextStep } from './flow.js';
import { HINTS } from '../data/hints.js';

export const HINT_AFTER = 4.5 * 60 * 1000;

// 経過時間を足し、必要なら投稿を1件増やす
export function tick(progress, ms) {
  if (progress.term !== 7) {
    progress.active += ms;
    return;
  }
  const next = nextStep(progress);
  if (next === null) return;
  progress.active += ms;
  progress.idle += ms;
  if (progress.idle < HINT_AFTER) return;
  const hint = HINTS.find((h) => h.before.includes(next));
  if (hint && !progress.hints.includes(hint.id)) progress.hints.push(hint.id);
}

export function postedHints(progress) {
  return HINTS.filter((h) => progress.hints.includes(h.id));
}

export function unreadCount(progress) {
  return progress.hints.filter((id) => !progress.read.includes(id)).length;
}

// 掲示板を開いたときに呼ぶ。read の件数が助言を参照した回数になる
export function readHints(progress) {
  progress.read = [...new Set([...progress.read, ...progress.hints])];
}

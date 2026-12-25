// 進まないときに増えるお知らせの判定。画面に依存しない処理だけを置く
import { nextStep } from './flow.js';
import { HINTS } from '../data/hints.js';

export const HINT_AFTER = 1.5 * 60 * 1000;

// 経過時間を足し、必要ならお知らせを増やす。1件目の後、同じ時間がたつと2件目が出る。
// すべての段階が終わった後は経過時間を止め、最後に選ぶまでの間だけ待ち時間を数える
export function tick(progress, ms) {
  if (progress.term !== 7) {
    progress.active += ms;
    return;
  }
  const next = nextStep(progress) ?? 'end';
  if (next !== 'end') progress.active += ms;
  else if (progress.ending) return;
  progress.idle += ms;
  for (const hint of HINTS) {
    const wait = hint.late ? HINT_AFTER * 2 : HINT_AFTER;
    if (hint.before.includes(next) && progress.idle >= wait && !progress.hints.includes(hint.id)) progress.hints.push(hint.id);
  }
}

// 増えたお知らせ。新しい順
export function postedHints(progress) {
  return HINTS.filter((h) => progress.hints.includes(h.id)).reverse();
}

export function unreadHints(progress) {
  return postedHints(progress).filter((h) => !progress.read.includes(h.id));
}

// お知らせを開いたときに呼ぶ。read の件数が助言を参照した回数になる
export function readHint(progress, id) {
  if (unreadHints(progress).some((h) => h.id === id)) progress.read.push(id);
}

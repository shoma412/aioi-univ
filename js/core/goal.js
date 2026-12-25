// 今の用件と、始まりの画面を出すかどうかの判定。画面に依存しない処理だけを置く
import { GOALS } from '../data/goal.js';
import { has } from './flow.js';

// 用件が替わっていくのは、最初の学期で、最後に選ぶまで
export const goalMoves = (progress) => progress.term === 7 && !progress.ending;

export function goalFor(progress) {
  if (!goalMoves(progress)) return GOALS[0];
  return GOALS.findLast((goal) => !goal.after || has(progress, goal.after));
}

// まだ何も進んでおらず、始まりの画面を閉じたこともない
export function isFresh(progress) {
  return goalMoves(progress) && !progress.flags.length && !progress.once.includes('opening');
}

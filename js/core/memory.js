// 周回の記憶。進み具合とは分けて保存する
import { cleanProgress } from './flow.js';

export const WORD_MAX = 40;

// last は、最後まで進んだ周の進み具合
export function cleanMemory(raw) {
  const ok = raw && typeof raw === 'object' && raw.v === 1;
  return {
    v: 1,
    laps: ok && Number.isInteger(raw.laps) && raw.laps > 0 ? raw.laps : 0,
    word: ok && typeof raw.word === 'string' ? raw.word.slice(0, WORD_MAX) : '',
    last: ok && raw.last ? cleanProgress(raw.last) : null,
  };
}

// 進行の読み書きと時間の計測
import * as flow from './flow.js';
import * as hints from './hints.js';
import { cleanMemory } from './memory.js';
import { read, write } from './store.js';

const KEY = 'progress';
const MEMORY = 'memory';

export function progress() {
  return flow.cleanProgress(read(KEY));
}

// 別のタブの変更を消さないように、必ず読み直してから書く
export function update(change) {
  const p = progress();
  const result = change(p);
  write(KEY, p);
  return result;
}

export const has = (id) => flow.has(progress(), id);
export const shows = (id) => flow.shows(progress(), id);
export const isOpen = (id) => flow.isOpen(progress(), id);
export const mark = (id) => update((p) => flow.mark(p, id));

// 前にも最後まで進んだことがあれば、前の段階を省く
export function skipTo(id) {
  if (memory().laps > 0 && !isOpen(id)) update((p) => flow.passTo(p, id));
}

const entry = () => performance.getEntriesByType('navigation')[0]?.type;

export const isReload = () => entry() === 'reload';

// アドレス欄から直接開いた回数を数える
export function countAddress() {
  if (entry() === 'navigate' && !document.referrer) update((p) => { p.count.address += 1; });
}

export function memory() {
  return cleanMemory(read(MEMORY));
}

export function updateMemory(change) {
  const m = memory();
  change(m);
  write(MEMORY, m);
}

export function hasSave() {
  const p = progress();
  return p.seen.length > 0 || p.term !== 7;
}

// 進み具合だけを消す。最後まで読んだ後なら、次の周として数え、その周の進み具合を残す
export function restart(term = 7) {
  const last = progress();
  if (flow.has(last, 'record6')) updateMemory((m) => { m.laps += 1; m.last = last; });
  write(KEY, { ...flow.newProgress(), term });
}

// 画面を見ている間だけ時間を進める
export function startClock(onTick) {
  let last = performance.now();
  const step = () => {
    const now = performance.now();
    const ms = Math.min(now - last, 5000);
    last = now;
    if (document.visibilityState !== 'visible') return;
    update((p) => hints.tick(p, ms));
    onTick();
  };
  setInterval(step, 1000);
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
}

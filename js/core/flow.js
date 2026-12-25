// 進行の順番。画面に依存しない処理だけを置く

const STEPS = [
  { id: 'history', needs: [] },
  { id: 'faculty', needs: [] },
  { id: 'notice', needs: [] },
  { id: 'login', needs: ['history', 'faculty', 'notice'] },
  { id: 'timetable', needs: ['login'] },
  { id: 'office', needs: ['timetable'] },
  { id: 'roster', needs: ['office'] },
  { id: 'window', needs: ['roster'] },
  { id: 'log', needs: ['window'] },
  { id: 'acro', needs: ['log'] },
  { id: 'lablink', needs: ['acro'] },
  { id: 'doc', needs: ['lablink'] },
  { id: 'message', needs: ['doc'] },
  { id: 'devtool', needs: ['message'] },
  { id: 'fix', needs: ['devtool'] },
  { id: 'observe', needs: ['fix'] },
  { id: 'daishi', needs: ['observe'] },
  { id: 'cover', needs: ['daishi'] },
  { id: 'record6', needs: ['cover'] },
];

export const STEP_IDS = STEPS.map((s) => s.id);

const byId = new Map(STEPS.map((s) => [s.id, s]));

// term は学期の番号、ending と posted は最後に選んだ後の状態、once は一度きりの表示、
// shown は表示に直した項目、opened は開いた新着のお知らせ、linkAt は掲示板のリンクを押した時刻、spot は小窓の位置、count は数えた回数
export function newProgress() {
  return { v: 1, term: 7, ending: null, posted: false, seen: [], flags: [], idle: 0, active: 0, hints: [], read: [],
    once: [], shown: [], opened: [], linkAt: null, spot: null, count: { board: 0, address: 0 } };
}

// 壊れた保存データを読んでも遊べるように、知っている形だけを取り出す
export function cleanProgress(raw) {
  const base = newProgress();
  if (!raw || typeof raw !== 'object' || raw.v !== base.v) return base;
  const steps = (list) => (Array.isArray(list) ? STEP_IDS.filter((id) => list.includes(id)) : []);
  const words = (list) => (Array.isArray(list) ? [...new Set(list.filter((x) => typeof x === 'string'))] : []);
  const time = (n) => (Number.isFinite(n) && n > 0 ? n : 0);
  const spot = Array.isArray(raw.spot) && raw.spot.length === 2 && raw.spot.every(Number.isFinite);
  return {
    ...base,
    term: raw.term === 8 ? 8 : 7,
    ending: ['stay', 'done'].includes(raw.ending) ? raw.ending : null,
    posted: raw.posted === true,
    seen: steps(raw.seen),
    flags: steps(raw.flags),
    idle: time(raw.idle),
    active: time(raw.active),
    hints: words(raw.hints),
    read: words(raw.read),
    once: words(raw.once),
    shown: words(raw.shown),
    opened: words(raw.opened),
    linkAt: /^\d\d:\d\d$/.test(raw.linkAt) ? raw.linkAt : null,
    spot: spot ? raw.spot : null,
    count: Object.fromEntries(Object.keys(base.count).map((k) => [k, Math.trunc(time(raw.count?.[k]))])),
  };
}

// 後の学期で進めるのは、ここまで
const LATER_STEPS = ['history', 'faculty', 'notice', 'login', 'timetable'];

export function has(progress, id) {
  return progress.flags.includes(id);
}

// 進み具合で増える文章を出してよいか。後の学期では増やさない
export function shows(progress, id) {
  return progress.term === 7 && has(progress, id);
}

// 文字の乱れの段階（0～2）。最後に選んだ後と、後の学期では乱さない
export function noiseLevel(progress) {
  if (progress.ending || !shows(progress, 'message')) return 0;
  return has(progress, 'cover') ? 2 : 1;
}

// 前の段階がすべて終わっているか
export function isOpen(progress, id) {
  if (progress.term !== 7) return LATER_STEPS.includes(id) && (id !== 'timetable' || has(progress, 'login'));
  return byId.get(id).needs.every((n) => has(progress, n));
}

// 見たことを覚え、前の段階がそろったものから順に有効にする。
// 新しく有効になったものがあれば true
export function mark(progress, id) {
  if (!byId.has(id)) throw new Error(`unknown step: ${id}`);
  if (progress.term !== 7 && !LATER_STEPS.includes(id)) return false;
  if (!progress.seen.includes(id)) progress.seen.push(id);
  let changed = false;
  for (const step of STEPS) {
    if (!has(progress, step.id) && progress.seen.includes(step.id) && isOpen(progress, step.id)) {
      progress.flags.push(step.id);
      changed = true;
    }
  }
  if (changed) progress.idle = 0;
  return changed;
}

// 指定した段階より前を、すべて終わらせる
export function passTo(progress, id) {
  if (progress.term !== 7) return;
  for (const step of STEP_IDS.slice(0, STEP_IDS.indexOf(id))) mark(progress, step);
}

export function nextStep(progress) {
  return STEP_IDS.find((id) => !has(progress, id)) ?? null;
}

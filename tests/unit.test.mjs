import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanProgress, has, isOpen, mark, newProgress, nextStep, passTo, STEP_IDS } from '../js/core/flow.js';
import { goalFor, goalMoves, isFresh } from '../js/core/goal.js';
import { HINT_AFTER, tick } from '../js/core/hints.js';
import { cleanMemory } from '../js/core/memory.js';
import { englishNewsFor, newsFor, openNews, searchUnlisted, unopenedNews } from '../js/core/newsfeed.js';
import { search } from '../js/core/search.js';
import { garbled, misread, normalize, normalizeNumber } from '../js/core/text.js';
import { LAST_POST, LOWER, POSTS, SUMMARY } from '../js/data/board.js';
import { GOALS } from '../js/data/goal.js';
import { HINTS } from '../js/data/hints.js';
import { MEALS } from '../js/data/campus.js';
import { ADDED, CATEGORIES, NEWS } from '../js/data/news.js';
import { EN, JA } from '../js/data/pages.js';
import { STUDENTS } from '../js/data/roster.js';
import { FILES } from '../js/data/site.js';

test('進行：順番どおりなら最後まで有効になる', () => {
  const p = newProgress();
  for (const id of STEP_IDS) {
    assert.equal(nextStep(p), id);
    assert.equal(isOpen(p, id), true);
    assert.equal(mark(p, id), true);
  }
  assert.equal(nextStep(p), null);
});

test('進行：先に見たものは、前の段階が終わったときに有効になる', () => {
  const p = newProgress();
  mark(p, 'office');
  assert.equal(has(p, 'office'), false);
  for (const id of ['notice', 'faculty', 'history', 'login']) mark(p, id);
  assert.equal(has(p, 'office'), false);
  mark(p, 'timetable');
  assert.equal(has(p, 'office'), true);
});

test('進行：同じものを2回見ても、待ち時間は戻らない', () => {
  const p = newProgress();
  mark(p, 'history');
  p.idle = 1000;
  assert.equal(mark(p, 'history'), false);
  assert.equal(p.idle, 1000);
  assert.equal(mark(p, 'faculty'), true);
  assert.equal(p.idle, 0);
});

test('進行：壊れた保存データは安全に読み直す', () => {
  for (const raw of [null, 1, 'x', [], {}, { v: 99, flags: ['login'] }]) assert.deepEqual(cleanProgress(raw), newProgress());
  const p = cleanProgress({ v: 1, flags: ['history', 'zzz'], seen: 3, idle: 'x', active: -5, hints: [1, 'a', 'a'],
    once: 2, linkAt: '<b>', spot: [1, 'x'], count: { board: -1, address: 'x', other: 3 } });
  assert.deepEqual(p, { ...newProgress(), flags: ['history'], hints: ['a'] });
});

test('入力：全角、空白、ハイフンに似た記号をそろえる', () => {
  assert.equal(normalize('　ＡＢＣ　'), 'ABC');
  for (const dash of ['-', '－', 'ー', '―', '‐', '‑', '–', '—', '−', 'ｰ', '─']) {
    assert.equal(normalizeNumber(` １２${dash}３４${dash}５ `), '12-34-5', dash);
  }
});

const before = (id) => ({ ...newProgress(), flags: STEP_IDS.slice(0, STEP_IDS.indexOf(id)) });

test('増えるお知らせ：1分30秒で1件目、さらに1分30秒で2件目が増え、開くと新着から消える', () => {
  assert.equal(HINT_AFTER, 90_000);
  const p = newProgress();
  tick(p, HINT_AFTER - 1);
  assert.deepEqual(p.hints, []);
  tick(p, 1);
  assert.deepEqual(p.hints, ['c1']);
  tick(p, HINT_AFTER - 1);
  assert.deepEqual(p.hints, ['c1']);
  tick(p, 1);
  tick(p, HINT_AFTER * 5);
  assert.deepEqual(p.hints, ['c1', 'c1-2']);
  assert.deepEqual(newsFor(p).slice(0, 3).map((n) => n.id), ['c1-2', 'c1', NEWS[0].id]);
  assert.deepEqual(unopenedNews(p).map((n) => n.id), ['c1-2', 'c1']);
  for (const id of ['c1', 'c1', 'c2', 'x']) openNews(p, id);
  assert.deepEqual([p.read, p.opened], [['c1'], []]);
  assert.deepEqual(unopenedNews(p).map((n) => n.id), ['c1-2']);
});

test('増えるお知らせ：どの段階にも、1件目と2件目がある', () => {
  for (const id of STEP_IDS) {
    const p = before(id);
    tick(p, HINT_AFTER);
    assert.equal(p.hints.length, 1, id);
    tick(p, HINT_AFTER);
    assert.equal(p.hints.length, 2, id);
    assert.deepEqual(p.hints.map((x) => HINTS.find((y) => y.id === x).before.includes(id)), [true, true], id);
  }
});

test('増えるお知らせ：先へ進むと、待ち時間は数え直す', () => {
  const p = before('window');
  tick(p, HINT_AFTER - 1);
  mark(p, 'window');
  tick(p, HINT_AFTER - 1);
  assert.deepEqual(p.hints, []);
  tick(p, 1);
  assert.deepEqual(p.hints, ['c2b']);
});

test('増えるお知らせ：すべて終わった後は、最後に選ぶまで増える', () => {
  const p = { ...newProgress(), flags: [...STEP_IDS] };
  tick(p, HINT_AFTER * 2);
  assert.deepEqual([p.hints, p.active], [['c5', 'c5-2'], 0]);
  const chosen = { ...newProgress(), flags: [...STEP_IDS], ending: 'stay' };
  tick(chosen, HINT_AFTER * 2);
  assert.deepEqual([chosen.hints, chosen.idle], [[], 0]);
});

test('増えるお知らせ：番号と題名は重ならず、分類と長さは普通のお知らせと同じ', () => {
  const all = [...HINTS, ...ADDED, ...NEWS];
  assert.equal(new Set(all.map((n) => String(n.id))).size, all.length);
  assert.equal(new Set(all.map((n) => n.title)).size, all.length);
  for (const n of HINTS) {
    assert.ok([...n.title].length <= 40, n.title);
    assert.ok(CATEGORIES.some(([ja]) => ja === n.cat), n.cat);
    assert.ok(n.body.length > 0 && n.date === '12.24', n.title);
  }
});

test('新着のお知らせ：増えたものだけを数え、開くと消える', () => {
  const ids = (p) => unopenedNews(p).map((n) => n.id);
  const at = (id, more) => ({ ...newProgress(), flags: STEP_IDS.slice(0, STEP_IDS.indexOf(id)), ...more });
  assert.deepEqual(ids(newProgress()), []);
  assert.deepEqual(ids(at('timetable')), [101]);
  // 点が付く前から遊んでいて、もう読んだもの
  assert.deepEqual(ids(at('roster')), []);
  const p = at('devtool');
  assert.deepEqual(ids(p), [104, 103, 102]);
  for (const id of ['103', '103', '95', '1130', 'x']) openNews(p, id);
  assert.deepEqual(p.opened, ['103']);
  assert.deepEqual(ids(p), [104, 102]);
  // 後の学期
  assert.deepEqual(ids({ ...newProgress(), term: 8 }), []);
  const later = { ...newProgress(), term: 8, flags: ['login'] };
  assert.deepEqual(ids(later), [105]);
  assert.equal(newsFor(later)[0].id, 105);
  assert.equal(newsFor(later).length, NEWS.length + 1);
});

test('進行：前の段階をまとめて終わらせる', () => {
  const p = newProgress();
  passTo(p, 'roster');
  assert.deepEqual(p.flags, STEP_IDS.slice(0, STEP_IDS.indexOf('roster')));
  const later = { ...newProgress(), term: 8 };
  passTo(later, 'roster');
  assert.deepEqual(later.flags, []);
});

test('経過時間：最後の段階の後は進まない', () => {
  const p = newProgress();
  tick(p, 1000);
  assert.equal(p.active, 1000);
  p.flags = [...STEP_IDS];
  tick(p, 1000);
  assert.equal(p.active, 1000);
});

test('進行：後の学期は時間割までで止まる', () => {
  const p = { ...newProgress(), term: 8 };
  assert.equal(isOpen(p, 'login'), true);
  assert.equal(isOpen(p, 'timetable'), false);
  for (const id of STEP_IDS) mark(p, id);
  assert.deepEqual(p.flags, ['history', 'faculty', 'notice', 'login', 'timetable']);
  tick(p, HINT_AFTER * 2);
  assert.deepEqual([p.hints.length, p.idle, p.active], [0, 0, HINT_AFTER * 2]);
  assert.equal(newsFor(p).length, NEWS.length + 1);
  assert.equal(englishNewsFor(p).filter((n, i) => n.en !== NEWS[i].en).length, 1);
  assert.deepEqual(englishNewsFor({ ...newProgress(), flags: [...STEP_IDS] }), NEWS);
});

test('文字の乱れ：掲載するすべての題名が、空にならず元と変わる', () => {
  for (const { title } of NEWS) {
    const text = garbled(title);
    assert.ok(text.length > title.length / 2 && text.length <= title.length && text !== title, title);
  }
});

// 表示が変わった文字を、もう一度元の文字コードとして読む
function restore(text) {
  const table = new Map();
  const decoder = new TextDecoder('shift_jis');
  for (let a = 0x81; a <= 0xfc; a += 1) {
    if (a >= 0xa1 && a <= 0xdf) table.set(decoder.decode(Uint8Array.of(a)), [a]);
    else for (let b = 0x40; b <= 0xfc; b += 1) {
      const c = decoder.decode(Uint8Array.of(a, b));
      if (c.length === 1 && c !== '\uFFFD' && !table.has(c)) table.set(c, [a, b]);
    }
  }
  return new TextDecoder().decode(Uint8Array.from([...text].flatMap((c) => table.get(c) ?? [c.charCodeAt(0)])));
}

test('掲示板：最後に加わる投稿は、文字を失わずに元へ戻せる', () => {
  const text = restore(LAST_POST.text);
  assert.match(text, /^[\p{Script=Han}\p{Script=Hiragana}]+$/u);
  assert.equal(misread(text), LAST_POST.text);
  const whole = POSTS.filter((x) => x.fades).map((x) => x.text.replace(/。$/, '')).filter((x) => restore(misread(x)) === x);
  assert.equal(whole.length, 1);
});

test('周回の記憶：壊れた保存データは安全に読み直す', () => {
  const base = { v: 1, laps: 0, word: '', last: null };
  for (const raw of [null, 3, {}, { v: 2, laps: 5 }, { v: 1, laps: -1, word: 9 }]) assert.deepEqual(cleanMemory(raw), base);
  assert.equal(cleanMemory({ v: 1, laps: 2, word: 'あ'.repeat(99) }).word.length, 40);
  assert.deepEqual(cleanMemory({ v: 1, last: 'x' }).last, newProgress());
  assert.equal(cleanMemory({ v: 1, last: { v: 1, active: 5000 } }).last.active, 5000);
});

test('検索：題名の一部で見つかり、全角と半角を区別しない', () => {
  const items = [{ title: '図書館' }, { title: 'About Us' }, { title: '第2講義棟' }];
  assert.equal(search(items, ' 図書 ').length, 1);
  assert.equal(search(items, 'ａｂｏｕｔ').length, 1);
  assert.equal(search(items, '第２').length, 1);
  assert.equal(search(items, '  ').length, 0);
});

test('お知らせ：20件、新しい順、題名は40文字以内', () => {
  assert.equal(NEWS.length, 20);
  assert.equal(new Set(NEWS.map((n) => n.id)).size, 20);
  const key = (d) => d.split('.').reduce((m, x) => m * 100 + Number(x), 0);
  NEWS.forEach((n, i) => {
    assert.ok([...n.title].length <= 40, n.title);
    assert.ok(n.body.length > 0 && n.en, n.title);
    assert.ok(CATEGORIES.some(([ja]) => ja === n.cat), n.cat);
    if (i) assert.ok(key(NEWS[i - 1].date) >= key(n.date), n.date);
  });
  assert.ok(key(NEWS[0].date) <= 1224);
});

test('お知らせ：どの分類にも1件はある', () => {
  for (const [ja] of CATEGORIES) assert.ok(NEWS.some((n) => n.cat === ja), ja);
});

test('お知らせ：増えても元の20件は残り、題名は40文字以内', () => {
  for (let n = 0; n <= STEP_IDS.length; n += 1) {
    const p = { ...newProgress(), flags: STEP_IDS.slice(0, n) };
    const list = newsFor(p);
    assert.deepEqual(list.slice(-NEWS.length).map((x) => x.id), NEWS.map((x) => x.id));
    assert.ok(list.length <= NEWS.length + ADDED.length);
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
    assert.ok(list.every((x) => [...x.title].length <= 40));
  }
});

test('お知らせ：題名と一緒に本文も変わるものと、題名だけ変わるもの', () => {
  const at = (n, id) => newsFor({ ...newProgress(), flags: STEP_IDS.slice(0, n) }).find((x) => x.id === id);
  const end = STEP_IDS.length;
  assert.notDeepEqual(at(end, 98).body, at(0, 98).body);
  for (const id of [81, 95]) {
    assert.notEqual(at(end, id).title, at(0, id).title);
    assert.deepEqual(at(end, id).body, at(0, id).body);
  }
  for (const n of englishNewsFor({ ...newProgress(), term: 8 })) assert.ok(n.en && n.body.length, String(n.id));
});

test('お知らせ：同じ名前が、2つのお知らせに出る', () => {
  const signed = newsFor({ ...newProgress(), flags: STEP_IDS }).filter((n) => n.body.join('').includes('森下'));
  assert.deepEqual(signed.map((n) => n.id), [101, 91]);
});

test('お知らせ：一覧とは別に扱うものの検索', () => {
  const p = newProgress();
  assert.equal(searchUnlisted(p, '受講者変更').length, 0);
  p.flags = STEP_IDS.slice(0, 4);
  assert.equal(searchUnlisted(p, ' 受講者 変更　').length, 1);
  assert.equal(searchUnlisted(p, '受講者').length, 0);
  assert.equal(searchUnlisted(p, '').length, 0);
});

test('掲示板：上は新しい順で、下の欄は同じ日にそろっている', () => {
  const dates = POSTS.map((x) => Number(x.date));
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a));
  assert.deepEqual(new Set([...LOWER, SUMMARY].map((x) => x.date)), new Set(['12.24']));
});

test('一般ページ：リンク先がすべてある', () => {
  for (const page of Object.values(JA)) for (const k of page.links) assert.ok(JA[k] || FILES[k], k);
  for (const page of Object.values(EN)) for (const k of page.links) assert.ok(EN[k] || k === 'news', k);
});

test('寄り道：利用履歴は、名簿にいる学生だけで新しい順', () => {
  const ids = new Set(STUDENTS.map(([no]) => no));
  for (const [, no] of MEALS) assert.ok(ids.has(no) && !no.endsWith('118'), no);
  assert.deepEqual(MEALS.map(([d]) => d), MEALS.map(([d]) => d).sort().reverse());
});

test('一般ページ：制作用の言葉が残っていない', () => {
  assert.doesNotMatch(JSON.stringify([JA, EN, NEWS]), /モック|本文は仮|this mock|placeholder/);
});

test('用件：段階が進むたびに、書いた順に替わる', () => {
  const p = newProgress();
  const seen = [goalFor(p)];
  for (const id of STEP_IDS) {
    mark(p, id);
    const goal = goalFor(p);
    if (goal !== seen.at(-1)) {
      assert.equal(goal.after, id);
      seen.push(goal);
    }
  }
  assert.deepEqual(seen, GOALS);
  // 最後に選んだ後と、後の学期では、最初の用件に戻る
  for (const change of [{ ending: 'stay' }, { ending: 'done' }, { term: 8 }]) {
    assert.equal(goalFor({ ...p, ...change }), GOALS[0]);
    assert.equal(goalMoves({ ...p, ...change }), false);
  }
});

test('始まりの画面：何も進んでいない最初の学期だけ、閉じるまで出す', () => {
  assert.equal(isFresh(newProgress()), true);
  assert.equal(isFresh({ ...newProgress(), once: ['opening'] }), false);
  assert.equal(isFresh({ ...newProgress(), flags: ['history'] }), false);
  assert.equal(isFresh({ ...newProgress(), term: 8 }), false);
});

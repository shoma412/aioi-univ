import assert from 'node:assert/strict';
import { STEP_IDS } from '../js/core/flow.js';
import { browserTest, finishEnd, saved, startBefore, startFrom } from './helper.mjs';

const done = { active: 3723_400, hints: ['c1', 'c3'], read: ['c1', 'c3'], linkAt: '09:05', once: ['print'], count: { board: 4, address: 2 } };
const main = (page) => page.textContent('main');
const memory = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('aioi-univ.memory')));

browserTest('5章：最後の記録に、数えた値が並ぶ', async (page) => {
  await startFrom(page, STEP_IDS, done);
  await page.goto('members.html');
  await page.evaluate(() => { location.href = 'record.html?id=07-118'; });
  await page.waitForSelector('.question');
  const list = await page.$$eval('.rows dd p', (l) => l.map((x) => x.textContent));
  assert.deepEqual(list, ['掲示板を4回開いた。', '掲示板のリンクを新しいタブで開いた。（9時5分）', 'アドレスを2回書き換えた。',
    '資料の印刷を確認した。', '名簿の同じ名前を確認した。', '一つ前の対象の記録を、最後まで読んだ。']);
  assert.match(await main(page), /経過時間01:02:03他者の助言を参照2回備考本計画には対照群として人間の学生を1名含む/);
  const order = await page.$$eval('main button', (l) => l.map((x) => x.textContent));
  assert.deepEqual(order, ['この記録を共有する', '確定する', '確定しない']);
  await startFrom(page, STEP_IDS);
  await page.goto('members.html');
  await page.evaluate(() => { location.href = 'record.html?id=07-118'; });
  await page.waitForSelector('.question');
  assert.equal(await page.locator('.rows dd p').count(), 2);
});

browserTest('5章：最後の段階の前は、選べない', async (page) => {
  await startBefore(page, 'record6');
  await page.goto('record.html?id=07-118');
  assert.equal(await page.locator('.question').count(), 0);
});

browserTest('5章：確定しないと、一言を残せる', async (page) => {
  await startFrom(page, STEP_IDS, done);
  await page.goto('record.html?id=07-118');
  await page.click('button:text-is("確定しない")');
  await page.waitForURL('**/board.html');
  assert.match(await main(page), /次の観察の準備は中止されました。/);
  await page.click('.word button');
  assert.equal(await page.locator('.word input').count(), 1);
  await page.fill('.word input', '<b>またね</b>');
  await page.click('.word button');
  await finishEnd(page);
  assert.match(await page.textContent('.end'), /^観察は中止されました。第7期の記録は、ここで途切れています。閲覧者数：2掲示板へ戻るもう一度選ぶ最初から遊ぶ藍生大学　第7期　終$/);
  await page.click('.end button:text-is("掲示板へ戻る")');
  await page.waitForSelector('.word .post');
  assert.match(await page.textContent('.word .post'), /日向 律　12\.24<b>またね<\/b>/);
  await page.reload();
  assert.equal(await page.locator('.word input').count(), 0);
  assert.equal((await memory(page)).word, '<b>またね</b>');
});

browserTest('5章：確定しなかった後に、もう一度選べる', async (page) => {
  const leave = async (word) => {
    await page.click('button:text-is("確定しない")');
    await page.waitForSelector('.word input');
    await page.fill('.word input', word);
    await page.click('.word button');
    await finishEnd(page);
    await page.click('.end button:text-is("もう一度選ぶ")');
    await page.waitForSelector('.question');
  };
  await startFrom(page, STEP_IDS, done);
  await page.goto('record.html?id=07-118');
  await leave('一つめ');
  await leave('二つめ');
  assert.equal((await memory(page)).word, '二つめ');
  assert.equal((await memory(page)).laps, 0);
  await page.click('button:text-is("確定する")');
  await finishEnd(page);
  await page.click('.end button');
  await page.waitForSelector('#hero');
  assert.equal((await saved(page)).term, 8);
  const m = await memory(page);
  assert.deepEqual([m.laps, m.word, m.last.active], [1, '二つめ', done.active]);
});

browserTest('5章：終わりの画面の後の掲示板', async (page) => {
  const posts = () => page.$$eval('main > .post', (l) => l.map((x) => x.textContent));
  await startFrom(page, STEP_IDS, { ...done, ending: 'stay' });
  await page.goto('board.html');
  const before = await posts();
  assert.ok(before.every((x) => !x.includes('縺')));
  await page.fill('.word input', 'またね');
  await page.click('.word button');
  await finishEnd(page);
  await page.click('.end button:text-is("掲示板へ戻る")');
  await page.waitForSelector('.word .post');
  const after = await posts();
  assert.equal(after.length, before.length + 1);
  assert.equal(after.filter((x) => x.includes('縺')).length, 4);
  assert.ok(!before.includes(after[0]) && after[0].startsWith('匿名　12.24'));
  // 次の周には残らない
  page.once('dialog', (d) => d.accept());
  await page.click('#restart');
  await page.click('.opening button');
  await page.waitForSelector('#hero');
  await page.goto('board.html');
  assert.ok((await posts()).every((x) => !x.includes('縺')));
});

browserTest('5章：確定すると、次の学期が始まる', async (page) => {
  await startFrom(page, STEP_IDS, done);
  await page.goto('record.html?id=07-118');
  await page.click('button:text-is("確定する")');
  // 暗くなる間は、ボタンも下のページも押せない
  assert.equal(await page.locator('.end button').isVisible(), false);
  assert.equal(await page.locator('#app').evaluate((e) => e.inert), true);
  assert.equal(await page.locator('.end .lines p').count(), 6);
  await finishEnd(page);
  assert.equal(await page.locator('.end .leave').isVisible(), false);
  assert.match(await page.textContent('.end'), /おやすみなさい。今度は、眠れますように。目を覚ます藍生大学　第7期　終$/);

  // 押すまでは終わりの画面のまま
  for (const path of ['record.html?id=07-118', 'index.html', 'board.html']) {
    await page.goto(path);
    await finishEnd(page);
    assert.equal(await page.locator('.end .lines').count(), 0);
    assert.equal(await page.locator('.end button').isVisible(), true);
  }
  await page.goto('index.html');
  assert.equal((await saved(page)).term, 7);
  await finishEnd(page);
  await page.click('.end button');
  await page.waitForSelector('#hero');
  const p = await saved(page);
  assert.equal(p.term, 8);
  assert.deepEqual(p.flags, []);
  assert.equal((await memory(page)).laps, 1);
  assert.equal(await page.locator('.greet').count(), 0);
  await page.goto('record.html?id=07-118');
  assert.match(await main(page), /あなたは、まだそれを知らないはずです/);
});

const COPIED = (page) => `経過時間：01:02:03\n他者の助言を参照：2回\n${new URL('./', page.url()).href}`;

browserTest('共有：時間と回数と入口のアドレスだけをコピーする', async (page, context) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await startFrom(page, STEP_IDS, done);
  await page.goto('record.html?id=07-118');
  await page.click('button:text("この記録を共有する")');
  await page.waitForSelector('.shared pre');
  assert.match(page.url(), /record\.html/);
  assert.match(await page.textContent('.shared'), /^コピーしました。/);
  const text = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n');
  assert.equal(text, COPIED(page));
  assert.equal(await page.textContent('.shared pre'), text);
  // 開くと、いつもの入口に着く
  await page.goto(text.split('\n').at(-1));
  await page.waitForSelector('#hero');
});

browserTest('共有：コピーできない環境では、文字を選べるように出す', async (page, context) => {
  await context.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); });
  await startFrom(page, STEP_IDS, done);
  await page.goto('record.html?id=07-118');
  await page.click('button:text("この記録を共有する")');
  await page.waitForSelector('.shared pre');
  assert.match(await page.textContent('.shared'), /^コピーできませんでした。/);
  assert.equal(await page.textContent('.shared pre'), COPIED(page));
});

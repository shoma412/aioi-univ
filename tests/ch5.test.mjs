import assert from 'node:assert/strict';
import { STEP_IDS } from '../js/core/flow.js';
import { browserTest, saved, startBefore, startFrom } from './helper.mjs';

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
  assert.match(await page.textContent('.word .post'), /日向 律　12\.24<b>またね<\/b>/);
  await page.reload();
  assert.equal(await page.locator('.word input').count(), 0);
  assert.equal((await memory(page)).word, '<b>またね</b>');
  await page.goto('record.html?id=07-118');
  assert.equal(await page.locator('.question').count(), 0);
  assert.equal(await page.locator('main button').count(), 1);
});

browserTest('5章：確定すると、次の学期が始まる', async (page) => {
  await startFrom(page, STEP_IDS, done);
  await page.goto('record.html?id=07-118');
  await page.click('button:text-is("確定する")');
  await page.waitForSelector('#hero');
  const p = await saved(page);
  assert.equal(p.term, 8);
  assert.deepEqual(p.flags, []);
  assert.equal((await memory(page)).laps, 1);
  assert.equal(await page.locator('.greet').count(), 0);
  await page.goto('record.html?id=07-118');
  assert.match(await main(page), /あなたは、まだそれを知らないはずです/);
});

browserTest('共有：値だけが載り、始める前に確かめる', async (page, context) => {
  await startFrom(page, STEP_IDS, done);
  await page.goto('record.html?id=07-118');
  await page.click('button:text("この記録を共有する")');
  await page.waitForURL('**/share.html?t=3723&h=2');
  const text = await main(page);
  assert.match(text, /対象07-118経過時間01:02:03他者の助言を参照2回次の観察を始める/);
  assert.doesNotMatch(text, /掲示板|確定|備考/);
  await page.click('main button:text("次の観察を始める")');
  assert.match(await main(page), /保存されている記録を上書きします。よろしいですか？/);
  assert.equal((await saved(page)).flags.length, STEP_IDS.length);
  await page.click('main button:text-is("はい")');
  await page.waitForSelector('#hero');
  assert.deepEqual((await saved(page)).flags, []);
  assert.equal((await saved(page)).term, 7);

  // 初めて開いた人は、そのまま始まる
  await page.evaluate(() => localStorage.clear());
  await page.goto('share.html?t=59&h=0');
  assert.match(await main(page), /00:00:59/);
  await page.click('main button');
  await page.waitForSelector('#hero');
  for (const bad of ['share.html', 'share.html?t=-1&h=0', 'share.html?t=10&h=<b>', 'share.html?t=9999999&h=1']) {
    await page.goto(bad);
    assert.match(await main(page), /該当する記録は見つかりません/, bad);
  }
});

import assert from 'node:assert/strict';
import { STEP_IDS } from '../js/core/flow.js';
import { browserTest, finishEnd, startBefore, startFrom } from './helper.mjs';

const trail = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('aioi-univ.trail')));
const texts = (one) => one.list.map((x) => x[4]).filter((x) => typeof x === 'string');

// 人のように、少しずつ動かす
async function wander(page, x, y) {
  for (let i = 1; i <= 8; i += 1) {
    await page.mouse.move(x - (8 - i) * 12, y - (8 - i) * 6);
    await page.waitForTimeout(60);
  }
}

async function enter(page, id) {
  await page.goto('login.html');
  await wander(page, 500, 400);
  await page.fill('#student-id', '26-01-999');
  await page.click('main .entry button');
  assert.equal(await trail(page), null);
  await page.fill('#student-id', id);
  await page.click('main .entry button');
  await page.waitForSelector('h1:text("履修登録内容")');
}

browserTest('動きの再生：2つの画面での動きが残り、最後の記録で順に再生される', async (page, context) => {
  const outside = [];
  context.on('request', (r) => { if (new URL(r.url()).hostname !== '127.0.0.1') outside.push(r.url()); });
  await startBefore(page, 'login');
  await enter(page, '26-07-118');
  const { login } = await trail(page);
  assert.deepEqual(texts(login), ['26-01-999', '26-07-118']);
  assert.equal(login.list[0][0], 0);
  assert.ok(login.list.every(([t], i) => i === 0 || t >= login.list[i - 1][0]));

  await startBefore(page, 'observe');
  await page.goto('members.html');
  await wander(page, 400, 500);
  const row = page.locator('.roster tr:has-text("26-06-118")');
  await row.click({ button: 'right' });
  await page.click('.menu button:has-text("観察する")');
  await page.waitForSelector('.guide');
  const both = await trail(page);
  assert.deepEqual(Object.keys(both), ['login', 'members']);
  assert.ok(both.members.list.filter((x) => x[4] === 1).length >= 2);
  // もう一度開いても、最初の動きのまま変わらない
  await page.goto('members.html');
  await wander(page, 300, 300);
  await row.click({ button: 'right' });
  await page.click('.menu button:has-text("観察する")');
  await page.waitForSelector('.guide');
  assert.deepEqual(await trail(page), both);

  await startFrom(page, STEP_IDS);
  await page.goto('record.html?id=07-118');
  assert.match(await page.textContent('.replay-label'), /^履修登録の確認（\d+時\d+分）$/);
  assert.equal(await page.locator('#student-id').count(), 0);
  await page.waitForFunction(() => document.querySelector('.replay-label').textContent.startsWith('学生名簿'), null, { timeout: 20000 });
  assert.deepEqual(outside, []);

  // 次の学期へ進むと消える。後の学期では残さない
  await page.click('button:text-is("確定する")');
  await finishEnd(page);
  await page.click('.end button');
  await page.waitForSelector('#hero');
  assert.equal(await trail(page), null);
  await enter(page, '26-08-118');
  assert.equal(await trail(page), null);
});

browserTest('動きの再生：残っていないときと壊れているときは、欄ごと出さない', async (page) => {
  await startFrom(page, STEP_IDS);
  for (const saved of [null, 'こわれた', { login: 1 }, { login: { w: 1280, h: 900, html: '', at: '25', list: [] } }]) {
    await page.evaluate((x) => localStorage.setItem('aioi-univ.trail', JSON.stringify(x)), saved);
    await page.goto('record.html?id=07-118');
    await page.waitForSelector('.question');
    assert.equal(await page.locator('.replay').count(), 0, JSON.stringify(saved));
    assert.doesNotMatch(await page.textContent('main'), /動きの記録/);
  }
});

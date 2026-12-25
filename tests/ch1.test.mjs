import assert from 'node:assert/strict';
import { browserTest, saved, startFrom } from './helper.mjs';

const ID = '26-07-118';
const NOT_FOUND = '該当する記録は見つかりません。';

async function submit(page, value) {
  await page.goto('login.html');
  await page.fill('#student-id', value);
  await page.click('.entry button');
}

async function openFromNews(page, title) {
  await page.goto('news.html');
  await page.click(`.news-row:has-text("${title}")`);
  await page.waitForSelector('h1');
}

browserTest('1章：画面のリンクだけで最後まで進める', async (page) => {
  await page.goto('');
  await page.click('.quick a:has-text("履修登録の確認")');
  await page.waitForSelector('#student-id');
  await openFromNews(page, '創立50周年記念誌を図書館に配架しました');
  assert.match(await page.textContent('main'), /1976年/);
  await openFromNews(page, '学部・学科の一覧を更新しました');
  const numbers = Object.fromEntries(await page.$$eval('.rows dt', (l) => l.map((x) => [x.nextElementSibling.textContent, x.textContent])));
  await openFromNews(page, '合格通知の再閲覧について');
  const letter = await page.$$eval('.letter p', (l) => l.map((x) => x.textContent));
  assert.match(letter[0], /受験番号 118/);
  // 合格通知の学科と、学科一覧の番号がつながる
  assert.equal(numbers[letter[1]], '学科番号 07');
  await submit(page, ID);
  await page.waitForSelector('h1:text("履修登録内容")');
  assert.match(await page.textContent('.greet'), /ようこそ、日向 律 さん/);
  await page.reload();
  await page.waitForSelector('h1:text("履修登録内容")');
  await page.click('.student a:has-text("時間割")');
  await page.waitForSelector('.timetable');
  assert.equal(await page.locator('.timetable td a').count(), 14);
  assert.ok((await saved(page)).flags.includes('timetable'));
});

browserTest('1章：1つでも足りないと、正しい入力でも進めない', async (page) => {
  const need = ['history', 'faculty', 'notice'];
  for (const missing of need) {
    await startFrom(page, need.filter((x) => x !== missing));
    await submit(page, ID);
    assert.equal(await page.textContent('.error'), NOT_FOUND);
    assert.ok(!(await saved(page)).flags.includes('login'));
  }
});

browserTest('1章：入力の表記ゆれを受け付け、間違いは受け付けない', async (page) => {
  const ready = ['history', 'faculty', 'notice'];
  for (const wrong of ['', '26-07-117', '26-08-118', '26-06-118', '2607118', '26-07-118-1']) {
    await startFrom(page, ready);
    await submit(page, wrong);
    assert.equal(await page.textContent('.error'), NOT_FOUND, wrong);
  }
  for (const right of [' 26-07-118　', '２６－０７－１１８', '26ー07ー118', '26−07‐118']) {
    await startFrom(page, ready);
    await submit(page, right);
    await page.waitForSelector('h1:text("履修登録内容")');
  }
});

browserTest('1章：ログイン前は、先のページを直接開いても進めない', async (page) => {
  for (const path of ['subject.html?code=K1', 'subject.html?term=zenki', 'subject.html?term=kouki', 'subject.html']) {
    await page.goto(path);
    assert.match(await page.textContent('main'), new RegExp(NOT_FOUND), path);
  }
  await page.goto('timetable.html?term=kouki');
  assert.equal(await page.locator('.timetable').count(), 0);
  assert.equal(await page.locator('.greet').count(), 0);
  assert.deepEqual((await saved(page))?.flags ?? [], []);
});

browserTest('1章：最初から遊ぶと、進み具合が消える', async (page) => {
  await startFrom(page, ['history', 'faculty', 'notice', 'login']);
  await page.goto('login.html');
  page.once('dialog', (d) => d.dismiss());
  await page.click('#restart');
  assert.ok((await saved(page)).flags.includes('login'));
  page.once('dialog', (d) => d.accept());
  await page.click('#restart');
  await page.waitForURL('**/index.html');
  assert.deepEqual((await saved(page)).flags, []);
});

browserTest('1章：進まない時間が続くと投稿が1件増え、開くと未読が消える', async (page) => {
  await page.clock.install({ time: new Date('2026-12-24T10:00:00') });
  await page.goto('board.html');
  const before = await page.locator('.post').count();
  const dot = page.locator('.student .dot');
  assert.equal(await dot.isVisible(), false);
  await page.clock.runFor(4 * 60 * 1000);
  assert.equal(await dot.isVisible(), false);
  await page.clock.runFor(60 * 1000);
  assert.equal(await dot.isVisible(), true);
  await page.click('.student a:has-text("学生掲示板")');
  await page.waitForSelector('.post');
  assert.equal(await page.locator('.post').count(), before + 1);
  assert.equal(await dot.isVisible(), false);
  // 増えた投稿だけに点が付き、開き直すと消える
  assert.equal(await page.locator('.post .dot').count(), 1);
  assert.equal(await page.locator('.post').first().locator('.dot').count(), 1);
  await page.reload();
  await page.waitForSelector('.post');
  assert.equal(await page.locator('.post .dot').count(), 0);
  assert.equal((await saved(page)).read.length, 1);
  await page.clock.runFor(10 * 60 * 1000);
  assert.equal((await saved(page)).hints.length, 1);
});

browserTest('1章：保存できない環境でも、同じタブで進められる', async (page, context) => {
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  for (const path of ['history.html', 'faculty.html', 'notice.html']) await page.goto(path);
  await submit(page, ID);
  await page.waitForSelector('h1:text("履修登録内容")');
  await page.goto('timetable.html?term=kouki');
  await page.waitForSelector('.timetable');
});

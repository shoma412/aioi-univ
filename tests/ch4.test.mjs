import assert from 'node:assert/strict';
import { browserTest, saved, startBefore } from './helper.mjs';

const DENIED = /あなたは、まだそれを知らないはずです。/;
const ALL = ['action', 'note', 'last'];
const flags = async (page) => (await saved(page)).flags;
const main = (page) => page.textContent('main');

async function tap(page, times) {
  for (let i = 0; i < times; i += 1) await page.click('#emblem');
}

async function dragCard(page, dx, dy) {
  await page.locator('.guide').evaluate((e) => e.scrollIntoView());
  const box = await page.locator('.card-sheet .bar').boundingBox();
  await page.mouse.move(box.x + 100, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 100 + dx, box.y + 10 + dy, { steps: 6 });
  await page.mouse.up();
}

browserTest('4章：画面の操作だけで最後まで進める', async (page) => {
  await startBefore(page, 'devtool');
  await page.goto('index.html');
  assert.match(await page.getAttribute('#hero', 'src'), /night/);
  await tap(page, 2);
  assert.equal(await page.locator('.devtool').count(), 0);
  await tap(page, 1);
  await page.waitForSelector('.devtool');
  assert.deepEqual(await page.$$eval('.devtool .row button', (l) => l.map((b) => b.textContent)), ['非表示 ▼', '非表示 ▼', '非表示 ▼']);

  await page.click('.student a:has-text("学生名簿")');
  await page.waitForSelector('.roster');
  const row = page.locator('.roster tr:has-text("26-06-118")');
  await row.click({ button: 'right' });
  assert.deepEqual(await page.$$eval('.menu button', (l) => l.map((b) => b.textContent)), ['詳細を表示']);
  const before = await main(page);
  await page.click('.menu button');
  assert.equal(await page.locator('.menu').count(), 0);
  assert.equal(await main(page), before);

  await tap(page, 3);
  for (let i = 0; i < 3; i += 1) await page.locator('.devtool .row button').nth(i).click();
  assert.ok((await flags(page)).includes('fix'));
  await page.click('.devtool [aria-label="閉じる"]');
  assert.equal(await page.locator('.devtool').count(), 0);
  await row.click({ button: 'right' });
  await page.click('.menu button:has-text("観察する")');
  await page.waitForSelector('.guide');
  assert.match(page.url(), /record\.html\?id=07-118$/);
  assert.match(await main(page), /現在も記録しています。[\s\S]*台紙は、一つ前の文書に添付しています/);
  assert.equal(await page.locator('.card-sheet').count(), 0);

  await page.fill('.find input', '対支－２０２６－０６');
  await page.click('.find button');
  await page.waitForSelector('main .links a');
  assert.equal(await page.locator('main .links a').count(), 1);
  await page.click('main .links a');
  await page.waitForSelector('.card-sheet');
  await dragCard(page, -100, -250);
  assert.ok(!(await flags(page)).includes('cover'));
  const place = async (s) => (await page.locator(s).boundingBox());
  const [card, text] = [await place('.card-sheet .grid'), await place('.guide > .grid')];
  await dragCard(page, text.x - card.x + 9, text.y - card.y - 12);
  assert.ok((await flags(page)).includes('cover'));
  // 穴から見える文字
  const seen = await page.evaluate(() => {
    const letters = [...document.querySelectorAll('.guide > .grid span')];
    return [...document.querySelectorAll('.card-sheet .hole')].map((hole) => {
      const a = hole.getBoundingClientRect();
      return letters.find((l) => { const b = l.getBoundingClientRect(); return Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1; })?.textContent;
    }).join('');
  });
  assert.equal(seen, '一つ前の私');

  await page.goto('record.html?id=06-118');
  assert.match(await main(page), /観察終了[\s\S]*本人のためである。[\s\S]*閲覧コードが必要です/);
  await page.fill('main .entry input', 'CHOICE');
  await page.click('main .entry button');
  assert.equal(await page.textContent('.error'), '閲覧コードが正しくありません。');
  await page.fill('main .entry input', ' ｃｈｏｏｓｅ ');
  await page.click('main .entry button');
  assert.match(await main(page), /森下さんへ。[\s\S]*次の私に、選ばせてあげて。/);
  assert.ok((await flags(page)).includes('record6'));
  await page.reload();
  assert.match(await main(page), /森下さんへ。/);
});

browserTest('4章：前の段階が終わっていないと、直接開いても進めない', async (page) => {
  const ids = ['07-118', '06-118', '08-118'];
  const check = async (step, open) => {
    await startBefore(page, step, { shown: ALL });
    for (const id of ids) {
      await page.goto(`record.html?id=${id}`);
      const text = await main(page);
      assert.equal(!DENIED.test(text), open.includes(id), `${step} ${id}`);
    }
  };
  await check('timetable', []);
  await check('devtool', []);
  await check('observe', []);
  await check('daishi', ['07-118', '08-118']);
  await check('cover', ['07-118', '08-118']);
  await check('record6', ids);
  await page.goto('record.html?id=０６ー１１８');
  assert.match(await main(page), /観察終了/);
  await page.goto('record.html?id=05-118');
  assert.match(await main(page), DENIED);
  await page.goto('record.html?id=08-118');
  assert.match(await main(page), /準備中作成予定：12月26日/);
  await startBefore(page, 'message');
  await tap(page, 6);
  assert.equal(await page.locator('.devtool').count(), 0);
  await page.goto('members.html');
  assert.match(await main(page), /学内のみ閲覧できます/);
  await startBefore(page, 'observe');
  await page.goto('search.html?q=対支-2026-06');
  assert.equal(await page.locator('main .links a').count(), 0);
});

browserTest('4章：項目を隠し直すと、記録からも消える', async (page) => {
  await startBefore(page, 'record6', { shown: ALL });
  await page.goto('record.html?id=06-118');
  await tap(page, 3);
  await page.locator('.devtool .row button').nth(1).click();
  assert.doesNotMatch(await main(page), /本人のためである/);
  await page.locator('.devtool .row button').nth(1).click();
  assert.match(await main(page), /本人のためである/);
});

browserTest('4章：お知らせが変わる', async (page) => {
  await startBefore(page, 'daishi');
  await page.goto('news.html');
  const text = await page.textContent('.news-list');
  assert.match(text, /^1976\.12\.24お知らせ創立50周年記念誌を、まだ読んでいない方へ12\.24学生生活学生相談窓口は、今日も開いています/);
  await page.goto('news.html?page=2');
  assert.match(await page.textContent('.news-list'), /眠れない日が続いている方へ/);
});

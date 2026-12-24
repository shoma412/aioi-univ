import assert from 'node:assert/strict';
import { browserTest, drag, finishEnd, setHidden } from './helper.mjs';

// 何もない状態から、画面の操作とアドレスの書き換えだけで最後の記録まで進む
async function play(page, context) {
  const heading = (text) => page.waitForSelector(`h1:text-is("${text}")`);
  const news = async (title) => {
    await page.click('.nav a:has-text("お知らせ")');
    await page.click(`.news-row:has-text("${title}")`);
  };
  const menu = (name) => page.click(`.student a:has-text("${name}")`);
  const code = async (value) => {
    await page.fill('main .entry input', value);
    await page.click('main .entry button');
  };

  // 1章
  await page.goto('');
  await news('創立50周年記念誌を図書館に配架しました');
  await heading('沿革');
  await news('学部・学科の一覧を更新しました');
  await heading('学部・学科一覧');
  await news('合格通知の再閲覧について');
  await heading('合格通知（再閲覧）');
  await page.click('.logo a');
  await page.click('.quick a:has-text("履修登録の確認")');
  await code('26-07-118');
  await heading('履修登録内容');

  // 2章
  await menu('時間割');
  await page.click('.timetable a:text-is("観察実習")');
  await heading('観察実習');
  const early = page.url();
  await news('システム不具合に伴う科目詳細の閲覧について');
  await heading('システム不具合に伴う科目詳細の閲覧について');
  await page.goto(early.replace('zenki', 'kouki'));
  await page.click('main a:has-text("受講者名簿を見る")');
  await page.waitForSelector('.roster');
  await menu('学生掲示板');
  await page.waitForSelector('.pane');
  await drag(page, '.pane .bar', 560, 40);
  const opened = context.waitForEvent('page');
  await page.click('.lower a');
  await setHidden(page, true);
  await (await opened).close();
  await setHidden(page, false);
  await page.waitForSelector('.record');
  await page.setViewportSize({ width: 560, height: 900 });
  // 幅を変えると小窓が重なることがあるので、上へどける
  await drag(page, '.pane .bar', 0, -400);
  await page.locator('.summary').scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  await page.setViewportSize({ width: 1280, height: 900 });

  // 3章
  await page.click('.nav a:has-text("学部・大学院")');
  await page.click('main a:has-text("共生科学部")');
  await page.waitForSelector('.labs .last');
  await page.keyboard.press('Control+a');
  await page.waitForTimeout(100);
  await page.click('.labs .last');
  await page.waitForSelector('.portrait');
  await code('ともいき');
  await page.waitForSelector('.document');
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await code('おかえり');
  await page.waitForSelector('.reply p');

  // 4章
  for (let i = 0; i < 3; i += 1) await page.click('#emblem');
  for (let i = 0; i < 3; i += 1) await page.locator('.devtool .row button').nth(i).click();
  await menu('学生名簿');
  await page.click('.roster tr:has-text("26-06-118")', { button: 'right' });
  await page.click('.menu button:has-text("観察する")');
  await page.waitForSelector('.guide');
  const mine = page.url();
  await page.fill('.find input', '対支-2026-06');
  await page.click('.find button');
  await page.click('main .links a');
  await page.waitForSelector('.card-sheet');
  await page.locator('.guide').evaluate((e) => e.scrollIntoView());
  const [card, text] = [await page.locator('.card-sheet .grid').boundingBox(), await page.locator('.guide > .grid').boundingBox()];
  await drag(page, '.card-sheet .bar', text.x - card.x, text.y - card.y);
  await page.goto(mine.replace('07-118', '06-118'));
  await heading('観察記録　06-118');
  await page.click('.band a:has-text("English")');
  await page.click('.nav a:has-text("Research")');
  await page.click('main a:has-text("Dialogue Support Laboratory")');
  await page.waitForSelector('h1:text("Dialogue Support Laboratory")');
  const initials = await page.$$eval('main p', (l) => l.map((x) => x.textContent[0]).join(''));
  await page.goto(mine.replace('07-118', '06-118'));
  await code(initials.toLowerCase());
  await page.waitForFunction(() => document.querySelector('main').textContent.includes('森下さんへ。'));
  await page.goto(mine);
  await page.waitForSelector('.question');
  const list = await page.$$eval('.rows dd p', (l) => l.map((x) => x.textContent));
  assert.equal(list.length, 6);
  assert.deepEqual([list[0], list[2]], ['掲示板を1回開いた。', 'アドレスを4回書き換えた。']);
  assert.match(await page.textContent('main'), /経過時間00:0\d:\d\d他者の助言を参照0回/);
}

browserTest('通し：最初から遊び、確定して次の学期へ進む', async (page, context) => {
  await play(page, context);
  await page.click('button:text-is("確定する")');
  await finishEnd(page);
  await page.click('.end button');
  await page.waitForSelector('#hero');
  await page.click('.quick a:has-text("履修登録の確認")');
  await page.fill('#student-id', '26-08-118');
  await page.click('.entry button');
  await page.waitForSelector('h1:text("履修登録内容")');
  await page.click('.student a:has-text("時間割")');
  await page.click('.timetable a:text-is("観察実習")');
  await page.click('.roster a:text-is("日向 律")');
  await page.click('button:text-is("観察実習を始める")');
  await finishEnd(page);
  assert.match(await page.textContent('.end'), /第8期　観察中前回　00:0\d:\d\d今回　00:0\d:\d\d/);
});

browserTest('通し：保存できない環境でも、確定しない結末まで進める', async (page, context) => {
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  await play(page, context);
  await page.click('button:text-is("確定しない")');
  await page.fill('.word input', 'またね');
  await page.click('.word button');
  await finishEnd(page);
  await page.click('.end button:text-is("掲示板へ戻る")');
  await page.waitForSelector('.word .post');
  page.once('dialog', (d) => d.accept());
  await page.click('#restart');
  await page.waitForSelector('#hero');
  await page.click('.student a:has-text("学生掲示板")');
  await page.waitForSelector('.left-note');
  assert.match(await page.textContent('main'), /投稿日：記載なしまたね/);
});

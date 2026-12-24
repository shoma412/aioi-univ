import assert from 'node:assert/strict';
import { STEP_IDS } from '../js/core/flow.js';
import { browserTest, finishEnd, saved, startFrom } from './helper.mjs';

const main = (page) => page.textContent('main');
const observes = (page) => page.locator('.timetable a:text-is("観察実習")').count();

async function restart(page) {
  page.once('dialog', (d) => d.accept());
  await page.click('#restart');
  await page.waitForSelector('#hero');
}

browserTest('2周目：確定した後は、新しい学籍番号で時間割まで進む', async (page) => {
  await startFrom(page, STEP_IDS);
  await page.goto('index.html');
  assert.equal(await page.textContent('.visits'), '閲覧者数：1,976');
  await page.goto('record.html?id=07-118');
  await page.click('button:text-is("確定する")');
  await finishEnd(page);
  await page.click('.end button');
  await page.waitForSelector('#hero');
  assert.equal(await page.textContent('.visits'), '閲覧者数：1,977');
  assert.match(await page.textContent('.alert'), /2027年2月5日（金）まで/);
  assert.match(await page.getAttribute('#hero', 'src'), /hero/);
  await page.goto('news.html');
  assert.match(await page.textContent('.news-list'), /履修登録の確認は2027年2月5日（金）までです/);
  // 英語版の締切もそろっている
  await page.goto('news.html?lang=en');
  assert.match(await page.textContent('.news-list'), /course registration by Friday, February 5, 2027/);
  for (const path of ['news.html?id=95&lang=en', 'search.html?q=registration&lang=en', 'login.html?lang=en', 'page.html?p=rishu&lang=en']) {
    await page.goto(path);
    assert.match(await main(page), /Friday, February 5, 2027/, path);
    assert.doesNotMatch(await main(page), /December 25/, path);
  }

  await page.goto('faculty.html');
  assert.match(await main(page), /学科番号 08共生科学部 社会共生学科/);
  assert.doesNotMatch(await main(page), /07/);

  await page.goto('login.html');
  assert.match(await main(page), /確認期限は2027年2月5日です/);
  await page.fill('#student-id', '26-07-118');
  await page.click('.entry button');
  assert.equal(await page.textContent('.error'), '該当する記録は見つかりません。');
  await page.fill('#student-id', '26-08-118');
  await page.click('.entry button');
  await page.waitForSelector('h1:text("履修登録内容")');
  assert.match(await main(page), /26-08-118/);
  await page.goto('timetable.html?term=kouki');
  assert.equal(await observes(page), 2);

  // それ以上は進まない
  await page.goto('news.html');
  assert.doesNotMatch(await page.textContent('.news-list'), /システム不具合/);
  for (const path of ['news.html?id=101', 'subject.html?term=kouki', 'roster.html?subject=kansatsu']) {
    await page.goto(path);
    assert.match(await main(page), /該当する記録は見つかりません/, path);
  }
  await page.goto('board.html');
  assert.equal(await page.locator('.lower').count(), 0);
  assert.deepEqual((await saved(page)).flags, ['faculty', 'login', 'timetable']);

  // 最初から遊ぶと、最初の学期に戻る
  await restart(page);
  assert.equal((await saved(page)).term, 7);
  assert.equal(await page.textContent('.visits'), '閲覧者数：1,977');
  await page.goto('login.html?lang=en');
  assert.match(await main(page), /Friday, December 25/);
  await page.goto('faculty.html');
  assert.match(await main(page), /学科番号 07共生科学部 社会共生学科/);
});

browserTest('2周目：確定しなかった後は、一言が残っている', async (page) => {
  await startFrom(page, STEP_IDS);
  await page.goto('record.html?id=07-118');
  await page.click('button:text-is("確定しない")');
  await page.waitForSelector('.word input');
  await page.fill('.word input', '眠れなくても、大丈夫。');
  await page.click('.word button');
  await finishEnd(page);
  await page.click('.end button:text-is("掲示板へ戻る")');
  await page.waitForSelector('.word .post');
  assert.doesNotMatch(await main(page), /覚えはありません/);
  await restart(page);
  assert.equal(await page.textContent('.visits'), '閲覧者数：1,977');
  await page.goto('board.html');
  assert.match(await main(page), /^[^匿]*日向 律　投稿日：記載なし眠れなくても、大丈夫。この投稿をした覚えはありません。/);
  assert.equal(await page.locator('.word').count(), 0);
  for (const path of ['history.html', 'faculty.html', 'notice.html', 'login.html']) await page.goto(path);
  await page.fill('#student-id', '26-07-118');
  await page.click('.entry button');
  await page.waitForSelector('h1:text("履修登録内容")');
  await page.goto('timetable.html');
  assert.equal(await observes(page), 2);
  // 途中でやり直しても、周は増えない
  await restart(page);
  assert.equal(await page.textContent('.visits'), '閲覧者数：1,977');
});

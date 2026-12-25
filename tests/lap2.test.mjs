import assert from 'node:assert/strict';
import { STEP_IDS } from '../js/core/flow.js';
import { browserTest, finishEnd, saved, startFrom } from './helper.mjs';

const main = (page) => page.textContent('main');
const observes = (page) => page.locator('.timetable a:text-is("観察実習")').count();

async function restart(page) {
  page.once('dialog', (d) => d.accept());
  await page.click('#restart');
  await page.click('.opening button');
  await page.waitForSelector('#hero');
}

browserTest('2周目：確定した後は、新しい学籍番号で時間割まで進む', async (page) => {
  await startFrom(page, STEP_IDS, { active: 3723000, linkAt: '10:20', read: ['c1'], count: { board: 4, address: 3 } });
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
  for (const path of ['roster.html?subject=kansatsu', 'record.html?id=07-118']) {
    await page.goto(path);
    assert.match(await main(page), /ページが表示できません/, path);
  }
  // 増えたお知らせに点が付き、開くと消える
  await page.goto('login.html');
  assert.doesNotMatch(await main(page), /準備中/);
  assert.equal(await page.locator('.nav .dot').isVisible(), true);
  await page.goto('news.html');
  await page.click('.news-row:has(.dot)');
  await page.waitForSelector('h1:text-is("観察実習の受講者名簿を更新しました")');
  assert.equal(await page.locator('.nav .dot').isVisible(), false);

  await page.goto('timetable.html?term=kouki');
  assert.equal(await observes(page), 2);

  // 新しい段階には進まない
  await page.goto('news.html');
  assert.doesNotMatch(await page.textContent('.news-list'), /システム不具合/);
  for (const path of ['news.html?id=101', 'roster.html', 'record.html?id=06-118', 'record.html?id=08-118', 'record.html?id=07-118&lang=en']) {
    await page.goto(path);
    assert.match(await main(page), /ページが表示できません|Page not available/, path);
  }
  await page.goto('board.html');
  assert.equal(await page.locator('.lower').count(), 0);
  assert.deepEqual((await saved(page)).flags, ['faculty', 'login', 'timetable']);

  // ほかの科目は普通に開ける
  await page.goto('subject.html?code=K1');
  assert.equal(await page.locator('.end').count(), 0);

  // どちらの科目からも、アドレスの書き換えからも、同じ名簿につながる
  for (const slot of [0, 1, null]) {
    await page.goto('timetable.html');
    if (slot === null) await page.goto('subject.html?term=kouki');
    else await page.locator('.timetable a:text-is("観察実習")').nth(slot).click();
    await page.waitForSelector('.roster');
  }
  const rows = await page.$$eval('.roster tbody tr', (l) => l.map((x) => x.textContent));
  assert.equal(rows.length, 24);
  assert.deepEqual(rows.filter((x) => !x.startsWith('26-08-')), ['26-07-118日向 律']);
  assert.equal(rows.indexOf('26-07-118日向 律'), rows.indexOf('26-08-118日向 律') + 1);
  assert.equal(await page.locator('.roster a').count(), 1);

  // 前の周で数えた値が並ぶ
  await page.click('.roster a');
  await page.waitForSelector('.rows');
  assert.equal(await page.textContent('.rows'), '対象日向 律状態観察終了行動記録掲示板を4回開いた。掲示板のリンクを新しいタブで開いた。（10時20分）アドレスを4回書き換えた。'
    + '名簿の同じ名前を確認した。一つ前の対象の記録を、最後まで読んだ。経過時間01:02:03他者の助言を参照1回備考対象は、記録の確定を自分で選んだ。最後の記録記載なし');

  // 終わりの画面から最初の学期に戻る。取り消すと画面は残る
  await page.click('button:text-is("観察実習を始める")');
  await finishEnd(page);
  assert.match(await page.textContent('.end'), /^第8期　観察中前回　01:02:03今回　00:0\d:\d\d前回より早い。藍生大学 公式サイト完遊んでくれて、ありがとうございました。最初から遊ぶ$/);
  assert.equal(await page.locator('.end .leave').isVisible(), false);
  assert.deepEqual(await page.locator('.end .last').boundingBox(), { x: 0, y: 0, ...page.viewportSize() });
  assert.deepEqual(await page.locator('.end .last').evaluate((e) => [getComputedStyle(e).backgroundImage, getComputedStyle(e).backgroundColor]), ['none', 'rgb(255, 255, 255)']);
  page.once('dialog', (d) => d.dismiss());
  await page.click('.end button');
  assert.equal((await saved(page)).term, 8);
  page.once('dialog', (d) => d.accept());
  await page.click('.end button');
  await page.click('.opening button');
  await page.waitForSelector('#hero');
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
  await page.goto('subject.html?term=kouki');
  assert.match(await page.textContent('.rows'), /曜日・時限木曜4限・5限教室/);
  // 途中でやり直しても、周は増えない
  await restart(page);
  assert.equal(await page.textContent('.visits'), '閲覧者数：1,977');
});

browserTest('2周目：前の周の時間が分からないときと、前の周より遅いとき', async (page) => {
  const ending = async (memory) => {
    await startFrom(page, ['login', 'timetable'], { term: 8, active: 90000 });
    await page.evaluate((m) => localStorage.setItem('aioi-univ.memory', JSON.stringify({ v: 1, laps: 1, word: '', ...m })), memory);
    await page.goto('record.html?id=07-118');
    const text = await page.textContent('.rows');
    await page.click('button:text-is("観察実習を始める")');
    await finishEnd(page);
    return [text, await page.textContent('.end .leave')];
  };
  for (const memory of [{}, { last: { v: 1, flags: STEP_IDS } }]) {
    const [text, end] = await ending(memory);
    assert.match(text, /行動記録名簿の同じ名前を確認した。一つ前の対象の記録を、最後まで読んだ。経過時間記載なし/);
    assert.equal(end, '第8期　観察中前回より早い。');
  }
  const [, end] = await ending({ last: { v: 1, flags: STEP_IDS, active: 60000 } });
  assert.match(end, /^第8期　観察中前回　00:01:00今回　00:01:3\d$/);
});

browserTest('2周目：前にも最後まで進んだ人は、確かめ直さずに番号とアドレスを使える', async (page) => {
  const begin = (laps) => page.evaluate((n) => {
    localStorage.removeItem('aioi-univ.progress');
    localStorage.setItem('aioi-univ.memory', JSON.stringify({ v: 1, laps: n, word: '' }));
  }, laps);
  const enter = async (id) => {
    await page.goto('login.html');
    await page.fill('#student-id', id);
    await page.click('.entry button');
  };
  await page.goto('index.html');
  await begin(0);
  await enter('26-07-118');
  assert.equal(await page.textContent('.error'), '該当する記録は見つかりません。');

  await begin(1);
  for (const path of ['subject.html?term=kouki', 'roster.html?subject=kansatsu']) {
    await page.goto(path);
    assert.match(await main(page), /ページが表示できません/, path);
  }
  await enter('26-06-118');
  assert.equal(await page.textContent('.error'), '該当する記録は見つかりません。');
  assert.deepEqual((await saved(page))?.flags ?? [], []);
  await enter('26-07-118');
  await page.waitForSelector('h1:text("履修登録内容")');
  await page.goto('subject.html?term=kouki');
  await page.click('main a:has-text("受講者名簿を見る")');
  await page.waitForSelector('.roster');
  assert.deepEqual((await saved(page)).flags, STEP_IDS.slice(0, STEP_IDS.indexOf('window')));
  // その先は、これまでと同じ順に進む
  await page.goto('lab.html');
  assert.match(await main(page), /あなたは、まだそれを知らないはずです/);

  await begin(1);
  await enter('26-07-118');
  await page.waitForSelector('h1:text("履修登録内容")');
  await page.goto('roster.html?subject=kansatsu');
  await page.waitForSelector('.roster');
});

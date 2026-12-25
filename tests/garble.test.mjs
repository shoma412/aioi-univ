import assert from 'node:assert/strict';
import { newProgress, STEP_IDS } from '../js/core/flow.js';
import { newsFor } from '../js/core/newsfeed.js';
import { browserTest, startBefore, startFrom } from './helper.mjs';

const FOOT = ['大学案内', '学長メッセージ', '沿革', '教育理念', 'アクセス', '学部・大学院', '情報科学部', '共生科学部', '大学院 総合研究科',
  '学生生活', '履修登録', '時間割', '学生相談窓口', '図書館', '入試情報', '募集要項', 'オープンキャンパス', '資料請求'];
const foot = (page) => page.$$eval('.foot .cols .head, .foot .cols a', (l) => l.map((x) => x.textContent));
const titles = (page) => page.$$eval('.news-row .title', (l) => l.map((x) => x.textContent));
const same = async (page) => (await foot(page)).filter((x, i) => x === FOOT[i]).length;

// 読めなければならない部分
async function readable(page) {
  assert.deepEqual(await page.$$eval('.nav a', (l) => l.map((x) => x.textContent)), ['大学案内', '学部・大学院', '研究', '学生生活', '入試情報', 'お知らせ']);
  assert.match(await page.textContent('.legal'), /© 藍生大学このサイトはゲーム用の架空の大学です。実在の団体とは関係ありません。最初から遊ぶ/);
}

browserTest('文字の乱れ：段階に合わせて増え、必要な部分は読める', async (page) => {
  await startBefore(page, 'message');
  await page.goto('index.html');
  assert.equal(await page.textContent('.hero h1'), '学び、つながり、未来へ。');
  assert.equal(await same(page), FOOT.length);

  await startBefore(page, 'devtool');
  await page.goto('index.html');
  await readable(page);
  assert.notEqual(await page.textContent('.hero h1'), '学び、つながり、未来へ。');
  assert.match(await page.textContent('.quick'), /履修登録の確認[\s\S]*時間割[\s\S]*学生名簿[\s\S]*学生掲示板/);
  assert.equal(await same(page), FOOT.length - 4);
  await page.waitForTimeout(3500);
  assert.notEqual(await page.textContent('.hero h1'), '学び、つながり、未来へ。');

  // 乱れた項目も、同じページへ進める
  await page.locator('.foot .cols a').first().click();
  await page.waitForSelector('h1:text-is("学長メッセージ")');

  await startBefore(page, 'record6');
  await page.goto('index.html');
  await readable(page);
  assert.equal(await same(page), 0);
});

browserTest('文字の乱れ：お知らせは、普通の題名だけが乱れる', async (page) => {
  const keep = ['もう一度、はじめまして', '学生相談窓口は、今日も開いています', '創立50周年記念誌を、まだ読んでいない方へ',
    'システム不具合に伴う科目詳細の閲覧について', '創立50周年記念誌を図書館に配架しました', '合格通知の再閲覧について',
    '学部・学科の一覧を更新しました', '後期の時間割を、もう一度公開しました', '履修登録の確認は、今回も12月25日（金）までです'];
  await startBefore(page, 'doc');
  await page.goto('news.html');
  assert.ok((await titles(page)).includes('冬季休業中の窓口対応について'));
  const counts = [];
  for (const step of ['devtool', 'record6']) {
    await startBefore(page, step);
    await page.goto('news.html');
    const list = await titles(page);
    for (const title of keep) assert.ok(list.includes(title), `${step} ${title}`);
    const usual = newsFor({ ...newProgress(), flags: STEP_IDS.slice(0, STEP_IDS.indexOf(step)) });
    counts.push(list.filter((x, i) => x !== usual[i].title).length);
    // 普通の題名は、最後の段階ではすべて乱れる
    if (step === 'record6') {
      assert.ok(list.includes('眠れない日が続いている方へ'));
      assert.equal(counts[1], list.length - keep.length - 1);
    }
  }
  assert.ok(counts[0] >= 4, String(counts));

  // 開くと元の文章で読める。検索も元の題名で動く
  await page.locator('.news-row').filter({ hasText: '12.23' }).click();
  await page.waitForSelector('h1:text-is("冬季休業中の窓口対応について")');
  await page.goto('news.html?q=冬季休業中');
  assert.equal(await page.locator('.news-row').count(), 1);
  await page.goto('search.html?q=冬季休業中');
  assert.match(await page.textContent('main'), /冬季休業中の窓口対応について/);
});

browserTest('文字の乱れ：英語版と、最後に選んだ後は乱れない', async (page) => {
  await startFrom(page, STEP_IDS);
  await page.goto('news.html?lang=en');
  assert.ok((await titles(page)).includes('Office hours during the winter break'));
  assert.match(await page.textContent('.foot'), /Message from the President/);
  for (const more of [{ ending: 'stay' }, { term: 8 }]) {
    await startFrom(page, more.term ? [] : STEP_IDS, more);
    await page.goto('index.html');
    assert.equal(await page.textContent('.hero h1'), '学び、つながり、未来へ。');
    assert.equal(await same(page), FOOT.length);
    assert.ok((await titles(page)).includes('冬季休業中の窓口対応について'));
  }
});

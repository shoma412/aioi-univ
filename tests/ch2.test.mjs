import assert from 'node:assert/strict';
import { browserTest, saved, startBefore } from './helper.mjs';

const NOT_FOUND = /該当する記録は見つかりません/;
const flags = async (page) => (await saved(page)).flags;
const names = (page) => page.$$eval('.roster td:last-child', (l) => l.filter((x) => x.textContent === '日向 律').length);

async function dragPane(page, dx, dy) {
  await page.locator('.pane').scrollIntoViewIfNeeded();
  const box = await page.locator('.pane .bar').boundingBox();
  await page.mouse.move(box.x + 60, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 60 + dx, box.y + 10 + dy, { steps: 8 });
  await page.mouse.up();
}

// 自動テストのブラウザは裏のタブも「見えている」と答えるので、切り替えを再現する
async function setHidden(page, hidden) {
  await page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (value ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

browserTest('2章：画面の操作だけで最後まで進める', async (page, context) => {
  await startBefore(page, 'timetable');
  await page.goto('index.html');
  await page.click('.student a:has-text("時間割")');
  await page.click('.timetable a:text("観察実習")');
  await page.waitForSelector('h1:text("観察実習")');
  assert.match(await page.textContent('main'), /この科目の詳細は準備中です/);
  assert.match(page.url(), /subject\.html\?term=zenki$/);
  await page.goto('news.html');
  assert.match(await page.textContent('.news-row'), /システム不具合に伴う科目詳細の閲覧について/);
  await page.click('.news-row');
  await page.waitForSelector('main .meta');
  assert.match(await page.textContent('main'), /URLの学期の表記をご確認ください/);
  await page.goto('subject.html?term=kouki');
  assert.equal(await page.textContent('#greet'), 'おかえりなさい');
  assert.match(await page.textContent('main'), /藤崎 修一/);
  await page.waitForFunction(() => document.getElementById('greet').textContent === 'ようこそ');
  await page.click('main a:has-text("受講者名簿を見る")');
  await page.waitForSelector('.roster');
  assert.equal(await names(page), 2);

  await page.click('.student a:has-text("学生掲示板")');
  await page.waitForSelector('.lower');
  assert.equal(await page.locator('.record').count(), 0);
  await dragPane(page, 500, 30);
  assert.ok((await flags(page)).includes('window'));
  const opened = context.waitForEvent('page');
  await page.click('.lower a');
  const tab = await opened;
  await tab.waitForSelector('h1:text("図書館")');
  await setHidden(page, true);
  assert.equal(await page.title(), 'ねえ、どこへ行くの');
  assert.ok(!(await flags(page)).includes('log'));
  await setHidden(page, false);
  assert.equal(await page.title(), '学生掲示板｜藍生大学');
  const record = await page.textContent('.record');
  const time = (await saved(page)).linkAt;
  assert.match(time, /^\d\d:\d\d$/);
  assert.ok(record.includes(`対象07-118 掲示板のリンクを新しいタブで開きました。（12.24 ${time}）`) && record.includes('前回より早い。'));
  assert.ok(!(await flags(page)).includes('acro'));
  await page.setViewportSize({ width: 520, height: 900 });
  await page.locator('.summary').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('aioi-univ.progress')).flags.includes('acro'));
  const heads = await page.$$eval('.summary p > span', (l) => l.map((x) => [Math.round(x.getBoundingClientRect().left), x.textContent[0]]));
  assert.equal(new Set(heads.map(([x]) => x)).size, 1);
  assert.equal(heads.length, 5);
  await tab.close();
});

browserTest('2章：前の段階が終わっていないと、直接開いても進めない', async (page) => {
  await startBefore(page, 'login');
  await page.goto('news.html');
  assert.doesNotMatch(await page.textContent('.news-list'), /システム不具合/);
  for (const path of ['news.html?id=101', 'news.html?id=1130', 'roster.html?subject=kansatsu']) {
    await page.goto(path);
    assert.match(await page.textContent('main'), NOT_FOUND, path);
  }
  await startBefore(page, 'timetable');
  await page.goto('news.html?id=101');
  await page.goto('subject.html?term=kouki');
  assert.match(await page.textContent('main'), NOT_FOUND);
  // 先に読んだお知らせは、時間割を見た時点で有効になる
  await page.goto('subject.html?term=zenki');
  await page.goto('subject.html?term=ＫＯＵＫＩ');
  assert.match(await page.textContent('main'), /受講者名簿を見る/);
  await page.goto('roster.html');
  assert.match(await page.textContent('main'), NOT_FOUND);
});

browserTest('2章：小窓を動かすまで、下の投稿は隠れている', async (page) => {
  await startBefore(page, 'window');
  for (const width of [1280, 520]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('board.html');
    const hidden = () => page.evaluate(() => {
      const pane = document.querySelector('.pane').getBoundingClientRect();
      const texts = [...document.querySelectorAll('.lower > div:first-child .meta, .lower > div:first-child p')].flatMap((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return [...range.getClientRects()];
      });
      return texts.every((r) => r.left >= pane.left && r.right <= pane.right && r.top >= pane.top && r.bottom <= pane.bottom);
    });
    assert.equal(await hidden(), true, String(width));
    assert.equal(await page.getAttribute('.lower a', 'tabindex'), '-1');
  }
  assert.ok(!(await flags(page)).includes('window'));
  await dragPane(page, 5, 5);
  assert.ok(!(await flags(page)).includes('window'));
  await dragPane(page, 0, 230);
  assert.ok((await flags(page)).includes('window'));
  await page.reload();
  assert.equal(await page.getAttribute('.lower a', 'tabindex'), '0');
});

browserTest('2章：増えた名前は、再読み込みで元に戻る', async (page) => {
  await startBefore(page, 'acro', { linkAt: '10:20' });
  await page.goto('news.html');
  assert.match(await page.textContent('.news-list'), /後期の時間割を、もう一度公開しました/);
  await page.goto('subject.html?term=kouki');
  await page.click('main .links a');
  await page.waitForSelector('.roster');
  assert.equal(await names(page), 3);
  await page.goto('board.html');
  await page.goto('roster.html?subject=kansatsu');
  assert.equal(await names(page), 3);
  await page.reload();
  assert.equal(await names(page), 2);
  await page.goto('board.html');
  await page.goto('roster.html?subject=kansatsu');
  assert.equal(await names(page), 2);
});

browserTest('2章：新しいタブから掲示板へ戻っても記録が出る', async (page, context) => {
  await startBefore(page, 'log', { spot: [600, 0] });
  await page.goto('board.html');
  const opened = context.waitForEvent('page');
  // 右クリックのメニューなど、押したことが分からない開き方
  await page.evaluate(() => {
    document.querySelector('.lower a').addEventListener('click', (e) => e.stopImmediatePropagation(), { capture: true });
  });
  await page.click('.lower a');
  const tab = await opened;
  await tab.waitForSelector('h1:text("図書館")');
  await tab.click('.student a:has-text("学生掲示板")');
  await tab.waitForSelector('.record');
  // 下の項目の図書館や、アドレスの直打ちでは記録されない
  await startBefore(page, 'log');
  await page.goto('board.html');
  await page.click('.foot a:text("図書館")');
  await page.waitForSelector('h1:text("図書館")');
  await page.goto('page.html?p=library&ref=board');
  await page.goto('board.html');
  assert.equal(await page.locator('.record').count(), 0);
});

browserTest('2章：一覧にないお知らせと、自分の投稿', async (page) => {
  await startBefore(page, 'timetable');
  await page.goto('search.html?q=受講者変更');
  await page.click('main .links a');
  await page.waitForSelector('main .meta');
  assert.match(await page.textContent('main'), /11\.30　教務[\s\S]*1名追加します/);
  await page.goto('news.html?q=受講者変更');
  assert.equal(await page.locator('.news-row').count(), 0);
  await page.goto('board.html');
  const trace = page.locator('.trace');
  assert.equal(await trace.evaluate((e) => getComputedStyle(e).color), 'rgba(0, 0, 0, 0)');
  assert.notEqual(await trace.evaluate((e) => getComputedStyle(e, '::selection').color), 'rgba(0, 0, 0, 0)');
});

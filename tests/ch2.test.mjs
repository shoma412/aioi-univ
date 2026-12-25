import assert from 'node:assert/strict';
import { browserTest, drag, saved, setHidden, startBefore, startFrom } from './helper.mjs';

const NOT_FOUND = /該当する記録は見つかりません/;
const flags = async (page) => (await saved(page)).flags;
const names = (page) => page.$$eval('.roster td:last-child', (l) => l.filter((x) => x.textContent === '日向 律').length);

const dragPane = (page, dx, dy) => drag(page, '.pane .bar', dx, dy);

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
  assert.equal(await page.locator('.post + .lower-title + .lower').count(), 1);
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
  // 窓の幅を変えなくても、1行ずつ並んで読める
  await page.locator('.summary').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('aioi-univ.progress')).flags.includes('acro'));
  for (const width of [1280, 520]) {
    await page.setViewportSize({ width, height: 900 });
    const heads = await page.$$eval('.summary p > span', (l) => l.map((x) => { const box = x.getBoundingClientRect(); return [Math.round(box.left), Math.round(box.top)]; }));
    assert.equal(new Set(heads.map(([x]) => x)).size, 1);
    assert.equal(new Set(heads.map(([, y]) => y)).size, 5);
  }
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

browserTest('2章：掲示板の下の欄の表示', async (page) => {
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

browserTest('2章：名簿の一度きりの表示', async (page) => {
  await startBefore(page, 'acro', { linkAt: '10:20' });
  await page.goto('news.html');
  assert.match(await page.textContent('.news-list'), /後期の時間割を、もう一度公開しました/);
  await page.click('.news-row:has-text("もう一度公開しました")');
  await page.waitForSelector('.back');
  assert.match(await page.textContent('main'), /12.22　教務掲載していた時間割に表示の乱れがあったため、もう一度公開しました。科目や教室に変更はありません。←/);
  await page.goto('subject.html?term=kouki');
  assert.match(await page.textContent('.rows'), /曜日・時限木曜4限教室/);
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

browserTest('2章：増えたお知らせに点が付き、開くと消える', async (page) => {
  const menu = page.locator('.nav .dot');
  const rows = page.locator('.news-row:has(.dot)');
  await startFrom(page, ['history', 'faculty', 'notice']);
  await page.goto('login.html');
  assert.equal(await menu.isVisible(), false);
  await page.fill('#student-id', '26-07-118');
  await page.click('main .entry button');
  await page.waitForSelector('h1:text("履修登録内容")');
  assert.equal(await menu.isVisible(), true);

  // 詳細のない科目は、スクロールしなくても見える所に出る
  const link = page.locator('main p a');
  assert.equal(await link.textContent(), '観察実習（木4）');
  const box = await link.boundingBox();
  assert.ok(box.y + box.height < 600, String(box.y));
  await link.click();
  await page.waitForSelector('text=この科目の詳細は準備中です。');

  // トップと一覧の両方で、増えたものだけに付く
  for (const path of ['index.html', 'news.html']) {
    await page.goto(path);
    assert.deepEqual(await rows.locator('.title').allTextContents(), ['システム不具合に伴う科目詳細の閲覧について'], path);
  }
  await page.goto('news.html?lang=en');
  assert.equal(await page.locator('.dot').count(), 0);
  await page.goto('news.html');
  await rows.click();
  await page.waitForSelector('h1:text("システム不具合")');
  assert.equal(await menu.isVisible(), false);
  await page.goto('news.html');
  assert.equal(await rows.count(), 0);
  assert.equal(await menu.isVisible(), false);
});

browserTest('2章：まとめは、小窓が文字に重なっている間は読んだことにならない', async (page) => {
  const read = async () => (await flags(page)).includes('acro');
  const open = async (spot) => {
    await startBefore(page, 'acro', { linkAt: '10:20', spot });
    await page.goto('board.html');
    await page.waitForSelector('.summary');
    await page.locator('.summary').scrollIntoViewIfNeeded();
    const [pane, text] = [await page.locator('.pane').boundingBox(), await page.locator('.summary p').boundingBox()];
    return [text.x - pane.x, text.y - pane.y, text.width];
  };
  const [dx, dy, width] = await open([0, 0]);
  assert.ok(await read());
  assert.ok(width < 500, String(width));

  await open([dx + 20, dy]);
  assert.ok(!(await read()));
  // 同じ高さでも、文字の横へどければ読める
  await dragPane(page, width + 20, 0);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('aioi-univ.progress')).flags.includes('acro'));
});

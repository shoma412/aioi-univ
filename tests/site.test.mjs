import assert from 'node:assert/strict';
import { browserTest, openSite, startBefore } from './helper.mjs';

browserTest('共通：英語版の検索とお知らせも英語で動く', async (page) => {
  await page.goto('index.html?lang=en');
  await page.fill('.find input[name=q]', 'library');
  await page.click('.find button');
  await page.waitForURL('**/search.html?lang=en&q=library');
  assert.ok(await page.locator('main .links a').count() >= 2);
  await page.goto('news.html?lang=en');
  await page.click('.chips button:has-text("Careers")');
  assert.match(page.url(), /lang=en/);
  assert.deepEqual([...new Set(await page.$$eval('.news-row .cat', (l) => l.map((x) => x.textContent)))], ['Careers']);
});

browserTest('共通：サイト内検索', async (page) => {
  await openSite(page);
  await page.fill('.find input[name=q]', '図書館');
  await page.press('.find input[name=q]', 'Enter');
  await page.waitForSelector('h1:text("検索結果")');
  assert.ok(await page.locator('main .links a').count() >= 3);
  for (const q of ['対支-2026-06', '受講者変更', '観察', '対話支援研究室 ', '']) {
    await page.goto(`search.html?q=${encodeURIComponent(q)}`);
    const names = await page.$$eval('main .links a', (l) => l.map((a) => a.textContent));
    assert.ok(names.every((n) => n.startsWith('対話支援研究室の学会発表')), `${q}: ${names}`);
  }
  await page.goto('search.html?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E');
  assert.equal(await page.locator('main img').count(), 0);
});

browserTest('共通：お知らせの分類、検索、戻る', async (page) => {
  await page.goto('news.html');
  assert.equal(await page.locator('.news-row').count(), 20);
  await page.click('.chips button:text("就職")');
  const first = await page.textContent('.news-list');
  await page.click('.news-row');
  await page.waitForSelector('.back');
  await page.goBack();
  await page.waitForSelector('.news-row');
  assert.equal(await page.textContent('.news-list'), first);
  assert.deepEqual([...new Set(await page.$$eval('.news-row .cat', (l) => l.map((x) => x.textContent)))], ['就職']);
  await page.click('.chips button:text("すべて")');
  await page.fill('.news-find', 'エレベーター');
  assert.equal(await page.locator('.news-row').count(), 1);
  await page.fill('.news-find', 'ありえない題名');
  assert.match(await page.textContent('.news-list'), /該当するお知らせはありません/);
});

browserTest('共通：無いURLでも枠と画像が表示される', async (page) => {
  for (const path of ['no-such.html', 'no-such/deep/page']) {
    await page.goto(path);
    assert.match(await page.textContent('main'), /該当する記録は見つかりません/);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.band')).backgroundColor), 'rgb(23, 69, 107)');
  }
});

// 貼った先のサービスはJavaScriptを動かさないので、配信されるHTMLそのものを見る
browserTest('共通：トップのURLを貼ったときの題名と写真', async (page) => {
  await page.goto('');
  const got = await page.evaluate(async () => {
    const doc = new DOMParser().parseFromString(await (await fetch('./')).text(), 'text/html');
    const meta = (name) => doc.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.content;
    const root = meta('og:url');
    const image = new Image();
    image.src = meta('og:image').replace(root, './');
    await image.decode();
    return {
      root, title: meta('og:title'), same: meta('og:title') === doc.title, image: meta('og:image'), card: meta('twitter:card'),
      size: [meta('og:image:width'), meta('og:image:height')].map(Number), real: [image.naturalWidth, image.naturalHeight],
    };
  });
  assert.equal(got.root, 'https://shoma412.github.io/aioi-univ/');
  assert.equal(got.title, '藍生大学 公式サイト');
  assert.ok(got.same);
  assert.equal(got.image, `${got.root}img/hero.jpg`);
  assert.equal(got.card, 'summary_large_image');
  assert.deepEqual(got.size, got.real);
});

browserTest('共通：トップを開いてすぐ、最初の用件が見えて押せる', async (page) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openSite(page);
  const alert = page.locator('.alert');
  const box = await alert.boundingBox();
  assert.ok(box.y + box.height < 400, String(box.y));
  assert.ok((await page.locator('.quick').boundingBox()).y < 720);
  assert.deepEqual(await page.$$eval('.band a', (l) => l.map((x) => x.textContent)), ['アクセス', 'English']);
  assert.equal(await page.locator('main .chips').count(), 0);
  assert.equal(await page.locator('.news-row').count(), 8);
  await alert.click();
  await page.waitForSelector('#student-id');
  // 帯から外したページも、検索からは開ける
  for (const title of ['受験生の方', '在学生の方', '卒業生の方', '企業・研究者の方']) {
    await page.goto(`search.html?q=${encodeURIComponent(title)}`);
    await page.click(`main .links a:has-text("${title}")`);
    await page.waitForSelector(`h1:text-is("${title}")`);
  }
});

// 一覧の上から下まで「次」だけで進み、「前」で同じ道を戻れるか
browserTest('共通：お知らせから前後のお知らせへ飛べる', async (page) => {
  for (const lang of ['', '?lang=en']) {
    await page.goto(`news.html${lang}`);
    const list = await page.$$eval('.news-row', (l) => l.map((a) => [a.href, a.querySelector('.title').textContent]));
    await page.click('.news-row');
    for (let i = 0; i < list.length; i += 1) {
      await page.waitForURL(list[i][0]);
      await page.waitForSelector('.news-nav');
      const near = await page.$$eval('.news-nav a', (l) => l.map((a) => [a.className, a.href, a.querySelector('.title').textContent]));
      assert.deepEqual(near, [i > 0 && ['prev', ...list[i - 1]], i + 1 < list.length && ['next', ...list[i + 1]]].filter(Boolean));
      if (i + 1 < list.length) await page.click('.news-nav .next');
    }
    await page.click('.news-nav .prev');
    await page.waitForURL(list.at(-2)[0]);
    await page.click('.back a');
    await page.waitForSelector('.news-find');
  }
  // お知らせから来ていないとき、知らない番号のとき
  await page.goto('history.html');
  await page.waitForSelector('main h1');
  assert.equal(await page.locator('.news-nav, .back').count(), 0);
  await page.goto('history.html?news=9999');
  await page.waitForSelector('.back');
  assert.equal(await page.locator('.news-nav').count(), 0);
});

browserTest('共通：新しく増えたお知らせは、前後の欄でも点が付く', async (page) => {
  await startBefore(page, 'message');
  await page.goto('news.html');
  const rows = page.locator('.news-row');
  const fresh = await page.$$eval('.news-row', (l) => l.findIndex((a) => a.querySelector('.dot')));
  assert.ok(fresh >= 0);
  await rows.nth(fresh + 1).click();
  await page.waitForSelector('.news-nav .prev .dot');
  await page.click('.news-nav .prev');
  await page.waitForSelector('.news-nav .next');
  await page.click('.news-nav .next');
  await page.waitForSelector('.news-nav .prev');
  assert.equal(await page.locator('.news-nav .prev .dot').count(), 0);
});

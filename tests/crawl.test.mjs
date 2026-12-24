import assert from 'node:assert/strict';
import { browserTest, startFrom } from './helper.mjs';

const JAPANESE = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;

const WORKERS = 4;

// start から同じサイト内のリンクをすべてたどる。4つのタブで手分けする
async function crawl(page, context, start, check, links = 'a') {
  await page.goto(start);
  const origin = new URL(page.url()).origin;
  const found = new Set([page.url()]);
  const queue = [...found];
  let busy = 0;
  const work = async (tab) => {
    while (queue.length || busy) {
      const href = queue.shift();
      if (!href) {
        await new Promise((ok) => setTimeout(ok, 10));
        continue;
      }
      busy += 1;
      try {
        await tab.goto(href);
        await tab.waitForSelector('main');
        await check(tab, href);
        for (const next of await tab.$$eval(links, (list) => list.map((a) => a.href.split('#')[0]))) {
          assert.ok(next.startsWith(origin), `${href} → ${next}`);
          if (!found.has(next)) {
            found.add(next);
            queue.push(next);
          }
        }
      } finally {
        busy -= 1;
      }
    }
  };
  const tabs = [page];
  while (tabs.length < WORKERS) tabs.push(await context.newPage());
  await Promise.all(tabs.map(work));
  return found;
}

async function noBroken(page, href) {
  assert.equal(await page.locator('.deny').count(), 0, href);
  const broken = await page.$$eval('img', async (list) => {
    await Promise.all(list.map((i) => i.decode().catch(() => {})));
    return list.filter((i) => !i.naturalWidth).map((i) => i.src);
  });
  assert.deepEqual(broken, [], href);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(wide <= 0, `横にはみ出している：${href}`);
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 1);
}

browserTest('共通：ログイン前の全リンクが開ける', async (page, context) => {
  const done = await crawl(page, context, 'index.html', noBroken);
  assert.ok(done.size > 40, String(done.size));
});

browserTest('共通：ログイン後の全リンクが開ける', async (page, context) => {
  await startFrom(page, ['history', 'faculty', 'notice', 'login']);
  await crawl(page, context, 'index.html', noBroken);
});

browserTest('共通：英語版に日本語が混ざらない', async (page, context) => {
  const done = await crawl(page, context, 'index.html?lang=en', async (tab, href) => {
    assert.match(href, /lang=en/);
    await noBroken(tab, href);
    const text = await tab.evaluate(() => {
      const copy = document.documentElement.cloneNode(true);
      copy.querySelectorAll('script, noscript, [lang=ja]').forEach((x) => x.remove());
      const attrs = [...copy.querySelectorAll('*')].flatMap((e) => ['alt', 'placeholder', 'aria-label', 'value'].map((a) => e.getAttribute(a)));
      return [copy.textContent, ...attrs].join(' ');
    });
    assert.doesNotMatch(text, JAPANESE, href);
  }, 'a:not([lang=ja])');
  assert.ok(done.size > 40, String(done.size));
  await page.click('a[lang=ja]');
  await page.waitForSelector('.hero');
  assert.equal(await page.getAttribute('html', 'lang'), 'ja');
});

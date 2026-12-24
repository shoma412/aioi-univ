// リンクをすべてたどる処理。テストは crawl-*.test.mjs に分けて同時に動かす
import assert from 'node:assert/strict';

const WORKERS = 4;

// start から同じサイト内のリンクをすべてたどる。4つのタブで手分けする
export async function crawl(page, context, start, check, links = 'a') {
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

export async function noBroken(page, href) {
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

import assert from 'node:assert/strict';
import { crawl, noBroken } from './crawl.mjs';
import { browserTest } from './helper.mjs';

const JAPANESE = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;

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
  await page.click('.opening button');
  await page.waitForSelector('.hero');
  assert.equal(await page.getAttribute('html', 'lang'), 'ja');
});

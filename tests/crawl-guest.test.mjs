import assert from 'node:assert/strict';
import { crawl, noBroken } from './crawl.mjs';
import { browserTest, openSite } from './helper.mjs';

browserTest('共通：ログイン前の全リンクが開ける', async (page, context) => {
  await openSite(page);
  const done = await crawl(page, context, 'index.html', noBroken);
  assert.ok(done.size > 40, String(done.size));
});

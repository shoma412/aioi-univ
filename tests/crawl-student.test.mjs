import { crawl, noBroken } from './crawl.mjs';
import { browserTest, startFrom } from './helper.mjs';

browserTest('共通：ログイン後の全リンクが開ける', async (page, context) => {
  await startFrom(page, ['history', 'faculty', 'notice', 'login']);
  await crawl(page, context, 'index.html', noBroken);
});

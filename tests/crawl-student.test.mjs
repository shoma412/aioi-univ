import { STEP_IDS } from '../js/core/flow.js';
import { crawl, noBroken } from './crawl.mjs';
import { browserTest, startFrom } from './helper.mjs';

browserTest('共通：ログイン後の全リンクが開ける', async (page, context) => {
  await startFrom(page, STEP_IDS, { linkAt: '10:20', shown: ['action', 'note', 'last'] });
  await crawl(page, context, 'index.html', noBroken);
});

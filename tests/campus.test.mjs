import assert from 'node:assert/strict';
import { browserTest, startBefore } from './helper.mjs';

browserTest('寄り道：ログイン後だけ、学生生活から開ける', async (page) => {
  await startBefore(page, 'login');
  await page.goto('page.html?p=life');
  assert.doesNotMatch(await page.textContent('main'), /利用履歴|再発行/);
  for (const path of ['meals.html', 'reissue.html']) {
    await page.goto(path);
    assert.match(await page.textContent('main'), /該当する記録は見つかりません/, path);
  }
  await startBefore(page, 'timetable');
  await page.goto('page.html?p=life');
  await page.click('main .links a:has-text("学生食堂の利用履歴")');
  await page.waitForSelector('.roster');
  assert.ok(await page.locator('.roster tbody tr').count() >= 20);
  assert.doesNotMatch(await page.textContent('main'), /118|日向/);
  await page.goto('search.html?q=再発行');
  assert.equal(await page.locator('main .links a').count(), 0);
});

browserTest('寄り道：申請書は、印刷したときだけ表示が増える', async (page) => {
  await startBefore(page, 'timetable');
  await page.goto('page.html?p=life');
  await page.click('main .links a:has-text("学生証の再発行")');
  await page.waitForSelector('.application');
  assert.match(await page.textContent('.application'), /日向 律学籍番号26-07-118/);
  assert.equal(await page.locator('.frame span').isVisible(), false);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.frame span').isVisible(), true);
  assert.equal((await page.pdf()).toString('latin1').match(/\/Type\s*\/Page\b/g).length, 1);
});

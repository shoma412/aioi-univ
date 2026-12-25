import assert from 'node:assert/strict';
import { STEP_IDS } from '../js/core/flow.js';
import { GOALS } from '../js/data/goal.js';
import { browserTest, openSite, saved, startBefore, startFrom } from './helper.mjs';

const LIMIT = '12月25日（金）まで';
const textOf = (goal, limit = LIMIT) => `重要${goal.text.replace('{limit}', limit)}`;
const upTo = (id) => STEP_IDS.slice(0, STEP_IDS.indexOf(id) + 1);
const isText = (page, text) => page.waitForFunction((x) => document.querySelector('.alert')?.textContent.startsWith(x), text);

browserTest('始まりの画面：最初だけ出て、閉じるまで時間を数えない', async (page) => {
  await page.goto('');
  await page.waitForSelector('.opening');
  assert.equal(await page.locator('header, .foot').count(), 0);
  assert.match(await page.textContent('.opening'), /^12月24日。あなたは、藍生大学の学生、日向 律です。.*目的大学が日向 律に隠していることを突き止める/);
  await page.waitForTimeout(1500);
  assert.equal(await saved(page), null);
  await page.reload();
  await page.click('.opening button');
  await page.waitForSelector('#hero');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('aioi-univ.progress')).active > 0);
  await page.reload();
  await page.waitForSelector('#hero');
  // 最初から遊ぶときは、もう一度出る
  page.once('dialog', (d) => d.accept());
  await page.click('#restart');
  await page.waitForSelector('.opening');
});

browserTest('始まりの画面：英語版と、進んだ後には出ない', async (page) => {
  await page.goto('index.html?lang=en');
  await page.waitForSelector('main h1');
  assert.equal(await page.locator('.opening, .alert').count(), 0);
  await startFrom(page, ['history']);
  await page.goto('index.html');
  await page.waitForSelector('#hero');
});

browserTest('重要：どのページにも今の用件が出て、押した先が開ける', async (page) => {
  await openSite(page);
  for (const goal of GOALS) {
    await startFrom(page, goal.after ? upTo(goal.after) : [], { once: ['opening', 'greet', 'row', 'row-gone'], linkAt: '10:20' });
    for (const path of ['index.html', 'news.html', 'page.html?p=library', 'members.html', 'search.html?q=図書館']) {
      await page.goto(path);
      await page.waitForSelector('.alert');
      assert.equal(await page.locator('.alert').count(), 1);
      assert.equal(await page.textContent('.alert'), textOf(goal) + (goal.go ?? ''), path);
    }
    if (!goal.to) {
      assert.equal(await page.locator('a.alert').count(), 0);
      continue;
    }
    await page.click('a.alert');
    await page.waitForURL(`**/${goal.to}`);
    // 着いたページでは、同じページへの案内を出さない
    await page.waitForSelector('div.alert');
    assert.equal(await page.locator('.deny').count(), 0);
    assert.doesNotMatch(await page.textContent('main'), /ページが表示できません/);
  }
});

browserTest('重要：ページを開き直さなくても替わり、印刷には出ない', async (page) => {
  await startBefore(page, 'message');
  await page.goto('document.html');
  await isText(page, textOf(GOALS[3]));
  await page.fill('main .entry input', 'おかえり');
  await page.click('main .entry button');
  await isText(page, textOf(GOALS[4]));
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.alert').isVisible(), false);
});

browserTest('重要：最後に選んだ後と次の学期は、トップだけに出る', async (page) => {
  for (const [more, limit] of [[{ ending: 'stay' }, LIMIT], [{ term: 8 }, '2027年2月5日（金）まで']]) {
    await startFrom(page, more.term ? [] : STEP_IDS, more);
    await page.goto('index.html');
    await isText(page, textOf(GOALS[0], limit));
    await page.goto('board.html');
    await page.waitForSelector('.post');
    assert.equal(await page.locator('.alert').count(), 0);
  }
});

browserTest('重要：狭い画面でも、はみ出さない', async (page) => {
  await page.setViewportSize({ width: 420, height: 800 });
  await page.goto('');
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.waitForSelector('.opening');
  assert.ok(await wide() <= 0);
  for (const goal of GOALS.slice(1)) {
    await startFrom(page, upTo(goal.after));
    await page.goto('members.html');
    await page.waitForSelector('.alert');
    assert.ok(await wide() <= 0, goal.after);
  }
});

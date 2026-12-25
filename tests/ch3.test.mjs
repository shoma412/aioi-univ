import assert from 'node:assert/strict';
import { browserTest, saved, startBefore } from './helper.mjs';

const DENIED = /あなたは、まだそれを知らないはずです。/;
const flags = async (page) => (await saved(page)).flags;

async function send(page, value) {
  await page.fill('.panel .entry input', value);
  await page.click('.panel .entry button');
}

browserTest('3章：画面の操作だけで最後まで進める', async (page) => {
  await startBefore(page, 'lablink');
  await page.goto('kyosei.html');
  assert.equal(await page.locator('.labs li').last().textContent(), '対話支援研究室');
  assert.equal(await page.locator('.labs .last').evaluate((e) => getComputedStyle(e).color), 'rgb(185, 193, 205)');
  await page.keyboard.press('Control+a');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('aioi-univ.progress')).flags.includes('lablink'));
  await page.click('.labs .last');
  await page.waitForSelector('.greeting');

  // 図のまわりの表示
  const fine = await page.locator('.fine span').evaluate((e) => ({
    size: parseFloat(getComputedStyle(e, '::after').fontSize) * (e.getBoundingClientRect().width / e.offsetWidth), text: e.textContent }));
  assert.ok(Math.abs(fine.size - 2) < 0.05, String(fine.size));
  assert.equal(fine.text, '');
  await page.keyboard.press('Control+a');
  assert.doesNotMatch(await page.evaluate(() => getSelection().toString()), /ともいき/);

  await send(page, 'おかえり');
  assert.equal(await page.textContent('.error'), '閲覧コードが正しくありません。');
  await send(page, '　ともいき ');
  await page.waitForSelector('.document');
  assert.equal(await page.textContent('.viewers'), '閲覧者数：0');
  assert.equal(await page.locator('.sheet-2').isVisible(), false);
  await page.waitForFunction(() => document.querySelector('.viewers').textContent === '閲覧者数：2');

  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.sheet-2').isVisible(), true);
  assert.equal(await page.locator('.foot').isVisible(), false);
  assert.equal(await page.locator('.panel').isVisible(), false);
  const pdf = (await page.pdf()).toString('latin1');
  assert.equal(pdf.match(/\/Type\s*\/Page\b/g).length, 2);
  await page.emulateMedia({ media: null });

  await send(page, 'ともいき');
  assert.equal(await page.textContent('.error'), '担当者連絡用コードが正しくありません。');
  await send(page, 'おかえり');
  assert.equal(await page.textContent('#greet'), 'おかえりなさい');
  assert.match(await page.textContent('.reply'), /三度たたいて。前のあなたも/);
  await page.waitForFunction(() => document.querySelector('.panel input').value === 'ただいま');
  assert.equal(await page.textContent('#greet'), 'ようこそ');
  assert.ok((await flags(page)).includes('message'));
});

browserTest('3章：前の段階が終わっていないと、直接開いても進めない', async (page) => {
  await startBefore(page, 'acro');
  await page.goto('kyosei.html');
  assert.equal(await page.locator('.labs .last').count(), 0);
  await startBefore(page, 'lablink');
  for (const path of ['lab.html', 'document.html']) {
    await page.goto(path);
    assert.match(await page.textContent('main'), DENIED, path);
  }
  await startBefore(page, 'doc');
  await page.goto('document.html');
  assert.match(await page.textContent('main'), DENIED);
  await page.goto('search.html?q=対話支援');
  assert.equal(await page.locator('main .links a').count(), 1);
});

// 読み込みの間に進まないように、時計を止めてから開く
async function openStill(page, before, path) {
  await startBefore(page, before);
  await page.clock.install({ time: new Date('2026-12-24T10:00:00') });
  await page.clock.pauseAt(new Date('2026-12-24T10:01:00'));
  await page.goto(path);
}
const trembles = (page, name) => page.locator(name).evaluate((e) => getComputedStyle(e).animationName === 'tremble');
const turned = (page) => trembles(page, '.portrait');

browserTest('3章：写真は数秒後に一度だけ切り替わる', async (page) => {
  await openStill(page, 'doc', 'lab.html');
  await page.locator('.other').evaluate((e) => e.decode());
  await page.clock.runFor(2900);
  assert.equal(await turned(page), false);
  await page.clock.runFor(200);
  assert.equal(await turned(page), true);
  assert.equal(await page.locator('.other').evaluate((e) => getComputedStyle(e).opacity), '1');
  await page.clock.runFor(1300);
  assert.equal(await turned(page), false);
  await page.reload();
  await page.locator('.other').evaluate((e) => e.decode());
  await page.clock.runFor(6000);
  assert.equal(await turned(page), false);
});

browserTest('3章：写真が見えていない間は、切り替わらずに待つ', async (page) => {
  await openStill(page, 'doc', 'lab.html');
  await page.locator('.other').evaluate((e) => e.decode());
  // 大きく拡大したときと同じ広さにする
  await page.setViewportSize({ width: 256, height: 180 });
  await page.locator('.fine').evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.clock.runFor(20000);
  assert.equal((await saved(page)).once.includes('glance'), false);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.clock.runFor(3100);
  assert.equal(await turned(page), true);
});

browserTest('3章：閲覧者数は、見えているときに一度だけ変わる', async (page) => {
  await openStill(page, 'message', 'document.html');
  const text = () => page.textContent('.viewers');
  await page.setViewportSize({ width: 256, height: 180 });
  await page.clock.runFor(20000);
  assert.equal(await text(), '閲覧者数：0');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.clock.runFor(2900);
  assert.equal(await text(), '閲覧者数：0');
  await page.clock.runFor(200);
  assert.equal(await text(), '閲覧者数：2');
  assert.equal(await trembles(page, '.viewers'), true);
  await page.clock.runFor(1300);
  assert.equal(await trembles(page, '.viewers'), false);
  await page.reload();
  assert.equal(await text(), '閲覧者数：2');
  await page.clock.runFor(6000);
  assert.equal(await trembles(page, '.viewers'), false);
});

browserTest('3章：お知らせと英語版が変わる', async (page) => {
  await startBefore(page, 'lablink');
  await page.goto('page.html?p=research&lang=en');
  assert.equal(await page.locator('main .links a:has-text("Dialogue")').count(), 0);
  await page.goto('page.html?p=lab_taiwa&lang=en');
  assert.match(await page.textContent('main'), /No matching record/);
  await startBefore(page, 'message');
  await page.goto('news.html');
  assert.match(await page.textContent('.news-list'), /もう一度、はじめまして[\s\S]*今回も12月25日（金）までです/);
  await page.goto('page.html?p=research&lang=en');
  await page.click('main .links a:has-text("Dialogue Support Laboratory")');
  await page.waitForSelector('h1:text("Dialogue Support Laboratory")');
  assert.doesNotMatch(await page.textContent('main'), /Current term/);
  await startBefore(page, 'devtool');
  await page.goto('page.html?p=lab_taiwa&lang=en');
  assert.match(await page.textContent('main'), /Current term7/);
});

browserTest('3章：資料の2ページ目が印刷用だと画面に出て、印刷には出ない', async (page) => {
  await startBefore(page, 'message');
  await page.goto('document.html');
  const note = page.locator('.sheet-1 .page');
  assert.equal(await note.innerText(), '1 / 2（2ページ目は印刷用）');
  assert.equal(await page.locator('.sheet-2').isVisible(), false);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await note.innerText(), '1 / 2');
  assert.equal(await page.locator('.sheet-2 .page').innerText(), '2 / 2');
});

browserTest('3章：お知らせの隅の文字は、1件だけに出る', async (page) => {
  await startBefore(page, 'message');
  await page.goto('news.html?id=102');
  await page.waitForSelector('h1:text-is("もう一度、はじめまして")');
  assert.equal(await page.textContent('.corner'), 'C+P');
  await page.goto('news.html?id=100');
  await page.waitForSelector('.news-nav');
  assert.equal(await page.locator('.corner').count(), 0);
});

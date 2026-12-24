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
  assert.equal(await page.locator('.labs .last').evaluate((e) => getComputedStyle(e).color), 'rgb(255, 255, 255)');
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

browserTest('3章：写真は数秒後に一度だけ切り替わる', async (page) => {
  await startBefore(page, 'doc');
  // 読み込みの間に進まないように、時計を止めてから開く
  await page.clock.install({ time: new Date('2026-12-24T10:00:00') });
  await page.clock.pauseAt(new Date('2026-12-24T10:01:00'));
  await page.goto('lab.html');
  const on = () => page.locator('.other').evaluate((e) => e.classList.contains('on'));
  await page.clock.runFor(3900);
  assert.equal(await on(), false);
  await page.clock.runFor(300);
  assert.equal(await on(), true);
  await page.clock.runFor(800);
  assert.equal(await on(), false);
  await page.reload();
  await page.clock.runFor(4300);
  assert.equal(await on(), false);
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

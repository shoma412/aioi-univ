// ブラウザのテストで共通に使う処理。PCに入っている Chrome と Edge を動かす
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { STEP_IDS } from '../js/core/flow.js';
import { serve } from './server.mjs';

const CHANNELS = (process.env.BROWSERS ?? 'chrome,msedge').split(',');

// 1件ごとに新しい保存領域で動かし、画面のエラーがあれば失敗にする。
// 2つのブラウザは独立しているので同時に動かす
export function browserTest(name, run) {
  test(name, { concurrency: CHANNELS.length }, (t) => Promise.all(CHANNELS.map((channel) => t.test(channel, () => inBrowser(channel, run)))));
}

async function inBrowser(channel, run) {
  const context = await browsers[channel].newContext({ viewport: { width: 1280, height: 900 }, baseURL: base });
  context.setDefaultTimeout(10000);
  const errors = [];
  context.on('page', (page) => {
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('no-such')) errors.push(`${r.status()} ${r.url()}`); });
  });
  try {
    await run(await context.newPage(), context);
    if (errors.length) throw new Error(errors.join('\n'));
  } finally {
    await context.close();
  }
}

const browsers = {};
let base;
let server;

before(async () => {
  server = await serve();
  base = `http://127.0.0.1:${server.address().port}/`;
  for (const channel of CHANNELS) browsers[channel] = await chromium.launch({ channel, args: ['--disable-gpu', '--disable-extensions'] });
});

after(async () => {
  for (const b of Object.values(browsers)) await b.close();
  server.close();
});

export const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('aioi-univ.progress')));

// 何もない状態でトップを開き、始まりの画面を閉じる
export async function openSite(page) {
  await page.goto('');
  await page.click('.opening button');
  await page.waitForSelector('#hero');
}

// 指定した段階まで終わった状態から始める
export async function startFrom(page, flags, more = {}) {
  await page.goto('index.html');
  await page.evaluate((data) => localStorage.setItem('aioi-univ.progress', JSON.stringify(data)),
    { v: 1, seen: flags, flags, idle: 0, active: 0, hints: [], read: [], ...more });
}

// その段階の直前まで終わった状態から始める
export const startBefore = (page, id, more) => startFrom(page, STEP_IDS.slice(0, STEP_IDS.indexOf(id)), more);

// 自動テストのブラウザは裏のタブも「見えている」と答えるので、切り替えを再現する
export async function setHidden(page, hidden) {
  await page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (value ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

// 部品をつかんで動かす
export async function drag(page, handle, dx, dy) {
  await page.locator(handle).evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const box = await page.locator(handle).boundingBox();
  const [x, y] = [box.x + 60, box.y + 10];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 8 });
  await page.mouse.up();
}

// 最後の画面の動きを終わらせる
export async function finishEnd(page) {
  await page.waitForSelector('.end', { state: 'attached' });
  await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  await page.waitForFunction(() => !document.getElementById('app').childElementCount);
}

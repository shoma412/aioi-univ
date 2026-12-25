// 画面の上での動きを残し、小さな画面で再生する。保存先はこのブラウザの中だけ
import { h, svg } from './dom.js';
import { progress } from './state.js';
import { read, write } from './store.js';
import { TRAIL } from '../data/ending.js';

const KEY = 'trail';
const STEP = 50; // 記録する間隔
const PAUSE = 1500; // 止まっていた時間は、ここまで縮める
const LENGTH = 25000; // 残す長さ
const FEWEST = 10; // これより少なければ残さない
const REST = 1500; // 場面の終わりで止まる時間

const now = () => performance.now();

// 今の画面での動きを記録し始める。keep を呼ぶと残す。
// list は [時間, 横, 縦, スクロール, 押したら 1／入力したらその文字] の並び
export function watch(name) {
  if (progress().term !== 7) return { keep() {} };
  const shot = { w: document.documentElement.clientWidth, h: window.innerHeight, html: document.getElementById('app').innerHTML };
  let list = [];
  let text = '';
  let clock = 0;
  let last = now();
  let spot = [0, 0];
  const add = (extra) => {
    clock += Math.min(now() - last, PAUSE);
    last = now();
    list.push([Math.round(clock), ...spot, Math.round(window.scrollY), extra]);
    while (list[0][0] < clock - LENGTH) {
      const [, , , , old] = list.shift();
      if (typeof old === 'string') text = old;
    }
  };
  const place = (e) => { spot = [Math.round(e.clientX), Math.round(e.clientY)]; };
  const gone = new AbortController();
  const on = (type, run) => window.addEventListener(type, run, { capture: true, passive: true, signal: gone.signal });
  on('pointermove', (e) => { place(e); if (now() - last >= STEP) add(0); });
  on('pointerdown', (e) => { place(e); add(1); });
  on('scroll', () => { if (now() - last >= STEP) add(0); });
  on('input', (e) => { if (e.target.closest('main')) add(e.target.value); });
  return {
    keep() {
      add(0);
      gone.abort();
      if (list.length < FEWEST) return;
      const [start] = list[0];
      list = list.map(([t, ...rest]) => [t - start, ...rest]);
      write(KEY, { ...read(KEY), [name]: { ...shot, at: new Date().toTimeString().slice(0, 5), text, list } });
    },
  };
}

const good = (x) => x && x.w > 0 && x.h > 0 && typeof x.html === 'string' && /^\d\d:\d\d$/.test(x.at) && Array.isArray(x.list) && x.list.length > 0;

const POINTER = '<svg class="replay-pointer" width="18" height="24" viewBox="0 0 18 24" aria-hidden="true"><path d="M1 1v18l5-4 3 7 3-1-3-7h7z" fill="#111" stroke="#fff" stroke-width="1.4"/></svg>';

// 残っている場面を順に繰り返す小さな画面。何も残っていなければ null
export function replay() {
  const saved = read(KEY) ?? {};
  const scenes = TRAIL.scenes.map(([key, title]) => ({ ...saved[key], title })).filter(good);
  if (!scenes.length) return null;

  const box = h('div', { class: 'replay', role: 'img', 'aria-label': TRAIL.title });
  const label = h('div', { class: 'replay-label' });
  const sheet = h('div', { class: 'replay-page' });
  const pointer = svg(POINTER);
  const style = h('link', { rel: 'stylesheet', href: 'css/site.css' });
  // 今のページの部品と混ざらないように分ける
  box.attachShadow({ mode: 'closed' }).append(style, sheet, pointer);

  let scene;
  let input;
  let time;
  let next;
  const open = (one) => {
    scene = one;
    time = 0;
    next = 0;
    sheet.innerHTML = scene.html;
    sheet.style.width = `${scene.w}px`;
    box.style.aspectRatio = `${scene.w} / ${scene.h}`;
    input = sheet.querySelector('main input');
    if (input) input.value = scene.text;
    const [hour, minute] = scene.at.split(':').map(Number);
    label.textContent = `${scene.title}（${hour}時${minute}分）`;
  };

  const draw = () => {
    const { list } = scene;
    while (next < list.length && list[next][0] <= time) {
      const extra = list[next][4];
      if (typeof extra === 'string' && input) input.value = extra;
      if (extra === 1) pointer.animate([{ scale: 1 }, { scale: 0.6 }, { scale: 1 }], 260);
      next += 1;
    }
    const from = list[Math.max(next - 1, 0)];
    const to = list[Math.min(next, list.length - 1)];
    // 止まっていた後は、動き出す直前まで同じ場所に置く
    const span = Math.min(to[0] - from[0], STEP * 3);
    const part = span > 0 ? Math.max(0, 1 - (to[0] - time) / span) : 1;
    const [x, y, scroll] = [1, 2, 3].map((i) => from[i] + (to[i] - from[i]) * part);
    const size = box.clientWidth / scene.w;
    sheet.style.transform = `scale(${size}) translateY(${-scroll}px)`;
    pointer.style.transform = `translate(${x * size}px, ${y * size}px)`;
  };

  let before;
  const frame = (at) => {
    if (!box.isConnected) return;
    time += Math.min(at - (before ?? at), 100);
    before = at;
    if (time > scene.list.at(-1)[0] + REST) open(scenes[(scenes.indexOf(scene) + 1) % scenes.length]);
    draw();
    requestAnimationFrame(frame);
  };
  open(scenes[0]);
  style.addEventListener('load', () => requestAnimationFrame(frame));
  return [label, box];
}

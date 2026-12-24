// 最後の画面。文章は順番に現れる。動きは CSS で行う
import { END } from '../data/end.js';
import { h } from './dom.js';
import { restart } from './state.js';

const LINE = 1.2;

const show = (tag, props, at, text) => h(tag, { ...props, style: `animation-delay: ${at.toFixed(1)}s` }, text);
const button = (name, at, onclick) => show('button', { type: 'button', onclick }, at, name);

// 今のページを wait 秒見せてから覆い、暗くなり終わったら下のページを片づける
function cover(kind, wait, ...children) {
  const app = document.getElementById('app');
  const screen = h('section', { class: `end ${kind}`, style: `animation-delay: ${wait}s` }, children);
  screen.addEventListener('animationend', (e) => { if (e.target === screen) app.replaceChildren(); });
  document.querySelector('.devtool')?.remove();
  app.inert = true;
  document.title = '藍生大学';
  document.body.append(screen);
}

// lines は消えていく行。開き直したときは渡さず、最後の部分だけを出す
export function sleep(lines) {
  const gone = lines ? 5 + lines.length * LINE + 2.4 : 0;
  const start = lines ? gone + 1.8 : 0.6;
  cover('dark', 0,
    lines && h('div', {}, h('div', { class: 'leave', style: `animation-delay: ${gone.toFixed(1)}s` },
      show('h1', {}, 2, END.over), show('p', {}, 3.5, END.erase),
      h('div', { class: 'lines' }, lines.map((line, i) => show('p', {}, 5 + i * LINE, line))))),
    h('div', {}, show('h1', {}, start, END.night), show('p', {}, start + 2, END.wish),
      h('div', { class: 'go' }, button(END.wake, start + 4.5, () => {
        restart(8);
        location.href = 'index.html';
      }))),
    show('p', { class: 'mark' }, start + 4.5, END.mark));
}

export function stop(askRestart) {
  cover('night', 0,
    h('div', {}, show('h1', {}, 2, END.stopped), show('p', {}, 4, END.cut), show('p', { class: 'watch' }, 7, END.watch),
      h('div', { class: 'go' }, button(END.back, 9.5, () => { location.href = 'board.html'; }), button(END.again, 9.5, askRestart))),
    show('p', { class: 'mark' }, 9.5, END.mark));
}

// 全体の終わり。暗い画面が消えた後に、明るい画面を重ねる
export function finish(askRestart) {
  cover('dark', 1.2,
    h('div', {}, h('div', { class: 'leave', style: 'animation-delay: 9.5s' },
      show('h1', {}, 3.4, END.now), show('p', {}, 6, END.sooner))),
    h('div', { class: 'last', style: 'animation-delay: 11.5s' }, h('div', {},
      show('p', { class: 'title' }, 14, END.title), show('h1', {}, 15.5, END.fin), show('p', { class: 'thanks' }, 18, END.thanks),
      h('div', { class: 'go' }, button(END.again, 20, askRestart)))));
}

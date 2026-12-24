// 最後の画面。文章は順番に現れる。動きは CSS で行う
import { END } from '../data/end.js';
import { h } from './dom.js';
import { restart } from './state.js';

const LINE = 1.2;

const show = (tag, props, at, text) => h(tag, { ...props, style: `animation-delay: ${at.toFixed(1)}s` }, text);
const button = (name, at, onclick) => show('button', { type: 'button', onclick }, at, name);

// 今のページを覆い、暗くなり終わったら下のページを片づける
function cover(kind, ...children) {
  const app = document.getElementById('app');
  const screen = h('section', { class: `end ${kind}` }, children);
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
  cover('dark',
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
  const go = (name, href) => button(name, 9.5, () => { location.href = href; });
  cover('night',
    h('div', {}, show('h1', {}, 2, END.stopped), show('p', {}, 4, END.cut), show('p', { class: 'watch' }, 7, END.watch),
      h('div', { class: 'go' }, go(END.back, 'board.html'), go(END.choose, 'record.html?id=07-118'), button(END.again, 9.5, askRestart))),
    show('p', { class: 'mark' }, 9.5, END.mark));
}

// 全体の終わり。暗い画面が消えた後に、明るい画面を重ねる。times は前の周と今の周の時間
export function finish(askRestart, times) {
  const sooner = times ? 7.6 : 4.8;
  const last = sooner + 5.4;
  cover('dark',
    h('div', {}, h('div', { class: 'leave', style: `animation-delay: ${(sooner + 3.5).toFixed(1)}s` },
      show('h1', {}, 2.2, END.now),
      times && h('div', { class: 'times' }, show('p', {}, 4.2, `${END.before}　${times.before}`), show('p', {}, 5.4, `${END.this}　${times.now}`)),
      (!times || times.sooner) && show('p', {}, sooner, END.sooner))),
    h('div', { class: 'last', style: `animation-delay: ${last.toFixed(1)}s` }, h('div', {},
      show('p', { class: 'title' }, last + 2.5, END.title), show('h1', {}, last + 4, END.fin), show('p', { class: 'thanks' }, last + 6.5, END.thanks),
      h('div', { class: 'go' }, button(END.again, last + 8.5, askRestart)))));
}

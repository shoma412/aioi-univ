// 共有ページ
import { h, params } from './core/dom.js';
import { notFound, rows } from './core/generic.js';
import { boot, lang, render } from './core/shell.js';
import { hasSave, restart } from './core/state.js';
import { clock } from './core/time.js';
import { SHARE } from './data/ending.js';

function share() {
  const [t, count] = [params.get('t') ?? '', params.get('h') ?? ''];
  if (lang === 'en' || !/^\d{1,6}$/.test(t) || !/^\d{1,2}$/.test(count)) return notFound();
  const start = () => {
    restart();
    location.href = 'index.html';
  };
  const ask = h('div', { role: 'status' });
  const button = (name, onclick) => h('button', { type: 'button', class: 'button', onclick }, name);
  return render({ title: '観察記録', body: [
    h('h1', {}, '観察記録'),
    rows([['対象', '07-118'], ['経過時間', clock(Number(t))], ['他者の助言を参照', `${Number(count)}回`]]),
    button(SHARE.start, () => {
      if (hasSave()) ask.replaceChildren(h('p', {}, SHARE.confirm), button(SHARE.yes, start));
      else start();
    }),
    ask,
  ] });
}

boot({ share });

// 要素を作る小さな関数

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

// 新しく増えたものに付ける赤い点
export const dot = () => h('span', { class: 'dot', role: 'img', 'aria-label': '新着' });

export function svg(markup) {
  const box = document.createElement('template');
  box.innerHTML = markup.trim();
  return box.content.firstElementChild;
}

export const params = new URLSearchParams(location.search);

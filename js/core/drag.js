// 画面の中で動かせる部品

const clamp = (n, low, high) => Math.min(Math.max(n, low), Math.max(low, high));

// limits は [左, 上, 右, 下] の動ける範囲。ondrop が位置を返したら、そこへ合わせる
export function draggable(el, { spot, limits, onmove, ondrop }) {
  let want = spot;
  let from = null;
  const place = () => {
    const [left, top, right, bottom] = limits();
    const now = [clamp(want[0], left, right), clamp(want[1], top, bottom)];
    el.style.transform = `translate(${now[0]}px, ${now[1]}px)`;
    return now;
  };
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    const [x, y] = place();
    from = [e.clientX - x, e.clientY - y];
  });
  el.addEventListener('pointermove', (e) => {
    if (!from) return;
    want = [e.clientX - from[0], e.clientY - from[1]];
    want = place();
    onmove?.();
  });
  const stop = () => {
    if (!from) return;
    from = null;
    want = ondrop(want) ?? want;
    place();
  };
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointercancel', stop);
  window.addEventListener('resize', place);
  place();
}

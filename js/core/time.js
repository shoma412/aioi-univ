// 経過時間の表示

const two = (n) => String(n).padStart(2, '0');

export function clock(seconds) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(two).join(':');
}

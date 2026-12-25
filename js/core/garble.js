// 進み具合による文字の乱れ。読む必要のない文章だけに使う
import { params } from './dom.js';
import { noiseLevel } from './flow.js';
import { progress } from './state.js';
import { garbled } from './text.js';

export const noise = () => (params.get('lang') === 'en' ? 0 : noiseLevel(progress()));

export const noisy = (text) => (noise() ? garbled(text) : text);

// お知らせの一覧の題名。普通のお知らせだけを乱す
export function noisyNews(item, title) {
  const plain = !item.to && !item.after && !item.before && !item.changed;
  return plain && (noise() === 2 || (noise() === 1 && item.id % 2 === 1)) ? garbled(title) : title;
}

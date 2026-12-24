// 入力の表記ゆれをそろえる

const HYPHENS = /[-\u2010-\u2015\u2212\u207b\u208b\u2500\u2501\u30fc\ufe58\ufe63]/g;

// 全角と半角を区別せず、前後の空白を無視する
export function normalize(value) {
  return String(value ?? '').normalize('NFKC').trim();
}

// 番号用。ハイフンに似た記号もそろえる
export function normalizeNumber(value) {
  return normalize(value).replace(HYPHENS, '-');
}

// UTF-8 を別の文字コードとして読んだときの文字にする。長さは元の文に合わせる
export function garbled(text) {
  const wrong = new TextDecoder('shift_jis').decode(new TextEncoder().encode(text));
  return wrong.replace(/[\uFFFD\uE000-\uF8FF\p{C}\s]/gu, '').slice(0, text.length);
}

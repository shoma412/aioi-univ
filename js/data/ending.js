// 結末と共有ページの文章
import { WORD_MAX } from '../core/memory.js';

export const REMARK = '本計画には対照群として人間の学生を1名含む。どの期かは記録しない。';
export const TRAIL = { title: '動きの記録', scenes: [['login', '履修登録の確認'], ['members', '学生名簿']] };
export const PAST = { state: '観察終了', remark: '対象は、記録の確定を自分で選んだ。', none: '記載なし', start: '観察実習を始める' };
export const QUESTION = ['この記録を確定しますか。', '確定すると、次の学期の手続きが始まります。'];
export const CLOSED = '次の観察の準備は中止されました。';
export const WORD = { hint: '次の私へ、一言', send: '残す', max: WORD_MAX };
export const SHARE = {
  text: (time, count, address) => `経過時間：${time}\n他者の助言を参照：${count}回\n${address}`,
  done: 'コピーしました。',
  failed: 'コピーできませんでした。下の文字を選んでコピーしてください。',
};

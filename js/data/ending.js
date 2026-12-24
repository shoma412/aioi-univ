// 結末と共有ページの文章
import { WORD_MAX } from '../core/memory.js';

export const REMARK = '本計画には対照群として人間の学生を1名含む。どの期かは記録しない。';
export const QUESTION = ['この記録を確定しますか。', '確定すると、次の学期の手続きが始まります。'];
export const CLOSED = '次の観察の準備は中止されました。';
export const WORD = { hint: '次の私へ、一言', send: '残す', max: WORD_MAX };
export const SHARE = {
  start: '次の観察を始める',
  confirm: '保存されている記録を上書きします。よろしいですか？',
  yes: 'はい',
};

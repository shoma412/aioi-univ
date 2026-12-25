// 掲示板の投稿。新しい順。after があるものは、その段階の後に増える

export const POSTS = [
  { who: '匿名', date: '12.23', after: 'message', text: '年末はいつも静かだ。' },
  { who: '名前なし', date: '12.23', after: 'acro', text: '図書館の暖房が効きすぎている。' },
  { who: '匿名', date: '12.23', after: 'login', text: '補講の教室、また変わってた。掲示は見たほうがいい。' },
  { who: '匿名', date: '12.22', text: '冬休み中の食堂の営業日、分かる人いますか。', fades: true },
  { who: '匿名', date: '12.22', after: 'acro', text: '卒業研究の中間発表、質問がこわすぎた。' },
  { who: '匿名', date: '12.21', after: 'message', text: 'サークル冊子の原稿、まだ一文字も書いてない。' },
  { who: '匿名', date: '12.21', after: 'login', text: '観察実習の受講者変更ってお知らせ、消えてない？' },
  { who: '匿名', date: '12.21', text: '図書館の二階の席、窓側だと寒いのでひざ掛けがあるといいです。' },
  { who: '匿名', date: '12.20', after: 'login', text: '年内に返す本、返却ポストでもいいんだよね。' },
  { who: '匿名', date: '12.20', after: 'acro', text: '駐輪場の札、どこでもらえますか。', fades: true },
  { who: '匿名', date: '12.19', after: 'message', text: '節電は分かるけど、第2講義棟は本当に寒い。' },
  { who: '匿名', date: '12.19', after: 'acro', text: '雪の日はバスが遅れるので早めに出たほうがいい。', fades: true },
  { who: '匿名', date: '12.19', text: '学食の鍋焼きうどん、昼前に行かないと売り切れる。' },
  { who: '匿名', date: '12.18', text: '統計のレポート、締切いつでしたっけ。' },
  { who: '日向 律', date: '12.17', after: 'login', text: '観察実習って、何を持っていけばいいんでしょうか。', trace: '処理待ち 0.8秒' },
  { who: '匿名', date: '12.16', text: '説明会ってスーツじゃなくても大丈夫？' },
];

// 最後に選んだ後の掲示板に加わるもの。fades の付いた投稿も表示が変わる
export const LAST_POST = { who: '匿名', date: '12.24', text: '莠ｺ髢薙□縺｣縺溷ｾ九↑繧峨→縺｣縺上↓蜊呈･ｭ縺励∪縺励◆' };

// 小窓のある欄。上の投稿とは別の欄として見せる
export const LOWER_TITLE = '連絡・落とし物';
export const LOWER = [
  { who: '匿名', date: '12.24', text: '灰色の手袋を落としたの、私です。窓口に行きます。' },
  { who: '匿名', date: '12.24', text: '図書館の年末の開館日、ここに載ってます → ',
    link: ['附属図書館のページ', 'page.html?p=library&ref=board'] },
];

export const NOTICE = { title: '掲示板からのお願い',
  text: ['個人情報の書き込みは禁止です。', '投稿は学内の全員が閲覧できます。'] };

export const RECORD = (time) => [`[自動記録] 対象07-118 掲示板のリンクを新しいタブで開きました。（12.24 ${time}）`, '前回より早い。'];

export const SUMMARY = { who: '名前なし', date: '12.24', title: '年末の連絡まとめ（スマホ用）', lines: [
  '共用の傘は図書館の入口へ戻すこと。',
  '生協の年末営業は二十八日までです。',
  'へやの鍵は事務室で受け取ります。',
  '来週の休講は掲示で確認してください。',
  'てぶくろの落とし物は支援課にあります。',
] };

export const AWAY_TITLE = 'ねえ、どこへ行くの';

// 進まない時間が続いたときに掲示板へ増える投稿

export const HINTS = [
  { id: 'c1', before: ['history', 'faculty', 'notice', 'login'], who: '匿名',
    text: '学籍番号忘れた。合格のときの紙、サイトでもう一回見られるらしい' },
  { id: 'c2', before: ['timetable', 'office', 'roster'], who: '匿名',
    text: '観察実習、準備中のまま開けない。お知らせに何か出てた' },
  { id: 'c2a', before: ['window'], who: '匿名',
    text: '最近、下のほうの投稿が少ない気がする' },
  { id: 'c2b', before: ['log'], who: '匿名',
    text: '図書館の年末の開館日、掲示板のリンクから見られたよ' },
  { id: 'c2c', before: ['acro'], who: '名前なし',
    text: 'あのまとめ、誰が書いたんだろう。読みにくいわ' },
  { id: 'c3', before: ['lablink'], who: '名前なし',
    text: '古いページの文章をコピーしようとしたら、変な行が混ざってた' },
  { id: 'c4a', before: ['observe'], who: '名前なし',
    text: '名簿、いつもと違う押し方をしたら何か出た' },
  { id: 'c4', before: ['daishi', 'cover'], who: '名前なし',
    text: '昔の閲覧室では、台紙を上に置いて読む資料があったらしい' },
];

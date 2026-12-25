// 始まりの画面と、「重要」の欄の文章

export const OPENING = {
  lines: ['12月24日。', 'あなたは、藍生大学の学生、日向 律です。', '後期の履修登録を、明日までに確認しなければなりません。'],
  aim: ['目的', '大学が日向 律に隠していることを突き止める'],
  start: 'サイトを開く',
  note: '謎解きゲームです。パソコンのChromeかEdgeで、約1時間。途中で閉じても続きから遊べます。',
};

// 進む順。after の段階が終わると、次の文に替わる。{limit} には期限が入る
export const GOALS = [
  { text: '在学生の方へ：後期の履修登録内容の確認は {limit} です。', to: 'login.html', go: '履修登録の確認へ →' },
  { after: 'login', text: '日向 律 さんへ：登録した覚えのない科目がないか、{limit}に確かめてください。',
    to: 'timetable.html?term=kouki', go: '時間割へ →' },
  { after: 'roster', text: '日向 律 さんへ：受講者名簿に、同じ名前の学生がもう1人います。学生掲示板で手がかりを探してください。',
    to: 'board.html', go: '学生掲示板へ →' },
  { after: 'lablink', text: '日向 律 さんへ：対話支援研究室が、あなたを観察しています。何のためか確かめてください。',
    to: 'lab.html', go: '対話支援研究室へ →' },
  { after: 'message', text: '日向 律 さんへ：前のあなたの記録が、非表示になっています。{limit}に読んでください。' },
  { after: 'record6', text: '日向 律 さんへ：あなたの記録を確定するか、{limit}に選んでください。',
    to: 'record.html?id=07-118', go: '観察記録へ →' },
];

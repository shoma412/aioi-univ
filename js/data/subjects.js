// 授業科目。url は subject.html?code=K1 の形

export const SUBJECTS = [
  { code: 'K1', day: "月", slot: 1, name: "基礎英語", teacher: "西川 直子", room: "201",
    about: "読む・聞く力を中心に、基礎的な英語を学びます。" },
  { code: 'K2', day: "月", slot: 2, name: "対話表現論", teacher: "大野 誠", room: "305",
    about: "相手に伝わる話し方と聞き方を、演習で身につけます。" },
  { code: 'K3', day: "月", slot: 4, name: "統計学入門", teacher: "小田 和也", room: "102",
    about: "調査で使う基本的な統計の考え方を学びます。" },
  { code: 'K4', day: "火", slot: 2, name: "心理学概論", teacher: "村井 恵", room: "大講義室",
    about: "心の働きについて、基本的な知識を学びます。" },
  { code: 'K5', day: "火", slot: 3, name: "地域共生入門", teacher: "川口 亮", room: "203",
    about: "地域の事例から、支え合う仕組みを考えます。" },
  { code: 'K6', day: "水", slot: 1, name: "情報リテラシー", teacher: "石井 拓", room: "情報演習室",
    about: "情報の集め方と、安全な扱い方を学びます。" },
  { code: 'K7', day: "水", slot: 2, name: "哲学入門", teacher: "長谷川 修", room: "104",
    about: "身近な問いから、考える方法を学びます。" },
  { code: 'K8', day: "水", slot: 4, name: "基礎演習", teacher: "大野 誠", room: "306",
    about: "少人数で発表と討論を行います。" },
  { code: 'K9', day: "木", slot: 1, name: "社会福祉論", teacher: "川口 亮", room: "202",
    about: "福祉の制度と現場について学びます。" },
  { code: 'K10', day: "木", slot: 3, name: "文章表現法", teacher: "西川 直子", room: "301",
    about: "読み手に伝わる文章の書き方を練習します。" },
  { code: 'K11', day: "金", slot: 1, name: "環境と社会", teacher: "小田 和也", room: "101",
    about: "身の回りの環境問題を、社会の面から考えます。" },
  { code: 'K12', day: "金", slot: 2, name: "社会調査法", teacher: "村井 恵", room: "204",
    about: "聞き取りと質問紙による調査を学びます。" },
  { code: 'K13', day: "金", slot: 3, name: "スポーツ実技", teacher: "石井 拓", room: "体育館",
    about: "体を動かしながら、協力することを学びます。" },
  { day: "木", slot: 4, name: "観察実習", href: 'subject.html?term=zenki' },
];

// 2周目から増えるもの
export const EXTRA = { day: "木", slot: 5, name: "観察実習", href: 'subject.html?term=zenki' };

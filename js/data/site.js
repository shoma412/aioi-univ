// メニューの並びと、ページごとの行き先

export const TOP = [
  ['juken', '受験生の方', 'Prospective Students'],
  ['zaigaku', '在学生の方', 'Current Students'],
  ['sotsugyo', '卒業生の方', 'Alumni'],
  ['kigyo', '企業・研究者の方', 'Companies & Researchers'],
  ['access', 'アクセス', 'Access'],
];

export const NAV = [
  ['about', '大学案内', 'About'],
  ['faculty', '学部・大学院', 'Faculties'],
  ['research', '研究', 'Research'],
  ['life', '学生生活', 'Student Life'],
  ['exam', '入試情報', 'Admissions'],
  ['news', 'お知らせ', 'News'],
];

export const FOOT = [
  ['大学案内', 'About', ['president', 'history', 'idea', 'access']],
  ['学部・大学院', 'Faculties', ['joho', 'kyosei', 'graduate']],
  ['学生生活', 'Student Life', ['rishu', 'jikanwari', 'soudan', 'library']],
  ['入試情報', 'Admissions', ['yoko', 'opencampus', 'request']],
];

// 専用のファイルを持つページ（日本語）
export const FILES = {
  home: 'index.html',
  news: 'news.html',
  board: 'board.html',
  history: 'history.html',
  faculty: 'faculty.html',
  kyosei: 'kyosei.html',
  notice: 'notice.html',
  rishu: 'login.html',
  jikanwari: 'timetable.html?term=kouki',
  meibo: 'members.html',
};

// 専用のファイルを持つページの題名（日本語）
export const TITLES = {
  news: 'お知らせ',
  board: '学生掲示板',
  history: '沿革',
  faculty: '学部・大学院',
  kyosei: '共生科学部',
  rishu: '履修登録',
};

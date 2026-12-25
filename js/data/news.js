// お知らせ。新しい順。id は表示用の通し番号

export const NEWS = [
  { id: 100, date: "12.23", cat: "お知らせ", title: "冬季休業中の窓口対応について", img: "winter",
    en: "Office hours during the winter break",
    body: ["12月28日から1月4日まで、事務窓口を閉室します。", "証明書が必要な方は、12月25日までに申請してください。休業中の緊急の連絡は、正門の守衛室で受け付けます。"] },
  { id: 99, date: "12.22", cat: "学生生活", title: "落とし物（灰色の手袋）を預かっています", img: "glove",
    en: "A lost gray glove is being held",
    body: ["第2講義棟の廊下で、灰色の手袋を片方預かりました。", "心当たりのある方は、学生証を持って学生支援課までお越しください。保管期間は1か月です。"] },
  { id: 98, date: "12.22", cat: "教務", title: "後期定期試験の時間割を公開しました",
    en: "Fall semester examination schedule released",
    body: ["後期定期試験の時間割を、時間割のページで公開しました。", "教室が授業のときと異なる科目があります。受験の際は学生証を机の上に置いてください。"] },
  { id: 97, date: "12.21", cat: "施設", title: "図書館の開館時間変更のお知らせ",
    en: "Changes to library opening hours",
    body: ["冬季休業の前後は、平日の閉館時刻を20時から17時に変更します。", "返却は、入口の返却ポストも利用できます。"] },
  { id: 96, date: "12.20", cat: "お知らせ", title: "創立50周年記念誌を図書館に配架しました",
    en: "50th anniversary book now shelved in the library", to: 'history',
    body: ["本学の50年の歩みをまとめた記念誌を、図書館1階に置きました。", "館内で自由にご覧いただけます。"] },
  { id: 95, date: "12.18", cat: "教務", title: "履修登録の確認は12月25日（金）までです",
    en: "Please check your course registration by Friday, December 25",
    body: ["後期の履修登録内容を、確認期限までに必ず確かめてください。", "期限を過ぎると、登録内容の訂正はできません。"] },
  { id: 94, date: "12.17", cat: "教務", title: "合格通知の再閲覧について",
    en: "Viewing your letter of admission again", to: 'notice',
    body: ["合格通知は、サイト上でもう一度確認できます。"] },
  { id: 93, date: "12.16", cat: "就職", title: "学内合同企業説明会の参加受付を開始",
    en: "Registration open for the on-campus company fair",
    body: ["2月に学内合同企業説明会を開きます。", "参加を希望する学生は、就職支援課の窓口で申し込んでください。服装は自由です。"] },
  { id: 92, date: "12.15", cat: "学生生活", title: "学生食堂の冬限定メニューが始まりました",
    en: "Winter menu now served at the cafeteria",
    body: ["温かい鍋焼きうどんと、生姜を使った定食を始めました。", "提供は2月末までの予定です。数に限りがあります。"] },
  { id: 91, date: "12.14", cat: "研究", title: "対話支援研究室の学会発表が表彰されました",
    en: "Dialogue Support Laboratory presentation receives an award",
    body: ["対話支援研究室の研究発表が、学会で表彰されました。", "発表は、日々の会話の記録を学生の支援に役立てる方法についてのものです。", "発表者：森下 彩（対話支援研究室）"] },
  { id: 90, date: "12.11", cat: "施設", title: "第2講義棟のエレベーター点検について",
    en: "Elevator inspection in Lecture Building 2",
    body: ["定期点検のため、点検中はエレベーターを使えません。", "階段の利用が難しい方は、事前に学生支援課へご相談ください。"] },
  { id: 89, date: "12.11", cat: "お知らせ", title: "学内ネットワークの定期メンテナンス",
    en: "Regular maintenance of the campus network",
    body: ["深夜に学内ネットワークの点検を行います。", "作業中は、学内のサービスにつながりにくくなります。作業後に再びログインしてください。"] },
  { id: 88, date: "12.10", cat: "入試", title: "一般選抜の出願要項を公開しました",
    en: "General selection application guidelines released",
    body: ["一般選抜の募集要項を公開しました。出願は1月上旬からです。", "出願書類に不足があると受け付けられません。早めに準備してください。"] },
  { id: 87, date: "12.09", cat: "教務", title: "学部・学科の一覧を更新しました",
    en: "The list of faculties and departments has been updated", to: 'faculty',
    body: ["学部・学科の一覧を更新しました。"] },
  { id: 86, date: "12.08", cat: "学生生活", title: "サークル紹介冊子の原稿を募集します",
    en: "Call for articles for the club guide",
    body: ["新入生向けのサークル紹介冊子を作ります。", "掲載を希望する団体は、活動内容を200文字以内にまとめて学生支援課へ提出してください。"] },
  { id: 85, date: "12.07", cat: "教務", title: "休講・補講情報（12月第2週）",
    en: "Class cancellations and make-up classes (2nd week of December)",
    body: ["担当教員の出張により、一部の授業を休講にします。", "補講の日時と教室は、決まり次第掲示します。"] },
  { id: 84, date: "12.04", cat: "国際", title: "春季語学研修の説明会を開催します",
    en: "Information session for the spring language program",
    body: ["春休みに実施する語学研修の説明会を開きます。", "費用や日程を説明します。参加の予約は不要です。"] },
  { id: 83, date: "12.04", cat: "教務", title: "卒業研究の中間発表会の日程",
    en: "Schedule for graduation research interim presentations",
    body: ["4年生の卒業研究中間発表会を行います。", "下級生の聴講も歓迎します。会場は研究棟の大講義室です。"] },
  { id: 82, date: "12.03", cat: "お知らせ", title: "冬の節電へのご協力のお願い",
    en: "Please help us save power this winter",
    body: ["暖房の設定温度は20度を目安にしてください。", "教室を最後に出る人は、照明と空調を切ってください。"] },
  { id: 81, date: "12.02", cat: "学生生活", title: "インフルエンザ予防の呼びかけ",
    en: "Preventing influenza",
    body: ["手洗いと換気を心がけてください。", "発熱がある場合は登校を控え、教務課に連絡してください。"] },
];

// 進み具合で増えるもの。step は読んだときに記録する段階
// 新しく増えたものほど前に置く
export const ADDED = [
  { id: 105, term: 8, after: 'login', date: "12.26", cat: "教務", title: "観察実習の受講者名簿を更新しました",
    body: ["受講者名簿を更新しました。", "時間割の「観察実習」から確認できます。"] },
  { id: 104, after: 'message', date: "1976.12.24", cat: "お知らせ", title: "創立50周年記念誌を、まだ読んでいない方へ", body: ["まだ、間に合います。"] },
  { id: 103, after: 'message', date: "12.24", cat: "学生生活", title: "学生相談窓口は、今日も開いています", body: ["眠れない方は、お越しください。"] },
  { id: 102, after: 'doc', date: "4.06", cat: "学生生活", title: "もう一度、はじめまして", body: ["新しい環境には、もう慣れましたか。"], corner: "C+P" },
  { id: 101, after: 'login', step: 'office', date: "12.24", cat: "教務", title: "システム不具合に伴う科目詳細の閲覧について",
    body: ["一部の科目詳細が「準備中」と表示される不具合を確認しています。", "後期科目の詳細が開けない場合は、URLの学期の表記をご確認ください。", "掲載：森下"] },
];

// 進み具合で変わるもの。書いた項目だけを差し替える
export const CHANGED = [
  { id: 95, term: 8, title: "履修登録の確認は2027年2月5日（金）までです",
    en: "Please check your course registration by Friday, February 5, 2027" },
  { id: 81, after: 'observe', title: "眠れない日が続いている方へ" },
  { id: 98, after: 'log', title: "後期の時間割を、もう一度公開しました",
    body: ["掲載していた時間割に表示の乱れがあったため、もう一度公開しました。", "科目や教室に変更はありません。"] },
  { id: 95, after: 'lablink', title: "履修登録の確認は、今回も12月25日（金）までです" },
];

// 一覧とは別に扱うもの
export const UNLISTED = [
  { id: 1130, after: 'login', words: "受講者変更", date: "11.30", cat: "教務", title: "観察実習の受講者変更について",
    body: ["このお知らせは掲載を終了しました。", "観察実習の受講者を1名追加します。学籍番号の下3桁に変更はありません。", "担当：対話支援研究室"] },
];

export const CATEGORIES = [
  ['お知らせ', 'Notice'],
  ['教務', 'Academic Affairs'],
  ['学生生活', 'Student Life'],
  ['施設', 'Facilities'],
  ['研究', 'Research'],
  ['就職', 'Careers'],
  ['入試', 'Admissions'],
  ['国際', 'International'],
];

/* Course facts, study roadmap and reference pages. examInfo facts change: they come from the official BJT
   site (checked 2026-12); anything not confirmed there says "check the official page". */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "BJT",
  "name": "BJT ビジネス日本語能力テスト",
  "level": "すべてのレベル共通の1つの試験。結果はJ5（最も低い）からJ1+（最も高い）まで",
  "status": "テストセンターでのコンピューター方式（CBT）で実施（2026年12月確認）",
  "questions": "3つのパートで約80問の選択式問題：第1部 聴解（約30問）、第2部 聴読解（約30問）、第3部 読解（約20問）",
  "duration": "約105分",
  "durationNote": "聴解 約45分、聴読解 約30分、読解 約30分。最新の時間配分は公式ページで確認してください。",
  "scoring": "0〜800点のスコアとレベル：J5（0–199）、J4（200–319）、J3（320–419）、J2（420–529）、J1（530–599）、J1+（600–800）。合否はありません。",
  "passingScore": 700,
  "price": "公式ページで確認してください（日本国内と海外で受験料が異なります）",
  "languages": "試験の内容は日本語です。指示の言語は公式ページで確認してください",
  "delivery": "日本国内と海外のテストセンターでCBT方式。公式サイトから予約します",
  "validity": "スコアレポートに有効期限はありませんが、企業やビザの規定で最近のスコアを求められることがあります。求めている機関に確認してください",
  "retake": "再受験できる頻度は公式ページで確認してください",
  "officialUrl": "https://www.kanken.or.jp/bjt/",
  "domains": [
    { "n": 1, "title": "第1部 · 聴解", "weight": 30 },
    { "n": 2, "title": "第2部 · 聴読解", "weight": 25 },
    { "n": 3, "title": "第3部 · 読解", "weight": 25 },
    { "n": 4, "title": "ビジネス日本語スキル（敬語・文書作成・職場のマナー）", "weight": 20 }
  ],
  "audience": "仕事で日本語を使っている、または使う予定の日本語を母語としない人：日本での就職を目指す人、日系企業の社員、就職の準備をしている学生など。この試験は文法知識だけでなく、ビジネス場面での実践的なコミュニケーション能力を測ります。",
  "notes": [
    "これは独立した学習ガイドです。BJTを運営する日本漢字能力検定協会とは提携しておらず、後援や推薦も受けていません。",
    "このコースの会話、メール、文書、問題はすべて独自に作成したもので、公式のサンプル問題、過去の試験、教科書から取ったものは一切ありません。",
    "このサイトでは音声を再生できないため、聴解問題は会話のスクリプト（「部長：…」）で示しています。各スクリプトを話す速さで1回だけ読み、読み返さずに答えましょう。",
    "分野の配分はこのコース独自のものです。公式の3つのパートをおおよその問題数で分け、さらにすべてのパートで問われるビジネススキル（敬語、文書作成、マナー）の分野を加えています。",
    "日本の企業や一部の入国管理のポイント制度ではBJTのスコアが参照されます。現在の基準は、求めている機関に確認してください。"
  ],
  "sources": [
    { "title": "BJT ビジネス日本語能力テスト（公式サイト、2026年12月確認）", "url": "https://www.kanken.or.jp/bjt/" },
    { "title": "敬語の指針（文化庁）", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf" }
  ],
  "examsIntro": "各50問の模擬試験2回分で、本試験と同じく105分の時間制限があります。問題は本試験の順番に沿っており、聴解スクリプト、資料を文字で示した聴読解、読解、ビジネススキルの順に出題されます。本試験は0–800点でJ5–J1+のレベルですが、ここで表示される推定スコアはこのサイト共通の100–1000点の練習用スケールを使っています。目標は700点が妥当です（本試験でおおよそJ2以上に相当）。",
  "servicesTitle": "問題形式のまとめ"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "試験とビジネス日本語の基本", hours: "4–5 h", items: [
    { id: "r1a", t: "レッスン1.1.1（形式、スコア、レベル）を読む", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1b", t: "敬語のレッスン：尊敬語・謙譲語とよくある誤り", link: "#learn-d4", auto: "task:4.1" },
    { id: "r1c", t: "フラッシュカードを1回通す", link: "#flashcards" }] },
  { n: 2, label: "週", title: "第1部 · 聴解（30%）", hours: "5 h", items: [
    { id: "r2a", t: "1つの発言と婉曲表現", link: "#learn-d1", auto: "task:1.2" },
    { id: "r2b", t: "会議、数字、予定の変更", link: "#learn-d1", auto: "task:1.3" },
    { id: "r2c", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 3, label: "週", title: "第2部 · 聴読解（25%）", hours: "4–5 h", items: [
    { id: "r3a", t: "場面、表、スケジュール", link: "#learn-d2", auto: "task:2.1" },
    { id: "r3b", t: "グラフ、資料、掲示", link: "#learn-d2", auto: "task:2.2" },
    { id: "r3c", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 4, label: "週", title: "第3部 · 読解（25%）", hours: "4–5 h", items: [
    { id: "r4a", t: "語彙と改まった文法", link: "#learn-d3", auto: "task:3.1" },
    { id: "r4b", t: "表現、長文、メール", link: "#learn-d3", auto: "task:3.2" },
    { id: "r4c", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 5, label: "週", title: "ビジネス文書と職場のマナー（20%）", hours: "4 h", items: [
    { id: "r5a", t: "ビジネスメールと文書", link: "#learn-d4", auto: "task:4.2" },
    { id: "r5b", t: "電話、会議、訪問、オフィスの用語", link: "#learn-d4", auto: "task:4.3" },
    { id: "r5c", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 6, label: "週", title: "模擬試験と復習", hours: "5 h", items: [
    { id: "r6a", t: "模擬試験1を受ける（105分、メモなし）", link: "#exams", auto: "exam:exam1" },
    { id: "r6b", t: "間違えた問題から弱点スキルのクイズを受ける", link: "#quiz", auto: "quizany:weak" },
    { id: "r6c", t: "模擬試験2を受ける", link: "#exams", auto: "exam:exam2" },
    { id: "r6d", t: "公式サイトで試験を予約する", link: "https://www.kanken.or.jp/bjt/" }] }
];
window.COURSE_DATA.resources = [
  { "category": "公式試験情報", "title": "BJT ビジネス日本語能力テスト 公式サイト", "url": "https://www.kanken.or.jp/bjt/", "why": "最新の試験形式、試験日、会場、受験料、スコアのレベル、公式の案内。予約前に確認してください。" },
  { "category": "敬語", "title": "敬語の指針（文化庁）", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf", "why": "政府による敬語の指針：5分類と職場での多くの例。" },
  { "category": "運営団体", "title": "日本漢字能力検定協会", "url": "https://www.kanken.or.jp/", "why": "BJTと漢字検定を運営する団体。" }
];
window.COURSE_DATA.services = [
  { "name": "場面把握問題（第1部）", "what": "職場の場面の絵と話される選択肢。場面に合う発言を選ぶ。", "businessUse": "挨拶、退社、来客の応対、上司への声かけ。", "pricing": "約10問", "chooseWhen": "まず関係（ウチ／ソト）で、次にタイミングで選択肢を絞る。", "examAngle": "どの選択肢も文法的には正しく、関係に合うのは1つだけ。", "sources": [{ "title": "BJT公式サイト", "url": "https://www.kanken.or.jp/bjt/" }] },
  { "name": "発言聴解問題（第1部）", "what": "1つの発言といくつかの応答。絵はなし。", "businessUse": "質問の形の依頼、ほのめかし、お礼、お詫び。", "pricing": "約10問", "chooseWhen": "応答を聞く前に、発言の種類（依頼、ほのめかし、確認）を見極める。", "examAngle": "同じ言葉の繰り返しや時制のひっかけ。", "sources": [] },
  { "name": "総合聴解問題（第1部）", "what": "長めの会議、説明、電話と質問。", "businessUse": "決定、担当者、期限、計画の変更。", "pricing": "約10問", "chooseWhen": "誰が・何を・いつまでにをメモする。やっぱり や じゃあ を聞き逃さない。", "examAngle": "最初に出た案が最終決定ではないことが多い。", "sources": [] },
  { "name": "状況把握問題（第2部）", "what": "考えられる行動の絵と会話。", "businessUse": "聞き手が次に何をするか。", "pricing": "約10問", "chooseWhen": "プレビューの間にそれぞれの絵を言い表す。", "examAngle": "終わった作業（もう済んだ）はひっかけ。", "sources": [] },
  { "name": "資料聴読解問題（第2部）", "what": "表、スケジュール、グラフ、価格表と話される条件。", "businessUse": "会議室の予約、列車の選択、売上グラフの読み取り。", "pricing": "約10問", "chooseWhen": "条件ごとに行を絞り込み、希望で最終的に決める。", "examAngle": "以上／未満 の境界と前年比の計算。", "sources": [] },
  { "name": "総合聴読解問題（第2部）", "what": "長めの資料と、それを更新する会話。", "businessUse": "会議時間の変更、新しい経費規程。", "pricing": "約10問", "chooseWhen": "更新された内容から答える。", "examAngle": "資料から写した選択肢はひっかけ。", "sources": [] },
  { "name": "語彙・文法問題（第3部）", "what": "ビジネス語彙と改まった文法の空欄補充。", "businessUse": "決まった表現、コロケーション、〜につき、〜次第。", "pricing": "数問", "chooseWhen": "パターンをやさしい意味に置き換える。", "examAngle": "文体が異なる類義語。", "sources": [] },
  { "name": "表現読解問題（第3部）", "what": "文書にふさわしい表現を選ぶ。", "businessUse": "取引先への丁寧な断り、お詫び、依頼。", "pricing": "数問", "chooseWhen": "目的をつかむため、空欄の後の文を読む。", "examAngle": "正しくても直接的すぎる選択肢は不正解。", "sources": [] },
  { "name": "総合読解問題（第3部）", "what": "長い報告書、議事録、企画書、メールのやりとり。", "businessUse": "結論、行動、期限を見つける。", "pricing": "数問", "chooseWhen": "先に質問を読み、結論や決定事項に直行する。", "examAngle": "否定的な文末（見送る）と最後の行の条件。", "sources": [] }
];
window.COURSE_DATA.glossary = [
  { "term": "聴解（ちょうかい）", "def": "聴解。BJTの第1部です。", "domain": 1 },
  { "term": "場面把握（ばめんはあく）", "def": "場面をつかみ、それに合うものを選ぶこと。", "domain": 1 },
  { "term": "発言（はつげん）", "def": "発言、または述べられたこと。", "domain": 1 },
  { "term": "婉曲表現（えんきょくひょうげん）", "def": "断りや依頼をやわらげるために使う婉曲的な表現。", "domain": 1 },
  { "term": "検討（けんとう）", "def": "よく考えること。検討します はやんわりとした断りであることが多い。", "domain": 1 },
  { "term": "前倒し（まえだおし）", "def": "予定を早めること。", "domain": 1 },
  { "term": "延期（えんき）", "def": "延期。", "domain": 1 },
  { "term": "納品（のうひん）", "def": "品物を納めること。", "domain": 1 },
  { "term": "聴読解（ちょうどっかい）", "def": "絵や資料を読みながら聞くこと。BJTの第2部。", "domain": 2 },
  { "term": "状況把握（じょうきょうはあく）", "def": "絵で示された状況を理解すること。", "domain": 2 },
  { "term": "定員（ていいん）", "def": "部屋やイベントの定員。", "domain": 2 },
  { "term": "未満（みまん）", "def": "〜より少ない。その数を含みません。", "domain": 2 },
  { "term": "前年比（ぜんねんひ）", "def": "前年との比較。前年比120%＝20%の増加。", "domain": 2 },
  { "term": "横ばい（よこばい）", "def": "横ばい。意味のある変化がないこと。", "domain": 2 },
  { "term": "割合（わりあい）", "def": "比率やシェア。", "domain": 2 },
  { "term": "掲示（けいじ）", "def": "掲示されたお知らせ。", "domain": 2 },
  { "term": "申込書（もうしこみしょ）", "def": "申込書。", "domain": 2 },
  { "term": "読解（どっかい）", "def": "読解。BJTの第3部です。", "domain": 3 },
  { "term": "つきましては", "def": "依頼の前に置く改まった「そこで／これに関して」。", "domain": 3 },
  { "term": "ご査収（さしゅう）ください", "def": "添付したものを確認して受け取ってください。", "domain": 3 },
  { "term": "〜次第（しだい）", "def": "〜したらすぐ（動詞の連用形）。〜によって決まる（名詞）。", "domain": 3 },
  { "term": "〜かねます", "def": "丁寧な「できません」。", "domain": 3 },
  { "term": "〜をもって", "def": "（日付）で。〜によって。", "domain": 3 },
  { "term": "議事録（ぎじろく）", "def": "会議の記録。", "domain": 3 },
  { "term": "見送る（みおくる）", "def": "今回は断る、または見合わせること。", "domain": 3 },
  { "term": "各位（かくい）", "def": "関係者の皆様へ。グループへの宛名。", "domain": 3 },
  { "term": "尊敬語（そんけいご）", "def": "相手の行為を高める敬語。", "domain": 4 },
  { "term": "謙譲語（けんじょうご）", "def": "自分側の行為を低める敬語。", "domain": 4 },
  { "term": "丁寧語（ていねいご）", "def": "丁寧な です／ます の文体。", "domain": 4 },
  { "term": "二重敬語（にじゅうけいご）", "def": "二重敬語（例：おっしゃられる）。誤り。", "domain": 4 },
  { "term": "ウチ／ソト", "def": "誰の行為に敬語を使うかを決める、内と外の区別。", "domain": 4 },
  { "term": "報連相（ほうれんそう）", "def": "報告・連絡・相談。", "domain": 4 },
  { "term": "稟議書（りんぎしょ）", "def": "承認を得るために回覧する社内文書。", "domain": 4 },
  { "term": "決裁（けっさい）", "def": "権限のある人による最終的な承認。", "domain": 4 },
  { "term": "根回し（ねまわし）", "def": "会議の前に支持を得るための非公式な下準備。", "domain": 4 },
  { "term": "上座（かみざ）", "def": "上座。通常は入口から最も遠い席。", "domain": 4 },
  { "term": "折り返し（おりかえし）", "def": "折り返し電話すること。", "domain": 4 },
  { "term": "御中（おんちゅう）", "def": "会社名や部署名の後に付けて、その組織あてに使う敬称。", "domain": 4 }
];

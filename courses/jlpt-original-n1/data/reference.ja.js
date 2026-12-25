/* JLPT Original N1: exam facts, study roadmap, official resources, grammar cheat sheet and glossary.
   Facts checked against the official JLPT site (jlpt.jp) in 2026-12; the explanations are our own words. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "JLPT N1",
  "name": "日本語能力試験 N1（JLPT オリジナルコース）",
  "level": "N1：5つのレベルの最上位。幅広い場面で使われる日本語を理解することができる",
  "status": "2010年からの現行形式。試験時間は2020年改定のもの（2026年12月確認）",
  "questions": "マークシートによる多肢選択式で、得点区分は言語知識（語彙・文法）、読解、聴解の3つです。問題数は1時限目が約70問、聴解が約35問で、試験によって異なります。",
  "duration": "165分",
  "durationNote": "言語知識（文字・語彙・文法）・読解 110分 + 聴解 55分。2つの試験の間に休憩があります。",
  "scoring": "尺度得点 0〜180：言語知識 0〜60、読解 0〜60、聴解 0〜60。合格するには総合得点100点以上、かつ3つの得点区分それぞれで19点以上が必要です。",
  "passingScore": 680,
  "price": "各国・地域の実施機関が決めます。お住まいの地域の実施機関でご確認ください。",
  "languages": "日本語のみ（指示も問題もすべて日本語です）。",
  "delivery": "試験会場での筆記試験です。日本国内では年2回（7月と12月）、海外では国・地域により年1〜2回実施されます。",
  "validity": "合格証明書に有効期限はありませんが、企業や学校によっては最近の結果を求められることがあります。",
  "retake": "その後のどの回でも受験できます。試験日程以外に、再受験までの待機期間の決まりはありません。",
  "officialUrl": "https://www.jlpt.jp/e/",
  "domains": [
    { "n": 1, "title": "文字・語彙（漢字と語彙）", "weight": 20 },
    { "n": 2, "title": "文法", "weight": 20 },
    { "n": 3, "title": "読解", "weight": 30 },
    { "n": 4, "title": "聴解", "weight": 30 }
  ],
  "audience": "新聞や社説、専門的な文章を読み、自然な速さの会話や講義、ニュースを理解したい上級学習者向けです。日本での仕事、大学院、一部の専門資格でよく求められます。",
  "notes": [
    "独自の学習コースであり、国際交流基金および日本国際教育支援協会（JEES）とは提携しておらず、承認も受けていません。",
    "本試験は指示がすべて日本語で、解答は紙のマークシートです。このコースでは英語（日本語サイトでは日本語）で解説し、聴解の音声はブラウザの日本語音声で再生します。",
    "このコースのドメインの配分は得点の割合に従っています。言語知識は得点の3分の1で、ここでは語彙（20）と文法（20）に分け、読解と聴解はそれぞれ30です。",
    "各セクションの問題数は試験ごとに変わります。模擬試験の問題数は典型的な試験に近いものであり、公式の数ではありません。"
  ],
  "sources": [
    { "title": "JLPT 公式サイト（国際交流基金／日本国際教育支援協会）", "url": "https://www.jlpt.jp/e/" },
    { "title": "JLPT：試験科目と試験時間", "url": "https://www.jlpt.jp/e/guideline/testsections.html" },
    { "title": "JLPT：得点と合格点", "url": "https://www.jlpt.jp/e/guideline/results.html" },
    { "title": "JLPT：N1〜N5 レベルの概要", "url": "https://www.jlpt.jp/e/about/levelsummary.html" }
  ],
  "examsIntro": "各60問の本番形式の模擬試験が2回分あり、本物のN1と同じ順序と形式です。語彙・文法・読解は日本語で、そのあと一度だけ再生される音声で聴解を行います。どちらも165分（110 + 55）です。コースの得点は100〜1,000の尺度（100 + 900 × 正答率）を使います。目標は680点、正答率約64%に設定しています。これは本試験の合格ライン（総合180点中100点、かつ各区分60点中19点以上）より高いので、模擬試験に余裕を持って合格できれば安心の目安になります。本試験は尺度得点を使うため、ここでの得点はあくまで目安としてお考えください。",
  "servicesTitle": "重要文法パターン"
};

/* Study plan shown on the Roadmap page (14 weeks). */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "スタート・N1のしくみ", hours: "4 h", items: [
    { id: "r1a", t: "試験の概要と採点ルールを読む", link: "#reference" },
    { id: "r1b", t: "読解の戦略：短い文章と時間配分", link: "#learn-d3", auto: "task:3.3" },
    { id: "r1c", t: "毎日の習慣をつくる：タイマーを使ってコラムを1本読む", link: "#reference" }] },
  { n: 2, label: "週", title: "漢字：社会・経済とかたい読み方", hours: "5 h", items: [
    { id: "r2a", t: "タスク 1.1 のレッスン（漢字の読み方）", link: "#learn-d1", auto: "task:1.1" },
    { id: "r2b", t: "フラッシュカード：ドメイン 1 の漢字", link: "#flashcards" }] },
  { n: 3, label: "週", title: "文脈の中の語彙", hours: "5 h", items: [
    { id: "r3a", t: "タスク 1.2 のレッスン（抽象名詞、外来語、副詞）", link: "#learn-d1", auto: "task:1.2" }] },
  { n: 4, label: "週", title: "言い換えと用法", hours: "5 h", items: [
    { id: "r4a", t: "タスク 1.3 のレッスン", link: "#learn-d1", auto: "task:1.3" },
    { id: "r4b", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 5, label: "週", title: "文法：時間・評価・強調", hours: "5 h", items: [
    { id: "r5a", t: "タスク 2.1 のレッスン", link: "#learn-d2", auto: "task:2.1" }] },
  { n: 6, label: "週", title: "文法：様子・条件・必然", hours: "5 h", items: [
    { id: "r6a", t: "タスク 2.2 のレッスン", link: "#learn-d2", auto: "task:2.2" },
    { id: "r6b", t: "文法チートシートを復習する", link: "#reference" }] },
  { n: 7, label: "週", title: "文の組み立てと文章の文法", hours: "5 h", items: [
    { id: "r7a", t: "タスク 2.3 のレッスン", link: "#learn-d2", auto: "task:2.3" },
    { id: "r7b", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 8, label: "週", title: "読解：短文と中文", hours: "5 h", items: [
    { id: "r8a", t: "タスク 3.1 のレッスン", link: "#learn-d3", auto: "task:3.1" }] },
  { n: 9, label: "週", title: "読解：長文・統合理解・主張理解", hours: "6 h", items: [
    { id: "r9a", t: "タスク 3.2 のレッスン", link: "#learn-d3", auto: "task:3.2" },
    { id: "r9b", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 10, label: "週", title: "聴解：課題理解・ポイント理解・概要理解", hours: "5 h", items: [
    { id: "r10a", t: "タスク 4.1 のレッスン（会話はすべて再生する）", link: "#learn-d4", auto: "task:4.1" }] },
  { n: 11, label: "週", title: "聴解：即時応答と統合理解", hours: "5 h", items: [
    { id: "r11a", t: "タスク 4.2 のレッスン", link: "#learn-d4", auto: "task:4.2" }] },
  { n: 12, label: "週", title: "生の話し言葉の日本語", hours: "5 h", items: [
    { id: "r12a", t: "タスク 4.3 のレッスン", link: "#learn-d4", auto: "task:4.3" },
    { id: "r12b", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 13, label: "週", title: "模擬試験 1 と復習", hours: "6 h", items: [
    { id: "r13a", t: "模擬試験 1 を受ける（165分、メモなし）", link: "#exams", auto: "exam:exam1" },
    { id: "r13b", t: "間違えたところで苦手分野クイズに取り組む", link: "#quiz-weak", auto: "quizany:weak" }] },
  { n: 14, label: "週", title: "模擬試験 2 と最終復習", hours: "6 h", items: [
    { id: "r14a", t: "模擬試験 2 を受ける", link: "#exams", auto: "exam:exam2" },
    { id: "r14b", t: "フラッシュカードをもう一度すべて行う", link: "#flashcards" }] }
];

window.COURSE_DATA.resources = [
  { "category": "公式", "title": "JLPT 公式サイト", "url": "https://www.jlpt.jp/e/", "why": "試験日、国別の申し込み、結果と証明書。" },
  { "category": "公式", "title": "試験科目と試験時間", "url": "https://www.jlpt.jp/e/guideline/testsections.html", "why": "各レベルの科目、問題形式、時間（分）。" },
  { "category": "公式", "title": "得点と合格点", "url": "https://www.jlpt.jp/e/guideline/results.html", "why": "尺度得点、得点区分ごとの基準点、合格点のしくみ。" },
  { "category": "公式", "title": "N1〜N5 レベルの概要", "url": "https://www.jlpt.jp/e/about/levelsummary.html", "why": "N1の意味：求められる読む力と聞く力。" },
  { "category": "公式", "title": "公式の問題例（学習者向け）", "url": "https://www.jlpt.jp/e/samples/forlearners.html", "why": "本物の問題形式を確認しましょう。模擬試験の後に挑戦してください。当コースでは決して複製しません。" },
  { "category": "公式", "title": "海外の試験会場と実施機関", "url": "https://www.jlpt.jp/e/application/overseas_list.html", "why": "日本国外での試験日や受験料について、お住まいの地域の実施機関を探しましょう。" },
  { "category": "辞書データ", "title": "JMdict（EDRDG）", "url": "https://www.edrdg.org/jmdict/j_jmdict.html", "why": "多くのアプリで使われているオープンな和英辞書データ。" },
  { "category": "辞書データ", "title": "KANJIDIC2（EDRDG）", "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project", "why": "13,000字以上の漢字の読みと意味。" },
  { "category": "敬語", "title": "敬語の指針（文化庁、PDF）", "url": "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf", "why": "敬語に関する公式の指針。ビジネスの聴解や読解に役立ちます。" },
  { "category": "Learn With RK", "title": "JLPT N1 アニメーション講座", "url": "../live-learning/jlpt-n1/index.html", "why": "N1レベルを解説する当サイト独自のアニメーション。移動中の復習に。" }
];

window.COURSE_DATA.services = [
  { "name": "〜をもって", "what": "〜をもって（時点）；〜によって", "businessUse": "本日{ほんじつ}をもちまして、受付を終了いたします。", "pricing": "名詞 + をもって（丁寧：をもちまして）", "chooseWhen": "終了日や開始日を知らせる改まったお知らせで使う。を限りに は「それを最後に」を強調し、を皮切りに は一連の出来事の始まりを表す。", "examAngle": "お知らせの日付を含む文法形式の問題。", "sources": [] },
  { "name": "〜を皮切りに", "what": "…を始めとして（さらに続く）", "businessUse": "東京を皮切りに、全国で説明会を開く。", "pricing": "N + を皮切りに(して)", "chooseWhen": "続いていく一連の出来事が必要。一回だけの出来事には使わない。", "examAngle": "をもって／を限りに との違い。", "sources": [] },
  { "name": "〜を限りに", "what": "…を最後に（何かを終える）", "businessUse": "今月を限りに、このサービスを終了します。", "pricing": "N（時）＋ を限りに", "chooseWhen": "習慣やサービスを終える。をもって は中立的で改まった「〜の時点で」。", "examAngle": "形式の問題、お知らせの中での意味。", "sources": [] },
  { "name": "〜が早いか", "what": "…した瞬間", "businessUse": "会議が終わるが早いか、彼は部屋を出ていった。", "pricing": "V-辞書形 / V-た ＋ が早いか", "chooseWhen": "他者についての書き言葉の叙述。後に依頼や意志は来ない。", "examAngle": "後半は事実でなければならない。", "sources": [] },
  { "name": "〜や否や", "what": "…するとすぐに", "businessUse": "新製品が発表されるや否や、注文が殺到した。", "pricing": "V-辞書形 ＋ や否や", "chooseWhen": "非常にかたい表現。なり は一人の人の意外な行動に使う。", "examAngle": "N1の「〜するとすぐ」の形から選ぶ。", "sources": [] },
  { "name": "〜なり", "what": "…するとすぐ（意外な行動）", "businessUse": "部長は席に着くなり、資料を読み始めた。", "pricing": "V-辞書形 ＋ なり", "chooseWhen": "主語は同じ。自分のことや未来のことには使わない。", "examAngle": "引っかけ：依頼や予定とともに使っている。", "sources": [] },
  { "name": "〜ならでは", "what": "…ならではの、…にしかできない", "businessUse": "老舗{しにせ}ならではの味を守り続けている。", "pricing": "N + ならでは(の)", "chooseWhen": "肯定的な独自性。ならいざしらず は「〜ならともかく」。", "examAngle": "名詞の前の形：ならではの。", "sources": [] },
  { "name": "〜に足る", "what": "〜に値する、〜に十分な", "businessUse": "彼は信頼に足る人物だ。", "pricing": "V-辞書形 / N ＋ に足る", "chooseWhen": "価値の判断。に堪える は「〜に耐えうる／（見る）価値がある」。", "examAngle": "コロケーション：信頼に足る、満足に足る。", "sources": [] },
  { "name": "〜にかたくない", "what": "（想像するのが）難しくない", "businessUse": "現場の苦労は想像にかたくない。", "pricing": "想像 / 察する + にかたくない", "chooseWhen": "想像・推測を表す語とだけ使う。", "examAngle": "決まった言い方 想像にかたくない。", "sources": [] },
  { "name": "〜を禁じ得ない", "what": "cannot help feeling", "businessUse": "被害の大きさに驚きを禁じ得ない。", "pricing": "感情の名詞 + を禁じ得ない", "chooseWhen": "強く改まった感情。てやまない は長く続く願い。", "examAngle": "を と感情を表す名詞をとる。", "sources": [] },
  { "name": "〜てやまない", "what": "〜してやまない（願う、望む）", "businessUse": "皆様のご健康を願ってやみません。", "pricing": "V-て + やまない", "chooseWhen": "スピーチや手紙で。願う・愛するなどの動詞。", "examAngle": "スピーチの結びの決まり文句。", "sources": [] },
  { "name": "〜たりとも", "what": "一つも〜ない", "businessUse": "一日たりとも練習を休まなかった。", "pricing": "一 ＋ 助数詞 ＋ たりとも ＋ 否定", "chooseWhen": "最小単位が必要。すら は一般的な「〜さえ」。", "examAngle": "引っかけ：三日 や肯定文とともに使っている。", "sources": [] },
  { "name": "〜といえども", "what": "…であっても", "businessUse": "専門家といえども、予測は難しい。", "pricing": "N / 普通形 ＋ といえども", "chooseWhen": "改まった「〜さえ」。後に義務や困難が続くことが多い。", "examAngle": "★問題：名詞の直後に来る。", "sources": [] },
  { "name": "〜にして", "what": "…で初めて；…であると同時に", "businessUse": "創業{そうぎょう}十年にして、ようやく黒字になった。", "pricing": "N + にして", "chooseWhen": "ある段階になってやっと何かが起こることを表す。", "examAngle": "文脈の中での意味。", "sources": [] },
  { "name": "〜んばかりに", "what": "今にも…しそうに", "businessUse": "彼女はあふれんばかりの笑顔で迎えてくれた。", "pricing": "動詞ない形 + んばかりに／の（する→せん）", "chooseWhen": "ほとんど起こりそう。とばかりに は「〜と言うかのように」。", "examAngle": "形：ない形。名詞の前では の。", "sources": [] },
  { "name": "〜とばかりに", "what": "…と言わんばかりに", "businessUse": "客は待っていたとばかりに質問を始めた。", "pricing": "引用句 + とばかりに", "chooseWhen": "態度に言葉が表れている。んばかり は身体的に今にもしそうな様子。", "examAngle": "ここぞとばかりに はよく使われる。", "sources": [] },
  { "name": "〜きらいがある", "what": "（好ましくない）傾向がある", "businessUse": "彼は結論を急ぐきらいがある。", "pricing": "V-辞書形／Nの + きらいがある", "chooseWhen": "批判的。がちだ は中立的でよく使われる。", "examAngle": "否定的な文脈が必要。", "sources": [] },
  { "name": "〜ようが／〜ようと", "what": "たとえ〜しても", "businessUse": "何と言われようが、方針は変えない。", "pricing": "動詞意向形 + が／と（い形容詞：〜かろうが）", "chooseWhen": "譲歩。〜ても は中立的。", "examAngle": "形：意向形。どんなに/何と とよく使う。", "sources": [] },
  { "name": "〜であれ", "what": "…が何であれ／誰であれ", "businessUse": "理由が何であれ、遅刻は困る。", "pricing": "N + であれ", "chooseWhen": "疑問詞とともに、または A であれ B であれ の形で。", "examAngle": "何/誰/どんな と組み合わせる。", "sources": [] },
  { "name": "〜ならいざしらず", "what": "〜ならともかく", "businessUse": "新人ならいざしらず、ベテランが同じミスをするとは。", "pricing": "N + ならいざしらず", "chooseWhen": "許される場合と実際の場合を対比する。", "examAngle": "ならでは と混同しないこと。", "sources": [] },
  { "name": "〜ないまでも", "what": "〜とまではいかなくても、せめて", "businessUse": "毎日とは言わないまでも、週に一度は連絡してほしい。", "pricing": "V-ない + までも", "chooseWhen": "後に予想される低めのレベルが続く（せめて、〜くらいは）。", "examAngle": "後半の せめて を探す。", "sources": [] },
  { "name": "〜とあれば", "what": "〜のためなら", "businessUse": "お客様のためとあれば、休日でも対応します。", "pricing": "N／普通形 + とあれば", "chooseWhen": "特別な理由が行動の動機になる。", "examAngle": "〜のためとあれば の形が多い。", "sources": [] },
  { "name": "〜なくして(は)", "what": "…なしでは（不可能）", "businessUse": "皆様のご協力なくして、成功はありえません。", "pricing": "N + なくして(は)", "chooseWhen": "否定 または ありえない で終わる。", "examAngle": "必須の名詞：努力、協力、理解。", "sources": [] },
  { "name": "〜ずにはおかない", "what": "必ず（〜を引き起こす）", "businessUse": "この作品は見る人を感動させずにはおかない。", "pricing": "動詞ない形 + ずにはおかない（する→せず）", "chooseWhen": "主語はものや作品。ずにはいられない は話し手の衝動。", "examAngle": "使役動詞がよく使われる。", "sources": [] },
  { "name": "〜ないではすまない", "what": "cannot get away without", "businessUse": "迷惑をかけたのだから、謝らないではすまない。", "pricing": "動詞ない形 + ではすまない（ずにはすまない とも）", "chooseWhen": "社会的な義務。ずにはおかない は必然。", "examAngle": "文脈の中での意味。", "sources": [] },
  { "name": "〜を余儀なくされる", "what": "やむを得ず〜させられる", "businessUse": "台風のため、大会は延期を余儀なくされた。", "pricing": "名詞（変化）+ を余儀なくされる", "chooseWhen": "受身：強いられる側が主語。", "examAngle": "受身と使役（させる）の違い。", "sources": [] },
  { "name": "〜までもない／〜には及ばない", "what": "…する必要はない", "businessUse": "わざわざお越しいただくには及びません。", "pricing": "動詞辞書形 + までもない／には及ばない", "chooseWhen": "までもない：当然のこと。には及ばない：丁寧な「必要ない」。", "examAngle": "決まった言い方 言うまでもない。", "sources": [] },
  { "name": "〜べく／〜べからず", "what": "…するために／…してはいけない", "businessUse": "期待に応えるべく、全力を尽くします。", "pricing": "動詞辞書形 + べく／べからず（する→すべく）", "chooseWhen": "べく は依頼で終われない。べからず は掲示用。", "examAngle": "形と文体。", "sources": [] },
  { "name": "〜にほかならない", "what": "〜以外の何ものでもない", "businessUse": "この成果は、皆さんの努力の結果にほかならない。", "pricing": "名詞 + にほかならない（〜からにほかならない とも）", "chooseWhen": "強い断定。にすぎない は軽く見る表現。", "examAngle": "文章の文法：筆者の調子に合わせる。", "sources": [] },
  { "name": "ひいては", "what": "ひいては", "businessUse": "社員の健康は、ひいては会社の成長につながる。", "pricing": "A、ひいては B", "chooseWhen": "同じ方向で範囲が広がる。ましてや はより難しい場合。", "examAngle": "文章の文法の接続語の空欄。", "sources": [] }
];

window.COURSE_DATA.glossary = [
  { "term": "文字{もじ}・語彙{ごい}", "def": "文字・語彙", "domain": 1 },
  { "term": "漢字読{かんじよ}み", "def": "kanji reading question type", "domain": 1 },
  { "term": "文脈規定{ぶんみゃくきてい}", "def": "文脈規定：空欄に入る語", "domain": 1 },
  { "term": "言{い}い換{か}え類義{るいぎ}", "def": "言い換え類義：最も近い意味", "domain": 1 },
  { "term": "用法{ようほう}", "def": "用法：その語を正しく使っている文", "domain": 1 },
  { "term": "熟字訓{じゅくじくん}", "def": "熟字訓（為替、名残）", "domain": 1 },
  { "term": "音読{おんよ}み／訓読{くんよ}み", "def": "音読み・訓読み", "domain": 1 },
  { "term": "送{おく}り仮名{がな}", "def": "送り仮名：漢字の後に続くかな", "domain": 1 },
  { "term": "複合動詞{ふくごうどうし}", "def": "複合動詞（取り組む、見合わせる）", "domain": 1 },
  { "term": "擬態語{ぎたいご}", "def": "様子や状態を表す擬態語（ぎくしゃく）", "domain": 1 },
  { "term": "削減{さくげん}", "def": "減らすこと、削ること", "domain": 1 },
  { "term": "抑制{よくせい}", "def": "おさえること、歯止め", "domain": 1 },
  { "term": "緩和{かんわ}", "def": "ゆるめること、和らげること", "domain": 1 },
  { "term": "衰退{すいたい}", "def": "decline", "domain": 1 },
  { "term": "促{うなが}す", "def": "うながす、そうするよう働きかける", "domain": 1 },
  { "term": "賄{まかな}う", "def": "（費用を）まかなう", "domain": 1 },
  { "term": "携{たずさ}わる", "def": "（仕事などに）関わっている", "domain": 1 },
  { "term": "培{つちか}う", "def": "（技術や信頼を）育てる、養う", "domain": 1 },
  { "term": "遂{と}げる", "def": "やり遂げる", "domain": 1 },
  { "term": "潔{いさぎよ}い", "def": "未練がなく、いさぎよい；さっぱりしている", "domain": 1 },
  { "term": "著{いちじる}しい", "def": "目立つ、際立った", "domain": 1 },
  { "term": "顧{かえり}みる", "def": "振り返る；考慮に入れる", "domain": 1 },
  { "term": "兆{きざ}し", "def": "（変化の）きざし、前触れ", "domain": 1 },
  { "term": "弊害{へいがい}", "def": "harmful effect", "domain": 1 },
  { "term": "打開{だかい}", "def": "行き詰まりを打ち破ること", "domain": 1 },
  { "term": "見通{みとお}し", "def": "見通し、展望", "domain": 1 },
  { "term": "採算{さいさん}", "def": "profitability", "domain": 1 },
  { "term": "目処{めど}", "def": "見込み、目当て", "domain": 1 },
  { "term": "根回{ねまわ}し", "def": "決定前の下準備", "domain": 1 },
  { "term": "一向{いっこう}に", "def": "全然（否定とともに）", "domain": 1 },
  { "term": "到底{とうてい}", "def": "まったく（否定とともに）", "domain": 1 },
  { "term": "おのずと", "def": "自然に、ひとりでに", "domain": 1 },
  { "term": "腑{ふ}に落{お}ちない", "def": "納得できない", "domain": 1 },
  { "term": "気{き}が置{お}けない", "def": "気兼ねがいらない、気が置けない", "domain": 1 },
  { "term": "文法形式{ぶんぽうけいしき}の判断{はんだん}", "def": "文法形式の判断", "domain": 2 },
  { "term": "文{ぶん}の組{く}み立{た}て", "def": "文の組み立て（★問題）", "domain": 2 },
  { "term": "文章{ぶんしょう}の文法{ぶんぽう}", "def": "文章の文法", "domain": 2 },
  { "term": "敬語{けいご}", "def": "敬語（尊敬語、謙譲語、丁寧語）", "domain": 2 },
  { "term": "謙譲語{けんじょうご}", "def": "謙譲語（存じます、賜る）", "domain": 2 },
  { "term": "接続詞{せつぞくし}", "def": "接続詞、接続表現", "domain": 2 },
  { "term": "〜をもって", "def": "〜の時点で；〜によって", "domain": 2 },
  { "term": "〜ならでは", "def": "〜ならでは", "domain": 2 },
  { "term": "〜んばかりに", "def": "今にも…しそうに", "domain": 2 },
  { "term": "〜たりとも", "def": "一つも〜ない", "domain": 2 },
  { "term": "〜を余儀{よぎ}なくされる", "def": "やむを得ず〜させられる", "domain": 2 },
  { "term": "読解{どっかい}", "def": "reading comprehension section", "domain": 3 },
  { "term": "内容理解{ないようりかい}", "def": "内容理解（短文・中文・長文）", "domain": 3 },
  { "term": "統合理解{とうごうりかい}", "def": "統合理解（2つの文章／複合的な聴解）", "domain": 3 },
  { "term": "主張理解{しゅちょうりかい}", "def": "主張理解", "domain": 3 },
  { "term": "情報検索{じょうほうけんさく}", "def": "information retrieval", "domain": 3 },
  { "term": "筆者{ひっしゃ}", "def": "筆者", "domain": 3 },
  { "term": "下線部{かせんぶ}", "def": "下線部", "domain": 3 },
  { "term": "設問{せつもん}", "def": "試験問題", "domain": 3 },
  { "term": "前提{ぜんてい}", "def": "前提", "domain": 3 },
  { "term": "未満{みまん}", "def": "〜未満（その数を含まない）", "domain": 3 },
  { "term": "必須{ひっす}", "def": "required", "domain": 3 },
  { "term": "〜とは限{かぎ}らない", "def": "必ずしも〜ない", "domain": 3 },
  { "term": "聴解{ちょうかい}", "def": "listening section", "domain": 4 },
  { "term": "課題理解{かだいりかい}", "def": "task-based comprehension", "domain": 4 },
  { "term": "ポイント理解{りかい}", "def": "point comprehension", "domain": 4 },
  { "term": "概要理解{がいようりかい}", "def": "gist comprehension", "domain": 4 },
  { "term": "即時応答{そくじおうとう}", "def": "quick response", "domain": 4 },
  { "term": "〜かねる", "def": "〜かねる（丁寧な断り）", "domain": 4 },
  { "term": "検討{けんとう}させていただきます", "def": "検討させていただきます（やわらかい断りであることが多い）", "domain": 4 },
  { "term": "承知{しょうち}しました", "def": "承知しました、かしこまりました", "domain": 4 },
  { "term": "〜ちゃう／〜とく", "def": "〜てしまう／〜ておく の話し言葉の形", "domain": 4 },
  { "term": "言{い}い換{か}えれば", "def": "つまり（講義の道しるべ）", "domain": 4 },
  { "term": "得点区分{とくてんくぶん}", "def": "得点区分（N1では各区分19/60以上が必要）", "domain": 4 },
  { "term": "尺度得点{しゃくどとくてん}", "def": "scaled score", "domain": 4 }
];

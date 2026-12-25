/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "PMP",
  "name": "プロジェクトマネジメント・プロフェッショナル（PMP）",
  "level": "プロフェッショナル",
  "status": "2021年1月版PMP試験内容概要（ECO）に準拠（2026年12月確認）",
  "questions": "180問（採点対象175問、採点対象外の試行問題5問）。出題形式は多肢選択、複数回答、組み合わせ、ホットスポット、限定的な穴埋めなどです。約半分の問題が予測型、残り半分がアジャイルまたはハイブリッドのアプローチを扱います。",
  "duration": "230分",
  "durationNote": "任意の10分休憩が2回：60問目の後と120問目の後。休憩に入ると、それより前のセクションには戻れません。",
  "scoring": "合否判定。PMIは合格点を公表していません。スコアレポートには全体および各ドメインの評価（Above Target、Target、Below Target、Needs Improvement）が表示されます。このサイトで使う700は練習用の目安にすぎません。",
  "passingScore": 700,
  "price": "PMI会員かどうかや地域によって異なります（会員は安くなります）。最新の料金は公式ページで確認してください。",
  "languages": "英語。多くの言語で言語補助や翻訳版があります。最新の一覧は公式ページで確認してください。",
  "delivery": "ピアソンVUEのテストセンター、またはオンライン監督試験。",
  "validity": "3年。更新するには3年サイクルごとに60PDU（プロフェッショナル開発単位）を取得します。",
  "retake": "受験資格の1年間の有効期間内に最大3回まで受験できます。3回不合格の場合は、再申請まで1年待つ必要があります。再受験料は初回より安くなります。",
  "officialUrl": "https://www.pmi.org/certifications/project-management-pmp",
  "domains": [
    { "n": 1, "title": "人", "weight": 42 },
    { "n": 2, "title": "プロセス", "weight": 50 },
    { "n": 3, "title": "ビジネス環境", "weight": 8 }
  ],
  "audience": "プロジェクトを率い、指揮する経験豊富なプロジェクトマネージャー。受験資格（経験はすべて過去8年以内、さらに35時間のプロジェクトマネジメント教育または有効なCAPM）：4年制大学の学位と36か月のプロジェクトマネジメント経験、または中等教育の卒業資格（高校卒業または準学士）と60か月、またはGAC認定プログラムの学士号・大学院学位と24か月。",
  "notes": [
    "これは独立した学習ガイドです。Project Management Institute（PMI）とは提携しておらず、PMIによる承認や後援も受けていません。PMI、PMP、CAPM、PMBOKはProject Management Institute, Inc.の登録商標です。",
    "このコースは2021年1月版のPMP試験内容概要に従っています：人 42%、プロセス 50%、ビジネス環境 8%。PMIは2026年に、配分とタスクを変更した新しい概要を発表しています。受験日にどの概要が適用されるかは pmi.org（https://www.pmi.org/certifications/project-management-pmp）で確認してください。",
    "問題数、時間、休憩、受験資格、再受験のルールは、PMIが公表している試験概要に基づいています。料金、言語、出題形式は随時変わるため、予約前に pmi.org で確認してください。",
    "ここにあるレッスン、シナリオ、問題はすべて私たちのオリジナルです。PMBOKガイド、PMIのサンプル問題、市販の対策本を転載したものではありません。",
    "模擬試験は77分で60問。本試験と同じペース（1問あたり約1.3分）です。"
  ],
  "sources": [
    { "title": "PMI：プロジェクトマネジメント・プロフェッショナル（PMP）認定", "url": "https://www.pmi.org/certifications/project-management-pmp" },
    { "title": "PMI：PMP試験内容概要（2021年1月）", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
    { "title": "PMI：PMP認定ハンドブック", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-handbook.pdf" },
    { "title": "PMI 倫理・職務規定", "url": "https://www.pmi.org/about/ethics/code" }
  ],
  "examsIntro": "オリジナルの状況問題60問を77分（本試験のペース）で解く、時間制限付きの模擬試験が2つあります。どちらも2021年版ECOの配分に従い、人25問、プロセス30問、ビジネス環境5問で、約半分が予測型、残り半分がアジャイルまたはハイブリッドのプロジェクトを舞台にしています。試験2の方が難しくなっています。PMIは合格点を公表していないため、ここでの換算スコアは目安にすぎません。予約前に両方で75～80%以上を目指しましょう。",
  "servicesTitle": "主要プロセスと成果物のチートシート"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "開始・人：チームを率いる（42%）", hours: "5–6 h", items: [
    { id: "r1a", t: "試験の概要を読み、受験資格を確認し、約7週間後を目標日として計画する", link: "#reference" },
    { id: "r1b", t: "タスク1.1のレッスン：リーダーシップ、チームづくり、エンパワーメント", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1c", t: "タスク1.2のレッスン：コンフリクト、ステークホルダー、交渉、倫理", link: "#learn-d1", auto: "task:1.2" }] },
  { n: 2, label: "週", title: "人：パフォーマンスと育成", hours: "4–5 h", items: [
    { id: "r2a", t: "タスク1.3のレッスン：パフォーマンス、障害、バーチャルチーム、感情的知性", link: "#learn-d1", auto: "task:1.3" },
    { id: "r2b", t: "「人」のクイズで80%以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 3, label: "週", title: "プロセス：アプローチ、価値、スコープ、スケジュール（50%）", hours: "6–7 h", items: [
    { id: "r3a", t: "タスク2.1のレッスン：開発アプローチ、統合、変更管理、価値", link: "#learn-d2", auto: "task:2.1" },
    { id: "r3b", t: "タスク2.2のレッスン：スコープ、スケジュール、予算、アーンドバリュー", link: "#learn-d2", auto: "task:2.2" },
    { id: "r3c", t: "アーンドバリュー、クリティカルパス、チャネル数の公式を素早く使えるまで練習する", link: "#reference" }] },
  { n: 4, label: "週", title: "プロセス：品質、リスク、調達、コミュニケーション、終結", hours: "6–7 h", items: [
    { id: "r4a", t: "タスク2.3のレッスン：品質、リスク、調達、コミュニケーション", link: "#learn-d2", auto: "task:2.3" },
    { id: "r4b", t: "タスク2.4のレッスン：知識移転と終結", link: "#learn-d2", auto: "task:2.4" },
    { id: "r4c", t: "「プロセス」のクイズで80%以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 5, label: "週", title: "ビジネス環境（8%）と模擬試験1", hours: "5–6 h", items: [
    { id: "r5a", t: "タスク3.1と3.2のレッスン：コンプライアンス、価値、外部環境の変化と組織変革", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r5b", t: "「ビジネス環境」のクイズで80%以上を取る", link: "#quiz-d3", auto: "quiz:d3" },
    { id: "r5c", t: "模擬試験 1 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam1" }] },
  { n: 6, label: "週", title: "苦手なスキル", hours: "4–5 h", items: [
    { id: "r6a", t: "間違えた問題をすべて見直し、該当するレッスンを読み直す", link: "#exams" },
    { id: "r6b", t: "苦手スキルのクイズに取り組む", link: "#weak", auto: "quizany:weak" },
    { id: "r6c", t: "すべてのフラッシュカードを一通り解く", link: "#flashcards" }] },
  { n: 7, label: "週", title: "模擬試験 2 と最終復習", hours: "5 h", items: [
    { id: "r7a", t: "模擬試験 2 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam2" },
    { id: "r7b", t: "両方の模擬試験で75%以上を取る", link: "#exams", auto: "examall:exam1,exam2" },
    { id: "r7c", t: "チートシートと用語集を読み直す", link: "#reference" },
    { id: "r7d", t: "pmi.orgでどの試験概要が適用されるかを確認し、予約と身分証明書を確認する", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "公式試験情報", "title": "PMI：PMP認定ページ", "url": "https://www.pmi.org/certifications/project-management-pmp", "why": "受験資格、料金、申請、予約、最新の試験ニュース。" },
  { "category": "公式試験情報", "title": "PMP試験内容概要", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf", "why": "試験の基になっている公式のドメイン、タスク、イネーブラー。" },
  { "category": "公式試験情報", "title": "PMP認定ハンドブック", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-handbook.pdf", "why": "申請、監査、予約、試験当日のルール、更新。" },
  { "category": "標準", "title": "PMI: PMBOK ガイドと標準", "url": "https://www.pmi.org/standards/pmbok", "why": "PMIのプロジェクトマネジメント標準と、試験の背景にある原理・原則。" },
  { "category": "標準", "title": "PMI 倫理・職務規定", "url": "https://www.pmi.org/about/ethics/code", "why": "倫理に関する問題の背景にある価値観（責任、尊重、公正、誠実）。" },
  { "category": "アジャイル", "title": "PMI: ディシプリンド・アジャイル", "url": "https://www.pmi.org/disciplined-agile", "why": "アジャイルやハイブリッドの働き方を選び、テーラリングするためのPMIのツールキット。" },
  { "category": "アジャイル", "title": "スクラムガイド", "url": "https://scrumguides.org/scrum-guide.html", "why": "スクラムの役割、イベント、作成物の公式な定義。" },
  { "category": "アジャイル", "title": "アジャイルソフトウェア開発宣言", "url": "https://agilemanifesto.org/", "why": "アジャイルな解答の背景にある4つの価値と12の原則。" },
  { "category": "更新", "title": "PMI：認定資格の維持", "url": "https://www.pmi.org/certifications/certification-resources/maintain", "why": "更新のためのPDUの取得方法と報告方法。" }
];
window.COURSE_DATA.services = [
  { "name": "プロジェクト憲章", "what": "プロジェクトを正式に認可し、プロジェクトマネージャーを指名します。", "businessUse": "明確な目的、上位レベルのスコープ、権限をもってプロジェクトを開始します。", "pricing": "スポンサーが発行します。", "chooseWhen": "すべてのプロジェクトまたはフェーズの最初。", "examAngle": "憲章がなければ権限もありません。署名するのはスポンサーで、PMは作成を手伝うことができます。", "sources": [] },
  { "name": "プロジェクトマネジメント計画書とベースライン", "what": "スコープ、スケジュール、コストのベースラインを含む統合された計画書。", "businessUse": "プロジェクトをどのように実行、監視、終結するかに合意します。", "pricing": "PMが所有します。", "chooseWhen": "予測型およびハイブリッド型のプロジェクト。", "examAngle": "ベースラインは承認された変更要求によってのみ変更されます。", "sources": [] },
  { "name": "統合変更管理", "what": "すべての変更を評価し、承認または却下し、追跡します。", "businessUse": "スコープ、スケジュール、コストを管理下に保ちます。", "pricing": "変更管理委員会（CCB）またはスポンサーが決定します。", "chooseWhen": "予測型の作業でベースラインに対するあらゆる変更。", "examAngle": "影響分析 → 変更要求 → CCBの決定 → 計画の更新と周知。", "sources": [] },
  { "name": "プロダクトバックログ", "what": "プロダクトに必要となり得るすべてのものを順序付けた一覧。", "businessUse": "最も価値の高い作業から届け、変更を吸収します。", "pricing": "プロダクトオーナーが所有します。", "chooseWhen": "アジャイルおよびハイブリッド型のプロジェクト。", "examAngle": "新しい要望はプロダクトオーナーに渡り、プロダクトオーナーがバックログを順序付けます。", "sources": [] },
  { "name": "WBSとWBS辞書", "what": "すべての成果物をワーク・パッケージまで階層的に分解したもの。", "businessUse": "スコープを漏れなく定義し、ボトムアップで見積ります。", "pricing": "チームと一緒に作成します。", "chooseWhen": "予測型のスコープ計画。", "examAngle": "スコープ・ベースライン = スコープ記述書 + WBS + WBS辞書。", "sources": [] },
  { "name": "クリティカルパス法", "what": "スケジュール・ネットワークの最長経路とフロートを求めます。", "businessUse": "どのアクティビティが完了日を左右するかを把握します。", "pricing": "スケジュール・ツールまたは手計算。", "chooseWhen": "予測型のスケジュール。", "examAngle": "短縮はクリティカルなアクティビティだけで行います：クラッシング（コスト増）またはファスト・トラッキング（リスク増）。", "sources": [] },
  { "name": "アーンドバリュー・マネジメント", "what": "PV、EV、ACを比較してパフォーマンスを測定します。", "businessUse": "コストとスケジュールの問題を早期に警告します。", "pricing": "コスト・ベースラインが必要です。", "chooseWhen": "予算ベースラインのある予測型プロジェクト。", "examAngle": "CPI = EV/AC、SPI = EV/PV、EAC = BAC/CPI、TCPI = (BAC−EV)/(BAC−AC)。", "sources": [] },
  { "name": "リスク登録簿", "what": "発生確率、影響度、オーナー、対応策を伴うリスク。", "businessUse": "脅威に備え、好機を捉えます。", "pricing": "プロジェクト全体を通じて更新します。", "chooseWhen": "すべてのプロジェクト。", "examAngle": "リスクが発生 → 計画された対応策を実施。権限外 → エスカレーション。", "sources": [] },
  { "name": "課題ログ", "what": "担当者と期日が付いた現在の問題。", "businessUse": "問題を解決まで追跡します。", "pricing": "PMが所有します。", "chooseWhen": "すでに何かがうまくいかなくなったとき。", "examAngle": "課題 = 発生済み、リスク = 発生するかもしれないもの。", "sources": [] },
  { "name": "ステークホルダー登録簿と関与度評価マトリックス", "what": "ステークホルダーが誰か、そして現在と望ましい関与度。", "businessUse": "各ステークホルダーとの関わり方を計画します。", "pricing": "プロジェクト全体を通じて更新します。", "chooseWhen": "立ち上げ以降。", "examAngle": "新しいステークホルダーを発見 → 登録簿に追加して関与させる。", "sources": [] },
  { "name": "コミュニケーション・マネジメント計画書", "what": "誰に、どの情報を、いつ、どのように、誰から伝えるか。", "businessUse": "適切な情報を適切な人へ。", "pricing": "PMが所有します。", "chooseWhen": "すべてのプロジェクト。", "examAngle": "ステークホルダーに情報が届いていない → 計画を確認して更新する。", "sources": [] },
  { "name": "チーム憲章", "what": "チームの価値観、作業の取り決め、意思決定のルール。", "businessUse": "期待の共有とコンフリクトの減少。", "pricing": "チームが作成します。", "chooseWhen": "新しいチーム、または作業の規範が崩れたとき。", "examAngle": "チーム内のコンフリクトや規範が不明確 → チーム憲章を見直す。", "sources": [] },
  { "name": "教訓登録簿", "what": "プロジェクト中に得られた知識。", "businessUse": "このプロジェクトと将来のプロジェクトを改善します。", "pricing": "プロジェクト全体を通じて更新します。", "chooseWhen": "常時。終結時に最終化します。", "examAngle": "教訓は最後だけでなく継続的に記録します。", "sources": [] },
  { "name": "振り返り（レトロスペクティブ）", "what": "イテレーションごとに行う、チームの働き方のレビュー。", "businessUse": "継続的改善。", "pricing": "タイムボックスを設けたチームのイベント。", "chooseWhen": "アジャイルおよびハイブリッドのチーム。", "examAngle": "プロセスの問題 → 振り返りで話し合い、改善策に合意する。", "sources": [] },
  { "name": "契約タイプ", "what": "定額、実費償還、タイム・アンド・マテリアル。", "businessUse": "売り手とリスクを適切に分担します。", "pricing": "調達計画の中で選びます。", "chooseWhen": "作業を外部から購入するとき。", "examAngle": "スコープが明確 → 定額。不明確 → 実費償還またはT&M。", "sources": [] },
  { "name": "ビジネスケースとベネフィット・マネジメント計画書", "what": "プロジェクトを行う価値がある理由と、ベネフィットの測定方法。", "businessUse": "プロジェクトを価値に結び付けておきます。", "pricing": "スポンサーが所有します。", "chooseWhen": "プロジェクトの前と実施中を通じて。", "examAngle": "ビジネスケースが有効でなくなった → スポンサーに提起する。", "sources": [] }
];
window.COURSE_DATA.glossary = [
  { "term": "プロジェクト", "def": "独自のプロダクト、サービス、所産を創造するために実施する有期的な業務。", "domain": 2 },
  { "term": "サーバント・リーダーシップ", "def": "チームに奉仕することで率いること：障害を取り除き、コーチングし、チームを守ります。", "domain": 1 },
  { "term": "チーム憲章", "def": "価値観、作業の規範、意思決定のルールについてのチーム自身の取り決め。", "domain": 1 },
  { "term": "グラウンド・ルール", "def": "チームが合意した、期待される行動。", "domain": 1 },
  { "term": "タックマン・モデル", "def": "チームの発展段階：形成期、混乱期、統一期、機能期、散会期。", "domain": 1 },
  { "term": "RACI チャート", "def": "誰が実行責任、説明責任を持ち、誰に相談し、誰に報告するかを示すマトリックス。", "domain": 1 },
  { "term": "感情的知性", "def": "自分自身と他者の感情を認識し、管理すること。", "domain": 1 },
  { "term": "BATNA", "def": "交渉による合意に代わる最善の代替案。", "domain": 1 },
  { "term": "ステークホルダー登録簿", "def": "ステークホルダーの関心、影響力、分類をまとめた一覧。", "domain": 1 },
  { "term": "権力/関心度グリッド", "def": "権限の大きさと関心の度合いでステークホルダーを分類します。", "domain": 1 },
  { "term": "障害", "def": "チームを妨げたり遅らせたりするあらゆるもの。", "domain": 1 },
  { "term": "バーチャル・チーム", "def": "主に異なる場所から働くチーム。", "domain": 1 },
  { "term": "プロダクトオーナー", "def": "プロダクトの価値を最大化し、バックログを順序付ける責任を持つ人。", "domain": 2 },
  { "term": "スクラムマスター", "def": "スクラムチームが効果的に働けるよう支援するサーバント・リーダー。", "domain": 2 },
  { "term": "ハイブリッド・アプローチ", "def": "予測型と適応型の要素を組み合わせたもの。", "domain": 2 },
  { "term": "テーラリング", "def": "アプローチとプロセスをプロジェクトに合わせて調整すること。", "domain": 2 },
  { "term": "プロジェクト憲章", "def": "プロジェクトとPMの権限を認可する文書。", "domain": 2 },
  { "term": "変更管理委員会 (CCB)", "def": "変更を承認または却下するグループ。", "domain": 2 },
  { "term": "ベースライン", "def": "スコープ、スケジュール、コストの承認済みバージョン。変更管理によってのみ変更されます。", "domain": 2 },
  { "term": "ワーク・ブレークダウン・ストラクチャー (WBS)", "def": "プロジェクト・スコープをワーク・パッケージまで階層的に分解したもの。", "domain": 2 },
  { "term": "完成の定義（DoD）", "def": "インクリメントが完成とみなされるために満たすべき基準。", "domain": 2 },
  { "term": "実用最小限の製品 (MVP)", "def": "プロダクトが価値を生むかどうかを検証する最小のリリース。", "domain": 2 },
  { "term": "ゴールド・プレーティング", "def": "顧客が求めていない追加要素を加えること。", "domain": 2 },
  { "term": "スコープ・クリープ", "def": "承認なしにスコープが管理されないまま拡大すること。", "domain": 2 },
  { "term": "クリティカルパス", "def": "スケジュール上の最長経路。最短の所要期間を決めます。", "domain": 2 },
  { "term": "フロート（スラック）", "def": "プロジェクトを遅らせずにアクティビティが遅れてもよい時間。", "domain": 2 },
  { "term": "クラッシング", "def": "追加コストをかけて資源を投入し、スケジュールを短縮すること。", "domain": 2 },
  { "term": "ファスト・トラッキング", "def": "リスクを増やしてアクティビティを重ね、スケジュールを短縮すること。", "domain": 2 },
  { "term": "ベロシティ", "def": "チームが1イテレーションで完了する作業量。予測に使います。", "domain": 2 },
  { "term": "アーンドバリュー (EV)", "def": "完了した作業の予算上の価値。", "domain": 2 },
  { "term": "コスト効率指数 (CPI)", "def": "EV ÷ AC。1未満は予算超過を意味します。", "domain": 2 },
  { "term": "スケジュール効率指数（SPI）", "def": "EV ÷ PV。1未満はスケジュール遅延を意味します。", "domain": 2 },
  { "term": "完成時総コスト見積り（EAC）", "def": "プロジェクト終了時の総コストの予測。", "domain": 2 },
  { "term": "コンティンジェンシー予備", "def": "特定されたリスクのための予算または時間。ベースラインに含まれます。", "domain": 2 },
  { "term": "マネジメント予備", "def": "未知のリスクのための予算。ベースラインの外にあり、使用には承認が必要です。", "domain": 2 },
  { "term": "品質コスト", "def": "予防、評価、失敗のコスト。", "domain": 2 },
  { "term": "リスク登録簿", "def": "リスク、オーナー、対応策の記録。", "domain": 2 },
  { "term": "期待金額価値 (EMV)", "def": "発生確率 × 影響度。", "domain": 2 },
  { "term": "課題ログ", "def": "現在の問題とその解決の記録。", "domain": 2 },
  { "term": "完全定額 (FFP)", "def": "価格が決まっている契約。コストのリスクは売り手が負います。", "domain": 2 },
  { "term": "作業範囲記述書 (SOW)", "def": "売り手が納入すべきものの記述。", "domain": 2 },
  { "term": "コミュニケーション・チャネル", "def": "n人の間に存在し得る n(n − 1) ÷ 2 本の経路。", "domain": 2 },
  { "term": "教訓登録簿", "def": "プロジェクト中に得られた知識の記録。", "domain": 2 },
  { "term": "コンプライアンス", "def": "適用される法律、規制、標準、方針を満たすこと。", "domain": 3 },
  { "term": "ビジネスケース", "def": "プロジェクトの経済的な正当性。", "domain": 3 },
  { "term": "便益実現計画書", "def": "ベネフィットをいつ、どのように実現し、測定するか。", "domain": 3 },
  { "term": "正味現在価値（NPV）", "def": "ベネフィットの現在価値からコストを引いたもの。高いほど良い。", "domain": 3 },
  { "term": "PESTLE", "def": "政治、経済、社会、技術、法律、環境の要因。", "domain": 3 },
  { "term": "組織変革マネジメント", "def": "人々が新しい働き方を受け入れられるよう支援すること。", "domain": 3 }
];

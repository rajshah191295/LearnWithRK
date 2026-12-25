/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "FE",
  "name": "基本情報技術者試験（Fundamental Information Technology Engineer Examination）",
  "level": "IPA の情報処理技術者試験のスキルレベル 2。日本の国家試験です",
  "status": "2023 年 4 月の制度改定以降の現行 CBT 方式（2026-12 確認）",
  "questions": "科目A：多肢選択式 60 問（各 4 択）。科目B：20 問（IPA の擬似言語によるアルゴリズムとプログラミング 16 問、情報セキュリティ 4 問）。",
  "duration": "科目A 90 分 + 科目B 100 分",
  "durationNote": "両方の科目を同じ日にテストセンターで受験します。科目A の後に科目B です。休憩や着席のルールの最新情報は公式ページで確認してください。",
  "scoring": "各科目は項目応答理論（IRT）により 0〜1,000 点で採点されます。科目A と科目B の両方で 600 点以上が必要で、一方の高得点で他方を補うことはできません。",
  "passingScore": 600,
  "price": "執筆時点では税込 7,500 円です。最新の受験手数料は公式ページで確認してください。",
  "languages": "日本語のみ（問題文と画面上の記法は日本語です）。",
  "delivery": "全国のテストセンターでの CBT（コンピュータ方式）。受験日は年間を通じて受験者が選べます。",
  "validity": "有効期限のない国家資格です。",
  "retake": "IPA が定める期間を空ければ再受験できます。最新のルールは公式ページで確認してください。",
  "officialUrl": "https://www.ipa.go.jp/shiken/kubun/fe.html",
  "domains": [
    { "n": 1, "number": 1, "title": "基礎理論", "weight": 12 },
    { "n": 2, "number": 2, "title": "コンピュータシステム", "weight": 12 },
    { "n": 3, "number": 3, "title": "技術要素：データベース、ネットワーク、セキュリティ", "weight": 18 },
    { "n": 4, "number": 4, "title": "開発技術", "weight": 7 },
    { "n": 5, "number": 5, "title": "マネジメント系", "weight": 8 },
    { "n": 6, "number": 6, "title": "ストラテジ系", "weight": 10 },
    { "n": 7, "number": 7, "title": "科目B: アルゴリズム、プログラミングと情報セキュリティの事例", "weight": 33 }
  ],
  "audience": "日本の学生や若手エンジニア、そして IT に関わる仕事をしていて、コンピュータサイエンス、プログラミング、セキュリティ、プロジェクトマネジメント、経営戦略の基礎を認められた形で身につけたい人。受験資格の制限はありません。",
  "notes": [
    "これは独立した学習ガイドです。IPA（独立行政法人情報処理推進機構）とは提携しておらず、後援や承認も受けていません。",
    "このコースの問題はすべてオリジナルです。過去問や IPA のサンプル問題からは一切取っていません。公式サイトのそれらもあわせて活用してください。",
    "コースの配分は学習計画のためのもので、公式の数値ではありません。IPA はシラバスの分野を公開していますが、分野ごとの割合は公表していません。分野 1〜6 が科目A、分野 7 が科目B です。",
    "実際の試験は日本語で、擬似言語も日本語の表現で書かれます。このコースは英語を基本とし、重要な概念の横に日本語の用語を示し、同じ擬似言語の構造を英語のキーワードで書いています。",
    "受験手数料、再受験までの期間、休憩のルールは変わることがあります。公式ページを基準にしてください。"
  ],
  "sources": [
    { "title": "IPA：基本情報技術者試験（2026-12 確認）", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" },
    { "title": "IPA：試験要綱・シラバス", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
    { "title": "IPA：情報処理技術者試験のポータル", "url": "https://www.ipa.go.jp/shiken/index.html" }
  ],
  "examsIntro": "模擬試験は 2 回分です。どちらも両科目を通しで受ける形式で、1 問あたりの時間は本番と同じです：科目A 形式 40 問（1 問約 1.5 分）の後に科目B 形式 20 問（1 問約 5 分）、合計 60 問を 160 分で解きます。科目B 形式の問題は本番と同じく多肢選択式で、擬似言語のトレース、空欄の穴埋め、最適なセキュリティ対応の選択を行います。得点は正答率を 1,000 点満点に換算した簡易的なものです。本番は IRT で採点されるため、各科目 60% を目標とし、余裕をもってそれ以上を目指してください。",
  "servicesTitle": "重要トピック早見表"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "基礎理論とコンピュータシステム（D1、D2）", hours: "6–8 h", items: [
    { id: "r1a", t: "試験の基本情報と公式の FE ページを読む", link: "#reference" },
    { id: "r1b", t: "基数、論理、データ構造とアルゴリズム", link: "#learn-d1", auto: "task:1.1,1.2" },
    { id: "r1c", t: "CPU、信頼性、オペレーティングシステム", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r1d", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" },
    { id: "r1e", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 2, label: "週", title: "技術要素：データベース、ネットワーク、セキュリティ（D3）", hours: "6–8 h", items: [
    { id: "r2a", t: "データベース、SQL、トランザクション", link: "#learn-d3", auto: "task:3.1" },
    { id: "r2b", t: "ネットワーク、暗号、攻撃", link: "#learn-d3", auto: "task:3.2,3.3" },
    { id: "r2c", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 3, label: "週", title: "開発技術、マネジメント、ストラテジ（D4〜D6）", hours: "6–8 h", items: [
    { id: "r3a", t: "開発プロセス、設計、テスト", link: "#learn-d4", auto: "task:4.1" },
    { id: "r3b", t: "プロジェクトマネジメントとサービスマネジメント", link: "#learn-d5", auto: "task:5.1" },
    { id: "r3c", t: "企業活動、経営戦略、IT 関連法規", link: "#learn-d6", auto: "task:6.1" },
    { id: "r3d", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" },
    { id: "r3e", t: "分野 5 のクイズで 80% 以上を取る", link: "#quiz-d5", auto: "quiz:d5" },
    { id: "r3f", t: "分野 6 のクイズで 80% 以上を取る", link: "#quiz-d6", auto: "quiz:d6" }] },
  { n: 4, label: "週", title: "科目B：擬似言語とトレース（D7）", hours: "7–9 h", items: [
    { id: "r4a", t: "IPA サイトで公式の擬似言語の記法を読む", link: "#reference" },
    { id: "r4b", t: "擬似言語の読み方とトレース表", link: "#learn-d7", auto: "task:7.1" },
    { id: "r4c", t: "整列、探索、再帰、リスト", link: "#learn-d7", auto: "task:7.2" },
    { id: "r4d", t: "セキュリティの事例", link: "#learn-d7", auto: "task:7.3" },
    { id: "r4e", t: "分野 7 のクイズで 80% 以上を取る", link: "#quiz-d7", auto: "quiz:d7" }] },
  { n: 5, label: "週", title: "1 回目の模擬試験", hours: "5–6 h", items: [
    { id: "r5a", t: "すべてのフラッシュカードを一通り解く", link: "#flashcards" },
    { id: "r5b", t: "模擬試験 1 を受ける（時間を計り、トレースには紙と鉛筆を使う）", link: "#exams", auto: "exam:exam1" },
    { id: "r5c", t: "間違えた分野の苦手スキルクイズを受ける", link: "#quiz-weak", auto: "quizany:weak" }] },
  { n: 6, label: "週", title: "2 回目の模擬試験と公式サンプル問題", hours: "5–6 h", items: [
    { id: "r6a", t: "模擬試験 2 を受ける（時間を計る）", link: "#exams", auto: "exam:exam2" },
    { id: "r6b", t: "IPA が公開している科目A と科目B のサンプル問題に取り組む", link: "#reference" },
    { id: "r6c", t: "CBT の受験日を予約し、用語集を復習する", link: "#reference", auto: "examall:exam1,exam2" }] }
];
window.COURSE_DATA.resources = [
  { "category": "公式試験情報", "title": "IPA：基本情報技術者試験", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html", "why": "試験形式、受験手数料、CBT の予約、採点、最新のお知らせ。" },
  { "category": "公式試験情報", "title": "IPA：試験要綱・シラバス", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html", "why": "このコースが従うシラバスの分野と、公式の擬似言語の記法。" },
  { "category": "公式試験情報", "title": "IPA：情報処理技術者試験のポータル", "url": "https://www.ipa.go.jp/shiken/index.html", "why": "IPA のすべての試験、サンプル問題、お知らせ。" },
  { "category": "セキュリティ", "title": "IPA：情報セキュリティ10大脅威", "url": "https://www.ipa.go.jp/security/10threats/index.html", "why": "科目B のセキュリティ事例でよく題材になる、毎年の脅威ランキング。" },
  { "category": "セキュリティ", "title": "IPA：安全なウェブサイトの作り方", "url": "https://www.ipa.go.jp/security/vuln/websecurity/about.html", "why": "SQL インジェクション、XSS などのウェブ攻撃の公式な解説。" },
  { "category": "法令", "title": "e-Gov法令検索", "url": "https://laws.e-gov.go.jp/", "why": "著作権法、個人情報保護法など、ストラテジ分野の法律の公式な条文。" }
];
window.COURSE_DATA.services = [
  { "name": "2の補数", "what": "コンピュータが負の整数を表す方法：すべてのビットを反転して 1 を加えます。", "businessUse": "同じ加算回路で減算もできます。n ビットで −2ⁿ⁻¹ から 2ⁿ⁻¹ − 1 までを表せます。", "pricing": "D1 · 科目A", "chooseWhen": "負の数、オーバーフロー、ビットの範囲に関する問題すべて。", "examAngle": "8 ビット：−128〜127。−5 は 11111011。", "sources": [] },
  { "name": "計算量（オーダ記法）", "what": "入力サイズ n に対して実行時間がどう増えるか。", "businessUse": "データが 10 倍になってもアルゴリズムが速いままかを予測します。", "pricing": "D1, D7", "chooseWhen": "探索や整列の比較。", "examAngle": "線形探索 O(n)、2分探索 O(log n)、バブル・選択・挿入ソート O(n²)、マージソート・ヒープソート O(n log n)、クイックソートは平均 O(n log n)、最悪 O(n²)。", "sources": [] },
  { "name": "スタックとキュー", "what": "LIFO と FIFO の入れ物。", "businessUse": "スタックは関数呼出しや取り消し操作を管理し、キューはジョブやメッセージを到着順に保持します。", "pricing": "D1, D7", "chooseWhen": "push/pop や enqueue/dequeue の操作列のトレース。", "examAngle": "逆ポーランド記法はスタックで評価します。", "sources": [] },
  { "name": "CPU の性能（CPI、MIPS）", "what": "クロック周波数、1 命令あたりのサイクル数、1 秒あたりの百万命令数。", "businessUse": "あるプロセッサで処理にどれだけ時間がかかるかを見積もります。", "pricing": "D2 · 科目A", "chooseWhen": "実行時間やスループットの計算。", "examAngle": "MIPS = クロック（MHz）÷ CPI。1 命令の時間 = CPI ÷ クロック。", "sources": [] },
  { "name": "稼働率", "what": "MTBF ÷ (MTBF + MTTR).", "businessUse": "サービスレベルを満たすための冗長化の規模を決めます。", "pricing": "D2 · 科目A", "chooseWhen": "直列・並列システムの計算。", "examAngle": "直列：A × B。並列：1 − (1 − A)(1 − B)。", "sources": [] },
  { "name": "実効アクセス時間", "what": "キャッシュを使うときの平均メモリアクセス時間。", "businessUse": "メモリ自体の速さよりヒット率が重要な理由を示します。", "pricing": "D2 · 科目A", "chooseWhen": "キャッシュのヒット率の問題。", "examAngle": "ヒット率 × キャッシュのアクセス時間 + (1 − ヒット率) × 主記憶のアクセス時間。", "sources": [] },
  { "name": "正規化", "what": "各事実を 1 か所にだけ格納するよう表を分割すること。", "businessUse": "更新時、挿入時、削除時の異状を防ぎます。", "pricing": "D3 · 科目A", "chooseWhen": "表の設計や関数従属性の問題。", "examAngle": "第1正規形：繰返し項目がない。第2正規形：主キーの一部への部分関数従属がない。第3正規形：推移的関数従属がない。", "sources": [] },
  { "name": "SQL (SELECT, JOIN, GROUP BY)", "what": "関係データベースの問合せ言語。", "businessUse": "レポート作成やデータ抽出。", "pricing": "D3 · 科目A", "chooseWhen": "問合せを読んで結果を予測する問題。", "examAngle": "WHERE はグループ化の前に行を絞り込み、HAVING は GROUP BY の後にグループを絞り込みます。", "sources": [] },
  { "name": "IPv4 のサブネット化", "what": "/26 などのマスクでアドレスブロックを分割すること。", "businessUse": "拠点やネットワークセグメントのアドレス範囲を計画します。", "pricing": "D3 · 科目A", "chooseWhen": "ホスト数やネットワークアドレスの問題。", "examAngle": "使用できるホスト数 = 2^(32 − プレフィックス長) − 2。/26 なら 62 台です。", "sources": [] },
  { "name": "公開鍵暗号とデジタル署名", "what": "鍵ペア：受信者の公開鍵で暗号化し、送信者の秘密鍵で署名します。", "businessUse": "TLS、メールの署名、コード署名。", "pricing": "D3 · 科目A, 科目B", "chooseWhen": "どの鍵を何に使うか。", "examAngle": "機密性 → 受信者の公開鍵。署名 → 送信者の秘密鍵で作成し、送信者の公開鍵で検証します。", "sources": [] },
  { "name": "クリティカルパス", "what": "プロジェクトの作業ネットワークで最も長い経路。", "businessUse": "遅れるとプロジェクト全体が遅れる作業を示します。", "pricing": "D5 · 科目A", "chooseWhen": "アローダイアグラムや余裕日数の問題。", "examAngle": "クリティカルパス上の作業は余裕日数が 0 です。", "sources": [] },
  { "name": "EVM（アーンドバリューマネジメント）", "what": "PV、EV、AC で計画、進捗、コストを比較します。", "businessUse": "スケジュールや予算の超過を早期に警告します。", "pricing": "D5 · 科目A", "chooseWhen": "プロジェクトの状況の計算。", "examAngle": "SV = EV − PV, CV = EV − AC; SPI = EV ÷ PV, CPI = EV ÷ AC.", "sources": [] },
  { "name": "損益分岐点", "what": "利益が 0 になる売上高。", "businessUse": "価格やコストの意思決定。", "pricing": "D6 · 科目A", "chooseWhen": "固定費と変動費の問題。", "examAngle": "損益分岐点売上高 = 固定費 ÷ (1 − 変動費率)。", "sources": [] },
  { "name": "SWOT 分析と PPM", "what": "戦略のフレームワーク：内部の強み・弱みと外部の機会・脅威。市場成長率とシェアによる製品ポートフォリオ。", "businessUse": "どこに投資するかを決めます。", "pricing": "D6 · 科目A", "chooseWhen": "状況や製品の分類。", "examAngle": "PPM：花形（高成長・高シェア）、金のなる木（低成長・高シェア）、問題児、負け犬。", "sources": [] },
  { "name": "擬似言語", "what": "科目B のプログラムを書くための IPA の記法。", "businessUse": "特定の言語に依存せずにアルゴリズム的思考を問います。", "pricing": "D7 · 科目B", "chooseWhen": "科目B のプログラミング問題 16 問すべて。", "examAngle": "配列は 1 から。← は代入。整数の ÷ は切り捨て。表でトレースします。", "sources": [] }
];
window.COURSE_DATA.glossary = [
  { "term": "科目A", "def": "FE 試験の前半：技術、マネジメント、ストラテジにわたる多肢選択式 60 問を 90 分で解きます。", "domain": 1 },
  { "term": "科目B", "def": "後半：擬似言語によるアルゴリズムとプログラミング、および情報セキュリティの 20 問を 100 分で解きます。", "domain": 7 },
  { "term": "IRT（項目応答理論）", "def": "IPA が結果を 1,000 点満点の尺度に換算する採点方法です。各科目 600 点で合格です。", "domain": 7 },
  { "term": "基数変換", "def": "2 進数、8 進数、10 進数、16 進数などの間で数を変換すること。", "domain": 1 },
  { "term": "2の補数", "def": "負の整数の表現：すべてのビットを反転して 1 を加えます。", "domain": 1 },
  { "term": "浮動小数点", "def": "符号、指数部、仮数部で表す数。丸め誤差が生じることがあります。", "domain": 1 },
  { "term": "情報量", "def": "ある事象がもつ情報の量。確率 p の事象では log₂(1 ÷ p) ビットです。", "domain": 1 },
  { "term": "スタック", "def": "後入れ先出しの入れ物。", "domain": 1 },
  { "term": "キュー", "def": "先入れ先出しの入れ物。", "domain": 1 },
  { "term": "2分探索木", "def": "各節について、左の子孫はすべて小さく、右の子孫はすべて大きい 2分木。", "domain": 1 },
  { "term": "ハッシュ表", "def": "ハッシュ関数でキーの格納位置を決める表。衝突はチェイン法やオープンアドレス法で処理します。", "domain": 1 },
  { "term": "2分探索", "def": "整列済みの配列で、比較ごとに範囲を半分にする探索。O(log n)。", "domain": 1 },
  { "term": "CPI", "def": "1 命令の実行に必要な平均クロックサイクル数。", "domain": 2 },
  { "term": "MIPS", "def": "1 秒間に実行できる命令数（百万単位）。", "domain": 2 },
  { "term": "キャッシュメモリ", "def": "CPU と主記憶の間にある小容量で高速なメモリ。ヒット率が実効アクセス時間を左右します。", "domain": 2 },
  { "term": "MTBF / MTTR", "def": "平均故障間隔 / 平均修理時間。稼働率 = MTBF ÷ (MTBF + MTTR)。", "domain": 2 },
  { "term": "RAID", "def": "速度や冗長性のためにディスクを組み合わせる技術：RAID 0 はストライピング、RAID 1 はミラーリング、RAID 5 は分散パリティ付きストライピング。", "domain": 2 },
  { "term": "仮想記憶", "def": "ディスク領域を使い、実装されている以上のメモリをプログラムが扱えるようにする仕組み。ページ単位で入れ替えます。", "domain": 2 },
  { "term": "LRU", "def": "Least Recently Used：最も長い間使われていないページを追い出すページ置換方式。", "domain": 2 },
  { "term": "主キー・外部キー", "def": "行を一意に識別する列の組 / 他の表の主キーを参照する列。", "domain": 3 },
  { "term": "第3正規形", "def": "第2正規形であり、主キー以外の列が他の非キー列に従属しない表。", "domain": 3 },
  { "term": "ACID", "def": "原子性、一貫性、独立性、耐久性：信頼できるトランザクションの性質。", "domain": 3 },
  { "term": "デッドロック", "def": "2 つ以上のトランザクションが、互いに相手の持つロックを待ち続ける状態。", "domain": 3 },
  { "term": "サブネットマスク", "def": "IP アドレスのネットワーク部を示すビット。", "domain": 3 },
  { "term": "DNS / DHCP / NAT", "def": "名前からアドレスへの変換 / アドレスの自動割当て / プライベートアドレスとグローバルアドレスの変換。", "domain": 3 },
  { "term": "デジタル署名", "def": "送信者の秘密鍵で暗号化したハッシュ値。送信元と完全性を証明します。", "domain": 3 },
  { "term": "PKI・認証局", "def": "信頼できる認証局（CA）が発行する証明書によって、公開鍵と本人を結び付ける仕組み。", "domain": 3 },
  { "term": "SQLインジェクション", "def": "入力欄から SQL を注入する攻撃。プレースホルダ（バインド変数）で防ぎます。", "domain": 3 },
  { "term": "クロスサイトスクリプティング（XSS）", "def": "他の人が閲覧するページにスクリプトを埋め込む攻撃。出力時のエスケープで防ぎます。", "domain": 3 },
  { "term": "ウォーターフォール・アジャイル", "def": "工程を順に進める開発 / 動くソフトウェアを短い反復で届ける開発。", "domain": 4 },
  { "term": "モジュール強度・結合度", "def": "良いモジュールは強度が高く（目的が 1 つ）、結合度が低い（依存が少ない）。", "domain": 4 },
  { "term": "境界値分析", "def": "有効範囲の端とそのすぐ外側の値を選ぶ、ブラックボックステストの設計技法。", "domain": 4 },
  { "term": "WBS", "def": "作業分解構成図：プロジェクトの成果物を管理しやすい作業パッケージに分解したもの。", "domain": 5 },
  { "term": "クリティカルパス", "def": "依存関係のある作業の最長経路。プロジェクトの最短所要期間を決めます。", "domain": 5 },
  { "term": "SLA", "def": "サービス提供者と顧客の間で、測定可能な目標を定めたサービスレベル合意書。", "domain": 5 },
  { "term": "システム監査", "def": "情報システムが適切に管理されているかを独立した立場で評価すること。監査人は監査対象から独立している必要があります。", "domain": 5 },
  { "term": "損益分岐点", "def": "売上高と総費用が等しくなる売上高。", "domain": 6 },
  { "term": "PPM", "def": "プロダクトポートフォリオマネジメント：市場成長率と相対的シェアで製品を位置付けます（花形、金のなる木、問題児、負け犬）。", "domain": 6 },
  { "term": "RFP（提案依頼書）", "def": "発注者がベンダに送る、求めるシステムを説明した文書。", "domain": 6 },
  { "term": "著作権法", "def": "プログラムを著作物として保護します。アルゴリズムやプログラム言語そのものは保護されません。", "domain": 6 },
  { "term": "トレース表", "def": "各ステップの後の変数の値をまとめた表で、プログラムを手で追うために使います。", "domain": 7 },
  { "term": "最小権限", "def": "業務に必要なアクセスだけを、必要な期間だけ与えること。", "domain": 7 },
  { "term": "CSIRT", "def": "セキュリティインシデントの報告を受け、対応を調整するチーム。", "domain": 7 }
];

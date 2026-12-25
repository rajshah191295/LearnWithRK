/* Course facts, study roadmap and reference pages for AI-900. examInfo facts change: sources and check date below. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  code: "AI-900",
  name: "Microsoft Azure AI Fundamentals",
  level: "Fundamentals（入門レベル。前提条件なし）",
  status: "2026 年 6 月 30 日に廃止され、同じ認定資格の試験は AI-901 に置き換えられました。本コースは AI-900 の最後のスキルアウトライン（2025 年 5 月 2 日時点の評価スキル）に準拠しています (checked 2026-12)",
  questions: "通常は約 40～60 問です。Microsoft は固定の問題数を公開していません。形式には、単一選択、複数選択、ドラッグ アンド ドロップ、ケース形式の問題などがあります。",
  duration: "45 分（公式ページで確認してください）",
  durationNote: "Microsoft は AI-900 の試験時間を約 45 分としており、予約時間には説明やアンケートのための時間が別に含まれます。試験が母国語で提供されていない場合、非ネイティブの受験者は 30 分の延長を申請できます。",
  scoring: "1～1,000 のスケールスコアで、合格には 700 以上が必要です。",
  passingScore: 700,
  price: "国や地域ごとに価格が設定されていました（廃止前の米国では 99 米ドル）。AI-901 の価格は公式ページで確認してください。",
  languages: "英語と多数のローカライズ版（日本語を含む）。公式ページで確認してください。",
  delivery: "Pearson VUE のテストセンターまたはオンライン監視付き試験。",
  validity: "Fundamentals の認定資格には有効期限がありません。",
  retake: "Microsoft の標準の再受験ポリシーが適用されます（ほとんどの試験で、初回不合格後 24 時間）。公式ページで確認してください。",
  officialUrl: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900",
  domains: [
    { n: 1, title: "AI ワークロードと考慮事項を説明する", weight: 19 },
    { n: 2, title: "Azure における機械学習の基本原則を説明する", weight: 19 },
    { n: 3, title: "Azure のコンピュータービジョン ワークロードの特徴を説明する", weight: 19 },
    { n: 4, title: "Azure の自然言語処理（NLP）ワークロードの特徴を説明する", weight: 19 },
    { n: 5, title: "Azure の生成 AI ワークロードの特徴を説明する", weight: 24 }
  ],
  audience: "技術者かどうかを問わず、AI と機械学習の概念および関連する Azure サービスを理解していることを示したいすべての人。データサイエンスやソフトウェアエンジニアリングの経験は不要ですが、基本的なクラウドの概念とクライアント・サーバー型アプリケーションの知識があると役立ちます。",
  notes: [
    "本コースは独立した学習ガイドです。Microsoft との提携、承認、後援はありません。すべての問題はオリジナルで、実際の試験から取ったものではありません。",
    "AI-900 は 2026 年 6 月 30 日に廃止されました。Microsoft Certified: Azure AI Fundamentals の認定資格には、現在 AI-901 試験が必要です。本コースの AI-900 の概念は引き続き確かな基礎になりますが、試験を予約する前に AI-901 の学習ガイドを確認してください。",
    "ドメインの配分：Microsoft は範囲（ドメイン 1～4 は 15～20%、ドメイン 5 は 20～25%）を公開しています。本コースではその中央値（17.5% と 22.5%）を 100 に正規化し、19/19/19/19/24 としています。",
    "サービス名：Microsoft は 2025 年後半に Azure AI Foundry を Microsoft Foundry に改名しました。AI-900 の学習ガイドは旧名称を使っているため、本コースでは両方を記載しています。",
    "試験時間、価格、再受験ルールは 2026 年 12 月に Microsoft のページで確認しました。数値が不確かな箇所には「公式ページで確認してください」と記しています。"
  ],
  sources: [
    { title: "AI-900 試験の学習ガイド：Microsoft Azure AI Fundamentals", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900" },
    { title: "Microsoft Certified: Azure AI Fundamentals（現在は AI-901 が必要）", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/" },
    { title: "試験の採点とスコアレポート", url: "https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports" },
    { title: "試験時間と試験の流れ", url: "https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience" },
    { title: "Microsoft 認定資格試験の再受験ポリシー", url: "https://learn.microsoft.com/en-us/credentials/certifications/exam-retake-policy" }
  ],
  examsIntro: "時間制限付きの模擬試験が 2 セットあり、それぞれ 45 分でオリジナル問題 50 問です。AI-900 のスキルアウトラインに合わせて配分しています（19/19/19/19/24%）。本番の試験は 1～1,000 のスケールスコアで報告され、700 で合格です。ここでは正答率を同じスケールに換算していますが、あくまで目安です。",
  servicesTitle: "Azure AI サービスのチートシート"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "ドメイン 1 · AI ワークロードと責任ある AI（19%）", hours: "3–4 h", items: [
    { id: "r1a", t: "タスク 1.1 のレッスン：一般的な AI ワークロード", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1b", t: "タスク 1.2 のレッスン：責任ある AI の 6 原則", link: "#learn-d1", auto: "task:1.2" },
    { id: "r1c", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "週", title: "ドメイン 2 · Azure における機械学習（19%）", hours: "4–5 h", items: [
    { id: "r2a", t: "タスク 2.1 と 2.2 のレッスン：手法、データ、指標", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r2b", t: "タスク 2.3 のレッスン：Azure Machine Learning", link: "#learn-d2", auto: "task:2.3" },
    { id: "r2c", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "週", title: "ドメイン 3 と 4 · 画像と言語（19% + 19%）", hours: "5–6 h", items: [
    { id: "r3a", t: "ドメイン 3 のレッスン：コンピュータービジョン", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r3b", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" },
    { id: "r3c", t: "ドメイン 4 のレッスン：NLP と音声", link: "#learn-d4", auto: "task:4.1,4.2" },
    { id: "r3d", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 4, label: "週", title: "ドメイン 5 · 生成 AI（24%）", hours: "4–5 h", items: [
    { id: "r4a", t: "タスク 5.1 のレッスン：生成 AI の仕組みと責任ある使い方", link: "#learn-d5", auto: "task:5.1" },
    { id: "r4b", t: "タスク 5.2 のレッスン：Foundry、Azure OpenAI、モデルカタログ", link: "#learn-d5", auto: "task:5.2" },
    { id: "r4c", t: "ドメイン 5 の小テストで 80% 以上を取る", link: "#quiz-d5", auto: "quiz:d5" }] },
  { n: 5, label: "週", title: "模擬試験と復習", hours: "4 h", items: [
    { id: "r5a", t: "すべてのフラッシュカードを一通り解く", link: "#flashcards" },
    { id: "r5b", t: "模擬試験 1 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam1" },
    { id: "r5c", t: "間違えた問題で弱点克服クイズを受ける", link: "#quiz-weak", auto: "quizany:weak" },
    { id: "r5d", t: "模擬試験 2 を受け、すべての解説を見直す", link: "#exams", auto: "exam:exam2" }] }
];
window.COURSE_DATA.resources = [
  { category: "公式試験情報", title: "AI-900 学習ガイド（評価スキル）", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900", why: "本コースが準拠する公式のスキルアウトライン。廃止のお知らせと変更履歴も掲載されています。" },
  { category: "公式試験情報", title: "Microsoft Certified: Azure AI Fundamentals", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/", why: "認定資格のページ。現在は AI-901 試験とその学習ガイドを案内しています。" },
  { category: "公式試験情報", title: "試験の採点とスコアレポート", url: "https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports", why: "1～1,000 のスケールと 700 点の合格ラインの仕組み。" },
  { category: "公式ドキュメント", title: "Azure Machine Learning のドキュメント", url: "https://learn.microsoft.com/en-us/azure/machine-learning/", why: "自動 ML、コンピューティング、モデルレジストリ、エンドポイント（ドメイン 2）。" },
  { category: "公式ドキュメント", title: "Azure AI Vision のドキュメント", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/", why: "Image Analysis、OCR、Face（ドメイン 3）。" },
  { category: "公式ドキュメント", title: "Azure AI Language のドキュメント", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/", why: "テキスト分析、CLU、質問応答（ドメイン 4）。" },
  { category: "公式ドキュメント", title: "Azure AI Speech のドキュメント", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/", why: "音声テキスト変換、テキスト読み上げ、音声翻訳（ドメイン 4）。" },
  { category: "公式ドキュメント", title: "Azure OpenAI のドキュメント", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/", why: "モデル、デプロイ、コンテンツフィルター、データプライバシー（ドメイン 5）。" },
  { category: "公式ドキュメント", title: "Azure AI Foundry のドキュメント", url: "https://learn.microsoft.com/en-us/azure/ai-foundry/", why: "プロジェクト、プレイグラウンド、モデルカタログ、評価、エージェント（ドメイン 5）。" },
  { category: "責任ある AI", title: "Microsoft の責任ある AI の原則", url: "https://www.microsoft.com/en-us/ai/responsible-ai", why: "ドメイン 1 で問われる 6 つの原則。" }
];
window.COURSE_DATA.services = [
  { name: "Azure Machine Learning", what: "自動 ML やデザイナーを含め、機械学習モデルを構築、学習、展開、管理するためのクラウドプラットフォーム。", businessUse: "需要予測、解約予測、リスクスコアリングなどのカスタム予測モデル。", pricing: "使用したコンピューティングとストレージに対して支払います。Azure の料金ページで確認してください。", chooseWhen: "自社のデータで独自のモデルを学習させる必要がある場合。", examAngle: "ノーコードでのモデル選択には自動 ML。コンピューティング インスタンスとクラスターの違い。リアルタイムとバッチのエンドポイントの違い。モデルレジストリ。", sources: [{ title: "Azure Machine Learning とは？", url: "https://learn.microsoft.com/en-us/azure/machine-learning/overview-what-is-azure-machine-learning" }] },
  { name: "Azure AI Vision", what: "事前構築済みの画像分析（キャプション、タグ、物体、人物、スマートトリミング、OCR）と、カスタム画像モデル。", businessUse: "代替テキスト、写真のタグ付け、画像内のテキストの読み取り、物の数え上げ。", pricing: "トランザクション単位。Azure の料金ページで確認してください。", chooseWhen: "学習なしで一般的な画像理解や OCR が必要な場合。", examAngle: "キャプション、タグ、物体検出、OCR の違い。独自のカテゴリにはカスタムモデル。", sources: [{ title: "Azure AI Vision とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview" }] },
  { name: "Azure AI Face", what: "顔検出と属性。Limited Access のもとでの照合と識別。", businessUse: "顔のぼかし、写真の品質チェック、承認された本人確認。", pricing: "トランザクション単位。Azure の料金ページで確認してください。", chooseWhen: "タスクが特に人の顔に関するものである場合。", examAngle: "検出、照合、識別の違い。Limited Access。感情、年齢、性別の推定は廃止。", sources: [{ title: "Azure AI Face サービスとは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-identity" }] },
  { name: "Azure AI Document Intelligence", what: "事前構築済みモデルとカスタムモデルで、文書からテキスト、キーと値のペア、表、フィールドを抽出します（旧称 Form Recognizer）。", businessUse: "請求書、レシート、身分証明書の処理。フォームの自動化。", pricing: "ページ単位。Azure の料金ページで確認してください。", chooseWhen: "生のテキストではなく、名前付きフィールドが必要な場合。", examAngle: "「レシートから合計額を取得する」＝単なる OCR ではなく Document Intelligence。", sources: [{ title: "Azure AI Document Intelligence とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/overview" }] },
  { name: "Azure AI Language", what: "テキスト分析（感情、キーフレーズ、エンティティ、PII、言語検出、要約）に加え、CLU、カスタム質問応答、カスタム分類。", businessUse: "レビュー分析、チケットの振り分け、FAQ ボット、個人データの伏せ字化。", pricing: "テキストレコード単位。Azure の料金ページで確認してください。", chooseWhen: "入力が理解したい書き言葉のテキストである場合。", examAngle: "各機能をシナリオに対応させる。CLU は LUIS に、カスタム質問応答は QnA Maker に取って代わった。", sources: [{ title: "Azure AI Language とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/overview" }] },
  { name: "Azure AI Speech", what: "音声テキスト変換、テキスト読み上げ、音声翻訳、話者認識。", businessUse: "字幕、通話の文字起こし、音声アシスタント、音声アナウンス。", pricing: "音声の時間または文字数単位。Azure の料金ページで確認してください。", chooseWhen: "音声が入力または出力である場合。", examAngle: "方向に注意：認識（音声からテキスト）と合成（テキストから音声）。話し言葉の翻訳は Speech。", sources: [{ title: "Speech サービスとは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/overview" }] },
  { name: "Azure AI Translator", what: "多くの言語間のテキスト翻訳とドキュメント翻訳。専門用語にはカスタム翻訳。", businessUse: "ウェブサイトや製品のローカライズ、契約書やマニュアルの翻訳。", pricing: "文字数単位。Azure の料金ページで確認してください。", chooseWhen: "テキストを入力し、別の言語のテキストを出力する場合。", examAngle: "ドキュメント翻訳は書式を保つ。カスタム翻訳は業界の専門用語に対応する。", sources: [{ title: "Azure AI Translator とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/translator/translator-overview" }] },
  { name: "Azure AI Search", what: "自社のコンテンツに対する、ベクトル検索を含むインデックス作成と検索（旧称 Azure Cognitive Search）。", businessUse: "ナレッジマイニングと、RAG アプリの検索ステップ。", pricing: "サービスレベルごと。Azure の料金ページで確認してください。", chooseWhen: "大量のコンテンツを検索する、または生成 AI アプリをグラウンディングする必要がある場合。", examAngle: "ナレッジマイニングと RAG の検索は、どちらも Azure AI Search を指す。", sources: [{ title: "Azure AI Search とは？", url: "https://learn.microsoft.com/en-us/azure/search/search-what-is-azure-search" }] },
  { name: "Azure OpenAI", what: "エンタープライズ級のセキュリティと既定のコンテンツフィルターを備えた、Azure 上の OpenAI のモデル（チャット、推論、埋め込み、画像、音声）。", businessUse: "コパイロット、要約、下書き、セマンティック検索、画像の作成。", pricing: "トークン単位（または画像単位）。Azure の料金ページで確認してください。", chooseWhen: "Azure の制御のもとで OpenAI のモデルを使いたい場合。", examAngle: "呼び出すのはデプロイ。仕事に合ったモデルの種類を選ぶ。顧客データは基盤モデルの学習に使われない。", sources: [{ title: "Azure OpenAI とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/overview" }] },
  { name: "Azure AI Foundry（Microsoft Foundry）", what: "生成 AI アプリやエージェントを構築するためのプラットフォーム：プロジェクト、モデルカタログ、プレイグラウンド、評価、安全性のツール。", businessUse: "生成 AI のアイデアを、プロトタイプから本番まで 1 か所で進める。", pricing: "使用したモデルとリソースに対して支払います。Azure の料金ページで確認してください。", chooseWhen: "モデルの探索、プロンプトのテスト、グラウンディング、評価、展開が必要な場合。", examAngle: "生成 AI のライフサイクルを 1 か所で。モデルカタログからサーバーレスまたはマネージドコンピューティングで展開。", sources: [{ title: "Azure AI Foundry とは？", url: "https://learn.microsoft.com/en-us/azure/ai-foundry/what-is-azure-ai-foundry" }] },
  { name: "Azure AI Content Safety", what: "ユーザーや AI が生成したコンテンツに含まれる有害なテキストや画像を検出します。", businessUse: "コミュニティの投稿のモデレーションと、生成 AI アプリの保護。", pricing: "トランザクション単位。Azure の料金ページで確認してください。", chooseWhen: "コンテンツの有害性を審査する必要がある場合。", examAngle: "生成 AI の安全システムという軽減策の層の一部。", sources: [{ title: "Azure AI Content Safety とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/content-safety/overview" }] }
];
window.COURSE_DATA.glossary = [
  { term: "人工知能（AI）", def: "見る、言語を理解する、予測するなど、通常は人間の知能を必要とするタスクを行うソフトウェア。", domain: 1 },
  { term: "機械学習", def: "人が書いたルールに従うのではなく、モデルがデータからパターンを学習することで AI を構築する方法。", domain: 2 },
  { term: "異常検出", def: "通常のパターンと大きく異なるデータ点を見つけること。", domain: 1 },
  { term: "会話型 AI", def: "ボットなど、自然言語でユーザーと対話するシステム。", domain: 1 },
  { term: "責任ある AI", def: "公平性、安全性、プライバシー、包括性、透明性、説明責任などの原則に沿って AI を設計し利用すること。", domain: 1 },
  { term: "モデル", def: "学習の結果。アルゴリズムと学習済みのパラメーターからなり、予測に使われます。", domain: 2 },
  { term: "学習", def: "データにモデルを当てはめるプロセス。", domain: 2 },
  { term: "推論", def: "学習済みモデルを使い、新しい入力に対して予測を行ったり出力を生成したりすること。", domain: 2 },
  { term: "テストデータセット", def: "モデルの最終的で偏りのない確認のために、最後まで取り分けておくデータ。", domain: 2 },
  { term: "正確性", def: "分類モデルのすべての予測のうち正しかったものの割合。", domain: 2 },
  { term: "F1 スコア", def: "適合率と再現率のバランスを取る単一の指標。", domain: 2 },
  { term: "RMSE", def: "二乗平均平方根誤差：大きな誤差を小さな誤差より重く扱う回帰の指標。", domain: 2 },
  { term: "時系列予測", def: "時間に沿って記録されたデータから将来の値を予測すること。", domain: 2 },
  { term: "データドリフト", def: "モデルが受け取るデータが時間とともに変化し、精度が下がる可能性があること。", domain: 2 },
  { term: "MLflow", def: "実験とモデルを追跡するためのオープンソースのツールで、Azure Machine Learning が対応しています。", domain: 2 },
  { term: "畳み込みニューラルネットワーク（CNN）", def: "視覚的パターンを学習するディープラーニングモデルの一種で、画像に広く使われます。", domain: 3 },
  { term: "高密度キャプション", def: "1 枚の画像内の複数の領域について生成される説明。", domain: 3 },
  { term: "Read（OCR）", def: "画像や文書から印刷文字と手書き文字を抽出する Azure AI Vision の機能。", domain: 3 },
  { term: "エンティティリンク", def: "テキスト中のエンティティを参照先の項目に結び付け、何を指しているかを判断すること。", domain: 4 },
  { term: "オピニオンマイニング", def: "テキスト中で言及された特定の側面に結び付けた感情分析。", domain: 4 },
  { term: "言語検出", def: "テキストがどの言語で書かれているかを特定すること。", domain: 4 },
  { term: "要約", def: "長いテキストや会話を要点にまとめること。", domain: 4 },
  { term: "話者認識", def: "声から人物を照合または識別すること。", domain: 4 },
  { term: "カスタム翻訳", def: "独自の用語で翻訳を学習させる Azure AI Translator の機能。", domain: 4 },
  { term: "Azure AI Bot Service", def: "ボットを構築し、ウェブチャットや Teams などのチャネルに接続するための Azure のサービス。", domain: 4 },
  { term: "基盤モデル", def: "幅広いデータで事前学習され、多くのタスクに適応できる大規模なモデル。", domain: 5 },
  { term: "コンプリーション", def: "プロンプトに応じて生成モデルが生み出す出力。", domain: 5 },
  { term: "コンテキストウィンドウ", def: "モデルが一度に考慮できるトークンの最大数。", domain: 5 },
  { term: "プロンプトインジェクション", def: "モデルにルールに反した振る舞いをさせようとする、入力に隠された、または巧妙に作られた指示。", domain: 5 },
  { term: "ベクトル検索", def: "クエリの埋め込みと意味が最も近い埋め込みを持つ項目を見つけること。", domain: 5 },
  { term: "グラウンディング性", def: "生成された答えが、与えられた出典データにどれだけ裏付けられているか。", domain: 5 },
  { term: "透明性に関するメモ（Transparency Note）", def: "AI サービスの機能、制限、責任ある使い方を説明した Microsoft の文書。", domain: 5 },
  { term: "マネージドコンピューティング", def: "自分専用の仮想マシン上でのモデル展開で、コンピューティングに対して課金されます。", domain: 5 },
  { term: "Phi", def: "Microsoft の小規模言語モデルのファミリーで、モデルカタログで利用できます。", domain: 5 }
];

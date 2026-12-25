/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "MLA-C01",
  "name": "AWS Certified Machine Learning Engineer – Associate",
  "level": "アソシエイト",
  "status": "現在の試験バージョン MLA-C01（2026-12 時点で確認）",
  "questions": "65 問（採点対象 50 問、採点対象外 15 問）。多肢選択、複数応答、並べ替え、組み合わせ、ケーススタディの各形式の問題があります。",
  "duration": "130 分",
  "durationNote": "英語が母語でない受験者は、予約前に 30 分の延長（ESL 配慮）を申請できます — 公式ページで確認してください。",
  "scoring": "合否判定。100～1,000 のスケールスコアで、合格点は 720 です。補完的な採点方式：分野ごとではなく、試験全体で合格すれば十分です。未回答の問題は不正解として扱われ、推測による減点はありません。",
  "passingScore": 720,
  "price": "150 USD（税別）。現地通貨での価格は AWS の試験料金ページにあります — 公式ページで確認してください。",
  "languages": "英語、日本語、韓国語、簡体字中国語。最新の一覧は公式ページで確認してください。",
  "delivery": "Pearson VUE のテストセンターまたはオンライン監督付き試験。",
  "validity": "3 年間。最新バージョンの試験に合格することで再認定されます。詳しくは公式ページで確認してください。",
  "retake": "不合格の場合、再受験まで 14 日待つ必要があり、毎回全額の受験料がかかります — 公式のポリシーページで確認してください。",
  "officialUrl": "https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/",
  "domains": [
    { "n": 1, "title": "機械学習 (ML) のためのデータ準備", "weight": 28 },
    { "n": 2, "title": "ML モデル開発", "weight": 26 },
    { "n": 3, "title": "ML ワークフローのデプロイとオーケストレーション", "weight": 22 },
    { "n": 4, "title": "ML ソリューションのモニタリング、保守、セキュリティ", "weight": 24 }
  ],
  "audience": "ML エンジニア、MLOps エンジニア、データエンジニア、データサイエンティストなど、AWS で ML ワークロードを構築、デプロイ、運用する人。AWS は、ML エンジニアリングにおける Amazon SageMaker AI やその他の AWS サービスの経験が少なくとも 1 年あることを推奨しています。",
  "notes": [
    "これは独立した学習ガイドです。Amazon Web Services (AWS) と提携しておらず、AWS による承認や後援も受けていません。AWS および試験名は Amazon.com, Inc. またはその関連会社の商標です。",
    "分野の配分（28/26/22/24）、問題数、試験時間 130 分、合格点 720 は MLA-C01 試験ガイドに基づいています。",
    "価格、言語、ESL の延長時間、再受験の待機期間はときどき変わります：予約前に公式ページで確認してください。",
    "実際の試験では、並べ替え、組み合わせ、ケーススタディの問題も出題されます。ここの模擬試験では、同じスキルを問う単一選択と複数応答の問題を使用しています。",
    "ここの模擬試験は 130 分で 50 問なので、65 問の実際の試験よりも時間に少し余裕があります。1 問あたり約 2 分のペース配分を練習しましょう。"
  ],
  "sources": [
    { "title": "AWS Certified Machine Learning Engineer – Associate: 公式試験ページ", "url": "https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/" },
    { "title": "AWS Certified Machine Learning Engineer – Associate (MLA-C01) 試験ガイド", "url": "https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-01/machine-learning-engineer-associate-01.html" },
    { "title": "AWS 認定ポリシー", "url": "https://aws.amazon.com/certification/policies/" },
    { "title": "AWS 認定：再認定", "url": "https://aws.amazon.com/certification/recertification/" }
  ],
  "examsIntro": "各 50 問のオリジナル問題を 130 分で解く、時間制限付きの模擬試験が 2 回分あり、実際の試験と同じ配分（28/26/22/24）になっています。模擬試験 2 のほうが難しくなっています。実際の試験には並べ替え、組み合わせ、ケーススタディの問題もありますが、ここでは同じスキルを問う単一選択と複数応答の問題として出題しています。スケールスコアは正答率から推定されます。実際の試験を予約する前に、両方で 80% 以上を目指しましょう。",
  "servicesTitle": "主要サービスのチートシート"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "分野 1 · ML のためのデータ準備（28%）", hours: "6–7 h", items: [
    { id: "r1a", t: "試験の基本情報を読み、約 6 週間後を目標に受験日を予約する", link: "#reference" },
    { id: "r1b", t: "タスク 1.1 のレッスン: データ形式、ストレージ、取り込み", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1c", t: "タスク 1.2・1.3 のレッスン: 変換、特徴量、品質、バイアス、データ保護", link: "#learn-d1", auto: "task:1.2,1.3" },
    { id: "r1d", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "週", title: "分野 2 · ML モデルの開発（26%）", hours: "6–7 h", items: [
    { id: "r2a", t: "タスク 2.1 のレッスン: アルゴリズム、AI サービス、基盤モデル", link: "#learn-d2", auto: "task:2.1" },
    { id: "r2b", t: "タスク 2.2 のレッスン: トレーニング、チューニング、ファインチューニング、Model Registry", link: "#learn-d2", auto: "task:2.2" },
    { id: "r2c", t: "タスク 2.3 のレッスン: メトリクス、Debugger、Clarify", link: "#learn-d2", auto: "task:2.3" },
    { id: "r2d", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "週", title: "分野 3 · デプロイとオーケストレーション（22%）", hours: "5–6 h", items: [
    { id: "r3a", t: "タスク 3.1・3.2 のレッスン: 推論オプション、コンピューティング、IaC、オートスケーリング", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r3b", t: "タスク 3.3 のレッスン: SageMaker Pipelines と CI/CD", link: "#learn-d3", auto: "task:3.3" },
    { id: "r3c", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 4, label: "週", title: "分野 4 · モニタリング、メンテナンス、セキュリティ（24%）", hours: "5–6 h", items: [
    { id: "r4a", t: "タスク 4.1・4.2 のレッスン: Model Monitor、本番環境でのテスト、オブザーバビリティ、コスト", link: "#learn-d4", auto: "task:4.1,4.2" },
    { id: "r4b", t: "タスク 4.3 のレッスン: IAM、ネットワーク分離、暗号化", link: "#learn-d4", auto: "task:4.3" },
    { id: "r4c", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 5, label: "週", title: "模擬試験 1 と苦手なスキル", hours: "5 h", items: [
    { id: "r5a", t: "模擬試験 1 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam1" },
    { id: "r5b", t: "間違えた問題をすべて見直し、そのレッスンを読み直す", link: "#exams" },
    { id: "r5c", t: "苦手なスキルのクイズを受ける", link: "#weak", auto: "quizany:weak" },
    { id: "r5d", t: "すべてのフラッシュカードを一通り解く", link: "#flashcards" }] },
  { n: 6, label: "週", title: "模擬試験 2 と最終復習", hours: "5 h", items: [
    { id: "r6a", t: "模擬試験 2 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam2" },
    { id: "r6b", t: "両方の模擬試験で 80% 以上を取る", link: "#exams", auto: "examall:exam1,exam2" },
    { id: "r6c", t: "サービスのチートシートと用語集をもう一度読む", link: "#reference" },
    { id: "r6d", t: "予約、本人確認書類、受験環境を確認する", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "公式試験情報", "title": "MLA-C01 公式試験ページ", "url": "https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/", "why": "予約、価格、言語、最新の試験情報。" },
  { "category": "公式試験情報", "title": "MLA-C01 試験ガイド", "url": "https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-01/machine-learning-engineer-associate-01.html", "why": "公式の分野、タスクステートメント、対象サービス、採点ルール。" },
  { "category": "公式試験情報", "title": "AWS 認定ポリシー", "url": "https://aws.amazon.com/certification/policies/", "why": "再受験、配慮措置、日程変更、行動規範。" },
  { "category": "Skill Builder", "title": "AWS Skill Builder", "url": "https://skillbuilder.aws/", "why": "公式の試験対策プラン、練習問題セット、ラボ。" },
  { "category": "ドキュメント", "title": "Amazon SageMaker AI 開発者ガイド", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html", "why": "試験の中心となるサービス。データ準備、トレーニング、チューニング、ホスティング、Pipelines、Model Monitor。" },
  { "category": "ドキュメント", "title": "機械学習レンズ – AWS Well-Architected", "url": "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/machine-learning-lens.html", "why": "ML ライフサイクル全体のベストプラクティス。試験で問われる設計上のトレードオフに対応しています。" },
  { "category": "ドキュメント", "title": "AWS Glue 開発者ガイド", "url": "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html", "why": "分野 1 向けの ETL、Data Catalog、DataBrew、Data Quality。" },
  { "category": "ドキュメント", "title": "Amazon Bedrock ユーザーガイド", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html", "why": "モデル選択の問題で登場する基盤モデルとカスタマイズのオプション。" }
];
window.COURSE_DATA.services = [
  { "name": "Amazon SageMaker AI", "what": "データの準備、ML モデルのトレーニング、チューニング、デプロイ、モニタリングを行うマネージドプラットフォーム。", "businessUse": "インフラ作業をほとんど必要とせず、ML ライフサイクル全体を 1 か所で扱えます。", "pricing": "ノートブック、処理、トレーニング、ホスティングはインスタンス秒単位の課金。サーバーレス推論はリクエストの処理時間単位の課金。", "chooseWhen": "独自のモデルを構築、トレーニング、またはホストする場合。", "examAngle": "ほとんどの問題は SageMaker の機能が中心です。どの機能がどのステップを解決するかを押さえましょう。", "sources": [{ "title": "SageMaker AI 開発者ガイド", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html" }] },
  { "name": "SageMaker Data Wrangler", "what": "視覚的なデータインポート、インサイトレポート、変換を提供し、処理ジョブやパイプラインにエクスポートできます。", "businessUse": "データサイエンティストのデータ準備を高速化します。", "pricing": "使用中のインスタンス時間単位の課金。", "chooseWhen": "SageMaker 内での対話的なデータ準備。", "examAngle": "手早いデータ品質レポートと視覚的な変換 → Data Wrangler。", "sources": [{ "title": "Data Wrangler", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/data-wrangler.html" }] },
  { "name": "SageMaker Feature Store", "what": "オンラインストア（低レイテンシー）とオフラインストア（履歴）を備えた ML 特徴量の一元的なストア。", "businessUse": "特徴量を再利用し、トレーニングとサービングのスキューを防ぎます。", "pricing": "読み取り/書き込みとストレージ単位の課金。", "chooseWhen": "トレーニングとリアルタイム推論で同じ特徴量を使う場合。", "examAngle": "オンラインストアは推論用、オフラインストアはトレーニングとポイントインタイムクエリ用。", "sources": [{ "title": "特徴量ストア", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html" }] },
  { "name": "SageMaker Clarify", "what": "トレーニング前、トレーニング後、本番環境でのバイアス検出と説明可能性（SHAP）。", "businessUse": "規制当局やユーザーに対する公平性と説明可能性。", "pricing": "実行に使用する処理インスタンスに対して課金されます。", "chooseWhen": "バイアスメトリクスや特徴量の寄与度が必要な場合。", "examAngle": "トレーニング前のバイアス（CI、DPL）、トレーニング後のバイアス、SHAP。ドリフトには Model Monitor と組み合わせます。", "sources": [{ "title": "SageMaker Clarify", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-configure-processing-jobs.html" }] },
  { "name": "SageMaker Ground Truth", "what": "プライベート、ベンダー、パブリックの作業者と自動ラベル付けを利用できるマネージドデータラベリング。", "businessUse": "ラベル付きのトレーニングデータを作成します。", "pricing": "ラベル付けしたオブジェクト単位の課金と作業者の費用。", "chooseWhen": "トレーニングデータにラベルが必要な場合。", "examAngle": "データセットのラベル付け → Ground Truth、本番予測のレビュー → A2I。", "sources": [{ "title": "Ground Truth", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/sms.html" }] },
  { "name": "SageMaker 自動モデルチューニング", "what": "多数のトレーニングジョブを実行して最適なハイパーパラメータを見つけます（ベイズ、ランダム、Hyperband、グリッド）。", "businessUse": "手作業の試行錯誤を減らして、よりよいモデルを得られます。", "pricing": "起動したトレーニングジョブに対して課金されます。", "chooseWhen": "ハイパーパラメータの最適化が必要な場合。", "examAngle": "Hyperband は見込みの薄い試行を早期に停止し、ウォームスタートは以前のチューニング結果を再利用します。", "sources": [{ "title": "自動モデルチューニング", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/automatic-model-tuning.html" }] },
  { "name": "SageMaker Debugger", "what": "トレーニング中のテンソルとシステムメトリクスを取得し、ルールを適用します。", "businessUse": "トレーニングの問題を早期に見つけ、コンピューティングを節約します。", "pricing": "組み込みルールは無料。追加のインスタンスを使う場合はその分を支払います。", "chooseWhen": "トレーニング損失や勾配の挙動がおかしい場合。", "examAngle": "勾配消失、過学習、損失が減少しない → 停止アクション付きの Debugger ルール。", "sources": [{ "title": "SageMaker Debugger", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/train-debugger.html" }] },
  { "name": "SageMaker Model Registry", "what": "メトリクス、リネージ、承認ステータスを含むモデルバージョンのカタログ。", "businessUse": "ガバナンスの効いた本番環境へのモデル昇格。", "pricing": "追加料金なし。", "chooseWhen": "バージョン管理と承認が必要な場合。", "examAngle": "承認ステータスの変更 → EventBridge → デプロイパイプライン。", "sources": [{ "title": "モデルレジストリ", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry.html" }] },
  { "name": "SageMaker Pipelines", "what": "ステップ、条件、キャッシュ、リネージを備えたサーバーレスの ML ワークフローオーケストレーション。", "businessUse": "再現可能で自動化された再トレーニング。", "pricing": "オーケストレーター自体は無料。実行したジョブに対して課金されます。", "chooseWhen": "主に SageMaker のステップで構成されるワークフロー。", "examAngle": "品質ゲートには Condition ステップ、変更のないステップのスキップにはキャッシュ。", "sources": [{ "title": "パイプライン", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/pipelines.html" }] },
  { "name": "SageMaker Model Monitor", "what": "本番エンドポイントのデータについて、データ品質、モデル品質、バイアスドリフト、特徴量の寄与度ドリフトを定期的にチェックします。", "businessUse": "気づかないうちに進むモデルの劣化を検出します。", "pricing": "モニタリングジョブのインスタンスに対して課金されます。", "chooseWhen": "すべての本番モデル。", "examAngle": "データキャプチャとベースラインが必要。モデル品質にはグラウンドトゥルースも必要です。", "sources": [{ "title": "Model Monitor", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html" }] },
  { "name": "SageMaker JumpStart", "what": "SageMaker でデプロイやファインチューニングができる、事前トレーニング済みモデルと基盤モデルのハブ。", "businessUse": "ゼロからトレーニングする代わりに、実績のあるモデルから始められます。", "pricing": "使用した SageMaker インスタンスに対して課金されます。", "chooseWhen": "事前トレーニング済みモデルを自分の管理下で使いたい場合。", "examAngle": "VPC 内でオープンモデルをファインチューニングまたはデプロイ → JumpStart、サーバーレス API → Bedrock。", "sources": [{ "title": "SageMaker JumpStart", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/studio-jumpstart.html" }] },
  { "name": "Amazon Bedrock", "what": "カスタマイズ、ナレッジベース、エージェント、ガードレールを備えた、基盤モデルへのサーバーレス API アクセス。", "businessUse": "モデルをホストせずに生成 AI 機能を利用できます。", "pricing": "入力/出力トークン単位の課金、またはプロビジョンドスループット。", "chooseWhen": "インフラ不要の生成 AI。", "examAngle": "基盤モデルで運用の手間を最小にする → Bedrock。", "sources": [{ "title": "Bedrock ユーザーガイド", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html" }] },
  { "name": "AWS Glue (ETL, DataBrew, Data Quality)", "what": "サーバーレスの Spark ETL、Data Catalog、ノーコードの DataBrew レシピ、DQDL によるデータ品質ルール。", "businessUse": "大規模なデータの準備と検証を行います。", "pricing": "DPU 時間単位の課金。DataBrew はノード時間単位。", "chooseWhen": "バッチでのデータ準備と品質チェック。", "examAngle": "ノーコード → DataBrew、データ品質ルール → Glue Data Quality。", "sources": [{ "title": "AWS Glue 開発者ガイド", "url": "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html" }] },
  { "name": "Amazon Kinesis Data Streams and Amazon Data Firehose", "what": "リプレイ可能なリアルタイムストリーム（Data Streams）と、S3 などへのマネージド配信（Firehose）。", "businessUse": "特徴量やトレーニングデータのためにイベントを取り込みます。", "pricing": "Data Streams はシャード単位またはオンデマンドのスループット単位、Firehose は取り込んだ GB 単位の課金。", "chooseWhen": "ストリーミングデータ。", "examAngle": "複数のコンシューマーとリプレイ → Data Streams、形式変換して S3 に配信 → Firehose。", "sources": [{ "title": "Kinesis Data Streams", "url": "https://docs.aws.amazon.com/streams/latest/dev/introduction.html" }] },
  { "name": "Amazon Managed Service for Apache Flink", "what": "マネージドのステートフルなストリーム処理。", "businessUse": "リアルタイムの集計とストリーミング特徴量。", "pricing": "Kinesis Processing Unit 時間単位の課金。", "chooseWhen": "ストリームのウィンドウ処理またはステートフル処理。", "examAngle": "リアルタイムのローリングウィンドウ特徴量 → Flink。", "sources": [{ "title": "Managed Service for Apache Flink", "url": "https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html" }] },
  { "name": "Amazon S3, EFS and FSx for Lustre", "what": "オブジェクトストレージ（S3）、共有の伸縮自在な NFS（EFS）、高スループットの並列ファイルシステム（FSx for Lustre）。", "businessUse": "データセットを保存し、トレーニングジョブにデータを供給します。", "pricing": "GB 月単位の課金。FSx はスループット容量に対しても課金されます。", "chooseWhen": "デフォルトは S3、高速な分散トレーニングには FSx for Lustre、共有ファイルには EFS。", "examAngle": "GPU がデータ待ちになっている → S3 にリンクした FSx for Lustre。", "sources": [{ "title": "Amazon FSx for Lustre", "url": "https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html" }] },
  { "name": "Amazon EventBridge and AWS Step Functions", "what": "イベントバスとスケジューラー（EventBridge）、サービスをまたぐ視覚的なステートマシンワークフロー（Step Functions）。", "businessUse": "ML ワークフローをトリガーし、連携させます。", "pricing": "EventBridge はイベント単位、Step Functions は状態遷移単位の課金。", "chooseWhen": "イベント駆動の再トレーニングやサービス間のオーケストレーション。", "examAngle": "新しいデータや承認のイベント → EventBridge、多数のサービスを 1 つのワークフローで → Step Functions。", "sources": [{ "title": "Step Functions デベロッパーガイド", "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html" }] },
  { "name": "AWS CodePipeline and AWS CodeBuild", "what": "継続的デリバリーのパイプラインとマネージドビルド。", "businessUse": "ML コードとモデルのテストとリリースを自動化します。", "pricing": "CodePipeline はパイプライン単位またはアクション実行時間（分）単位、CodeBuild はビルド時間（分）単位の課金。", "chooseWhen": "トレーニングコードと推論コードの CI/CD。", "examAngle": "CodeConnections 経由の GitHub → CodeBuild でのテスト → 手動承認 → デプロイ。", "sources": [{ "title": "CodePipeline ユーザーガイド", "url": "https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html" }] },
  { "name": "Amazon CloudWatch and AWS CloudTrail", "what": "メトリクス、ログ、アラーム（CloudWatch）、API の監査履歴（CloudTrail）。", "businessUse": "ML システムを監視し、監査します。", "pricing": "CloudWatch はメトリクス、ログの GB、アラーム単位の課金。CloudTrail の管理イベントは 1 つの証跡まで無料。", "chooseWhen": "常に使用します。", "examAngle": "パフォーマンス → CloudWatch、誰が何を変更したか → CloudTrail。", "sources": [{ "title": "CloudWatch での SageMaker メトリクス", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/monitoring-cloudwatch.html" }] },
  { "name": "AWS KMS, IAM and Amazon VPC", "what": "ML リソースのための暗号化キー、アクセス制御、プライベートネットワーク。", "businessUse": "トレーニングデータ、モデル、エンドポイントを保護します。", "pricing": "IAM と VPC は無料（エンドポイントは有料）。KMS はキー単位とリクエスト単位の課金。", "chooseWhen": "すべての本番ワークロード。", "examAngle": "最小権限の実行ロール、ネットワーク分離、インターフェイスエンドポイント、カスタマーマネージドキー。", "sources": [{ "title": "SageMaker AI のセキュリティ", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/security.html" }] },
  { "name": "Amazon Augmented AI（A2I）", "what": "ML の予測に対する人間によるレビューワークフロー。", "businessUse": "信頼度の低い予測や機微な予測を人が確認します。", "pricing": "レビューしたオブジェクト単位の課金と作業者の費用。", "chooseWhen": "本番環境の予測に人によるチェックが必要な場合。", "examAngle": "信頼度が低い → ヒューマンループ。", "sources": [{ "title": "Amazon A2I", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html" }] },
  { "name": "Amazon の AI サービス（Comprehend、Rekognition、Textract、Transcribe、Translate、Personalize）", "what": "テキスト、画像、ドキュメント、音声、翻訳、レコメンデーション向けの事前トレーニング済み API。", "businessUse": "モデルをトレーニングせずに AI 機能を追加できます。", "pricing": "リクエスト、ページ、分、または文字単位の課金。", "chooseWhen": "標準的なタスクがマネージド API に当てはまる場合。", "examAngle": "ML の専門知識や労力を最小にする → カスタムモデルより先にマネージド AI サービス。", "sources": [{ "title": "AWS の機械学習サービス", "url": "https://aws.amazon.com/ai/services/" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "特徴量エンジニアリング", "def": "モデルが学習しやすくなるように、入力変数を作成、変換、または選択すること。", "domain": 1 },
  { "term": "ワンホットエンコーディング", "def": "カテゴリを値ごとに 1 列ずつの 0/1 の列に分けること。", "domain": 1 },
  { "term": "正規化", "def": "値を 0 から 1 などの固定範囲に再スケーリングすること。", "domain": 1 },
  { "term": "標準化 (Standardization)", "def": "値を平均 0、標準偏差 1 に再スケーリングすること。", "domain": 1 },
  { "term": "補完 (Imputation)", "def": "欠損値を中央値などの推定値で補完すること。", "domain": 1 },
  { "term": "クラス不均衡", "def": "トレーニングデータで、あるラベルが別のラベルよりはるかに多く出現する状態。", "domain": 1 },
  { "term": "SMOTE", "def": "Synthetic Minority Oversampling Technique。近傍のサンプル間を補間して、少数クラスの新しいサンプルを作成します。", "domain": 1 },
  { "term": "データリーク", "def": "予測時には利用できない情報がトレーニングに含まれており、スコアが水増しされること。", "domain": 1 },
  { "term": "層化分割", "def": "各分割でラベルの比率が同じになるように保つデータ分割。", "domain": 1 },
  { "term": "Apache Parquet", "def": "列指向で圧縮されたファイル形式。分析やトレーニングでの読み込みを高速化します。", "domain": 1 },
  { "term": "RecordIO-protobuf", "def": "多くの SageMaker 組み込みアルゴリズムが、特に Pipe モードで効率よく読み込めるバイナリ形式。", "domain": 1 },
  { "term": "Pipe / FastFile モード", "def": "トレーニング前にすべてをコピーする代わりに、S3 からデータをストリーミングする SageMaker の入力モード。", "domain": 1 },
  { "term": "トレーニングとサービングのスキュー", "def": "トレーニングで使われる特徴量と推論時に提供される特徴量の違い。", "domain": 1 },
  { "term": "ハイパーパラメータ", "def": "学習率やツリーの深さなど、トレーニング前に選ぶ設定値。", "domain": 2 },
  { "term": "エポック", "def": "トレーニングデータ全体をモデルに 1 回通すこと。", "domain": 2 },
  { "term": "過学習", "def": "モデルがトレーニングデータに過度に適合し、新しいデータでは性能が低くなること。", "domain": 2 },
  { "term": "未学習", "def": "モデルが単純すぎてパターンを捉えられず、トレーニングデータでさえ性能が低いこと。", "domain": 2 },
  { "term": "正則化", "def": "L1、L2、ドロップアウトなど、モデルの複雑さを制限して過学習を減らす手法。", "domain": 2 },
  { "term": "早期終了", "def": "検証データでの性能が改善しなくなった時点でトレーニングを終了すること。", "domain": 2 },
  { "term": "適合率（Precision）", "def": "陽性と予測されたもののうち、実際に陽性である割合。", "domain": 2 },
  { "term": "再現率（Recall）", "def": "実際の陽性のうち、モデルが見つけられた割合。", "domain": 2 },
  { "term": "F1 スコア", "def": "適合率と再現率の調和平均。", "domain": 2 },
  { "term": "AUC-ROC", "def": "ROC 曲線下面積。すべてのしきい値にわたるランキングの質。", "domain": 2 },
  { "term": "RMSE", "def": "二乗平均平方根誤差。大きな誤差に大きなペナルティを与える回帰のメトリクス。", "domain": 2 },
  { "term": "SHAP", "def": "SHapley Additive exPlanations。各特徴量が予測にどれだけ寄与したかを示します。", "domain": 2 },
  { "term": "ファインチューニング", "def": "事前トレーニング済みモデルを、タスク固有のデータでさらにトレーニングすること。", "domain": 2 },
  { "term": "量子化", "def": "モデルの重みを低い精度で保存し、サイズを縮小して推論を高速化すること。", "domain": 2 },
  { "term": "リアルタイムエンドポイント", "def": "低レイテンシーの予測を行う、常時稼働の SageMaker HTTPS エンドポイント。", "domain": 3 },
  { "term": "バッチ変換", "def": "データセット全体をスコアリングして終了する SageMaker のジョブ。", "domain": 3 },
  { "term": "非同期推論", "def": "大きなペイロードや長時間の処理向けのキュー型推論で、結果は S3 に出力されます。", "domain": 3 },
  { "term": "マルチモデルエンドポイント", "def": "共有コンテナから多数のモデルをオンデマンドで読み込んで提供する、1 つのエンドポイント。", "domain": 3 },
  { "term": "本番バリアント", "def": "エンドポイントの背後にあり、トラフィックの一部を受け取るモデルとインスタンスの構成。", "domain": 3 },
  { "term": "カナリアデプロイ", "def": "残りに先立って、トラフィックのごく一部を新しいバージョンに移すこと。", "domain": 3 },
  { "term": "ブルー/グリーンデプロイ", "def": "新しいバージョンを別のフリートで実行してトラフィックを切り替え、すぐに元に戻せるようにする方法。", "domain": 3 },
  { "term": "MLOps", "def": "ML モデルの構築、デプロイ、運用を自動化し、統制するためのプラクティス。", "domain": 3 },
  { "term": "データドリフト", "def": "本番の入力データの分布がトレーニングデータと異なること。", "domain": 4 },
  { "term": "コンセプトドリフト", "def": "入力とターゲットの関係が時間とともに変化すること。", "domain": 4 },
  { "term": "正解データ（グラウンドトゥルース）", "def": "本番モデルの品質を測定するために使う実際の結果。", "domain": 4 },
  { "term": "シャドウテスト", "def": "本番リクエストのコピーで新しいモデルを実行し、その回答は返さない方法。", "domain": 4 },
  { "term": "実行ロール", "def": "SageMaker がジョブ、エンドポイント、ノートブックを実行するために引き受ける IAM ロール。", "domain": 4 },
  { "term": "ネットワーク分離", "def": "コンテナからのすべてのアウトバウンドネットワークアクセスをブロックする SageMaker の設定。", "domain": 4 },
  { "term": "インターフェイス VPC エンドポイント", "def": "VPC から AWS サービスにプライベートに接続する PrivateLink エンドポイント。", "domain": 4 },
  { "term": "マネージドスポットトレーニング", "def": "割引された余剰キャパシティで行う SageMaker トレーニング。中断に耐えられるようチェックポイントを使用します。", "domain": 4 }
];

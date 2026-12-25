/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "DVA-C02",
  "name": "AWS Certified Developer – Associate",
  "level": "アソシエイト",
  "status": "現行の試験バージョン DVA-C02(2026-12 確認)",
  "questions": "65 問: 採点対象 50 問と採点対象外 15 問。多肢選択(4 つから正解 1 つ)と複数応答(5 つ以上から正解 2 つ以上)。",
  "duration": "130 分",
  "durationNote": "英語を母国語としない受験者は、予約前に 30 分の追加時間(ESL 配慮)を申請できます。公式ページを確認してください。",
  "scoring": "合否判定。100 ~ 1,000 のスケールスコアで、合格点は 720 です。補償型の採点で、分野ごとではなく試験全体で合格する必要があります。未回答は不正解として扱われ、推測による減点はありません。",
  "passingScore": 720,
  "price": "150 USD(税別)。現地通貨の価格は AWS の試験料金ページに掲載されています。公式ページを確認してください。",
  "languages": "英語、日本語、韓国語、簡体字中国語など。最新の一覧は公式ページを確認してください。",
  "delivery": "ピアソン VUE のテストセンターまたはオンライン監督試験。",
  "validity": "3 年間。現行バージョンの試験(またはより上位の AWS 認定)に合格して再認定します。公式ページを確認してください。",
  "retake": "不合格の場合は 14 日待ってから再受験します。受験のたびに全額を支払います。公式のポリシーページを確認してください。",
  "officialUrl": "https://aws.amazon.com/certification/certified-developer-associate/",
  "domains": [
    { "n": 1, "title": "AWS のサービスを使用した開発", "weight": 32 },
    { "n": 2, "title": "セキュリティ", "weight": 26 },
    { "n": 3, "title": "デプロイ", "weight": 24 },
    { "n": 4, "title": "トラブルシューティングと最適化", "weight": 18 }
  ],
  "audience": "AWS 上でクラウドアプリケーションを構築、デプロイ、デバッグする開発者。AWS は、AWS のサービスを使ったアプリケーションの開発と保守について 1 年以上の実務経験を推奨しています。",
  "notes": [
    "これは独立した学習ガイドです。Amazon Web Services (AWS) とは提携しておらず、承認や後援も受けていません。AWS および試験の名称は Amazon.com, Inc. またはその関連会社の商標です。",
    "分野の配分 (32/26/24/18)、問題数、130 分の試験時間、合格点 720 は DVA-C02 試験ガイドに基づいています。",
    "価格、言語、ESL の追加時間、再受験の待機期間は随時変わります。予約前に公式ページで確認してください。",
    "この模擬試験は 130 分で 50 問なので、65 問の本番より時間に少し余裕があります。1 問あたり約 2 分のペースで練習してください。"
  ],
  "sources": [
    { "title": "AWS Certified Developer – Associate: 公式の試験ページ", "url": "https://aws.amazon.com/certification/certified-developer-associate/" },
    { "title": "AWS Certified Developer – Associate (DVA-C02) 試験ガイド", "url": "https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/developer-associate-02.html" },
    { "title": "AWS 認定のポリシー", "url": "https://aws.amazon.com/certification/policies/" },
    { "title": "AWS 認定: 再認定", "url": "https://aws.amazon.com/certification/recertification/" }
  ],
  "examsIntro": "130 分で解く 50 問のオリジナルのシナリオ問題を収録した、時間制限付きの模擬試験が 2 回分あります。配分は本番と同じです (32/26/24/18)。模擬試験 2 はより難しく、複数サービスにまたがるシナリオやエッジケースが多めです。スケールスコアは正答率から推定されます。本番を予約する前に、両方で 80% 以上を目指しましょう。",
  "servicesTitle": "主要サービスのチートシート"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "分野 1 · AWS のサービスを使用した開発 パート 1 (32%)", hours: "6–7 h", items: [
    { id: "r1a", t: "試験の概要を読み、約 6 週間後を目標日として予約する", link: "#reference" },
    { id: "r1b", t: "タスク 1.1 のレッスン: メッセージング、SDK、API Gateway", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1c", t: "タスク 1.2 のレッスン: Lambda の設定、呼び出し、同時実行", link: "#learn-d1", auto: "task:1.2" },
    { id: "r1d", t: "サンドボックスアカウントで Lambda + API Gateway + SQS の小さなアプリを作る", link: "#learn-d1" }] },
  { n: 2, label: "週", title: "分野 1 · データストア (32%)", hours: "5–6 h", items: [
    { id: "r2a", t: "タスク 1.3 のレッスン: DynamoDB のモデリングと操作、S3 とキャッシュ", link: "#learn-d1", auto: "task:1.3" },
    { id: "r2b", t: "RCU と WCU の計算を自然にできるまで練習する", link: "#learn-d1" },
    { id: "r2c", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 3, label: "週", title: "分野 2 · セキュリティ (26%)", hours: "5–6 h", items: [
    { id: "r3a", t: "タスク 2.1 のレッスン: コードのための IAM、Cognito、API オーソライザー", link: "#learn-d2", auto: "task:2.1" },
    { id: "r3b", t: "タスク 2.2 と 2.3 のレッスン: KMS、暗号化、シークレット", link: "#learn-d2", auto: "task:2.2,2.3" },
    { id: "r3c", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 4, label: "週", title: "分野 3 · デプロイ (24%)", hours: "5–6 h", items: [
    { id: "r4a", t: "タスク 3.1 と 3.2 のレッスン: SAM、CloudFormation、設定、テスト", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r4b", t: "タスク 3.3 と 3.4 のレッスン: デプロイ戦略、CI/CD、Elastic Beanstalk、コンテナ", link: "#learn-d3", auto: "task:3.3,3.4" },
    { id: "r4c", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 5, label: "週", title: "分野 4 · トラブルシューティングと最適化 (18%) と模擬試験 1", hours: "6 h", items: [
    { id: "r5a", t: "タスク 4.1 ~ 4.3 のレッスン: ログ、メトリクス、X-Ray、チューニング", link: "#learn-d4", auto: "task:4.1,4.2,4.3" },
    { id: "r5b", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" },
    { id: "r5c", t: "模擬試験 1 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam1" },
    { id: "r5d", t: "弱点クイズを受ける", link: "#weak", auto: "quizany:weak" }] },
  { n: 6, label: "週", title: "模擬試験 2 と最終復習", hours: "5 h", items: [
    { id: "r6a", t: "模擬試験 2 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam2" },
    { id: "r6b", t: "両方の模擬試験で 80% 以上を取る", link: "#exams", auto: "examall:exam1,exam2" },
    { id: "r6c", t: "フラッシュカードを一通り回し、サービスのチートシートを読み直す", link: "#flashcards" },
    { id: "r6d", t: "予約、本人確認書類、受験環境を確認する", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "公式試験情報", "title": "DVA-C02 公式試験ページ", "url": "https://aws.amazon.com/certification/certified-developer-associate/", "why": "予約、価格、言語、最新の試験ニュース。" },
  { "category": "公式試験情報", "title": "DVA-C02 試験ガイド", "url": "https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/developer-associate-02.html", "why": "公式の分野、タスクステートメント、対象サービス、採点ルール。" },
  { "category": "公式試験情報", "title": "AWS 認定のポリシー", "url": "https://aws.amazon.com/certification/policies/", "why": "再受験、配慮、日程変更、行動規則。" },
  { "category": "Skill Builder", "title": "AWS Skill Builder", "url": "https://skillbuilder.aws/", "why": "公式の試験対策プラン、練習問題集、ハンズオンラボ。" },
  { "category": "デベロッパー向けドキュメント", "title": "AWS Lambda デベロッパーガイド", "url": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html", "why": "呼び出しモデル、同時実行、イベントソース、制限。" },
  { "category": "デベロッパー向けドキュメント", "title": "Amazon DynamoDB デベロッパーガイド", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html", "why": "キー、インデックス、キャパシティ、整合性、トランザクション、ストリーム。" },
  { "category": "デベロッパー向けドキュメント", "title": "AWS SAM デベロッパーガイド", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html", "why": "テンプレート、SAM CLI、ローカルテスト、段階的なデプロイ。" },
  { "category": "デベロッパー向けドキュメント", "title": "AWS X-Ray デベロッパーガイド", "url": "https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html", "why": "トレースの概念: セグメント、注釈、サンプリング、サービスマップ。" },
  { "category": "アーキテクチャ", "title": "Serverless Applications Lens (Well-Architected)", "url": "https://docs.aws.amazon.com/wellarchitected/latest/serverless-applications-lens/welcome.html", "why": "試験で好まれるサーバーレスのパターンのベストプラクティス。" }
];
window.COURSE_DATA.services = [
  { "name": "AWS Lambda", "what": "サーバーを管理せずにイベントに応じてコードを実行します。1 回の呼び出しは最大 15 分、メモリは 128 MB ~ 10,240 MB です。", "businessUse": "API、イベント処理、サービス間をつなぐコード、スケジュールされたジョブ。", "pricing": "リクエストごとの料金と、実行時間の GB 秒ごとの料金。プロビジョンド同時実行は別途課金。", "chooseWhen": "スパイクがあるか予測できないトラフィックの、短いイベント駆動の処理。", "examAngle": "呼び出しタイプと再試行、予約同時実行とプロビジョンド同時実行、レイヤー、環境変数、メモリのチューニング、送信先、部分的なバッチレスポンス。", "sources": [{ "title": "AWS Lambda デベロッパーガイド", "url": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html" }] },
  { "name": "Amazon API Gateway", "what": "REST、HTTP、WebSocket API のためのマネージドな玄関口。", "businessUse": "Lambda 関数やバックエンドを、安全でスロットリング付きの API として公開する。", "pricing": "100 万 API 呼び出しごとの料金とデータ転送料金。オプションのキャッシュは時間単位で課金。", "chooseWhen": "認証、スロットリング、ステージ、統合を備えた API が必要。", "examAngle": "プロキシ統合と非プロキシ統合、ステージとステージ変数、オーソライザー、CORS、502/504 エラー、キャッシュ、使用量プラン。", "sources": [{ "title": "Amazon API Gateway デベロッパーガイド", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" }] },
  { "name": "Amazon DynamoDB", "what": "1 桁ミリ秒のレイテンシーを持つ、サーバーレスのキーバリュー型かつドキュメント型のデータベース。", "businessUse": "セッションストア、カート、ユーザープロファイル、大規模なアプリのデータ。", "pricing": "オンデマンドはリクエストごと、またはプロビジョンドの RCU/WCU。ストレージは GB ごと。", "chooseWhen": "サーバーを管理せずに、あらゆる規模で既知のアクセスパターンを扱う。", "examAngle": "パーティションキーの設計、LSI と GSI、Query と Scan、RCU/WCU の計算、条件付き書き込み、トランザクション、TTL、Streams、DAX。", "sources": [{ "title": "Amazon DynamoDB デベロッパーガイド", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html" }] },
  { "name": "Amazon SQS", "what": "フルマネージドのメッセージキュー(標準と FIFO)。", "businessUse": "プロデューサーとコンシューマーを疎結合にし、処理のバーストをバッファする。", "pricing": "100 万リクエストごとの料金。毎月最初の 100 万件は無料。", "chooseWhen": "1 つのコンシューマーグループで処理を非同期に行える。", "examAngle": "可視性タイムアウト、ロングポーリング、デッドレターキュー、メッセージグループ ID と重複排除による FIFO の順序、Lambda のバッチの失敗。", "sources": [{ "title": "Amazon SQS デベロッパーガイド", "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" }] },
  { "name": "Amazon SNS と Amazon EventBridge", "what": "SNS: 多数のサブスクライバーへのパブリッシュ/サブスクライブ型のファンアウト。EventBridge: 内容ベースのルール、スケジュール、SaaS ソースを持つイベントバス。", "businessUse": "1 つのイベントを多数のシステムに通知する。サービスやアカウントの間でイベントをルーティングする。", "pricing": "100 万件の発行またはイベントごとの料金と配信料金。", "chooseWhen": "シンプルで高スループットのファンアウトには SNS、豊富なルーティングルールとスケジュールには EventBridge。", "examAngle": "SNS + SQS のファンアウト、SNS のフィルターポリシー、EventBridge のルールとターゲット、スケジュールされた呼び出し。", "sources": [{ "title": "Amazon EventBridge ユーザーガイド", "url": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html" }] },
  { "name": "AWS Step Functions", "what": "ステートマシンによるサーバーレスのワークフローオーケストレーション。", "businessUse": "再試行、分岐、人による承認を伴う複数ステップの処理。", "pricing": "Standard: 状態遷移ごと。Express: リクエストと実行時間ごと。", "chooseWhen": "Lambda から Lambda を呼ぶのではなく、可視化され再試行可能なオーケストレーションが必要。", "examAngle": "Standard と Express のワークフロー、Retry と Catch、コールバックの待機。", "sources": [{ "title": "AWS Step Functions デベロッパーガイド", "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html" }] },
  { "name": "Amazon Cognito", "what": "サインアップとサインイン用のユーザープール (JWT トークン) と、一時的な AWS 認証情報用の ID プール。", "businessUse": "ウェブアプリやモバイルアプリの顧客ログイン、ソーシャルや企業のフェデレーション。", "pricing": "月間アクティブユーザーごとの料金。無料利用枠あり。", "chooseWhen": "認証を自分で作らずに、アプリにエンドユーザーの ID が必要。", "examAngle": "ユーザープールと ID プール、API Gateway の Cognito オーソライザー、トークン、ゲストアクセス。", "sources": [{ "title": "Amazon Cognito デベロッパーガイド", "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html" }] },
  { "name": "AWS KMS", "what": "マネージドな暗号化キーと暗号操作。", "businessUse": "AWS のサービス全体と自分のコードで、保存時のデータを暗号化する。", "pricing": "カスタマーマネージドキーごとの月額料金と、API リクエストごとの料金。", "chooseWhen": "キー、キーポリシー、ローテーション、監査を制御する必要がある。", "examAngle": "GenerateDataKey によるエンベロープ暗号化、直接暗号化の 4 KB 制限、キーポリシーとグラント、リクエストクォータ、S3 バケットキー。", "sources": [{ "title": "AWS KMS デベロッパーガイド", "url": "https://docs.aws.amazon.com/kms/latest/developerguide/overview.html" }] },
  { "name": "AWS Secrets Manager と Parameter Store", "what": "Secrets Manager はシークレットを保存してローテーションし、Systems Manager Parameter Store は設定と SecureString の値を保持します。", "businessUse": "パスワード、API キー、設定をコードの外に置く。", "pricing": "Secrets Manager はシークレットごとの月額料金と API 呼び出しの料金。Parameter Store の標準パラメータは無料。", "chooseWhen": "自動ローテーションなら Secrets Manager、設定とシンプルなシークレットなら Parameter Store。", "examAngle": "自動ローテーション、KMS による SecureString、Lambda でのシークレットのキャッシュ。平文の環境変数には決して置かない。", "sources": [{ "title": "AWS Secrets Manager ユーザーガイド", "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" }] },
  { "name": "AWS SAM と AWS CloudFormation", "what": "Infrastructure as Code: CloudFormation テンプレートと、サーバーレス用の短縮記法および CLI としての SAM。", "businessUse": "アプリケーション全体の、再現可能でレビュー可能なデプロイ。", "pricing": "追加料金なし。作成したリソースの料金を支払う。", "chooseWhen": "ちょっとした実験以外では常に使う。", "examAngle": "Transform の行、sam build/package/deploy、sam local、変更セット、組み込み関数、Lambda の段階的デプロイのための DeploymentPreference。", "sources": [{ "title": "AWS SAM デベロッパーガイド", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html" }] },
  { "name": "AWS CodePipeline、CodeBuild、CodeDeploy", "what": "マネージドな CI/CD: パイプラインのオーケストレーション、ビルドとテスト、EC2、Lambda、ECS へのデプロイ。", "businessUse": "ソースから本番までの、自動化されゲートのあるリリース。", "pricing": "CodePipeline はパイプラインごとまたはアクションの実行時間 (分) ごと、CodeBuild はビルド時間 (分) ごと、CodeDeploy は EC2/Lambda/ECS なら無料。", "chooseWhen": "承認と自動ロールバックを備えた AWS ネイティブの CI/CD が欲しい。", "examAngle": "buildspec.yml のフェーズ、appspec.yml のフックとその順序、Lambda のカナリアと線形のデプロイ、手動承認、アラームによるロールバック。", "sources": [{ "title": "AWS CodeDeploy ユーザーガイド", "url": "https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html" }] },
  { "name": "AWS Elastic Beanstalk", "what": "EC2 上でウェブアプリとワーカーをデプロイして実行するマネージドプラットフォーム。", "businessUse": "インフラストラクチャを自分で構築せずに、従来型のウェブアプリを運用する。", "pricing": "追加料金なし。EC2、ロードバランサーなどのリソースの料金を支払う。", "chooseWhen": "デプロイポリシーを任せたい標準的なウェブスタック。", "examAngle": "一括、ローリング、追加バッチ付きローリング、イミュータブル、トラフィック分割。ブルー/グリーンのための CNAME スワップ。.ebextensions。", "sources": [{ "title": "AWS Elastic Beanstalk デベロッパーガイド", "url": "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html" }] },
  { "name": "Amazon CloudWatch", "what": "ログ、メトリクス、アラーム、ダッシュボード、Logs Insights のクエリ。", "businessUse": "アプリケーションが何をしているかを把握し、異常があればアラートを受け取る。", "pricing": "取り込みと保存したログの GB ごと、カスタムメトリクスごと、アラームごと、クエリごとの料金。", "chooseWhen": "常に: AWS の標準のオブザーバビリティツール。", "examAngle": "Logs Insights のクエリ、メトリクスフィルター、カスタムメトリクスと EMF、SNS 付きのアラーム、高解像度メトリクス。", "sources": [{ "title": "Amazon CloudWatch ユーザーガイド", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html" }] },
  { "name": "AWS X-Ray", "what": "サービスマップ付きの、サービスをまたぐ分散トレース。", "businessUse": "リクエストのどの区間が遅いか、失敗しているかを見つける。", "pricing": "記録・取得したトレースごとの料金。無料利用枠あり。", "chooseWhen": "リクエストが複数のサービスをまたぎ、どこで時間がかかっているかを知る必要がある。", "examAngle": "セグメントとサブセグメント、注釈(インデックス化される)とメタデータ、サンプリングルール、アクティブトレース、デーモンまたは ADOT コレクター。", "sources": [{ "title": "AWS X-Ray デベロッパーガイド", "url": "https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html" }] },
  { "name": "Amazon ElastiCache", "what": "Valkey、Redis OSS、Memcached によるマネージドなインメモリキャッシュ。", "businessUse": "ホットなデータとセッションについて、データベースの負荷とレイテンシーを減らす。", "pricing": "ノード時間ごと、またはサーバーレスでは保存した GB ごととリクエストユニットごと。", "chooseWhen": "短い TTL を許容できる読み込み中心のデータ、または共有のセッション状態。", "examAngle": "遅延読み込みとライトスルー、TTL、Redis/Valkey と Memcached の機能。", "sources": [{ "title": "Amazon ElastiCache ユーザーガイド", "url": "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "イベントソースマッピング", "def": "ストリームやキュー(SQS、Kinesis、DynamoDB Streams)をポーリングし、レコードのバッチで関数を呼び出す Lambda のリソース。", "domain": 1 },
  { "term": "非同期呼び出し", "def": "Lambda がイベントをキューに入れてすぐに戻る。失敗した試行を 2 回再試行し、結果を送信先に送れる。", "domain": 1 },
  { "term": "予約同時実行", "def": "1 つの関数のために確保される同時実行インスタンスの最大数。その関数の上限にもなる。", "domain": 1 },
  { "term": "プロビジョンド同時実行", "def": "決められた数のリクエストについてコールドスタートをなくす、初期化済みの Lambda 実行環境。", "domain": 1 },
  { "term": "コールドスタート", "def": "Lambda が新しい実行環境を作成し初期化コードを実行するときに生じる追加のレイテンシー。", "domain": 1 },
  { "term": "Lambda レイヤー", "def": "複数の関数で共有するライブラリやランタイムのコードを含む .zip アーカイブ。", "domain": 1 },
  { "term": "可視性タイムアウト", "def": "コンシューマーが受信した SQS メッセージが、再び受信できるようになるまで隠される時間。", "domain": 1 },
  { "term": "デッドレターキュー (DLQ)", "def": "決められた回数試行しても処理できなかったメッセージを受け取るキュー。", "domain": 1 },
  { "term": "ロングポーリング", "def": "最大 20 秒メッセージを待ち、空の応答とコストを減らす SQS の受信呼び出し。", "domain": 1 },
  { "term": "ジッター付きエクスポネンシャルバックオフ", "def": "スロットリングされたクライアントが一斉に再試行しないよう、徐々に長くランダムな待ち時間で再試行すること。", "domain": 1 },
  { "term": "べき等性", "def": "同じリクエストを複数回処理しても、1 回処理した場合と同じ効果になること。", "domain": 1 },
  { "term": "パーティションキー", "def": "ハッシュによって項目を保存するパーティションが決まる DynamoDB の属性。カーディナリティの高いものを選ぶ。", "domain": 1 },
  { "term": "グローバルセカンダリインデックス (GSI)", "def": "異なるパーティションキーを持ち、いつでも追加でき、結果整合性のみの DynamoDB のインデックス。", "domain": 1 },
  { "term": "ローカルセカンダリインデックス (LSI)", "def": "同じパーティションキーと異なるソートキーを持ち、テーブルと同時に作成する DynamoDB のインデックス。", "domain": 1 },
  { "term": "読み込みキャパシティユニット (RCU)", "def": "最大 4 KB の強い整合性のある読み込み 1 回/秒、または結果整合性のある読み込み 2 回/秒。", "domain": 1 },
  { "term": "書き込みキャパシティユニット (WCU)", "def": "最大 1 KB の項目の書き込み 1 回/秒。", "domain": 1 },
  { "term": "条件付き書き込み", "def": "条件が成り立つ場合にのみ成功する DynamoDB の書き込み。楽観的ロックに使う。", "domain": 1 },
  { "term": "署名付き URL", "def": "AWS の認証情報なしで 1 つの S3 オブジェクトをアップロードまたはダウンロードできる、期限付きの URL。", "domain": 1 },
  { "term": "遅延読み込み", "def": "ミスしたときにだけキャッシュに入れるキャッシュ戦略。TTL が切れるまでデータが古くなることがある。", "domain": 1 },
  { "term": "ライトスルー", "def": "データベースに書き込むたびにキャッシュを更新するキャッシュ戦略。", "domain": 1 },
  { "term": "実行ロール", "def": "Lambda 関数が他の AWS のサービスを呼び出すために引き受ける IAM ロール。", "domain": 2 },
  { "term": "リソースベースのポリシー", "def": "リソース(S3 バケット、Lambda 関数、KMS キー)にアタッチし、誰がそれを使えるかを示すポリシー。", "domain": 2 },
  { "term": "AssumeRole", "def": "IAM ロールの一時的な認証情報を返す STS API。アカウントをまたいでも使える。", "domain": 2 },
  { "term": "ユーザープール", "def": "ユーザーをサインインさせて JWT トークンを発行する Cognito のユーザーディレクトリ。", "domain": 2 },
  { "term": "ID プール", "def": "ログイン(またはゲストアクセス)を一時的な AWS 認証情報と交換する Cognito のフェデレーティッド ID。", "domain": 2 },
  { "term": "Lambda オーソライザー", "def": "リクエストを許可または拒否するために API Gateway が呼び出し、IAM ポリシーを返す Lambda 関数。", "domain": 2 },
  { "term": "エンベロープ暗号化", "def": "データキーでデータを暗号化し、そのデータキーを KMS キーで暗号化すること。", "domain": 2 },
  { "term": "GenerateDataKey", "def": "プレーンテキストのデータキーと、同じキーを KMS キーで暗号化したものを返す KMS API。", "domain": 2 },
  { "term": "SSE-KMS", "def": "AWS KMS キーによる S3 のサーバー側暗号化。キーポリシーと監査証跡が得られる。", "domain": 2 },
  { "term": "SecureString", "def": "値が KMS で暗号化される Parameter Store のパラメータタイプ。", "domain": 2 },
  { "term": "シークレットのローテーション", "def": "スケジュールに沿ってシークレットを変更すること。Secrets Manager は Lambda 関数で自動的に行う。", "domain": 2 },
  { "term": "AWS SAM", "def": "AWS Serverless Application Model: サーバーレスアプリ向けの CloudFormation の拡張と CLI。", "domain": 3 },
  { "term": "変更セット", "def": "CloudFormation がスタックに加える変更を、実行前にプレビューしたもの。", "domain": 3 },
  { "term": "buildspec.yml", "def": "ビルドのフェーズ、コマンド、環境変数、アーティファクトを列挙する CodeBuild のファイル。", "domain": 3 },
  { "term": "appspec.yml", "def": "デプロイのためにファイルとライフサイクルイベントのフックを対応付ける CodeDeploy のファイル。", "domain": 3 },
  { "term": "Lambda エイリアス", "def": "Lambda のバージョンを指す名前付きのポインター。2 つのバージョン間でトラフィックを分割できる。", "domain": 3 },
  { "term": "カナリアデプロイ", "def": "まずトラフィックの一部を新しいバージョンに移し、待機後に残りを移すこと。", "domain": 3 },
  { "term": "線形デプロイ", "def": "均等な間隔で均等な段階ごとに、トラフィックを新しいバージョンに移すこと。", "domain": 3 },
  { "term": "イミュータブルデプロイ", "def": "まったく新しいインスタンスにデプロイし、正常になった時点でのみ入れ替えること。", "domain": 3 },
  { "term": "AWS AppConfig", "def": "検証済みの設定と機能フラグを段階的にデプロイするための Systems Manager の機能。", "domain": 3 },
  { "term": "CloudWatch Logs Insights", "def": "CloudWatch のログデータを検索・集計するための対話型クエリ言語。", "domain": 4 },
  { "term": "メトリクスフィルター", "def": "一致するログイベントを CloudWatch メトリクスに変換するパターン。", "domain": 4 },
  { "term": "Embedded Metric Format (EMF)", "def": "CloudWatch が自動的にカスタムメトリクスに変換する JSON のログ構造。", "domain": 4 },
  { "term": "セグメント", "def": "1 つのサービスがリクエストのために行った処理の X-Ray の記録。サブセグメントがさらに細かく分ける。", "domain": 4 },
  { "term": "注釈", "def": "フィルタリングに使える、X-Ray トレース上のインデックス化されたキーと値のペア。メタデータはインデックス化されない。", "domain": 4 },
  { "term": "サンプリングルール", "def": "どの割合のリクエストをトレースするかを決める X-Ray の設定。", "domain": 4 },
  { "term": "AWS CloudTrail", "def": "アカウントで行われた API 呼び出しの記録: 誰が、何を、いつ、どこから呼び出したか。", "domain": 4 }
];

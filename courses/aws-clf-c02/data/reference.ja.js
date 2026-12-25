/* Course facts, study roadmap and reference pages for CLF-C02. examInfo facts change: they come from the
   official AWS pages listed in `sources` and were checked in December 2026. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "CLF-C02",
  "name": "AWS Certified Cloud Practitioner",
  "level": "基礎（Foundational）",
  "status": "現行バージョン CLF-C02（2026-12 時点で確認）",
  "questions": "65 問：採点対象 50 問、採点対象外 15 問。多肢選択（4 つの選択肢から正解 1 つ）と複数応答（5 つ以上の選択肢から正解 2 つ以上）。",
  "duration": "90 分",
  "durationNote": "母国語以外の言語で受験する場合は、予約前に 30 分の延長（ESL +30）を申請できます。最新の配慮措置の規定は公式ページで確認してください。",
  "scoring": "100～1,000 のスケールスコアによる合否判定で、合格は 700 点です。補整型の採点方式のため、各分野ではなく試験全体で合格する必要があります。未回答の問題は不正解として扱われるため、必ずすべての問題に回答してください。",
  "passingScore": 700,
  "price": "100 USD（現地通貨や税金による違いがあります。公式の試験料金ページで確認してください）。",
  "languages": "英語、日本語、韓国語、簡体字中国語、その他複数の言語。最新の一覧は公式ページで確認してください。",
  "delivery": "Pearson VUE のテストセンター、またはオンライン監督付き試験。",
  "validity": "3 年間。現行の試験に合格する（または公式の再認定ページに記載されているとおり、より上位の AWS 認定を取得する）ことで再認定されます。",
  "retake": "不合格の場合、再受験までに 14 日間待つ必要があり、受験のたびに全額の受験料がかかります。最新の規定は公式のポリシーページで確認してください。",
  "officialUrl": "https://aws.amazon.com/certification/certified-cloud-practitioner/",
  "domains": [
    { "n": 1, "title": "クラウドの概念", "weight": 24 },
    { "n": 2, "title": "セキュリティとコンプライアンス", "weight": 30 },
    { "n": 3, "title": "クラウドテクノロジーとサービス", "weight": 34 },
    { "n": 4, "title": "請求、料金、およびサポート", "weight": 12 }
  ],
  "audience": "非技術的な内容から技術的な内容まで、AWS クラウドの全体像をしっかり理解する必要があるすべての人が対象です。クラウドを初めて学ぶ人、営業、経理、プロジェクト、ビジネス部門の担当者、AWS の学習を始める IT スタッフなどです。AWS は最大 6 か月程度の AWS クラウドの使用経験を推奨していますが、IT の実務経験やコーディングの経験は必要ありません。",
  "notes": [
    "本書は独立した学習ガイドです。Amazon Web Services（AWS）とは提携しておらず、AWS による後援や承認も受けていません。AWS、AWS Certified Cloud Practitioner、およびすべてのサービス名は、Amazon.com, Inc. またはその関連会社の商標です。",
    "すべてのレッスン、シナリオ、練習問題はオリジナルの内容です。実際の試験問題ではなく、公式試験ガイドの分野と配分に基づいています。",
    "形式に関する情報（65 問、採点対象 50 問 + 採点対象外 15 問、90 分、100～1,000 のスケールで合格点 700、分野の配分 24/30/34/12）は、公式の CLF-C02 試験ガイドに基づいています。",
    "受験料、言語、再受験および再認定の規定は随時変更されます。予約する前に、公式の試験ページと AWS 認定のポリシーを確認してください。",
    "AWS はサポートプランや一部のサービス名（例：Amazon SageMaker AI、AWS Data Exports）を改訂することがあります。レッスンでは 2026 年時点の名称を使用し、公式ページを案内しています。"
  ],
  "sources": [
    { "title": "AWS Certified Cloud Practitioner：公式試験ページ", "url": "https://aws.amazon.com/certification/certified-cloud-practitioner/" },
    { "title": "AWS Certified Cloud Practitioner（CLF-C02）試験ガイド", "url": "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html" },
    { "title": "AWS 認定のポリシー", "url": "https://aws.amazon.com/certification/policies/" }
  ],
  "examsIntro": "本番と同じ形式の模擬試験 2 回分です。各回 65 問・90 分で、公式の分野配分（クラウドの概念 24%、セキュリティとコンプライアンス 30%、テクノロジーとサービス 34%、請求、料金、およびサポート 12%）に従っています。本番の試験には見分けられない採点対象外の問題が 15 問含まれるため、ここではすべての問題が採点対象です。結果はパーセンテージと、100～1,000 のスケールでの推定スケールスコアで表示されます。合格点 700 はパーセンテージではなくスケールスコアのため、予約する前にここで 80% 以上を目指してください。",
  "servicesTitle": "主要 AWS サービスのチートシート"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "週", title: "分野 1 · クラウドの概念（24%）", hours: "4–5 h", items: [
    { id: "r1a", t: "リファレンスページで試験の概要を読む", link: "#reference" },
    { id: "r1b", t: "クラウドのメリットと AWS Well-Architected フレームワーク（タスク 1.1～1.2）", link: "#learn-d1", auto: "task:1.1,1.2" },
    { id: "r1c", t: "クラウド導入フレームワーク、移行、クラウドの経済性（タスク 1.3～1.4）", link: "#learn-d1", auto: "task:1.3,1.4" },
    { id: "r1d", t: "ドメイン 1 のクイズで 80% 以上を取る", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "週", title: "分野 2 · セキュリティとコンプライアンス（30%）", hours: "5–6 h", items: [
    { id: "r2a", t: "責任共有モデル、ガバナンス、データ保護（タスク 2.1～2.2）", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r2b", t: "IAM とアクセス管理（タスク 2.3）", link: "#learn-d2", auto: "task:2.3" },
    { id: "r2c", t: "ネットワーク保護と脅威検出（タスク 2.4）", link: "#learn-d2", auto: "task:2.4" },
    { id: "r2d", t: "ドメイン 2 のクイズで 80% 以上を取る", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "週", title: "分野 3 · テクノロジーとサービス（パート 1）", hours: "5–6 h", items: [
    { id: "r3a", t: "デプロイと運用、グローバルインフラストラクチャ（タスク 3.1～3.2）", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r3b", t: "コンピューティングとデータベース（タスク 3.3～3.4）", link: "#learn-d3", auto: "task:3.3,3.4" },
    { id: "r3c", t: "ネットワーキングとストレージ（タスク 3.5～3.6）", link: "#learn-d3", auto: "task:3.5,3.6" }] },
  { n: 4, label: "週", title: "分野 3 · テクノロジーとサービス（パート 2）（34%）", hours: "4–5 h", items: [
    { id: "r4a", t: "AI/ML と分析サービス（タスク 3.7）", link: "#learn-d3", auto: "task:3.7" },
    { id: "r4b", t: "統合、管理、開発者ツール（タスク 3.8）", link: "#learn-d3", auto: "task:3.8" },
    { id: "r4c", t: "ドメイン 3 のクイズで 80% 以上を取る", link: "#quiz-d3", auto: "quiz:d3" },
    { id: "r4d", t: "サービスのチートシートを一通り確認する", link: "#reference" }] },
  { n: 5, label: "週", title: "分野 4 · 請求、料金、およびサポート（12%）と模擬試験 1", hours: "4–5 h", items: [
    { id: "r5a", t: "料金モデル、コストツール、サポートプラン（タスク 4.1～4.3）", link: "#learn-d4", auto: "task:4.1,4.2,4.3" },
    { id: "r5b", t: "ドメイン 4 のクイズで 80% 以上を取る", link: "#quiz-d4", auto: "quiz:d4" },
    { id: "r5c", t: "模擬試験 1 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam1" }] },
  { n: 6, label: "週", title: "復習、模擬試験 2、試験の予約", hours: "4 h", items: [
    { id: "r6a", t: "模擬試験 1 で見つかった苦手分野のクイズに取り組む", link: "#weak", auto: "quizany:weak" },
    { id: "r6b", t: "すべてのフラッシュカードを一通り解く", link: "#flashcards" },
    { id: "r6c", t: "模擬試験 2 を受ける（時間制限あり、メモなし）", link: "#exams", auto: "exam:exam2" },
    { id: "r6d", t: "両方の模擬試験を受験済み：80% 以上取れたら本番の試験を予約する", link: "#exams", auto: "examall:exam1,exam2" }] }
];
window.COURSE_DATA.resources = [
  { "category": "公式試験情報", "title": "AWS Certified Cloud Practitioner：試験ページ", "url": "https://aws.amazon.com/certification/certified-cloud-practitioner/", "why": "受験料、言語、予約方法、最新の試験情報。" },
  { "category": "公式試験情報", "title": "CLF-C02 試験ガイド", "url": "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html", "why": "このコースが準拠している分野、タスクステートメント、配分、および対象サービス。" },
  { "category": "公式試験情報", "title": "AWS 認定のポリシー", "url": "https://aws.amazon.com/certification/policies/", "why": "再受験までの待機期間、再認定、受験に関する規定。" },
  { "category": "公式トレーニング", "title": "AWS Skill Builder", "url": "https://skillbuilder.aws/", "why": "無料の Cloud Practitioner Essentials コースと公式の練習問題集。" },
  { "category": "ホワイトペーパー", "title": "Overview of Amazon Web Services", "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html", "why": "試験に出題されるすべてのサービスカテゴリーの 1 ページの説明。" },
  { "category": "ホワイトペーパー", "title": "AWS Well-Architected フレームワーク", "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html", "why": "分野 1 の基礎となる 6 つの柱と設計原則。" },
  { "category": "ホワイトペーパー", "title": "AWS クラウド導入フレームワーク（AWS CAF）", "url": "https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/welcome.html", "why": "移行に関する問題のための 6 つの観点とメリット。" },
  { "category": "セキュリティ", "title": "AWS 責任共有モデル", "url": "https://aws.amazon.com/compliance/shared-responsibility-model/", "why": "分野 2 の多くの問題の基礎となるモデル。" },
  { "category": "料金", "title": "AWS の料金の概要", "url": "https://aws.amazon.com/pricing/", "why": "従量課金、割引モデル、AWS 無料利用枠。" },
  { "category": "サポート", "title": "AWS サポートプランの比較", "url": "https://aws.amazon.com/premiumsupport/plans/", "why": "分野 4 に関する、現行のサポートプランの階層と機能。" },
  { "category": "ハンズオン", "title": "AWS 無料利用枠", "url": "https://aws.amazon.com/free/", "why": "主要なサービスを低コストまたは無料で実際に試してみましょう。" }
];
window.COURSE_DATA.services = [
  { "name": "Amazon EC2", "what": "クラウド上のサイズ変更可能な仮想サーバー（インスタンス）。", "businessUse": "オペレーティングシステムを完全に制御する必要があるあらゆるアプリケーションを実行します。", "pricing": "オンデマンド、Savings Plans、リザーブドインスタンス、スポット、Dedicated Hosts。", "chooseWhen": "OS レベルの制御が必要な場合や、サーバー上で実行する必要があるソフトウェアがある場合。", "examAngle": "ゲスト OS へのパッチ適用は顧客が行います（責任共有モデル）。使用パターンに応じて購入オプションを選択します。", "sources": [{ "title": "Amazon EC2", "url": "https://aws.amazon.com/ec2/" }] },
  { "name": "AWS Lambda", "what": "イベントに応じてコードを実行するサーバーレスコンピューティング。", "businessUse": "サーバーを管理せずに実行するイベント駆動型のタスク、API、自動化。", "pricing": "リクエスト数と実行時間（GB 秒）に応じて課金。", "chooseWhen": "短時間のイベント駆動型コード。管理するサーバーはありません。", "examAngle": "サーバーレス = プロビジョニングやパッチ適用が必要なサーバーがなく、自動的にスケールします。", "sources": [{ "title": "AWS Lambda", "url": "https://aws.amazon.com/lambda/" }] },
  { "name": "Amazon ECS / Amazon EKS / AWS Fargate", "what": "コンテナオーケストレーション（ECS：AWS ネイティブ、EKS：Kubernetes）と、コンテナ用のサーバーレスエンジン（Fargate）。", "businessUse": "コンテナ化されたマイクロサービスを実行します。", "pricing": "使用した EC2 または Fargate のキャパシティに対して課金。EKS はクラスター料金が追加されます。", "chooseWhen": "アプリをコンテナとしてパッケージ化する場合。ホストを管理したくない場合は Fargate。", "examAngle": "問題文に Kubernetes → EKS、「コンテナ用のサーバーが不要」→ Fargate。", "sources": [{ "title": "AWS のコンテナ", "url": "https://aws.amazon.com/containers/" }] },
  { "name": "Elastic Load Balancing と EC2 Auto Scaling", "what": "トラフィックを複数のターゲットに分散し、需要に応じてインスタンスを追加または削除します。", "businessUse": "Web アプリケーションの高可用性と伸縮性。", "pricing": "ロードバランサーの稼働時間とキャパシティユニットに応じて課金。Auto Scaling 自体は無料です。", "chooseWhen": "トラフィックが変動する場合や、インスタンスや AZ の障害に耐える必要がある場合。", "examAngle": "アベイラビリティーゾーンをまたいだ伸縮性と高可用性。", "sources": [{ "title": "Elastic Load Balancing", "url": "https://aws.amazon.com/elasticloadbalancing/" }] },
  { "name": "Amazon S3", "what": "非常に高い耐久性と多数のストレージクラスを備えたオブジェクトストレージ。", "businessUse": "バックアップ、データレイク、静的 Web サイト、メディア。", "pricing": "ストレージクラスごとの保存容量（GB 単位）、リクエスト数、データ転送（アウト）に応じて課金。", "chooseWhen": "HTTP でアクセスするファイルとオブジェクト。アーカイブには Glacier のストレージクラスを使用。", "examAngle": "アクセスパターンに応じたストレージクラス、ライフサイクルルール、アクセスパターンが不明な場合は Intelligent-Tiering。", "sources": [{ "title": "Amazon S3", "url": "https://aws.amazon.com/s3/" }] },
  { "name": "Amazon EBS / Amazon EFS / Amazon FSx", "what": "1 つの EC2 インスタンス用のブロックストレージ（EBS）、共有 Linux ファイルシステム（EFS）、マネージド型の Windows、Lustre などのファイルシステム（FSx）。", "businessUse": "サーバー用のディスク、共有ファイルストレージ。", "pricing": "プロビジョニングした容量（EBS）または使用した容量（EFS）の GB 単位で課金。", "chooseWhen": "サーバーのディスクには EBS、多数の Linux インスタンスでファイルを共有する場合は EFS、Windows のファイル共有には FSx。", "examAngle": "ブロック、ファイル、オブジェクトの違い。", "sources": [{ "title": "AWS のクラウドストレージ", "url": "https://aws.amazon.com/products/storage/" }] },
  { "name": "Amazon RDS と Amazon Aurora", "what": "マネージド型のリレーショナルデータベース。Aurora は MySQL/PostgreSQL と互換性のある、AWS の高性能エンジンです。", "businessUse": "SQL が必要なトランザクションアプリケーション。", "pricing": "インスタンスの稼働時間、ストレージ、I/O に応じて課金。Aurora Serverless は使用したキャパシティに応じて課金。", "chooseWhen": "データベースサーバーを管理せずに SQL を使用したい場合。", "examAngle": "AWS が DB エンジンと OS にパッチを適用し、顧客はデータ、アクセス、設定を管理します。", "sources": [{ "title": "Amazon RDS", "url": "https://aws.amazon.com/rds/" }] },
  { "name": "Amazon DynamoDB", "what": "1 桁ミリ秒のパフォーマンスを備えた、サーバーレスのキーバリューおよびドキュメント型 NoSQL データベース。", "businessUse": "ゲーム、ショッピングカート、IoT などの大規模なアプリ。", "pricing": "オンデマンドまたはプロビジョニングされたキャパシティ、およびストレージに応じて課金。", "chooseWhen": "大規模なスケール、柔軟なスキーマ、サーバー不要。", "examAngle": "NoSQL + サーバーレス + ミリ秒のレイテンシー → DynamoDB。", "sources": [{ "title": "Amazon DynamoDB", "url": "https://aws.amazon.com/dynamodb/" }] },
  { "name": "Amazon VPC", "what": "サブネット、ルートテーブル、ゲートウェイを備えた、AWS 内の論理的に分離された独自のネットワーク。", "businessUse": "リソースへのネットワークトラフィックを分離して制御します。", "pricing": "VPC 自体は無料。NAT ゲートウェイ、エンドポイント、VPN は課金対象です。", "chooseWhen": "ネットワーク設計に関するあらゆる問題。", "examAngle": "パブリックサブネットとプライベートサブネット、インターネットゲートウェイと NAT ゲートウェイ、セキュリティグループとネットワーク ACL の違い。", "sources": [{ "title": "Amazon VPC", "url": "https://aws.amazon.com/vpc/" }] },
  { "name": "Amazon CloudFront と Amazon Route 53", "what": "エッジロケーションを使用するコンテンツ配信ネットワーク（CloudFront）、DNS とドメイン登録（Route 53）。", "businessUse": "グローバルな配信の高速化、正常なエンドポイントへのユーザーのルーティング。", "pricing": "データ転送（アウト）とリクエスト数（CloudFront）、ホストゾーンとクエリ数（Route 53）に応じて課金。", "chooseWhen": "グローバルなユーザーのレイテンシーの低減、DNS とフェイルオーバールーティング。", "examAngle": "エッジロケーションによるコンテンツのキャッシュ、Route 53 のルーティングポリシー。", "sources": [{ "title": "Amazon CloudFront", "url": "https://aws.amazon.com/cloudfront/" }] },
  { "name": "AWS Direct Connect と AWS Site-to-Site VPN", "what": "AWS への専用のプライベート接続（Direct Connect）、またはインターネット経由の暗号化されたトンネル（VPN）。", "businessUse": "データセンターと AWS の間のハイブリッド接続。", "pricing": "ポートの稼働時間とデータ転送（アウト）（Direct Connect）、接続時間（VPN）に応じて課金。", "chooseWhen": "安定したプライベートな広帯域接続には Direct Connect、迅速かつ低コストの暗号化接続には VPN。", "examAngle": "「専用、インターネットを経由しない」→ Direct Connect。", "sources": [{ "title": "AWS Direct Connect", "url": "https://aws.amazon.com/directconnect/" }] },
  { "name": "AWS IAM と IAM Identity Center", "what": "ユーザー、グループ、ロール、ポリシー（IAM）、アカウントやアプリをまたいだシングルサインオン（Identity Center）。", "businessUse": "AWS で誰が何を実行できるかを制御します。", "pricing": "追加料金なし。", "chooseWhen": "アクセス制御に関するあらゆる問題。", "examAngle": "最小権限の原則、ルートユーザーの MFA、サービスや一時的なアクセスにはロールを使用。", "sources": [{ "title": "AWS IAM", "url": "https://aws.amazon.com/iam/" }] },
  { "name": "AWS KMS", "what": "AWS サービス全体で使用する暗号化キーを作成および管理します。", "businessUse": "キーの使用を監査しながら、保管中のデータを暗号化します。", "pricing": "キーごとの月額料金と API リクエストごとに課金。", "chooseWhen": "マネージド型の暗号化キー。専用のハードウェアが必要な場合は CloudHSM。", "examAngle": "保管時の暗号化。キーの管理は顧客の責任です。", "sources": [{ "title": "AWS KMS", "url": "https://aws.amazon.com/kms/" }] },
  { "name": "AWS WAF と AWS Shield", "what": "レイヤー 7 のルールに対応するウェブアプリケーションファイアウォール（WAF）、DDoS 保護（Shield Standard は無料、Shield Advanced は有料）。", "businessUse": "Web サイトや API を攻撃から保護します。", "pricing": "WAF はウェブ ACL、ルール、リクエストごとに課金。Shield Advanced は月額料金。", "chooseWhen": "SQL インジェクションや悪意のあるボット → WAF、DDoS → Shield。", "examAngle": "Shield Standard は自動的に適用され無料です。Advanced では対応チームとコスト保護が追加されます。", "sources": [{ "title": "AWS Shield", "url": "https://aws.amazon.com/shield/" }] },
  { "name": "Amazon GuardDuty, Amazon Inspector, AWS Security Hub", "what": "ログからの脅威検出（GuardDuty）、ワークロードの脆弱性スキャン（Inspector）、セキュリティ検出結果の一元管理（Security Hub）。", "businessUse": "脅威や弱点を継続的に検出します。", "pricing": "分析したデータ量またはスキャンしたリソースに基づいて課金。", "chooseWhen": "悪意のある活動 → GuardDuty、EC2、コンテナ、Lambda の CVE → Inspector、1 つのダッシュボード → Security Hub。", "examAngle": "検出のニーズに適したサービスを選びます。", "sources": [{ "title": "Amazon GuardDuty", "url": "https://aws.amazon.com/guardduty/" }] },
  { "name": "AWS CloudTrail, AWS Config, Amazon CloudWatch", "what": "API アクティビティのログ（CloudTrail）、リソース設定の履歴とルール（Config）、メトリクス、ログ、アラーム（CloudWatch）。", "businessUse": "監査、コンプライアンス、運用の監視。", "pricing": "イベント数、ルールの評価回数、またはメトリクスやログの量に応じて課金。", "chooseWhen": "誰が何をしたか → CloudTrail、どのように設定されていたか → Config、どのように動作しているか → CloudWatch。", "examAngle": "定番の 3 択です。", "sources": [{ "title": "AWS CloudTrail", "url": "https://aws.amazon.com/cloudtrail/" }] },
  { "name": "AWS Artifact", "what": "AWS のコンプライアンスレポートと契約のためのセルフサービスポータル。", "businessUse": "監査人に AWS の SOC、ISO、PCI のレポートを提供します。", "pricing": "無料。", "chooseWhen": "監査人が AWS のコンプライアンスの証拠を求めている場合。", "examAngle": "コンプライアンスレポート → Artifact。", "sources": [{ "title": "AWS Artifact", "url": "https://aws.amazon.com/artifact/" }] },
  { "name": "AWS CloudFormation", "what": "Infrastructure as Code：テンプレートでリソースをモデル化し、スタックとしてデプロイします。", "businessUse": "再現可能で一貫性のある環境。", "pricing": "サービス自体は無料。作成されたリソースに対して課金されます。", "chooseWhen": "アカウントやリージョンをまたいだ再現可能なデプロイ。", "examAngle": "再現可能でバージョン管理されたインフラストラクチャ → CloudFormation。", "sources": [{ "title": "AWS CloudFormation", "url": "https://aws.amazon.com/cloudformation/" }] },
  { "name": "Amazon SQS, Amazon SNS, Amazon EventBridge", "what": "メッセージキュー（SQS）、パブリッシュ/サブスクライブ型の通知（SNS）、イベントバス（EventBridge）。", "businessUse": "アプリケーションの構成要素を疎結合にします。", "pricing": "リクエスト数またはイベント数に応じて課金。", "chooseWhen": "処理をバッファリング → SQS、通知のファンアウト → SNS、ルールに基づくイベントのルーティング → EventBridge。", "examAngle": "疎結合により信頼性が向上します。", "sources": [{ "title": "AWS のアプリケーション統合", "url": "https://aws.amazon.com/products/application-integration/" }] },
  { "name": "Amazon SageMaker AI, Amazon Bedrock, Amazon Q", "what": "ML モデルの構築、トレーニング、デプロイ（SageMaker AI）、API 経由の基盤モデル（Bedrock）、生成 AI アシスタント（Q）。", "businessUse": "カスタム ML、生成 AI アプリ、アシスタント。", "pricing": "使用量に基づく課金（インスタンス、トークン、ユーザー）。", "chooseWhen": "独自のモデル → SageMaker AI、基盤モデルを使用 → Bedrock、すぐに使えるアシスタント → Q。", "examAngle": "構築するか、利用するか、既製品を使うかで選びます。", "sources": [{ "title": "AWS の AI", "url": "https://aws.amazon.com/ai/" }] },
  { "name": "Amazon Athena, AWS Glue, Amazon Redshift, Amazon QuickSight", "what": "S3 上での SQL（Athena）、ETL とデータカタログ（Glue）、データウェアハウス（Redshift）、ダッシュボード（QuickSight）。", "businessUse": "生データからレポートまでの分析。", "pricing": "スキャンしたデータ量、DPU 時間、ノード、またはユーザーごとに課金。", "chooseWhen": "S3 上でのアドホックな SQL → Athena、データウェアハウス → Redshift、BI ダッシュボード → QuickSight。", "examAngle": "シナリオで示されている分析のステップを選びます。", "sources": [{ "title": "AWS の分析", "url": "https://aws.amazon.com/big-data/datalakes-and-analytics/" }] },
  { "name": "AWS Organizations と AWS Control Tower", "what": "一括請求と SCP で多数のアカウントを管理（Organizations）、ガバナンスが適用されたマルチアカウントのランディングゾーンをセットアップ（Control Tower）。", "businessUse": "アカウントをまたいだガバナンスと請求。", "pricing": "追加料金なし（使用したリソースに対して課金されます）。", "chooseWhen": "多数のアカウント、一元的なガードレール、1 つの請求書。", "examAngle": "一括請求では使用量が合算されてボリュームディスカウントを受けられます。SCP はアカウントで実行できる操作を制限します。", "sources": [{ "title": "AWS Organizations", "url": "https://aws.amazon.com/organizations/" }] },
  { "name": "AWS Budgets, AWS Cost Explorer, AWS Pricing Calculator", "what": "コストや使用量のしきい値に対するアラート（Budgets）、支出の分析と予測（Cost Explorer）、構築前の見積もり（Pricing Calculator）。", "businessUse": "支出を計画、追跡、管理します。", "pricing": "Cost Explorer の UI は無料。Budgets には無料の利用枠があります。", "chooseWhen": "アラート → Budgets、過去の分析 → Cost Explorer、新規の見積もり → Pricing Calculator。", "examAngle": "定番のコストツールの 3 択です。", "sources": [{ "title": "AWS Cost Management", "url": "https://aws.amazon.com/aws-cost-management/" }] },
  { "name": "AWS Trusted Advisor", "what": "コスト、パフォーマンス、セキュリティ、耐障害性、サービスの制限、運用上の優秀性に関するベストプラクティスのチェック。", "businessUse": "アカウント内の節約の機会とリスクを見つけます。", "pricing": "コアチェックは全員が利用可能。すべてのチェックは Business サポート以上で利用できます。", "chooseWhen": "アイドル状態のリソース、開いているポート、クォータに関する推奨事項。", "examAngle": "すべてのチェックを利用できるかはサポートプランによります。", "sources": [{ "title": "AWS Trusted Advisor", "url": "https://aws.amazon.com/premiumsupport/technology/trusted-advisor/" }] },
  { "name": "AWS Snow Family, AWS DMS, AWS Application Migration Service", "what": "データをオフラインで移動する物理デバイス（Snow）、データベースの移行（DMS）、リフトアンドシフトのサーバーレプリケーション（Application Migration Service）。", "businessUse": "データ、データベース、サーバーを AWS に移行します。", "pricing": "デバイスやジョブ、レプリケーションインスタンスの稼働時間、またはサーバーごとに課金。", "chooseWhen": "膨大なデータと低速な回線 → Snow、データベース → DMS、サーバーのリホスト → Application Migration Service。", "examAngle": "移行対象に応じて移行ツールを選びます。", "sources": [{ "title": "AWS への移行", "url": "https://aws.amazon.com/cloud-migration/" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "俊敏性", "def": "数週間ではなく数分でアイデアを試し、リソースを提供できる能力（俊敏性）。", "domain": 1 },
  { "term": "伸縮性", "def": "需要に合わせてキャパシティを調整するために、リソースを自動的に追加または削除すること（伸縮性）。", "domain": 1 },
  { "term": "スケーラビリティ", "def": "リソースを追加することで、より多くの負荷を処理できるシステムの能力（スケーラビリティ）。", "domain": 1 },
  { "term": "規模の経済", "def": "AWS が非常に多くの顧客の使用量を集約することによって実現される、顧客にとっての低価格（規模の経済）。", "domain": 1 },
  { "term": "設備投資（CapEx）", "def": "サーバーやデータセンターなどの物理的な資産への先行投資。", "domain": 1 },
  { "term": "運用コスト（OpEx）", "def": "クラウドリソースを使用した分だけ支払うなど、継続的かつ変動する支出。", "domain": 1 },
  { "term": "総所有コスト（TCO）", "def": "ハードウェア、電力、施設、人員を含む、ワークロードの運用にかかるすべてのコスト（総所有コスト、TCO）。", "domain": 1 },
  { "term": "Well-Architected フレームワーク", "def": "6 つの柱（運用上の優秀性、セキュリティ、信頼性、パフォーマンス効率、コスト最適化、持続可能性）に基づく AWS のガイダンス。", "domain": 1 },
  { "term": "AWS クラウド導入フレームワーク（AWS CAF）", "def": "クラウドトランスフォーメーションのために 6 つの観点（ビジネス、人材、ガバナンス、プラットフォーム、セキュリティ、運用）で整理されたガイダンス（AWS CAF）。", "domain": 1 },
  { "term": "リホスト", "def": "「リフトアンドシフト」の移行戦略（リホスト）：アプリケーションを変更せずに移行すること。", "domain": 1 },
  { "term": "リプラットフォーム", "def": "データベースをマネージドサービスに移すなど、いくつかのクラウド最適化を行いながら移行すること（リプラットフォーム）。", "domain": 1 },
  { "term": "リファクタリング", "def": "クラウドネイティブの機能を活用するためにアプリケーションを再設計すること（リファクタリング）。", "domain": 1 },
  { "term": "適切なサイジング（ライトサイジング）", "def": "未使用のキャパシティに料金を支払わないよう、インスタンスタイプとサイズを実際のワークロードに合わせること（適切なサイズ設定）。", "domain": 1 },
  { "term": "責任共有モデル", "def": "AWS はクラウド「の」セキュリティに責任を負い、顧客はクラウド「における」セキュリティに責任を負います（責任共有モデル）。", "domain": 2 },
  { "term": "ルートユーザー", "def": "フルアクセス権を持つアカウント所有者の ID（ルートユーザー）。MFA で保護し、それが必要な少数のタスクにのみ使用します。", "domain": 2 },
  { "term": "最小権限の原則", "def": "タスクの実行に必要な権限のみを付与し、それ以上は付与しないこと（最小権限の原則）。", "domain": 2 },
  { "term": "IAM ロール", "def": "ユーザーやサービスが引き受けて一時的な認証情報を取得する、権限を持つ ID（IAM ロール）。", "domain": 2 },
  { "term": "IAM ポリシー", "def": "リソースに対するアクションを許可または拒否する JSON ドキュメントです。", "domain": 2 },
  { "term": "多要素認証 (MFA)", "def": "パスワードに加えて、デバイスのコードなどの 2 つ目の要素を必要とするサインイン（多要素認証、MFA）。", "domain": 2 },
  { "term": "セキュリティグループ", "def": "インスタンスへのトラフィックを制御するステートフルな仮想ファイアウォール（セキュリティグループ）。", "domain": 2 },
  { "term": "ネットワーク ACL", "def": "サブネットに出入りするトラフィックを制御するステートレスなファイアウォール（ネットワーク ACL）。", "domain": 2 },
  { "term": "保管時の暗号化", "def": "AWS KMS のキーなどを使用して、保存されたデータを暗号化して保護すること（保管時の暗号化）。", "domain": 2 },
  { "term": "転送中の暗号化", "def": "TLS などを使用して、ネットワーク上を移動するデータを保護すること（転送中の暗号化）。", "domain": 2 },
  { "term": "AWS Artifact", "def": "AWS のコンプライアンスレポートと契約のためのポータル（AWS Artifact）。", "domain": 2 },
  { "term": "DDoS", "def": "分散型サービス拒否攻撃：大量のトラフィックでシステムをあふれさせる攻撃です。AWS Shield がこれを防御します。", "domain": 2 },
  { "term": "リージョン", "def": "複数のアベイラビリティーゾーンで構成される、AWS の独立した地理的エリア（リージョン）。", "domain": 3 },
  { "term": "アベイラビリティーゾーン（AZ）", "def": "リージョン内にある、冗長化された電源とネットワークを備えた 1 つ以上の独立したデータセンター（アベイラビリティーゾーン）。", "domain": 3 },
  { "term": "エッジロケーション", "def": "CloudFront と Route 53 が、ユーザーの近くでコンテンツや DNS を提供するために使用する拠点（エッジロケーション）。", "domain": 3 },
  { "term": "高可用性", "def": "複数の AZ に分散させるなどして、ダウンタイムを最小限に抑えてシステムを稼働させ続けること（高可用性）。", "domain": 3 },
  { "term": "コードとしてのインフラストラクチャ（IaC）", "def": "繰り返しデプロイできるように、インフラストラクチャをテンプレートやコードで定義すること（Infrastructure as Code）。", "domain": 3 },
  { "term": "サーバーレス", "def": "サーバーをプロビジョニングまたは管理せずにコードやサービスを実行すること。使用した分だけ支払います。", "domain": 3 },
  { "term": "コンテナ", "def": "アプリケーションとその依存関係をまとめたパッケージで、どこでも同じように実行できます。", "domain": 3 },
  { "term": "オブジェクトストレージ", "def": "Amazon S3 のように、オブジェクト全体をメタデータとともにバケットに保存するストレージ（オブジェクトストレージ）。", "domain": 3 },
  { "term": "ブロックストレージ", "def": "Amazon EBS のように、1 つのインスタンスにディスクボリュームとして提供されるストレージ（ブロックストレージ）。", "domain": 3 },
  { "term": "サブネット", "def": "VPC 内の IP アドレスの範囲（サブネット）。パブリックサブネットはインターネットゲートウェイへルーティングされます。", "domain": 3 },
  { "term": "コンテンツ配信ネットワーク（CDN）", "def": "ユーザーの近くでコンテンツをキャッシュするエッジ拠点のネットワーク。AWS では Amazon CloudFront です。", "domain": 3 },
  { "term": "疎結合", "def": "コンポーネントがキューやイベントを介してやり取りし、それぞれ独立して障害が発生しても影響しないように設計すること（疎結合）。", "domain": 3 },
  { "term": "オンデマンドインスタンス", "def": "契約なしで、コンピューティングに対して秒単位または時間単位で支払うこと（オンデマンドインスタンス）。", "domain": 4 },
  { "term": "リザーブドインスタンス", "def": "割引と引き換えに、インスタンス構成を 1 年または 3 年の期間でコミットすること。", "domain": 4 },
  { "term": "Savings Plans", "def": "割引を受けるために、1 時間あたりのコンピューティング使用額を 1 年または 3 年の期間でコミットすること（Savings Plans）。", "domain": 4 },
  { "term": "スポットインスタンス", "def": "AWS が 2 分前の通知で回収できる、大幅に割引された余剰の EC2 容量。", "domain": 4 },
  { "term": "一括請求", "def": "AWS Organization 内のすべてのアカウントに対する 1 つの請求書で、使用量を合算してボリュームディスカウントを受けられます（一括請求）。", "domain": 4 },
  { "term": "コスト配分タグ", "def": "請求レポートでコストをグループ化して追跡するために、リソースに付けるラベル（コスト配分タグ）。", "domain": 4 },
  { "term": "テクニカルアカウントマネージャー（TAM）", "def": "Enterprise サポートプランに含まれる、指名された AWS の技術担当者（テクニカルアカウントマネージャー、TAM）。", "domain": 4 },
  { "term": "AWS 無料利用枠", "def": "無料で利用できるオファー：常に無料、12 か月間無料（以前に作成されたアカウント向け）またはクレジット、短期間の無料トライアル。", "domain": 4 }
];

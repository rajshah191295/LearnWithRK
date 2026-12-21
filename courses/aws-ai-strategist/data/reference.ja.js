window.AIB_DATA = window.AIB_DATA || {};

/* ------------------------------------------------------------------
   AIB-C01 reference data: exam logistics, official resources,
   strategic AWS service cheat sheet, glossary.
   Facts verified 2026-10-19 against aws.amazon.com / docs.aws.amazon.com
   unless flagged "unverified" in notes.
   ------------------------------------------------------------------ */

window.AIB_DATA.examInfo = {
  "code": "AIB-C01",
  "name": "AWS Certified AI Business Strategist",
  "level": "Business（AWS 認定の新しいカテゴリ。価格は Foundational レベルと同じ - 標準 100 USD）",
  "status": "ベータ版。登録受付は 2026 年 9 月 1 日に開始し、ベータ試験の実施は 2026 年 9 月 29 日に始まりました。GA（一般提供）の日付は未発表です。2027 年 2 月 15 日までに取得すると、Early Adopter デジタルバッジも追加で受け取れます。",
  "questions": "ベータ版：85 問（択一選択：4 つのうち正解 1 つ、複数選択：5 つ以上のうち正解 2 つ以上）。ベータ版では、採点対象と採点対象外の問題の内訳は公表されていません。",
  "duration": "130 分",
  "durationNote": "試験ガイドには 130 分と記載されています。公式のベータ試験ページには、85 問のベータ版で 170 分と記載されています。GA 後は 130 分、ベータ版では 170 分を見込んでください。",
  "scoring": "合否判定。スケールスコアは 100～1,000。補償型モデル（ドメインごとではなく、試験全体で合格すればよい）。未回答の問題は不正解として採点されます。推測による回答に減点はありません。",
  "passingScore": 700,
  "price": "ベータ期間中は 50 USD、標準価格は 100 USD（Foundational レベルの試験と同じ）。現地通貨での金額は AWS の試験料金ページを参照してください。",
  "languages": "英語と日本語（ベータ版）。AWS によると、GA 時に追加の言語が予定されています。",
  "delivery": "Pearson VUE のテストセンター、またはオンライン監督付き試験（AWS 認定アカウント / CertMetrics から予約）。",
  "validity": "3 年間。最新の AIB 試験に合格して更新します。この認定には Skill Builder の「メンテナンス」オプションは記載されていません。",
  "retake": "ベータ版：受験は 1 回のみです。再受験するには、標準（GA）版が提供されるまで待つ必要があります。AWS の受験前ポリシーにより、結果（ベータ版を含む）は 5 営業日以内に通知されます。",
  "officialUrl": "https://aws.amazon.com/certification/certified-ai-business-strategist/",
  "domains": [
    {"number": 1, "title": "AI の基礎とリテラシー", "weight": 24},
    {"number": 2, "title": "AI 戦略とビジネス価値の創出", "weight": 28},
    {"number": 3, "title": "AI ガバナンスと責任ある AI のリーダーシップ", "weight": 24},
    {"number": 4, "title": "ビジネスの準備状況、リーダーシップ、AI トランスフォーメーション", "weight": 24}
  ],
  "audience": "プロダクトマネージャーとプログラムマネージャー、営業と事業開発の担当者、事業部門のリーダー、コンサルタント、ビジネスアナリスト、マーケター。AI の取り組みに携わった、またはそれに関わって働いた約 6 か月の経験が推奨されます。コーディング、AWS の実務経験、他の認定の事前取得は不要です。",
  "notes": [
    "確認済み（公式ページ）：85 問、ベータ版の試験時間 170 分、ベータ版 50 USD / 標準 100 USD、英語 + 日本語、Pearson VUE テストセンターまたはオンライン監督付き、Early Adopter バッジの期限は 2027 年 2 月 15 日。",
    "確認済み（試験ガイド）：試験時間 130 分、スケールスコア 100～1,000 で合格点 700、補償型の採点、問題形式、ドメインの配分 24/28/24/24。",
    "確認済み（AWS のポリシー）：有効期間 3 年で最新の試験により更新、ベータ版の受験は 1 回、結果は 5 営業日以内。",
    "未確認：ベータ版における採点対象外（プレテスト）の問題数 - AWS は AIB-C01 について公表していません。",
    "未確認：再受験までの標準の 14 日間の待機期間は、取得した AWS のポリシーページには見つかりませんでした（第三者からはよく報告されています）。",
    "未確認：GA のリリース日と、GA 版の問題数 / 試験時間（試験ガイドによれば 130 分の見込み）。",
    "ベータ期間中の公式練習リソース：AWS Certification Official Practice Question Set は利用できます。Official Practice Exam（本番と同じ長さのプレテスト）はベータ期間中は提供されていません。試験ページでは「Meeting Simulator」という練習ツールにも言及されています。",
    "試験ページには、この試験は戦略レベルを超える「AWS サービスの知識は評価しない」と記載されています。試験ガイドでは、Bedrock、SageMaker AI、Amazon Quick、AWS CAF、責任共有モデル、Responsible AI Lens、料金ツール、Marketplace がビジネスレベルで出題範囲に含まれるとされています。"
  ],
  "sources": [
    {"title": "AWS Certified AI Business Strategist - 公式試験ページ", "url": "https://aws.amazon.com/certification/certified-ai-business-strategist/"},
    {"title": "AWS Certified AI Business Strategist (AIB-C01) 試験ガイド（HTML）", "url": "https://docs.aws.amazon.com/aws-certification/latest/ai-business-strategist-01/ai-business-strategist-01.html"},
    {"title": "AWS Certified AI Business Strategist の紹介 - AWS Training and Certification ブログ（2026 年 9 月 1 日）", "url": "https://aws.amazon.com/blogs/training-and-certification/introducing-aws-certified-ai-business-strategist-built-for-the-people-who-scale-ai/"},
    {"title": "AWS 認定ポリシー - 受験前（料金、ベータ版のルール、結果の通知時期）", "url": "https://aws.amazon.com/certification/policies/before-testing/"},
    {"title": "AWS 認定 - 再認定（有効期間 3 年、更新オプション）", "url": "https://aws.amazon.com/certification/recertification/"},
    {"title": "AWS Skill Builder - AIB-C01 試験対策プラン", "url": "https://skillbuilder.aws/category/exam-prep/ai-business-strategist-business-AIB-C01"}
  ]
};

window.AIB_DATA.resources = [
  {"category": "公式試験情報", "title": "AIB-C01 公式試験ページ", "url": "https://aws.amazon.com/certification/certified-ai-business-strategist/", "why": "登録、料金、言語、ベータ版の状況、Early Adopter バッジの詳細。"},
  {"category": "公式試験情報", "title": "AIB-C01 試験ガイド（docs.aws.amazon.com）", "url": "https://docs.aws.amazon.com/aws-certification/latest/ai-business-strategist-01/ai-business-strategist-01.html", "why": "ドメイン / タスク / スキルの正式な概要、採点ルール、出題範囲のサービス - すべてのレッスンはこれに対応しています。"},
  {"category": "公式試験情報", "title": "発表ブログ：AWS Certified AI Business Strategist の紹介", "url": "https://aws.amazon.com/blogs/training-and-certification/introducing-aws-certified-ai-business-strategist-built-for-the-people-who-scale-ai/", "why": "試験の対象者と推奨される学習パスについての AWS 自身の説明。"},
  {"category": "公式試験情報", "title": "AWS 認定ポリシー - 受験前", "url": "https://aws.amazon.com/certification/policies/before-testing/", "why": "試験料金表、ベータ試験のルール、日程変更、結果の通知時期。"},
  {"category": "公式試験情報", "title": "AWS 認定 - 再認定", "url": "https://aws.amazon.com/certification/recertification/", "why": "AI Business Strategist 認定の有効期間 3 年と更新方法を確認できます。"},
  {"category": "Skill Builder", "title": "AWS Skill Builder 試験対策プラン - AI Business Strategist (AIB-C01)", "url": "https://skillbuilder.aws/category/exam-prep/ai-business-strategist-business-AIB-C01", "why": "Practice Question Set と Walk-through Questions を含む公式の試験対策プラン。"},
  {"category": "Skill Builder", "title": "AWS AI Business Strategist ラーニングプラン（13 モジュール）", "url": "https://skillbuilder.aws/learning-plan/TSP9R1XQ6P/aws-ai-business-strategist-learning-plan/BDE88AHVZN", "why": "試験の 4 つのドメインに直接対応したデジタルコース。"},
  {"category": "Skill Builder", "title": "AWS Skill Builder ホーム", "url": "https://skillbuilder.aws/", "why": "Official Practice Question Set（無料枠）とサブスクリプションコンテンツの入り口。"},
  {"category": "責任ある AI", "title": "責任ある AI - 責任ある AI の構築 - AWS", "url": "https://aws.amazon.com/ai/responsible-ai/", "why": "AWS が定める責任ある AI の 8 つの中核的な側面。ドメイン 3 で使われる用語です。"},
  {"category": "責任ある AI", "title": "責任ある AI のツールとリソース（AI Service Cards）", "url": "https://aws.amazon.com/ai/responsible-ai/resources/", "why": "AI Service Cards の掲載場所 - AWS のモデル / サービスごとの想定用途、制限事項、設計上の選択。"},
  {"category": "責任ある AI", "title": "AWS Well-Architected フレームワーク - Responsible AI Lens", "url": "https://docs.aws.amazon.com/wellarchitected/latest/responsible-ai-lens/responsible-ai-lens.html", "why": "責任ある AI の 10 の側面と、ライフサイクルの 8 つの重点領域。明示的に出題範囲に含まれます。"},
  {"category": "責任ある AI", "title": "AWS Well-Architected Responsible AI Lens の発表（ブログ）", "url": "https://aws.amazon.com/blogs/machine-learning/announcing-the-aws-well-architected-responsible-ai-lens", "why": "レンズとその設計原則のわかりやすい概要。"},
  {"category": "責任ある AI", "title": "Amazon Bedrock Guardrails", "url": "https://aws.amazon.com/bedrock/guardrails/", "why": "コンテンツフィルター、拒否トピック、PII のマスキング、コンテキストグラウンディング、Automated Reasoning チェック。"},
  {"category": "フレームワーク", "title": "AWS クラウド導入フレームワーク（AWS CAF）", "url": "https://aws.amazon.com/cloud-adoption-framework/", "why": "6 つのパースペクティブ、4 つの変革ドメイン、Envision-Align-Launch-Scale の各フェーズ。"},
  {"category": "フレームワーク", "title": "AWS クラウド導入フレームワークの概要（ホワイトペーパー）", "url": "https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/welcome.html", "why": "CAF のホワイトペーパー：パースペクティブ別にまとめた基盤となる能力。"},
  {"category": "フレームワーク", "title": "AI、機械学習、生成 AI のための AWS CAF（CAF-AI）", "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-caf-for-ai/aws-caf-for-ai.html", "why": "CAF を AI に拡張したもの：AI ジャーニーの段階、バリューチェーン、AI 固有の基盤となる能力。"},
  {"category": "フレームワーク", "title": "AWS 責任共有モデル", "url": "https://aws.amazon.com/compliance/shared-responsibility-model/", "why": "クラウド「の」セキュリティ（AWS）とクラウド「における」セキュリティ（顧客） - AI のデータとモデルへの適用。"},
  {"category": "AWS のサービス", "title": "Amazon Bedrock", "url": "https://aws.amazon.com/bedrock/", "why": "多数の基盤モデルへのマネージドなアクセス。試験のシナリオでは標準の GenAI プラットフォームです。"},
  {"category": "AWS のサービス", "title": "Amazon Bedrock の料金", "url": "https://aws.amazon.com/bedrock/pricing/", "why": "オンデマンドのトークン、バッチ、Provisioned Throughput、カスタマイズ、Knowledge Bases、Guardrails の料金。"},
  {"category": "AWS のサービス", "title": "Amazon Bedrock Knowledge Bases", "url": "https://aws.amazon.com/bedrock/knowledge-bases/", "why": "社内データを対象としたマネージドな検索拡張生成（RAG）。"},
  {"category": "AWS のサービス", "title": "Amazon Bedrock AgentCore", "url": "https://aws.amazon.com/bedrock/agentcore/", "why": "本番環境の AI エージェントのためのプラットフォーム。新規顧客向けの Bedrock Agents の後継です。"},
  {"category": "AWS のサービス", "title": "Amazon Bedrock でアプリケーションとエージェントをカスタマイズ", "url": "https://aws.amazon.com/bedrock/customize/", "why": "ファインチューニング、強化ファインチューニング、蒸留、RAG の選択肢の比較。"},
  {"category": "AWS のサービス", "title": "Amazon Bedrock - モデルのカスタマイズ（ユーザーガイド）", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/custom-models.html", "why": "ファインチューニング、継続事前学習、蒸留の公式な定義。"},
  {"category": "AWS のサービス", "title": "Amazon SageMaker AI", "url": "https://aws.amazon.com/sagemaker/ai/", "why": "カスタム ML モデルと基盤モデルの構築、学習、デプロイ、ガバナンス。JumpStart モデルハブ、バイアス検出用の Clarify。"},
  {"category": "AWS のサービス", "title": "Amazon SageMaker AI の料金", "url": "https://aws.amazon.com/sagemaker-ai/pricing/", "why": "インスタンス時間（コンポーネントごと）の料金、サーバーレス推論、SageMaker Savings Plans、無料利用枠。"},
  {"category": "AWS のサービス", "title": "Amazon Quick（Quick Suite） - 仕事のための AI アシスタント", "url": "https://aws.amazon.com/quicksuite/", "why": "エージェント型 AI のワークスペース：Quick Sight BI、Quick Research、Quick Flows、Quick Automate、Quick Index。"},
  {"category": "AWS のサービス", "title": "Amazon Quick の料金", "url": "https://aws.amazon.com/quick/pricing/", "why": "シート単位（ユーザーごと）の階層に、アカウントごとのインフラ料金とエージェント時間を加えたもの - シート単位の料金設定の例。"},
  {"category": "AWS のサービス", "title": "Amazon Quick Suite の AI エージェントで働き方を再構想する（AWS News Blog、2025 年 10 月）", "url": "https://aws.amazon.com/blogs/aws/reimagine-the-way-you-work-with-ai-agents-in-amazon-quick-suite/", "why": "QuickSight が Quick Suite 内の Quick Sight になったことを説明する発表記事。"},
  {"category": "料金とコスト", "title": "AWS Pricing Calculator", "url": "https://aws.amazon.com/aws-cost-management/aws-pricing-calculator/", "why": "ビジネスケースのための将来のコストを無料で見積もるツール。割引やコミットメントもモデル化できます。"},
  {"category": "料金とコスト", "title": "AWS Pricing Calculator（ツール）", "url": "https://calculator.aws/", "why": "公開されている見積もりツール本体 - AWS アカウントは不要です。"},
  {"category": "料金とコスト", "title": "AWS Cost Explorer", "url": "https://aws.amazon.com/aws-cost-management/aws-cost-explorer/", "why": "過去の実績を見るツール：実際の支出を可視化して予測し、AI の ROI を追跡します。"},
  {"category": "料金とコスト", "title": "Savings Plans", "url": "https://aws.amazon.com/savingsplans/", "why": "安定したコンピューティング / ML の利用に対する、コミットメントに基づく割引（最大 72%）。"},
  {"category": "料金とコスト", "title": "AWS Marketplace", "url": "https://aws.amazon.com/marketplace", "why": "購入または提携：プライベートオファーと AWS の一括請求で利用できる、サードパーティの AI モデル、エージェント、SaaS。"},
  {"category": "標準と規制", "title": "ISO/IEC 42001:2023 - AI マネジメントシステム", "url": "https://www.iso.org/standard/42001", "why": "初の認証可能な AI マネジメントシステム規格（ガバナンス、リスク、人間による監督、改善）。"},
  {"category": "標準と規制", "title": "ISO/IEC 23053:2022 - ML を使用する AI システムのフレームワーク", "url": "https://www.iso.org/standard/74438.html", "why": "ML ベースの AI システムを説明するための共通の用語と概念フレームワーク。"},
  {"category": "標準と規制", "title": "NIST AI Risk Management Framework", "url": "https://www.nist.gov/itl/ai-risk-management-framework", "why": "米国の任意のフレームワーク（Govern、Map、Measure、Manage）と、生成 AI プロファイル（NIST AI 600-1）。"},
  {"category": "標準と規制", "title": "EU AI 法 - 欧州委員会", "url": "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai", "why": "4 つのリスク区分と適用スケジュールの公式な説明。"},
  {"category": "標準と規制", "title": "OECD AI 原則", "url": "https://oecd.ai/en/ai-principles", "why": "多くの国のフレームワークが参考にしている、価値観に基づく 5 つの原則（2019 年策定、2024 年更新）。"}
];

window.AIB_DATA.services = [
  {
    "name": "Amazon Bedrock",
    "what": "Amazon と主要な AI 企業の多数の基盤モデル（FM）に 1 つの API でアクセスできるフルマネージドサービスで、生成 AI アプリケーションやエージェントを構築するためのツールも備えています。AWS は、顧客のデータが基盤となるモデルの学習に使われることはないとしています。",
    "businessUse": "チャットアシスタント、文書の要約と Q&A、コンテンツ生成、検索、エージェント型のワークフロー - モデルをホストしたり学習させたりするチームを雇う必要はありません。",
    "pricing": "従量課金：オンデマンドは入力 / 出力トークン単位（Standard、Flex、Priority などのサービス階層）。バッチ推論は割引あり。Provisioned Throughput はモデルユニットごとの時間単位の課金で、コミットメントなし、1 か月、6 か月の期間があります（予測可能な大量のワークロード向けの予約容量）。カスタマイズ、Knowledge Bases、Guardrails には追加料金がかかります。",
    "chooseWhen": "モデルを選べて、インフラなしで GenAI の機能を素早く導入したい場合、モデルを入れ替える柔軟性が必要な場合、そしてワークロードが変動する（オンデマンド）か、安定して大きい（Provisioned Throughput）場合。",
    "examAngle": "「マネージドプラットフォームを購入する」場合の標準的な正解です。利用パターンに料金階層を合わせる問題（試験導入や急増する需要にはオンデマンド、緊急でない大量処理にはバッチ、予測可能な高スループットには Provisioned Throughput）や、Guardrails と Knowledge Bases を技術的な機能としてではなく、リスク / 精度の管理策として問う問題が出題されると考えてください。",
    "sources": [
      {"title": "Amazon Bedrock", "url": "https://aws.amazon.com/bedrock/"},
      {"title": "Amazon Bedrock の料金", "url": "https://aws.amazon.com/bedrock/pricing/"}
    ]
  },
  {
    "name": "Amazon Bedrock Guardrails",
    "what": "プロンプトとモデルの応答に適用する設定可能な安全策：コンテンツフィルター（有害なテキスト / 画像、プロンプト攻撃）、拒否トピック、ワードフィルター、機密情報（PII）のマスキング、コンテキストグラウンディングチェック、Automated Reasoning チェック。Bedrock でホストされるモデルだけでなく、サードパーティやセルフホストのモデルでも機能します。",
    "businessUse": "顧客向けアシスタントを本題から外れないようにし、有害な出力やブランドにそぐわない出力をブロックし、個人データをマスキングし、規制業種でのハルシネーションを減らす。",
    "pricing": "従量課金で、使用するポリシーごとに 1,000 テキストユニット（各最大 1,000 文字）単位。一部のフィルターは無料。画像は 1 枚単位。コンテキストグラウンディングと Automated Reasoning チェックには個別の料金があります。",
    "chooseWhen": "GenAI のユースケースが顧客、規制対象のコンテンツ、個人データに関わり、経営陣が安全性、正確性、プライバシーについて文書化された管理策を必要とする場合。",
    "examAngle": "Guardrails = 有害なコンテンツ、PII の漏えい、ハルシネーションのリスクに対する軽減策。Knowledge Bases（社内データへのグラウンディングによる精度）や、ヒューマンインザループのレビュー（プロセスによる管理）と区別してください。",
    "sources": [
      {"title": "Amazon Bedrock Guardrails", "url": "https://aws.amazon.com/bedrock/guardrails/"},
      {"title": "Amazon Bedrock の料金", "url": "https://aws.amazon.com/bedrock/pricing/"}
    ]
  },
  {
    "name": "Amazon Bedrock Knowledge Bases",
    "what": "基盤モデルとエージェントを企業独自のデータ（S3、SharePoint、Confluence、Google Drive など）に接続する、マネージドな検索拡張生成（RAG）の機能で、取り込み、埋め込み、保存、検索を処理します。チームは独自のベクトルストアを持ち込むこともできます。",
    "businessUse": "ポリシー、マニュアル、契約書、チケットに基づく根拠のある回答、社内ナレッジアシスタント、モデルを再学習せずにハルシネーションを減らすこと。",
    "pricing": "従量課金：インデックスのストレージは容量ごとの月額、検索の API 呼び出しは回数単位（マネージドオプションでは解析と埋め込みを含む）。セルフマネージドのオプションでは、SQL 生成と再ランキングがクエリ単位で課金されます。",
    "chooseWhen": "回答が最新の独自情報を反映して出典を示す必要があり、データの変更が頻繁すぎる（または機密性が高すぎる）ためファインチューニングしたモデルに組み込めない場合。",
    "examAngle": "Knowledge Bases による RAG は、通常、独自データに基づく精度を得るための最も低コストで速い方法です。ファインチューニングはモデルの振る舞いやスタイルを変えるためのもので、新しい事実を取り込むためのものではありません。",
    "sources": [
      {"title": "Amazon Bedrock Knowledge Bases", "url": "https://aws.amazon.com/bedrock/knowledge-bases/"},
      {"title": "Amazon Bedrock の料金", "url": "https://aws.amazon.com/bedrock/pricing/"}
    ]
  },
  {
    "name": "Amazon Bedrock AgentCore（および Bedrock Agents）",
    "what": "AgentCore は、任意のフレームワークやモデルで本番環境の AI エージェントを構築、接続、運用するための AWS のプラットフォームで、ツール呼び出しの ID / アクセス、メモリ、トレース / 評価を備えています。以前の Amazon Bedrock Agents 機能は新規顧客には提供されなくなり、AWS は代わりに AgentCore を案内しています。",
    "businessUse": "データに基づいて推論し、業務システムを呼び出すことで、予約、請求の振り分け、注文変更、調査などの複数ステップのタスクを完了するエージェント。",
    "pricing": "従量課金（AgentCore の料金ページは別。モデルの推論は Bedrock を通じて課金）。",
    "chooseWhen": "ユースケースで、AI システムが質問に答えるだけでなく複数のシステムにまたがって行動する必要があり、そのための企業レベルの管理（ID、可観測性）が必要な場合。",
    "examAngle": "用語を押さえておきましょう。エージェントはモデル、ツール、データを組み合わせて行動します。AgentCore は本番環境でエージェントを実行するためのマネージドな方法です。アーキテクチャの詳細よりも、ガバナンスの観点（ヒューマンインザループ、制御可能性）が問われると考えてください。",
    "sources": [
      {"title": "Amazon Bedrock AgentCore", "url": "https://aws.amazon.com/bedrock/agentcore/"},
      {"title": "Amazon Bedrock Agents", "url": "https://aws.amazon.com/bedrock/agents/"}
    ]
  },
  {
    "name": "Amazon Bedrock のモデルカスタマイズ",
    "what": "基盤モデルを自社のビジネスに適応させる方法：教師ありファインチューニング（ラベル付きの例）、強化ファインチューニング（出力へのフィードバック）、継続事前学習（ラベルなしの領域固有テキスト）、モデル蒸留（大きな教師モデルから、より小さく安価な生徒モデルを学習させる）、カスタムモデルのインポート。",
    "businessUse": "業界固有のトーンと用語、一貫した出力形式、大量処理タスク向けのより安価で高速なモデル。",
    "pricing": "学習は処理したトークン / 画像 / 時間で課金され、カスタムモデルには月額のストレージ料金がかかり、カスタムモデルの推論はオンデマンドのデプロイまたは Provisioned Throughput で課金されます。蒸留では教師モデルの推論と生徒モデルのファインチューニングが課金されます。",
    "chooseWhen": "プロンプトエンジニアリングと RAG を試してもなお、モデルに新しい振る舞いや領域固有のスタイルが必要で、質の高いデータと継続的なストレージ / 推論の予算がある場合。",
    "examAngle": "適応のはしご：プロンプトエンジニアリング（最も安価で速い）-> RAG / Knowledge Bases（最新の事実）-> ファインチューニング / 蒸留（振る舞いとコスト）-> ゼロからの学習（正当化されることはまれ）。要件を満たす最も手間の少ない段を選べるかが問われます。",
    "sources": [
      {"title": "Amazon Bedrock でアプリケーションとエージェントをカスタマイズ", "url": "https://aws.amazon.com/bedrock/customize/"},
      {"title": "モデルをカスタマイズする - Amazon Bedrock ユーザーガイド", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/custom-models.html"},
      {"title": "蒸留でモデルをカスタマイズする - Amazon Bedrock", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/model-distillation.html"}
    ]
  },
  {
    "name": "Amazon SageMaker AI",
    "what": "サーバーレスのワークロードから大規模な GPU クラスターまで、カスタム ML モデルと基盤モデルの構築、学習、デプロイ、ガバナンスを行うための AWS のマネージド機械学習プラットフォームです。JumpStart（1,000 以上の最適化済みモデル）と Clarify（バイアス検出と説明可能性）を含みます。",
    "businessUse": "モデル自体が差別化要因となる独自の予測モデル（解約、需要、不正、価格設定）、または規制により学習データとモデルの振る舞いを完全に管理する必要がある場合。",
    "pricing": "インスタンスベース：各コンポーネント（ノートブック、学習、ホスティング）のインスタンス時間単位で支払い、サーバーレス推論はリクエスト単位 / ミリ秒単位。SageMaker Savings Plans で安定した利用が割引になります。2 か月間の無料利用枠があります。",
    "chooseWhen": "既製のモデルや Bedrock のモデルでは要件を満たせず、データサイエンスの人材とラベル付きデータがあり、ビジネス価値が構築コストと MLOps の負担に見合う場合。",
    "examAngle": "Bedrock の「マネージドな GenAI を購入する」に対する「開発する / カスタム ML」の選択肢です。マネージド（構築済みモデル、JumpStart）とカスタムを区別し、Clarify はバイアスと説明可能性のための責任ある AI のツールであることを押さえておきましょう。",
    "sources": [
      {"title": "Amazon SageMaker AI", "url": "https://aws.amazon.com/sagemaker/ai/"},
      {"title": "Amazon SageMaker AI の料金", "url": "https://aws.amazon.com/sagemaker-ai/pricing/"}
    ]
  },
  {
    "name": "Amazon Quick（Amazon Quick Suite）",
    "what": "業務ユーザー向けのエージェント型 AI のワークスペースで、仕事の質問に答え、インサイトを行動に変えます。Quick Sight（名称変更された Amazon QuickSight BI サービス）、Quick Research、Quick Flows（自然言語によるタスクの自動化）、Quick Automate（人間のレビューを伴う部門横断の複数ステップのプロセス）、Quick Index（社内データを対象としたナレッジリポジトリ）をまとめて提供します。2025 年 10 月に提供開始され、既存の QuickSight の顧客はアップグレードされました。",
    "businessUse": "セルフサービスのダッシュボードと自然言語による BI、出典付きの調査レポート、定型ワークフローの自動化、Slack や Salesforce などのツールと連携した単一の AI アシスタント。",
    "pricing": "シート単位（ユーザーごとの月額）：個人向けの Free / Plus / Max 階層と、組織向けの Professional（約 20 USD）および Enterprise（約 40 USD）階層があり、組織向けの 2 つにはアカウントごとの月額インフラ料金が加わります。エージェント時間は含まれており、Enterprise では超過分が課金されます。ストレージ / インデックスには従量制のアドオンがあります。",
    "chooseWhen": "業務チームが開発なしで BI と AI アシスタントをすぐに必要としており、支出をトークン単位ではなくユーザー単位で予測可能にしたい場合。",
    "examAngle": "シート単位の料金設定と「AI を活用したビジネスアシスタント」の、出題範囲内の例です。ビジネスケースを作成する際に、シート単位（Quick）とトークン単位（Bedrock）、インスタンス単位（SageMaker）の料金設定を比較するシナリオが出題されると考えてください。",
    "sources": [
      {"title": "Amazon Quick - 仕事のための AI アシスタント", "url": "https://aws.amazon.com/quicksuite/"},
      {"title": "Amazon Quick の料金", "url": "https://aws.amazon.com/quick/pricing/"},
      {"title": "Amazon Quick Suite の AI エージェントで働き方を再構想する（AWS News Blog）", "url": "https://aws.amazon.com/blogs/aws/reimagine-the-way-you-work-with-ai-agents-in-amazon-quick-suite/"}
    ]
  },
  {
    "name": "AWS クラウド導入フレームワーク（AWS CAF）と AI 向け CAF",
    "what": "クラウドと AI の変革を計画・実行するための AWS のガイダンスです。CAF は能力を 6 つのパースペクティブ（ビジネス寄りの Business、People、Governance と、技術寄りの Platform、Security、Operations）にまとめ、4 つの変革ドメイン（Technology、Process、Organization、Product）と 4 つのフェーズ（Envision、Align、Launch、Scale）にわたって整理しています。AI / ML / GenAI 向け CAF のホワイトペーパーは、これを AI 固有の能力と AI 成熟度のジャーニーで拡張しています。",
    "businessUse": "準備状況の評価、ステークホルダーの合意形成、ユースケースの優先順位付け、試験導入から全社規模までの段階的なロードマップの作成。",
    "pricing": "無料のガイダンス（ホワイトペーパー、Web ページ）。",
    "chooseWhen": "組織の準備状況を評価し、能力ギャップ（人材、プロセス、ガバナンス、プラットフォーム）を特定し、AI 変革の順序を決めるための体系的な方法が必要な場合。",
    "examAngle": "シナリオの症状をパースペクティブに対応付けましょう（例：所有者が不明確 = Governance、スキルのギャップ = People、ビジネスケースがない = Business）。試験導入から拡大へ進むためのフェーズモデルとして、Envision-Align-Launch-Scale を押さえておきましょう。",
    "sources": [
      {"title": "AWS クラウド導入フレームワーク", "url": "https://aws.amazon.com/cloud-adoption-framework/"},
      {"title": "AWS クラウド導入フレームワークの概要（ホワイトペーパー）", "url": "https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/welcome.html"},
      {"title": "AI、ML、生成 AI のための AWS CAF（ホワイトペーパー）", "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-caf-for-ai/aws-caf-for-ai.html"}
    ]
  },
  {
    "name": "AWS 責任共有モデル（AI ワークロード向け）",
    "what": "AWS はクラウド「の」セキュリティ（施設、ハードウェア、マネージドサービスのインフラ）に責任を持ち、顧客はクラウド「における」セキュリティ（自社のデータ、アクセス制御、設定、AI の出力の使い方）に責任を持ちます。マネージドの度合いが高いサービスほど責任の分担は AWS 側に移りますが、データガバナンスと責任ある利用は常に顧客側に残ります。",
    "businessUse": "法務、コンプライアンス、調達部門と説明責任を明確にすること。「モデルがデータを漏えいしたり、偏った出力を生成したりした場合、誰が責任を負うのか」に答えること。",
    "pricing": "無料の概念 / ドキュメント。",
    "chooseWhen": "AWS で AI を運用することに関する、ガバナンス、コンプライアンス、リスクのあらゆる議論。",
    "examAngle": "ひっかけ：学習データの品質、プロンプトの内容、アクセス権限、出力のレビューを AWS の責任だと思い込むこと。これらは、Bedrock のようなフルマネージドサービスであっても顧客の責任です。",
    "sources": [
      {"title": "責任共有モデル - AWS", "url": "https://aws.amazon.com/compliance/shared-responsibility-model/"}
    ]
  },
  {
    "name": "AWS Pricing Calculator",
    "what": "新規または変更する AWS ワークロードのコストを、割引や購入コミットメントの効果も含めて、確定する前に見積もる無料ツールです。calculator.aws で一般公開されているほか、Billing and Cost Management コンソール内でも利用できます（コンソールでは過去の利用状況をインポートできます）。",
    "businessUse": "AI のビジネスケースや TCO 比較のコスト面を作成すること。試験導入時と拡大後の利用をモデル化すること。",
    "pricing": "無料。",
    "chooseWhen": "まだ発生していない支出を計画または予測する場合。",
    "examAngle": "Pricing Calculator = 将来の見積もり（計画）。Cost Explorer = 過去の実績（追跡）。この区別が問題の決め手になることがよくあります。",
    "sources": [
      {"title": "AWS Pricing Calculator - AWS", "url": "https://aws.amazon.com/aws-cost-management/aws-pricing-calculator/"},
      {"title": "AWS Pricing Calculator（ツール）", "url": "https://calculator.aws/"}
    ]
  },
  {
    "name": "AWS Cost Explorer",
    "what": "実際の AWS のコストと利用状況を時系列で可視化、把握、管理するためのコンソールツールで、フィルタリング、グループ化、予測、Amazon Q Developer による自然言語での質問、API を備えています。",
    "businessUse": "予算に対する AI の支出の追跡、（タグによる）チームやユースケースへのコストの配分、立ち上げ後の ROI の証明、推論コストの急増の発見。",
    "pricing": "コンソールの利用は含まれています。API によるプログラムからのアクセスは別途課金されます（Cost Explorer の料金ページを参照）。",
    "chooseWhen": "すでに支出した金額を測定して説明する必要がある場合、または実際の利用傾向から予測する場合。",
    "examAngle": "ドメイン 2 の指標における「ビジネス価値の測定 / コストの監視」のツールです。タグ付けやベースラインと組み合わせて使います。立ち上げ前の見積もり用ではありません。",
    "sources": [
      {"title": "AWS Cost Explorer", "url": "https://aws.amazon.com/aws-cost-management/aws-cost-explorer/"}
    ]
  },
  {
    "name": "AWS Marketplace",
    "what": "顧客がサードパーティのソフトウェア、データ、AI 製品（AI エージェントとツール、生成 AI モデル、ML ソリューションを含む）を見つけ、試し、購入し、デプロイできるデジタルカタログです。個別価格のためのプライベートオファーがあり、AWS アカウントを通じて請求されます。",
    "businessUse": "開発・購入・提携の判断における「購入」または「提携」の選択肢の迅速化、調達の簡素化、確約済みの AWS 支出をサードパーティのソリューションに充てること。",
    "pricing": "製品によって異なります（無料トライアル、サブスクリプション、従量課金、プライベートオファー）。料金は AWS の請求書に記載されます。",
    "chooseWhen": "機能が差別化要因ではない場合、ベンダーがすでに解決している場合、カスタマイズより価値実現までの時間が重要な場合、または調達部門が請求の一本化と標準化された条件を求める場合。",
    "examAngle": "「開発・購入・提携の判断を評価するため」として、明示的に出題範囲に含まれています。シナリオがスピード、中核でない機能、人材の不足を強調している場合、通常は独自開発より Marketplace（購入 / 提携）が適しています。",
    "sources": [
      {"title": "AWS Marketplace：ホームページ", "url": "https://aws.amazon.com/marketplace"}
    ]
  },
  {
    "name": "Savings Plans（とコミットメント型の料金）",
    "what": "1 年または 3 年の期間で一定の時間あたり支出を確約する代わりに、コンピューティングと ML の請求額を（オンデマンドと比べて最大 72%）引き下げる柔軟な料金モデルです。割引は自動的に適用されます。SageMaker には独自の Savings Plans があり、Bedrock でこれに相当するコミットメントの選択肢は Provisioned Throughput（1 か月または 6 か月のモデルユニット）です。",
    "businessUse": "AI ワークロードが実証され予測可能になった後に継続的なコストを削減し、拡大のための ROI の根拠を強化すること。",
    "pricing": "従量課金に上乗せされる、コミットメントに基づく割引。",
    "chooseWhen": "利用が安定し、よく把握されている場合（試験導入後）。需要が不確かな実験中はコミットメントを避けます。",
    "examAngle": "順序が重要です。試験導入はオンデマンドで行い、利用が安定してからコミットメント（Savings Plans / Provisioned Throughput）を行います。早すぎるコミットメントは典型的なひっかけの選択肢です。",
    "sources": [
      {"title": "Savings Plans - AWS", "url": "https://aws.amazon.com/savingsplans/"},
      {"title": "Amazon SageMaker AI の料金（SageMaker Savings Plans）", "url": "https://aws.amazon.com/sagemaker-ai/pricing/"},
      {"title": "Amazon Bedrock の料金（Provisioned Throughput）", "url": "https://aws.amazon.com/bedrock/pricing/"}
    ]
  }
];

window.AIB_DATA.glossary = [
  {"term": "人工知能（AI）", "def": "言語の理解、画像の認識、予測など、通常は人間の知能を必要とするタスクを実行するソフトウェア。", "domain": 1},
  {"term": "機械学習（ML）", "def": "人が書いたルールに従うのではなく、システムがデータからパターンを学習する AI の一分野。", "domain": 1},
  {"term": "深層学習", "def": "多層のニューラルネットワークを使う機械学習。現代の画像、音声、言語のモデルを支える技術です。", "domain": 1},
  {"term": "生成 AI（GenAI）", "def": "分類や予測だけでなく、テキスト、画像、コード、音声などの新しいコンテンツを生成する AI。", "domain": 1},
  {"term": "基盤モデル（FM）", "def": "幅広いデータで事前学習された非常に大規模なモデルで、1 つのタスク専用に作るのではなく、多くのタスクに適応させることができます。", "domain": 1},
  {"term": "大規模言語モデル（LLM）", "def": "テキストで学習し、人間の言語を理解・生成する基盤モデル。", "domain": 1},
  {"term": "学習", "def": "データを見せてパターンを学ばせることでモデルを教えるプロセス。コストが高く、実施頻度は低いです。", "domain": 1},
  {"term": "推論", "def": "学習済みモデルを使って、新しい入力に対する回答や予測を生成すること。AI の継続的な利用ごとのコストです。", "domain": 1},
  {"term": "トークン", "def": "言語モデルが読み込み、生成するテキストの単位（おおよそ 1 単語または単語の一部）。多くの GenAI サービスはトークン単位で課金します。", "domain": 1},
  {"term": "コンテキストウィンドウ", "def": "プロンプトとその応答を含め、モデルが一度に考慮できるテキストの最大量（トークン数）。", "domain": 1},
  {"term": "プロンプトエンジニアリング", "def": "モデル自体を変更せずに、より良い出力が得られるよう、指示、例、コンテキストを工夫すること。", "domain": 1},
  {"term": "検索拡張生成（RAG）", "def": "質問時に関連する社内文書を取得してモデルに渡し、最新の独自の事実に基づいた回答にすること。", "domain": 1},
  {"term": "ファインチューニング", "def": "既存のモデルを自社の例でさらに学習させ、振る舞い、スタイル、領域知識を変えること。", "domain": 1},
  {"term": "モデル蒸留", "def": "より小さく安価なモデルに大きなモデルを模倣するよう学習させ、低いコストとレイテンシーで品質の大部分を維持すること。", "domain": 1},
  {"term": "ハルシネーション", "def": "生成モデルが自信ありげに出力する、誤った、または作り話の内容。", "domain": 1},
  {"term": "埋め込み（エンベディング）", "def": "意味を捉えたテキストや画像の数値表現。セマンティック検索や RAG を可能にします。", "domain": 1},
  {"term": "エージェント", "def": "単に回答するだけでなく、ツール、API、データソースを呼び出しながら計画を立てて行動し、複数ステップの目標を達成する AI システム。", "domain": 1},
  {"term": "オーケストレーション", "def": "複数のモデル、ツール、データソース、ステップを調整し、1 つのエンドツーエンドのワークフローにまとめること。", "domain": 1},
  {"term": "構造化データ", "def": "行と列で整理された（データベース、スプレッドシート）、クエリしやすいデータ。", "domain": 1},
  {"term": "非構造化データ", "def": "文書、メール、画像、音声など、決まった形式を持たないデータ。GenAI が特に得意とするデータです。", "domain": 1},
  {"term": "自然言語処理（NLP）", "def": "感情分析や文書からの情報抽出など、人間の言語を理解・生成するための AI の技術。", "domain": 1},
  {"term": "コンピュータビジョン", "def": "欠陥検出や文書のスキャンなど、画像や動画を解釈する AI。", "domain": 1},
  {"term": "教師あり学習と教師なし学習", "def": "教師あり学習はラベル付きの例から学習し、教師なし学習はラベルのないデータからパターンを見つけます。", "domain": 1},
  {"term": "マルチモーダル", "def": "テキストと画像など、複数の種類のデータを扱えるモデル。", "domain": 1},
  {"term": "ガードレール", "def": "AI システムの安全でない入出力、本題から外れた入出力、機密性の高い入出力をフィルタリングまたはブロックする、設定可能な管理策。", "domain": 3},
  {"term": "モデルドリフト", "def": "モデルの学習後に現実世界が変化したことによる、時間の経過に伴うモデル性能の低下。", "domain": 3},
  {"term": "データドリフト", "def": "学習データと比べた、入ってくるデータの統計的な性質の変化。モデルドリフトの主な原因です。", "domain": 3},
  {"term": "バイアスドリフト", "def": "モデルがさまざまなグループをどれだけ公平に扱うかが時間とともに変化すること。一度きりの確認ではなく、継続的な監視が必要です。", "domain": 3},
  {"term": "シャドー AI", "def": "従業員が IT やガバナンスの監督の外で未承認の AI ツールを使うこと。データ漏えいやコンプライアンスのリスクを生みます。", "domain": 3},
  {"term": "説明可能性", "def": "AI システムがなぜその出力を生成したのかを理解し、説明できること。", "domain": 3},
  {"term": "公平性", "def": "AI システムがさまざまなステークホルダーのグループに与える不平等な影響を考慮し、抑えること。", "domain": 3},
  {"term": "堅牢性（Robustness）", "def": "想定どおりの入力だけでなく、想定外の入力や敵対的な入力に対しても正しい出力を生成すること。", "domain": 3},
  {"term": "正確性（Veracity）", "def": "事実として正しいシステム出力を実現すること。ハルシネーションの反対です。", "domain": 3},
  {"term": "制御可能性", "def": "AI システムの振る舞いを監視し、制御する仕組みを持つこと。", "domain": 3},
  {"term": "透明性", "def": "AI がいつ、どのように使われているかを開示し、ステークホルダーが情報に基づいて選択できるようにすること。", "domain": 3},
  {"term": "プライバシーとセキュリティ", "def": "データとモデルを適切に取得・利用し、漏えいや敵対的攻撃から保護すること。", "domain": 3},
  {"term": "安全性", "def": "有害なシステム出力をブロックし、悪用を防ぐこと。", "domain": 3},
  {"term": "ガバナンス（AI）", "def": "AI のサプライチェーン全体で、AI が責任を持って規制に沿って使われるようにするためのポリシー、役割、プロセス、管理策。", "domain": 3},
  {"term": "ヒューマンインザループ", "def": "AI の出力が反映される前に人がレビューまたは承認する設計。重大な判断に使われます。", "domain": 3},
  {"term": "リスク分類", "def": "管理策をリスクに見合ったものにするために、AI のユースケースを潜在的な危害によって分類すること（例：EU AI 法の区分）。", "domain": 3},
  {"term": "EU AI 法（EU AI Act）", "def": "システムを「許容できない」「高」「限定的 / 透明性」「最小」のリスクに分類し、それに応じた義務を定める EU の AI 法。", "domain": 3},
  {"term": "NIST AI RMF", "def": "米国国立標準技術研究所（NIST）による任意の AI リスクマネジメントフレームワーク。Govern、Map、Measure、Manage を軸に構成されています。", "domain": 3},
  {"term": "ISO/IEC 42001", "def": "AI マネジメントシステムの国際規格。認証可能な「AI をどう統制するか」のフレームワークです（2023 年）。", "domain": 3},
  {"term": "ISO/IEC 23053", "def": "機械学習を使う AI システムのための概念フレームワークと共通の用語を提供する国際規格（2022 年）。", "domain": 3},
  {"term": "OECD AI 原則", "def": "信頼できる AI のための、価値観に基づく 5 つの原則（包摂的な成長、人間中心の価値観、透明性、堅牢性と安全性、説明責任）。2019 年に採択され、2024 年に更新されました。", "domain": 3},
  {"term": "AI Service Card", "def": "AI サービスやモデルについて、想定用途、制限事項、責任ある設計上の選択、導入のガイダンスを説明する AWS のドキュメント。", "domain": 3},
  {"term": "Responsible AI Lens", "def": "10 の側面にわたって AI を責任を持って構築・運用するための、質問とベストプラクティスからなる AWS Well-Architected のレンズ。", "domain": 3},
  {"term": "責任共有モデル", "def": "AWS はクラウドのインフラを保護し、顧客はその上で動くもの（データ、アクセス、AI の出力を含む）を保護・統制します。", "domain": 3},
  {"term": "重要業績評価指標（KPI）", "def": "取り組みがビジネス目標を達成しているかを示す、測定可能な値。", "domain": 2},
  {"term": "投資利益率（ROI）", "def": "取り組みによる経済的な利益をそのコストで割ったもの。AI 投資の比較や正当化に使われます。", "domain": 2},
  {"term": "総所有コスト（TCO）", "def": "表示価格だけでなく、ライセンス、利用料、人件費、統合、保守を含む、ソリューションのライフタイム全体のコスト。", "domain": 2},
  {"term": "ベースライン", "def": "AI の効果を比較する基準となる、指標の「導入前」の測定値。", "domain": 2},
  {"term": "先行指標", "def": "売上やコスト削減など、後のビジネス成果を予測する早期の指標（定着、利用、サイクルタイム）。", "domain": 2},
  {"term": "遅行指標", "def": "売上の成長やコスト削減など、事後に価値を確認する成果の指標。", "domain": 2},
  {"term": "構築・購入・パートナー提携", "def": "能力を社内で開発するか、既製品を購入するか、パートナーと協力するかの戦略的な選択。", "domain": 2},
  {"term": "従量課金型の料金", "def": "トークン単位やリクエスト単位など、使った分だけ支払う方式で、固定のコミットメントはありません。", "domain": 2},
  {"term": "インスタンス単位の料金", "def": "SageMaker のインスタンスなどの計算資源に対して、稼働の忙しさに関係なく時間単位で支払う方式。", "domain": 2},
  {"term": "シート単位の料金", "def": "Amazon Quick のサブスクリプションのように、ユーザーごとに毎月一定額を支払う方式。", "domain": 2},
  {"term": "プロビジョンドスループット", "def": "予測可能な大量のワークロード向けに、任意の期間コミットメント付きで時間単位で購入する、Amazon Bedrock の予約済みモデル容量。", "domain": 2},
  {"term": "Savings Plans", "def": "1 年または 3 年間、一定量の利用を確約する代わりに AWS が提供する割引。", "domain": 2},
  {"term": "ビジネスケース", "def": "課題、選択肢、コスト、効果、リスク、指標を網羅した、投資の体系的な根拠。", "domain": 2},
  {"term": "競争優位", "def": "競合他社に対する持続的な優位性。AI が、他社が模倣できない独自のデータ、プロセス、顧客関係を活用するときに生まれます。", "domain": 2},
  {"term": "クラウド導入フレームワーク（CAF）", "def": "クラウドと AI の変革を計画・拡大するための、6 つのパースペクティブと 4 つのフェーズからなる AWS のフレームワーク。", "domain": 4},
  {"term": "センター・オブ・エクセレンス（CoE）", "def": "標準を定め、専門知識を共有し、事業部門全体で AI の導入を加速する中央のチーム。", "domain": 4},
  {"term": "AI 成熟度", "def": "人材、プロセス、技術、ガバナンスにわたる、組織の AI 能力の進み具合。", "domain": 4},
  {"term": "データメッシュ", "def": "共通のガバナンスのもとで、各ビジネスドメインが自らのデータをプロダクトとして所有・提供する分散型のアプローチ。", "domain": 4},
  {"term": "データサイロ", "def": "1 つのシステムやチームに閉じ込められ、他からアクセスできないデータ。AI の価値を阻むよくある要因です。", "domain": 4},
  {"term": "データ品質", "def": "データがどれだけ正確、完全、一貫しており、タイムリーであるか。品質が低いと、その上に構築されたあらゆる AI モデルが損なわれます。", "domain": 4},
  {"term": "パイロット止まり（Pilot purgatory）", "def": "価値、所有者、拡大の計画が定義されないまま、AI の試験導入が本番に進まない状態。", "domain": 4},
  {"term": "概念実証（PoC）", "def": "さらに投資する前に、アイデアが技術的・商業的に実現可能かを検証する小規模な実験。", "domain": 4},
  {"term": "MLOps", "def": "本番環境で機械学習モデルを確実にデプロイ、監視、更新するための実践とツール。", "domain": 4},
  {"term": "LLMOps", "def": "大規模言語モデル向けに適応させた MLOps。プロンプト管理、評価、ガードレール、コスト監視を対象とします。", "domain": 4},
  {"term": "チェンジマネジメント", "def": "人とプロセスを現在の状態から望ましい将来の状態へ移行させるための体系的なアプローチ。", "domain": 4},
  {"term": "ADKAR", "def": "認識（Awareness）、意欲（Desire）、知識（Knowledge）、能力（Ability）、定着（Reinforcement）に基づくチェンジマネジメントのモデル。", "domain": 4},
  {"term": "アップスキリングとリスキリング", "def": "既存のスタッフに AI 時代の新しいスキルを教えること（アップスキリング）、または別の役割に備えさせること（リスキリング）。", "domain": 4},
  {"term": "反復的な拡大", "def": "一斉展開ではなく、各ステップで学び、調整しながら AI ソリューションを段階的に拡大すること。", "domain": 4},
  {"term": "ステークホルダーの合意形成", "def": "AI プログラムの開始前と実施中に、経営層、ビジネスオーナー、IT 部門、リスク管理部門から共通の理解とコミットメントを得ること。", "domain": 4}
];

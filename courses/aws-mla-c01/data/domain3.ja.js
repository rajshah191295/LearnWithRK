/* Domain 3: Deployment and Orchestration of ML Workflows (22%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "ML ワークフローのデプロイとオーケストレーション",
  "weight": 22,
  "summary": "このドメインでは、トレーニング済みモデルを呼び出し元に提供し、コードから本番までの経路を自動化し続けられるかが問われます。適切な SageMaker の推論オプションを選ぶ、コンピューティングのサイズを決める、リソースをコードとして記述する、エンドポイントをスケールする、モデルを安全に再トレーニング・登録・デプロイするパイプラインを構築する、といったシナリオが出題されます。最善の答えは通常、最小限の運用作業でレイテンシーとコストの要件を満たすものです。",
  "objectives": [
    "レイテンシー、ペイロード、トラフィックの要件から、リアルタイム、サーバーレス、非同期、バッチの推論を選ぶ。",
    "トレーニングと推論のためのインスタンスタイプ、アクセラレーター、コンテナを選ぶ。",
    "CloudFormation、AWS CDK、または SageMaker Python SDK で SageMaker リソースを記述する。",
    "適切なメトリクスと上限を使って SageMaker エンドポイントの自動スケーリングを設定する。",
    "SageMaker Pipelines、Step Functions、Amazon MWAA、EventBridge で ML ワークフローをオーケストレーションする。",
    "安全なデプロイ戦略と自動ロールバックを備えたモデルの CI/CD を構築する。"
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "既存のアーキテクチャと要件に基づいてデプロイインフラストラクチャを選択する",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Choose the SageMaker inference option that fits latency, payload size, traffic pattern and cost.",
          "title": "推論オプションの選択",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "SageMaker には予測を提供する方法が 4 つあります。試験では、答えが**どれだけ速く**必要か、リクエストが**どれだけ大きい**か、トラフィックが**どれだけ安定している**か、という手がかりが与えられ、それをオプションに対応させます。" },
            { "type": "table", "headers": ["オプション", "最適な用途", "制限と動作"], "rows": [
              ["リアルタイムエンドポイント", "ミリ秒単位の応答が必要な安定したトラフィック", "インスタンスは常時稼働、ペイロードは最大 25 MB、インスタンス単位の自動スケーリング"],
              ["サーバーレス推論", "コールドスタートを許容できる、急増する、またはまれなトラフィック", "ゼロまでスケール、メモリ 1–6 GB、GPU なし、リクエスト処理時間に対する課金"],
              ["非同期推論", "大きなペイロード（最大 1 GB）または長い処理（最大 1 時間）", "リクエストはキューに入り、結果は Amazon S3 に書き込まれ、SNS で通知、ゼロまでスケール可能"],
              ["バッチ変換", "ライブの呼び出し元がいない状態でのデータセット全体のスコアリング", "S3 のデータに対してジョブを実行して停止、稼働させ続けるエンドポイントなし"]
            ] },
            { "type": "h", "text": "多数のモデルのホスティング" },
            { "type": "ul", "items": [
              "**マルチモデルエンドポイント（MME）：** 同じコンテナタイプを共有する多数のモデルを、必要に応じて S3 から同じインスタンスに読み込みます。めったに使われない小さなモデルが数千個ある場合（顧客ごとに 1 つなど）に適しています。",
              "**マルチコンテナエンドポイント：** 1 つのエンドポイントに最大 15 個の異なるコンテナを配置し、直接呼び出すか、シリアルな**推論パイプライン**（例：前処理の後にモデル）として呼び出します。",
              "**推論コンポーネント：** 1 つのエンドポイントに複数のモデルをデプロイし、それぞれに独自の CPU/GPU/メモリの割り当てと独自のスケーリング（コンポーネントをコピー数ゼロまでスケールすることを含む）を持たせます。",
              "**エッジ：** **SageMaker Neo** はモデルを対象のデバイスやチップ向けにコンパイルし、より小さなランタイムでより速く実行できるようにします。"
            ] },
            { "type": "callout", "kind": "tip", "title": "ペイロードサイズを読み取る", "text": "300 MB の画像や 20 分かかるジョブでは、リアルタイムとサーバーレスは除外されます。呼び出し元が後で応答を必要とするなら答えは**非同期推論**、誰も待っていないなら**バッチ変換**です。" },
            { "type": "scenario", "situation": "ある保険会社は、S3 のファイルから毎晩 200 万件の請求をスコアリングしています。個々の結果を待つ人はおらず、チームは日中に一切料金を払いたくありません。", "question": "どのオプションが適していますか。", "answer": "**バッチ変換**です。S3 から入力を読み取り、予測を S3 に書き戻し、ジョブが終わるとインスタンスは停止します。リアルタイムエンドポイントではアイドル状態のインスタンスに一日中課金されます。" },
            { "type": "scenario", "situation": "ある SaaS 企業は顧客ごとに小さな解約予測モデルを 1 つずつトレーニングしています。4,000 個のモデルがあり、ほとんどは 1 日に数回呼び出されるだけで、すべて同じ XGBoost コンテナで構築されています。", "question": "これらのモデルを安価にホストするにはどうすべきですか。", "answer": "**マルチモデルエンドポイント**です。モデルは最初に呼び出されたときに S3 から読み込まれてキャッシュされるため、4,000 個のエンドポイントではなく少数のインスタンスで 4,000 個すべてのモデルを提供できます。" }
          ],
          "keyTerms": [
            { "term": "リアルタイム推論", "def": "低レイテンシーで HTTPS リクエストに応答する常設の SageMaker エンドポイント。" },
            { "term": "サーバーレス推論", "def": "コンピューティングをゼロまでスケールし、リクエスト単位で課金するエンドポイントオプション。コールドスタートが発生し得る。" },
            { "term": "非同期推論", "def": "リクエストをキューに入れ、結果を S3 に書き込むエンドポイント。大きなペイロードや長い処理に適する。" },
            { "term": "バッチ変換", "def": "S3 のデータセット全体をスコアリングしてからシャットダウンするジョブ。" },
            { "term": "マルチモデルエンドポイント", "def": "同じコンテナから多数のモデルを提供し、必要に応じて S3 から読み込む 1 つのエンドポイント。" },
            { "term": "SageMaker Neo", "def": "トレーニング済みモデルを特定のクラウドインスタンスやエッジデバイス向けに最適化するコンパイラ。" }
          ],
          "examTips": [
            "「断続的なトラフィック、コストを最小化、コールドスタートは許容」はサーバーレス推論を示します。",
            "「最大 1 GB のペイロード」や「処理に数分かかる」は非同期推論を示します。",
            "「数千の類似モデル」はマルチモデルエンドポイントを、「1 つのエンドポイントで異なるフレームワーク」はマルチコンテナを示します。"
          ],
          "sources": [
            { "title": "推論のためのモデルのデプロイ（Amazon SageMaker AI）", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html" },
            { "title": "非同期推論", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html" },
            { "title": "マルチモデルエンドポイント", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/multi-model-endpoints.html" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Pick compute, accelerators and containers for training and inference, and know when to use SageMaker or another AWS compute service.",
          "title": "トレーニングと推論のためのコンピューティングとコンテナ",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "作業をハードウェアに合わせることは、コストと速度の判断です。**深層学習**のトレーニングや大規模モデルの推論にはアクセラレーターが必要で、**ツリーモデルや従来型の ML** は通常 CPU で安価に十分動作します。" },
            { "type": "table", "headers": ["ハードウェア", "主な用途", "インスタンスファミリーの例"], "rows": [
              ["汎用 / コンピューティング最適化 CPU", "XGBoost、線形モデル、前処理、軽い推論", "ml.m5, ml.m6i, ml.c5, ml.c6i"],
              ["NVIDIA GPU", "深層学習のトレーニングと GPU 推論", "ml.g5, ml.g6, ml.p4d, ml.p5"],
              ["AWS Trainium", "低コストな深層学習トレーニング", "ml.trn1, ml.trn2"],
              ["AWS Inferentia", "低コストで高スループットな深層学習推論", "ml.inf2"]
            ] },
            { "type": "h", "text": "コンテナ" },
            { "type": "ul", "items": [
              "**組み込みアルゴリズムと構築済みフレームワークコンテナ**（PyTorch、TensorFlow、XGBoost、scikit-learn、Hugging Face）では Dockerfile は不要で、スクリプトを持ち込むだけです（**スクリプトモード**）。",
              "追加のライブラリだけが必要な場合は**構築済みコンテナを拡張**します。",
              "ランタイムが特殊な場合は**独自コンテナの持ち込み（BYOC）**を使います。イメージを **Amazon ECR** にプッシュし、SageMaker のトレーニング/サービングの規約（ポート 8080、推論では `/invocations` と `/ping`）に従います。",
              "**SageMaker Inference Recommender** は複数のインスタンスタイプでモデルの負荷テストを行い、レイテンシー、スループット、推論あたりのコストを報告します。"
            ] },
            { "type": "h", "text": "SageMaker か、それ以外か？" },
            { "type": "table", "headers": ["選ぶもの", "タイミング"], "rows": [
              ["SageMaker エンドポイント", "少ない運用作業で、マネージドホスティング、自動スケーリング、Model Monitor、デプロイガードレールを利用できる"],
              ["Amazon EKS / ECS", "企業がすでに Kubernetes やコンテナを運用しており、アプリとモデルを 1 つのプラットフォームにまとめたい"],
              ["AWS Lambda", "イベント駆動型アプリ内の、非常に小さなモデル、少ないトラフィック、シンプルな CPU 推論"]
            ] },
            { "type": "callout", "kind": "note", "title": "Inferentia にはコンパイルが必要", "text": "Inferentia と Trainium 向けのモデルは **AWS Neuron SDK** でコンパイルします。問題文で高スループットの Transformer モデルの推論コスト削減が述べられていれば、Inferentia（ml.inf2）が有力な答えです。" },
            { "type": "scenario", "situation": "あるチームは PyTorch の画像モデルを持っていますが、エンドポイントにどのインスタンスを使うべきかわかりません。最低コストで p95 レイテンシーを 100 ms 未満にする必要があります。", "question": "最も早く決める方法は何ですか。", "answer": "**SageMaker Inference Recommender** ジョブを実行します。候補インスタンスでモデルのベンチマークを行い、レイテンシーとコストの数値を返すので、チームは目標を満たす最も安いインスタンスを選べます。" }
          ],
          "keyTerms": [
            { "term": "AWS Inferentia", "def": "低コストで高スループットな深層学習推論のために AWS が設計したチップ（ml.inf2）。" },
            { "term": "AWS Trainium", "def": "コスト効率の高い深層学習トレーニングのために AWS が設計したチップ（ml.trn1、ml.trn2）。" },
            { "term": "スクリプトモード", "def": "構築済みの SageMaker フレームワークコンテナ内で独自のトレーニングスクリプトを実行すること。" },
            { "term": "BYOC", "def": "独自コンテナの持ち込み：SageMaker のコンテナ規約に従った、Amazon ECR 内のカスタム Docker イメージ。" },
            { "term": "Inference Recommender", "def": "インスタンスタイプ全体でモデルの負荷テストを行い、1 つを推奨する SageMaker の機能。" }
          ],
          "examTips": [
            "XGBoost やその他のツリーモデル：通常は CPU インスタンスがコスト効率の高い答えです。",
            "「標準フレームワークを最小の労力で使う」は、BYOC ではなくスクリプトモードの構築済みコンテナを意味します。",
            "「どのインスタンスが最低コストでレイテンシー目標を満たすか」は Inference Recommender を示します。"
          ],
          "sources": [
            { "title": "Amazon SageMaker Inference Recommender", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/inference-recommender.html" },
            { "title": "モデルのトレーニングとデプロイのための Docker コンテナ", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/docker-containers.html" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "既存のアーキテクチャと要件に基づいてインフラストラクチャを作成し、スクリプト化する",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Define SageMaker models, endpoint configurations and endpoints as code with CloudFormation, the AWS CDK or the SageMaker Python SDK.",
          "title": "ML のための Infrastructure as Code",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "SageMaker エンドポイントは 3 つのリソースから構成され、IaC テンプレートはそれらを順番に作成します：**Model**（コンテナイメージ + S3 のモデルアーティファクト + 実行ロール）、**EndpointConfig**（本番バリアント：インスタンスタイプ、数、重み）、そして **Endpoint** 自体です。" },
            { "type": "table", "headers": ["ツール", "強み", "主な用途"], "rows": [
              ["AWS CloudFormation", "宣言型の YAML/JSON、スタック、変更セット、ドリフト検出", "プラットフォームチームがレビューする、再現可能な環境"],
              ["AWS CDK", "CloudFormation を生成する本物のプログラミング言語", "ループ、クラス、再利用可能なコンストラクトを使いたい開発者"],
              ["SageMaker Python SDK", "ノートブックやパイプラインでの `estimator.fit()`、`model.deploy()`", "データサイエンティストやパイプラインのステップ向け。長期間存続するインフラにはあまり向かない"]
            ] },
            { "type": "ul", "items": [
              "Model に `VpcConfig`（サブネットとセキュリティグループ）を指定してエンドポイントを **VPC** に配置し、プライベートなリソースにアクセスできるようにします。",
              "エンドポイントを変更するには、**新しい EndpointConfig** を作成し、エンドポイントがそれを指すよう更新します。SageMaker はダウンタイムなしで切り替えます。",
              "**パラメータ**（インスタンスタイプ、モデルデータの URL）により、1 つのテンプレートで開発・テスト・本番のアカウントに対応できます。",
              "トレーニングジョブと処理ジョブは**オンデマンド**で、開始・実行・停止します。エンドポイントとノートブックは**長時間稼働**で課金が続くため、開発用スタックでは削除します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "インフラの変更はテンプレート経由で行う", "text": "誰かがエンドポイントを手動で変更すると、CloudFormation の**ドリフト検出**でそれがわかります。試験では、コンソールでの手動編集よりもテンプレートを修正して再デプロイすることが好まれます。" },
            { "type": "scenario", "situation": "あるチームは、開発・ステージング・本番の各アカウントに同一の推論スタックを作成する必要があり、異なるのはインスタンスタイプと数だけです。", "question": "最小の労力でそれらを同一に保つ方法は何ですか。", "answer": "インスタンスタイプと数をパラメータにした 1 つの **CloudFormation（または CDK）テンプレート**を、パイプラインや **StackSets** などを通じて各アカウントにデプロイします。コンソールでの手動設定ではアカウント間で差異が生じます。" }
          ],
          "keyTerms": [
            { "term": "エンドポイント設定", "def": "エンドポイントの本番バリアント（モデル、インスタンスタイプ、数、重み）を列挙する SageMaker リソース。" },
            { "term": "本番バリアント", "def": "エンドポイントの背後にある、モデルとインスタンスの 1 つの組み合わせ。複数のバリアントでトラフィックを分割できる。" },
            { "term": "AWS CDK", "def": "クラウドインフラストラクチャをコード（Python、TypeScript など）で定義し、CloudFormation を生成するフレームワーク。" },
            { "term": "ドリフト検出", "def": "スタック外で変更されたリソースを見つける CloudFormation の機能。" }
          ],
          "examTips": [
            "Model → EndpointConfig → Endpoint が、どの IaC の解答でも作成順序です。",
            "エンドポイントの更新 = 新しい EndpointConfig + UpdateEndpoint であり、古い設定の編集ではありません。",
            "「多数のアカウントやリージョンに同じスタック」は CloudFormation StackSets を示します。"
          ],
          "sources": [
            { "title": "AWS::SageMaker::Endpoint（CloudFormation リファレンス）", "url": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-resource-sagemaker-endpoint.html" },
            { "title": "AWS CDK とは", "url": "https://docs.aws.amazon.com/cdk/v2/guide/home.html" }
          ]
        },
        {
          "id": "3.2.2",
          "skill": "Configure auto scaling for SageMaker endpoints with a suitable metric, capacity limits and cooldowns.",
          "title": "エンドポイントの自動スケーリング",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "SageMaker エンドポイントは **Application Auto Scaling** でスケールします。バリアントを**最小・最大インスタンス数**を持つスケーラブルターゲットとして登録し、ポリシーをアタッチします。" },
            { "type": "table", "headers": ["方策", "仕組み", "使う場面"], "rows": [
              ["ターゲット追跡", "メトリクスをターゲット付近に保つ（例：`SageMakerVariantInvocationsPerInstance` = 500）", "ほとんどのケース。推奨されるデフォルト"],
              ["ステップスケーリング", "CloudWatch アラームがしきい値を超えたときに、決められた量を追加または削除する", "小さな急増と大きな急増で異なる反応が必要な場合"],
              ["スケジュールに基づくスケーリング", "決められた時刻に容量を変更する", "トラフィックが予測可能（営業時間、夜間のキャンペーン）"]
            ] },
            { "type": "ul", "items": [
              "適切なターゲットは**負荷テスト**で見つけます。レイテンシーが SLA を破る前に 1 インスタンスが処理できるインスタンスあたりの呼び出し数から、安全マージンを差し引いた値です。",
              "**スケールアウトのクールダウン**は短く（素早く反応）、**スケールインのクールダウン**は長く（フラッピングを防止）します。",
              "GPU モデルは、呼び出し数よりも **GPU 使用率**やカスタムメトリクスの方がうまくスケールする場合があります。",
              "リアルタイムバリアントは少なくとも 1 インスタンスを維持します。**非同期エンドポイント**と**推論コンポーネント**は**ゼロ**までスケールでき、サーバーレスエンドポイントは設計上ゼロまでスケールします。"
            ] },
            { "type": "callout", "kind": "warning", "title": "新しいインスタンスには数分かかる", "text": "インスタンスの起動とモデルの読み込みは一瞬では終わりません。9:00 の既知の急増に対しては、その前に**スケジュールに基づくスケーリング**を追加します。ターゲット追跡だけでは、レイテンシーがすでに上昇した後に反応します。" },
            { "type": "scenario", "situation": "あるエンドポイントのレイテンシーは、平日 09:00 にスタッフがログインすると毎回急上昇し、10 分後にターゲット追跡が追いつきます。", "question": "エンジニアは何を追加すべきですか。", "answer": "09:00 の少し前に最小容量を引き上げ、夕方に引き下げる**スケジュールに基づくスケーリング**アクションを追加し、予期しない変化にはターゲット追跡を残します。" }
          ],
          "keyTerms": [
            { "term": "Application Auto Scaling", "def": "SageMaker バリアントやその他の EC2 以外のリソースをスケールする AWS サービス。" },
            { "term": "SageMakerVariantInvocationsPerInstance", "def": "事前定義メトリクス：バリアントのインスタンスあたりの 1 分間の平均リクエスト数。" },
            { "term": "ターゲット追跡", "def": "メトリクスをターゲット値に保つよう容量を調整するスケーリングポリシー。" },
            { "term": "クールダウン", "def": "スケーリングアクティビティの後、次のアクティビティが始まるまでの待機時間。" }
          ],
          "examTips": [
            "エンドポイントのスケーリングのデフォルトの答え：インスタンスあたりの呼び出し数に対するターゲット追跡。",
            "予測可能な毎日のピーク：スケジュールに基づくスケーリング。",
            "大きなペイロードで「アイドル時にゼロまでスケール」：最小容量 0 の非同期推論。"
          ],
          "sources": [
            { "title": "Amazon SageMaker AI モデルの自動スケーリング", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling.html" },
            { "title": "Application Auto Scaling のターゲット追跡スケーリングポリシー", "url": "https://docs.aws.amazon.com/autoscaling/application/userguide/application-auto-scaling-target-tracking.html" }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "自動化されたオーケストレーションツールを使って継続的インテグレーションと継続的デリバリー（CI/CD）パイプラインを構築する",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Orchestrate ML workflows with SageMaker Pipelines, AWS Step Functions, Amazon MWAA and EventBridge triggers.",
          "title": "ML ワークフローのオーケストレーション",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "ML ワークフローは、データ処理 → トレーニング → 評価 → 登録 → デプロイという連鎖です。**SageMaker Pipelines** はそのための専用オーケストレーターで、ワークフローが ML より広い場合は他のツールが適しています。" },
            { "type": "table", "headers": ["ツール", "選択する場面"], "rows": [
              ["SageMaker Pipelines", "ステップの大半が SageMaker ジョブで、サーバーなしでリネージ、キャッシュ、Model Registry との統合を使いたい"],
              ["AWS Step Functions", "ワークフローが多くの AWS サービス（Lambda、Glue、SageMaker、承認）を視覚的なステートマシンとして組み合わせる"],
              ["Amazon MWAA", "データチームがすでに Apache Airflow の DAG を書いており、マネージドな Airflow を使いたい"],
              ["Amazon EventBridge", "何かがワークフローを開始する必要がある：スケジュール、新しい S3 オブジェクト、Model Monitor のアラーム"]
            ] },
            { "type": "h", "text": "パイプラインの構成要素" },
            { "type": "ul", "items": [
              "**ステップ：** Processing、Training、Tuning、Transform、Model/RegisterModel、**Condition**、Lambda、Callback、Fail など。",
              "**パラメータ**により、1 つの定義を異なる入力（データの場所、インスタンスタイプ、精度のしきい値）で実行できます。",
              "**Condition ステップ**は分岐します。例えば AUC ≥ 0.85 の場合にのみモデルを登録し、それ以外は Fail ステップで停止します。",
              "**ステップキャッシュ**は入力が変わっていないステップをスキップし、再実行時の時間とコストを節約します。",
              "**リネージ追跡**は、各モデルを生成したデータ、コード、パラメータを記録します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "イベント駆動の再トレーニング", "text": "よくある設計：新しいデータが S3 に届く → **EventBridge** ルール → **SageMaker パイプライン**を開始 → モデルが *PendingManualApproval* として登録される。" },
            { "type": "scenario", "situation": "あるチームは毎週再トレーニングしています。ほとんどの週で前処理の入力は変わらないのに、40 分かかる処理ステップが毎回再実行されます。", "question": "最小限の変更で実行時間を短縮するものは何ですか。", "answer": "処理ステップの**ステップキャッシュ**を有効にします。入力とパラメータが以前の成功した実行と一致する場合、Pipelines は以前の出力を再利用します。" }
          ],
          "keyTerms": [
            { "term": "SageMaker Pipelines", "def": "SageMaker のステップの DAG として定義された ML ワークフロー向けのサーバーレスなオーケストレーター。" },
            { "term": "Condition ステップ", "def": "評価メトリクスなどの値に基づいて分岐するパイプラインステップ。" },
            { "term": "ステップキャッシュ", "def": "入力が変わっていない場合に、以前のステップの結果を再利用すること。" },
            { "term": "Amazon MWAA", "def": "Amazon Managed Workflows for Apache Airflow（Apache Airflow のマネージドサービス）。" },
            { "term": "Amazon EventBridge", "def": "イベントやスケジュールからターゲットをトリガーする、サーバーレスのイベントバス兼スケジューラー。" }
          ],
          "examTips": [
            "「精度がしきい値を上回る場合にのみモデルを登録」= Condition ステップ。",
            "「既存の Airflow DAG」= Amazon MWAA、「SageMaker のステップで運用オーバーヘッドを最小に」= SageMaker Pipelines。",
            "スケジュールや S3 イベントでのトリガー = EventBridge。"
          ],
          "sources": [
            { "title": "パイプライン（Amazon SageMaker AI）", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/pipelines.html" },
            { "title": "Amazon Managed Workflows for Apache Airflow とは", "url": "https://docs.aws.amazon.com/mwaa/latest/userguide/what-is-mwaa.html" }
          ]
        },
        {
          "id": "3.3.2",
          "skill": "Build CI/CD for ML with CodePipeline and CodeBuild, and release models with blue/green, canary or linear traffic shifting and automatic rollback.",
          "title": "ML の CI/CD とデプロイ戦略",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "MLOps の CI/CD には 2 つのループがあります：**コードの変更**（Git 内のトレーニングまたは推論コード）と**モデルの変更**（Model Registry で新たに承認されたモデルバージョン）です。どちらも自動テストと安全なロールアウトを経て本番に届くべきです。" },
            { "type": "ul", "items": [
              "**ソース：** **AWS CodeConnections** で接続した GitHub や GitLab などの Git リポジトリ（CodeCommit は新規顧客の受け付けを終了しています）。",
              "**AWS CodeBuild** はユニットテストを実行し、コンテナをビルドし、イメージを ECR にプッシュします。",
              "**AWS CodePipeline** はステージをつなぎます：ソース → ビルド → ステージングへのデプロイ → 手動承認 → 本番へのデプロイ。",
              "**SageMaker Projects** は、リポジトリ、パイプライン、Model Registry との連携を作成してくれる MLOps テンプレートを提供します。",
              "Model Registry のステータスが *Approved* に変わったときの **EventBridge** ルールで、デプロイパイプラインを開始できます。"
            ] },
            { "type": "h", "text": "SageMaker エンドポイントのデプロイガードレール" },
            { "type": "table", "headers": ["戦略", "トラフィックの移行", "使用する場面"], "rows": [
              ["ブルー/グリーン（一括）", "ベーキング期間の後に 100% を新しいフリートへ", "シンプルで速く、ベーキング中にロールバック可能"],
              ["カナリア", "小さな割合（例：10%）、ベーキング、その後残り", "まず影響範囲を限定したい場合"],
              ["線形", "均等なステップ（例：10 分ごとに 20%）", "段階的で計測されたロールアウト"],
              ["ローリング", "インスタンスのバッチをその場で置き換える", "容量を倍にするとコストがかかる大規模なフリート"]
            ] },
            { "type": "callout", "kind": "tip", "title": "自動ロールバック", "text": "デプロイ設定に **CloudWatch アラーム**（エラー率、レイテンシー）をアタッチします。ベーキング中にアラームが発生すると、SageMaker は自動的にトラフィックを古い（ブルー）フリートに戻します。" },
            { "type": "scenario", "situation": "ある銀行は、すべてのトラフィックをリスクにさらすことなく新しい不正検知モデルをリリースし、5xx エラーが増えた場合は人手を介さずにロールバックする必要があります。", "question": "どの構成が適していますか。", "answer": "**カナリア**のトラフィック移行（例：最初に 10%）と、呼び出しエラーに対する CloudWatch アラームに連動した**自動ロールバック**を使う**デプロイガードレール**でエンドポイントを更新します。" }
          ],
          "keyTerms": [
            { "term": "AWS CodePipeline", "def": "リリースのステージをモデル化するマネージドな継続的デリバリーサービス。" },
            { "term": "AWS CodeBuild", "def": "テストを実行し、アーティファクトやコンテナイメージをビルドするマネージドなビルドサービス。" },
            { "term": "デプロイガードレール", "def": "自動ロールバック付きのブルー/グリーン（一括、カナリア、リニア）またはローリングデプロイのための SageMaker エンドポイント更新オプション。" },
            { "term": "カナリアデプロイ", "def": "残りを移行する前に、トラフィックの小さな割合を新しいバージョンに送ること。" },
            { "term": "SageMaker Projects", "def": "モデルの構築とデプロイのための CI/CD リソースをプロビジョニングする MLOps テンプレート。" }
          ],
          "examTips": [
            "「エラーが増えたら自動的にロールバック」= CloudWatch アラーム付きのデプロイガードレール。",
            "「レジストリでモデルが承認されたらデプロイ」= Model Registry のステータス変更に対する EventBridge がデプロイパイプラインを開始。",
            "カナリアとリニアの違い：カナリアは 1 回の小さなステップの後に全量、リニアは複数の均等なステップ。"
          ],
          "sources": [
            { "title": "本番環境のモデルを更新するためのデプロイガードレール", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/deployment-guardrails.html" },
            { "title": "SageMaker Projects による MLOps の自動化", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/sagemaker-projects.html" },
            { "title": "AWS CodePipeline とは", "url": "https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "ある小売業者の商品タグ付けモデルは、1 日に数百回だけ、予測できないタイミングで呼び出されます。数秒のコールドスタートは許容でき、チームはリクエストがないときは一切料金を払いたくありません。最も適したデプロイオプションはどれですか。",
      "options": ["1 つの ml.m5.large インスタンス上のリアルタイムエンドポイント", "1 時間ごとのバッチ変換ジョブ", "サーバーレス推論", "マルチコンテナエンドポイント"],
      "answer": [2],
      "explanation": "サーバーレス推論はゼロまでスケールし、リクエストの処理時間に対してのみ課金されるため、コールドスタートを許容できるまれで急増するトラフィックに適しています。リアルタイムエンドポイントはアイドル時でも少なくとも 1 インスタンスが稼働し、課金され続けます。"
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "ある医療画像アプリは、1 件 400 MB のスキャン画像を送信し、分析には約 8 分かかります。呼び出し元には結果の準備ができたときに通知できます。ML エンジニアはどのオプションを選ぶべきですか。",
      "options": ["より大きなインスタンスでのリアルタイム推論", "SNS 通知付きの非同期推論", "6 GB のメモリでのサーバーレス推論", "モデルをレイヤーに含めた AWS Lambda"],
      "answer": [1],
      "explanation": "非同期推論は最大 1 GB のペイロードと最大 1 時間の処理を受け付け、結果を S3 に書き込み、SNS で通知できます。リアルタイム推論は小さなペイロードと短いタイムアウトに制限されるため、より大きなインスタンスにしてもペイロードの制限は解決しません。"
    },
    {
      "id": "d3-q3", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "あるチームは非常に多いリクエスト量で Transformer モデルを提供しており、フレームワークを変えずに推論あたりのコストを下げたいと考えています。モデルは AWS Neuron SDK でコンパイルできます。最も適したインスタンスファミリーはどれですか。",
      "options": ["ml.p5", "ml.c6i", "ml.r6i", "ml.inf2"],
      "answer": [3],
      "explanation": "Inf2 インスタンスは、Neuron SDK でコンパイルしたモデルによる高スループット・低コストの深層学習推論のために作られた AWS Inferentia2 チップを使います。P5 インスタンスは大規模モデルのトレーニング向けの強力な GPU で、推論あたりのコストははるかに高くなります。"
    },
    {
      "id": "d3-q4", "skill": "3.1.2", "type": "single", "difficulty": "easy",
      "question": "あるデータサイエンティストが scikit-learn モデルをトレーニングしており、トレーニング環境にいくつかの追加 Python ライブラリが必要です。最も労力が少ないのはどれですか。",
      "options": ["requirements.txt を使い、構築済みの SageMaker scikit-learn コンテナをスクリプトモードで使用する", "Dockerfile を一から書いて Amazon ECR にプッシュする", "EC2 インスタンスでトレーニングし、モデルを S3 にコピーする", "トレーニングコードを AWS Lambda 関数としてパッケージ化する"],
      "answer": [0],
      "explanation": "構築済みの scikit-learn コンテナはスクリプトを実行し、requirements.txt に記載されたライブラリをインストールするため、イメージをビルドする必要はありません。一から作るカスタムコンテナでも動きますが、シナリオでは不要なビルド、セキュリティパッチ適用、規約への対応の作業が増えます。"
    },
    {
      "id": "d3-q5", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "エンジニアは、CloudFormation で定義された稼働中の SageMaker エンドポイントのインスタンスタイプを、ダウンタイムなしで変更する必要があります。正しい方法はどれですか。",
      "options": ["既存のエンドポイント設定内のインスタンスタイプを編集する", "エンドポイントを削除し、新しいインスタンスタイプで新しいエンドポイントを作成する", "新しいインスタンスタイプで新しいエンドポイント設定を定義し、エンドポイントがそれを使うよう更新する", "SageMaker Model リソースのインスタンスタイプを変更する"],
      "answer": [2],
      "explanation": "エンドポイント設定はその場で変更できないため、新しいものを作成してエンドポイントにそれを指定させます。SageMaker はダウンタイムなしでトラフィックを切り替えます。エンドポイントを削除して再作成すると停止が発生します。"
    },
    {
      "id": "d3-q6", "skill": "3.2.1", "type": "multi", "difficulty": "medium",
      "question": "CloudFormation で SageMaker のリアルタイムエンドポイントを作成する前に、どのリソースが存在している必要がありますか。（2 つ選択してください。）",
      "options": ["コンテナイメージ、モデルアーティファクト、実行ロールを指定する AWS::SageMaker::Model", "An AWS::SageMaker::NotebookInstance", "少なくとも 1 つの本番バリアントを持つ AWS::SageMaker::EndpointConfig", "リクエスト用の Amazon Kinesis データストリーム", "An AWS::SageMaker::Pipeline"],
      "answer": [0, 2],
      "explanation": "エンドポイントは、モデルと、そのモデルをインスタンスに配置するエンドポイント設定から構成されます。ノートブックとパイプラインは開発や自動化に役立ちますが、エンドポイントのホストには必要ありません。また、リクエストは Kinesis ではなく HTTPS で届きます。"
    },
    {
      "id": "d3-q7", "skill": "3.2.2", "type": "single", "difficulty": "medium",
      "question": "あるリアルタイムエンドポイントは、p95 レイテンシーが SLA を破るまでに 1 インスタンスあたり 1 分間に約 600 リクエストを処理できます。トラフィックは決まったパターンなしに一日を通して変動します。最も適切なスケーリング設定はどれですか。",
      "options": ["正午に容量を 2 倍にするスケジュールに基づくスケーリング", "ターゲットを約 450 にした SageMakerVariantInvocationsPerInstance のターゲット追跡", "CPU 使用率 95% 超でのステップスケーリング", "これまでで最も高いピークに合わせた固定サイズのフリート"],
      "answer": [1],
      "explanation": "測定した限界点より低く設定して余裕を残した、インスタンスあたりの呼び出し数に対するターゲット追跡は、予測できないトラフィックに適応します。スケジュールに基づくスケーリングは予測可能なパターンにしか適さず、ピークに合わせた固定フリートは一日の大半でコストを無駄にします。"
    },
    {
      "id": "d3-q8", "skill": "3.2.2", "type": "multi", "difficulty": "hard",
      "question": "あるチームは、何時間もリクエストがないときにはコストがかからず、かつ大きなリクエストを処理する能力を保つ推論構成を求めています。ゼロインスタンスまでスケールできる構成はどれですか。（2 つ選択してください。）",
      "options": ["最小容量 0 のリアルタイムエンドポイントのバリアント", "自動スケーリングの最小容量を 0 にした非同期推論エンドポイント", "2 インスタンス上のマルチモデルエンドポイント", "サーバーレス推論エンドポイント", "Amazon API Gateway のキャッシュの背後にあるリアルタイムエンドポイント"],
      "answer": [1, 3],
      "explanation": "非同期エンドポイントはゼロインスタンスまでスケールダウンでき、容量が戻るまでリクエストをキューに入れます。サーバーレスエンドポイントは設計上ゼロまでスケールします。従来のリアルタイムバリアントには少なくとも 1 インスタンスが必要で、その前段にキャッシュを置いてもインスタンスへの課金は止まりません。"
    },
    {
      "id": "d3-q9", "skill": "3.3.1", "type": "single", "difficulty": "easy",
      "question": "パイプラインは、新しくトレーニングしたモデルの検証 F1 スコアが 0.8 以上の場合にのみモデルを登録し、それ以外は実行を停止する必要があります。これを行う SageMaker Pipelines の機能はどれですか。",
      "options": ["評価ステップのメトリクスをチェックする Condition ステップ", "トレーニングステップのステップキャッシュ", "SQS メッセージを待つ Callback ステップ", "パイプラインの並列処理の設定"],
      "answer": [0],
      "explanation": "Condition ステップは評価の出力を読み取り、登録ステップまたは Fail ステップに分岐します。ステップキャッシュは以前の結果を再利用するだけで、品質についての判断は行いません。"
    },
    {
      "id": "d3-q10", "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "あるデータエンジニアリングチームは、すでにセルフマネージドのサーバーで数十の Apache Airflow DAG を実行しており、サーバーの保守を減らしつつ SageMaker のトレーニングを追加したいと考えています。何を使うべきですか。",
      "options": ["すべての DAG を SageMaker パイプラインとして書き直す", "AWS Step Functions Express Workflows", "SageMaker オペレーターを使用した Amazon Managed Workflows for Apache Airflow (MWAA)", "EC2 インスタンス上の cron ジョブ"],
      "answer": [2],
      "explanation": "MWAA は既存の Airflow DAG をマネージドサービスとして実行でき、Airflow の SageMaker オペレーターでトレーニングジョブを開始できます。すべてを SageMaker パイプラインとして書き直すことも可能ですが、動作している DAG を捨てることになり、このシナリオが避けたい手間が増えます。"
    },
    {
      "id": "d3-q11", "skill": "3.3.2", "type": "multi", "difficulty": "hard",
      "question": "ある企業は、SageMaker Model Registry で新たに承認されたモデルバージョンを自動的にステージングエンドポイントへデプロイしてテストし、手動承認の後に本番環境へ昇格させたいと考えています。この設計に適したコンポーネントはどれですか。(2 つ選択してください。)",
      "options": ["モデルパッケージの状態変更をトリガーにリリースパイプラインを開始する Amazon EventBridge ルール", "モデルアーティファクトをスキャンする Amazon Macie", "ステージングへのデプロイ、テスト、手動承認、本番へのデプロイの各ステージを持つ AWS CodePipeline", "1 分ごとにレジストリをポーリングする SageMaker ノートブック", "モデルを本番環境にコピーする AWS DataSync"],
      "answer": [0, 2],
      "explanation": "EventBridge はポーリングなしで承認イベントに反応し、CodePipeline は手動承認アクションを含む段階的なリリースを表現できます。ポーリングするノートブックは壊れやすく無駄が多く、Macie と DataSync はモデルをデプロイしません。"
    },
    {
      "id": "d3-q12", "skill": "3.3.2", "type": "single", "difficulty": "hard",
      "question": "あるチームが本番エンドポイントを更新する際、まずトラフィックの 10% を新しいモデルに 15 分間流し、その後残りの 90% を移し、エラー率のアラームが発火した場合は自動ロールバックしたいと考えています。一致するデプロイ設定はどれですか。",
      "options": ["15 分ごとに 10% ずつ移行する線形トラフィックシフト", "カナリアトラフィックシフトと CloudWatch アラームによる自動ロールバックを使用したブルー/グリーンデプロイ", "バッチあたり 1 インスタンスでアラームなしのローリング更新", "固定の重みを持つ 2 つの本番バリアントによる A/B テスト"],
      "answer": [1],
      "explanation": "カナリアシフトはまず小さな一部のトラフィックを送り、ベイク期間を置いてから残りを移行します。アラームが発火するとデプロイガードレールがロールバックします。線形シフトはトラフィックを 10 回の均等なステップで移すため、説明されたロールアウトとは異なります。"
    }
  ]
};

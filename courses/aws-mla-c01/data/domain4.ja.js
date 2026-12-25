/* Domain 4: ML Solution Monitoring, Maintenance, and Security (24%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "ML ソリューションのモニタリング、保守、セキュリティ",
  "weight": 24,
  "summary": "本番環境のモデルの価値は、世の中の変化に伴って変わり続けます。このドメインでは、ドリフトや品質低下を検出できるか、新しいモデルをライブトラフィックで安全にテストできるか、インフラストラクチャとそのコストを監視・調整できるか、データ、モデル、エンドポイントを保護できるかが問われます。セキュリティやコンプライアンスのルールを満たしつつ、運用上の負担が最も少ないソリューションを問う問題がよく出題されます。",
  "objectives": [
    "データ品質、モデル品質、バイアスドリフト、特徴量アトリビューションドリフトのために SageMaker Model Monitor を設定する。",
    "A/B テストとシャドウテストでライブトラフィック上のモデルを比較し、Amazon A2I で人間によるレビューを追加する。",
    "CloudWatch、CloudTrail、X-Ray、EventBridge を使用して ML インフラストラクチャを監視し、トラブルシューティングする。",
    "適切なサイズ設定、スポット、Savings Plans、タグ付け、予算によって ML のコストを削減する。",
    "SageMaker のロール、ユーザー、データに最小権限の IAM を適用する。",
    "VPC、PrivateLink、ネットワーク分離、AWS KMS で ML ワークロードを分離・暗号化する。"
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "モデル推論のモニタリング",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Detect data, model, bias and feature attribution drift with SageMaker Model Monitor, baselines and data capture.",
          "title": "ドリフトと SageMaker Model Monitor",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "モデルは過去のデータでトレーニングされています。ライブの入力、または入力と結果の関係が変化すると (**ドリフト**)、精度は気付かないうちに低下します。**SageMaker Model Monitor** はスケジュールに従ってライブトラフィックを**ベースライン**と比較し、違反を報告します。" },
            { "type": "table", "headers": ["モニターの種類", "比較する内容", "必要なもの"], "rows": [
              ["データ品質", "ライブ入力の統計とスキーマをトレーニングのベースラインと比較 (欠損値、型、分布)", "データキャプチャ + トレーニングデータから作成したベースライン"],
              ["モデル品質", "ライブの予測と実際の結果の比較 (精度、RMSE、F1…)", "データキャプチャ + 後からマージする**グラウンドトゥルースのラベル**"],
              ["バイアスドリフト", "ライブデータに対するトレーニング後のバイアスメトリクス (SageMaker Clarify を使用)", "データキャプチャ + バイアス設定"],
              ["特徴量寄与度ドリフト", "ベースラインと比較した特徴量の重要度 (SHAP 値) の変化", "データキャプチャ + Clarify の説明可能性の設定"]
            ] },
            { "type": "ol", "items": [
              "エンドポイントで**データキャプチャ**を有効にします (リクエストとレスポンスの一定割合をサンプリングして S3 に保存)。",
              "トレーニングデータセットに対して**ベースライン作成ジョブ**を実行し、統計と制約を生成します。",
              "**モニタリングスケジュール**を作成します (例: 1 時間ごと)。",
              "違反は S3 に書き込まれ、**CloudWatch メトリクス**として出力されます。アラームから EventBridge 経由で再トレーニングを開始できます。"
            ] },
            { "type": "callout", "kind": "tip", "title": "モデル品質にはラベルが必要", "text": "実際の結果が必要なのはモデル品質のモニタリングだけです。ラベルが数週間後に届く場合 (ローンの債務不履行など)、ラベルを必要としないデータ品質のモニタリングが**最も早い警告**を出します。" },
            { "type": "scenario", "situation": "競合他社の新商品発売後に需要予測モデルの誤差が増加しましたが、チームが気付いたのは 1 か月後でした。実際の売上は各予測の 1 日後に判明します。", "question": "何を設定すべきですか。", "answer": "データキャプチャを有効にし、毎日の実績を**グラウンドトゥルース**としてアップロードし、誤差メトリクスに CloudWatch アラームを設定した**モデル品質モニター**をスケジュールします。さらに**データ品質モニター**を追加すると、入力の変化をより早く検出できます。" }
          ],
          "keyTerms": [
            { "term": "データドリフト", "def": "トレーニングデータと比較した入力特徴量の分布の変化。" },
            { "term": "コンセプトドリフト", "def": "入力とターゲットの関係の変化。同じ入力でも異なる結果を意味するようになること。" },
            { "term": "データキャプチャ", "def": "リクエストとレスポンスのサンプルを S3 に保存するエンドポイントの設定。" },
            { "term": "ベースライン", "def": "トレーニングデータから計算され、ライブデータの比較対象となる統計と制約。" },
            { "term": "正解データ（グラウンドトゥルース）", "def": "実際に観測された結果。ライブのモデル品質の測定に使用される。" }
          ],
          "examTips": [
            "ラベルがない → データ品質モニター、ラベルがある → モデル品質モニター。",
            "特徴量の重要度が変化 → 特徴量アトリビューションドリフト (Clarify + Model Monitor)。",
            "モニターの結果は CloudWatch に送られます。CloudWatch アラームまたは EventBridge から再トレーニングを自動化します。"
          ],
          "sources": [
            { "title": "Amazon SageMaker Model Monitor によるデータとモデルの品質監視", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html" },
            { "title": "リアルタイムエンドポイントからデータをキャプチャする", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor-data-capture-endpoint.html" }
          ]
        },
        {
          "id": "4.1.2",
          "skill": "Compare models on live traffic with A/B and shadow tests, and add human review of low-confidence predictions with Amazon A2I.",
          "title": "本番環境でのテストと人間によるレビュー",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "オフラインのメトリクスはライブでの結果を保証しません。SageMaker では、新しいモデルを**実際のトラフィック**で試す方法が 2 つあり、重要な違いは 1 点、**新しいモデルの回答を誰が見るか**です。" },
            { "type": "table", "headers": ["手法", "決め方", "顧客は新しいモデルの結果を見るか"], "rows": [
              ["A/B テスト", "トラフィックの重み (例: 90/10) を持つ 2 つ以上の**本番バリアント**、またはリクエストごとにバリアントを指定", "はい、そのトラフィック割合の分だけ"],
              ["シャドウテスト", "**シャドウバリアント**はリクエストのコピーを受け取り、応答するのは本番バリアントのみ", "いいえ"]
            ] },
            { "type": "ul", "items": [
              "バリアントの重みは `UpdateEndpointWeightsAndCapacities` でいつでも変更でき、再デプロイは不要です。",
              "バリアントごとの CloudWatch メトリクス (レイテンシー、エラー) とビジネスメトリクスでバリアントを比較します。",
              "**Amazon Augmented AI (A2I)** は、信頼度がしきい値を下回る予測を**人間によるレビューワークフロー** (自社スタッフ、ベンダー、または Amazon Mechanical Turk) に送ります。レビュー済みのラベルは再トレーニングに活用できます。",
              "再トレーニングのトリガー: スケジュール、ドリフトのアラーム、ビジネス KPI の低下、または十分な量の新しいラベル付きデータ。"
            ] },
            { "type": "callout", "kind": "warning", "title": "シャドウ ≠ コストゼロ", "text": "シャドウバリアントは専用のインスタンスで動作し、コピーされたすべてのリクエストを処理するため、テスト期間中は両方のフリートの料金が発生します。" },
            { "type": "scenario", "situation": "請求書抽出モデルの正解率は 97% ですが、信頼度の低いフィールドでの誤りは財務チームにとって大きな損失になります。", "question": "自動化を維持しつつ、リスクの高い予測をどのように捕捉できますか。", "answer": "信頼度スコアがしきい値を下回ったときにヒューマンループを起動する **Amazon A2I** を使用します。レビュー担当者がそれらのフィールドを修正し、その修正内容が新しいトレーニングデータになります。" }
          ],
          "keyTerms": [
            { "term": "A/B テスト", "def": "ライブトラフィックをモデルバージョン間で分割し、実際の結果を比較すること。" },
            { "term": "シャドウテスト", "def": "本番リクエストのコピーを新しいモデルに送り、そのレスポンスはログに記録するが返さないこと。" },
            { "term": "Amazon A2I", "def": "Amazon Augmented AI: ML の予測に対するマネージド型の人間によるレビューワークフロー。" },
            { "term": "ヒューマンループ", "def": "予測がアクティベーション条件を満たしたときに作成される 1 件の A2I レビュータスク。" }
          ],
          "examTips": [
            "「ユーザーに影響を与えずに本番トラフィックで検証」= シャドウテスト。",
            "「ユーザーの 10% を段階的に新しいモデルへ送り、コンバージョンを比較」= バリアントの重みを使った A/B テスト。",
            "「信頼度の低い予測を人がレビュー」= Amazon A2I。"
          ],
          "sources": [
            { "title": "シャドウテスト (Amazon SageMaker AI)", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html" },
            { "title": "本番バリアントを使用して本番環境でモデルをテストする", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-ab-testing.html" },
            { "title": "Amazon Augmented AI", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html" }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "インフラストラクチャとコストのモニタリングと最適化",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Observe and troubleshoot ML infrastructure with CloudWatch metrics, logs and alarms, CloudTrail, X-Ray and EventBridge.",
          "title": "ML インフラストラクチャのオブザーバビリティ",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "エンドポイントが遅い、またはジョブが失敗したときは、それが**どこで**起きているか (モデル、コンテナ、ネットワーク、呼び出し元) を知る必要があります。SageMaker はメトリクスとログを自動的に **Amazon CloudWatch** に発行します。" },
            { "type": "table", "headers": ["シグナル", "どこで", "わかること"], "rows": [
              ["ModelLatency", "CloudWatch (AWS/SageMaker)", "モデルコンテナ内で費やされた時間"],
              ["OverheadLatency", "CloudWatch (AWS/SageMaker)", "SageMaker がコンテナの外側で追加する時間 (ルーティング、認証)"],
              ["Invocation4XXErrors / 5XXErrors", "CloudWatch", "不正なリクエストか、モデルまたはコンテナの障害か"],
              ["CPU、GPU、メモリ、ディスクの使用率", "CloudWatch (/aws/sagemaker/Endpoints)", "インスタンスのサイズが過大か過小か"],
              ["コンテナとトレーニングのログ", "CloudWatch Logs", "スタックトレース、独自の print 文"],
              ["API 呼び出し", "AWS CloudTrail", "誰がエンドポイント、モデル、ジョブを作成、更新、削除したか"]
            ] },
            { "type": "ul", "items": [
              "**CloudWatch Logs Insights** は多数のログストリームにまたがってログをすばやくクエリします。",
              "**CloudWatch アラーム**は SNS で通知したり、Auto Scaling やロールバックを実行したりします。",
              "**AWS X-Ray** は API Gateway、Lambda などのサービスをまたいでリクエストをトレースし、遅い箇所を特定します。",
              "**EventBridge** は自動化のために SageMaker の状態変更 (トレーニングジョブの失敗、エンドポイントの InService など) を受け取ります。"
            ] },
            { "type": "callout", "kind": "tip", "title": "レイテンシーを分解する", "text": "**ModelLatency** が高い場合は、モデルまたはインスタンスがボトルネックです (最適化またはスケーリング)。ModelLatency が通常どおりで **OverheadLatency** が高い場合は、大きなペイロードなどモデルの外側に原因があります。" },
            { "type": "scenario", "situation": "金曜日の夜にエンドポイントが削除されましたが、誰も名乗り出ません。", "question": "エンジニアはどこを調べるべきですか。", "answer": "`DeleteEndpoint` API 呼び出しについての **AWS CloudTrail** のイベント履歴です。ID、時刻、送信元 IP がわかります。" }
          ],
          "keyTerms": [
            { "term": "ModelLatency", "def": "モデルコンテナがリクエストに応答するまでの時間を示す CloudWatch メトリクス。" },
            { "term": "OverheadLatency", "def": "SageMaker がコンテナの外側で追加する時間を示す CloudWatch メトリクス。" },
            { "term": "AWS CloudTrail", "def": "AWS アカウントで行われた API 呼び出しの記録。監査やトラブルシューティングに使用する。" },
            { "term": "CloudWatch Logs Insights", "def": "CloudWatch Logs 用のインタラクティブなクエリツール。" },
            { "term": "AWS X-Ray", "def": "分散アプリケーションを通過するリクエストをトレースするサービス。" }
          ],
          "examTips": [
            "「誰が変更したか」= CloudTrail。「パフォーマンスはどうか」= CloudWatch。",
            "5XX エラーはモデルまたはコンテナ、4XX エラーはリクエストに原因があることを示します。",
            "失敗したトレーニングジョブに自動で対応 = SageMaker の状態変更に対する EventBridge ルール。"
          ],
          "sources": [
            { "title": "Amazon CloudWatch における Amazon SageMaker AI のメトリクス", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/monitoring-cloudwatch.html" },
            { "title": "AWS CloudTrail を使用した Amazon SageMaker AI API 呼び出しのログ記録", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/logging-using-cloudtrail.html" }
          ]
        },
        {
          "id": "4.2.2",
          "skill": "Track and reduce ML spending with cost tools, tagging, right-sizing, Spot, Savings Plans and scale-to-zero options.",
          "title": "ML のコスト最適化",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "ML の請求額が膨らむ原因は 3 つあります: **アイドル状態のエンドポイントやノートブック**、**過大なインスタンス**、**長時間のトレーニング**です。AWS には支出を可視化するツールと、削減するための選択肢があります。" },
            { "type": "table", "headers": ["ツール", "用途"], "rows": [
              ["AWS Cost Explorer", "サービス、アカウント、タグごとに支出を確認・予測する"],
              ["AWS Budgets", "支出や使用量がしきい値を超えたときにアラートを出す (またはアクションを実行する)"],
              ["コスト配分タグ", "SageMaker のコストをチーム、プロジェクト、モデルごとに分ける"],
              ["AWS Trusted Advisor / Compute Optimizer", "アイドル状態または過大なリソースを見つける"],
              ["SageMaker Inference Recommender", "レイテンシー要件を満たす最も安価なインスタンスを選ぶ"]
            ] },
            { "type": "h", "text": "コストを下げる方法" },
            { "type": "ul", "items": [
              "**マネージドスポットトレーニング**ではトレーニングコストを最大約 90% 削減できます。**チェックポイント**を使用すると、中断されたジョブを再開できます。",
              "**SageMaker Savings Plans** は、安定した使用量 (エンドポイント、ノートブック、トレーニング) について 1 年または 3 年の利用額をコミットすることで、より低い料金を提供します。",
              "使用率メトリクスに基づいて**適切なサイズ設定**を行います。使用率 10% の GPU は危険信号です。",
              "**サーバーレス推論や非同期推論**はアイドル時に課金されず、**バッチ変換**はジョブの実行中のみ課金されます。",
              "アイドル状態の Studio アプリやノートブックインスタンスを停止します (ライフサイクル設定で自動停止できます)。"
            ] },
            { "type": "callout", "kind": "note", "title": "タグは有効化が必要", "text": "タグが Cost Explorer に表示されるのは、Billing コンソールで**コスト配分タグとして有効化**した後だけです。" },
            { "type": "scenario", "situation": "財務部門から、製品チームごとの月次 ML 支出と、いずれかのチームが予算を超えたときのアラートを求められています。", "question": "何を設定しますか。", "answer": "SageMaker リソースに `team` タグを付け、それを**コスト配分タグ**として有効化し、**Cost Explorer** でレポートし、そのタグでフィルタリングした **AWS Budget** をチームごとに 1 つ作成します。" }
          ],
          "keyTerms": [
            { "term": "マネージドスポットトレーニング", "def": "EC2 の余剰キャパシティを割引価格で使う SageMaker のトレーニング。中断に備えてチェックポイントを使用する。" },
            { "term": "SageMaker Savings Plans", "def": "1 年または 3 年の使用量のコミットと引き換えに SageMaker の料金を下げる料金モデル。" },
            { "term": "コスト配分タグ", "def": "請求で有効化され、そのタグでコストをグループ化できるようにしたリソースタグ。" },
            { "term": "AWS Budgets", "def": "実際または予測のコストや使用量が設定額を超えたときにアラートを出すサービス。" }
          ],
          "examTips": [
            "「トレーニングコストを削減、ジョブは中断を許容できる」= チェックポイント付きのマネージドスポットトレーニング。",
            "「24 時間 365 日の安定したエンドポイント使用、コスト削減」= SageMaker Savings Plans。",
            "「チームやプロジェクトごとのコスト」= コスト配分タグ + Cost Explorer または Budgets。"
          ],
          "sources": [
            { "title": "Amazon SageMaker AI のマネージドスポットトレーニング", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-managed-spot-training.html" },
            { "title": "Amazon SageMaker AI の料金", "url": "https://aws.amazon.com/sagemaker/pricing/" },
            { "title": "AWS コスト配分タグの使用", "url": "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html" }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "AWS リソースの保護",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Apply least privilege to SageMaker execution roles, users and data with IAM policies, resource policies and SageMaker Role Manager.",
          "title": "ML のための IAM とアクセス制御",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "SageMaker のジョブ、エンドポイント、ノートブックはすべて、SageMaker が引き受ける**実行ロール**で動作します。ロールはジョブが何を読み書きできるかを決めるため、そのジョブに必要なバケット、キー、サービス**だけ**を許可すべきです。" },
            { "type": "table", "headers": ["統制", "目的"], "rows": [
              ["実行ロール", "SageMaker のジョブとエンドポイントの権限 (S3 データ、ECR イメージ、CloudWatch ログ、KMS キー)"],
              ["人に対するアイデンティティポリシー", "データサイエンティストが SageMaker で実行できること (ジョブの作成、どのロールを渡せるか)"],
              ["`iam:PassRole`", "ユーザーがロールを SageMaker に渡せるようにする。承認済みのロールに制限する"],
              ["S3 バケットポリシー / KMS キーポリシー", "トレーニングデータを読み取れる人や復号できる人をリソース側で制御"],
              ["SageMaker Role Manager", "ML アクティビティ向けに最小権限のペルソナとロールを作成"],
              ["Studio ドメインとユーザープロファイル", "ユーザーまたはチームごとに設定と実行ロールを分離"]
            ] },
            { "type": "ul", "items": [
              "`sagemaker:VpcSubnets` や `sagemaker:VolumeKmsKey` などの**条件キー**を使用して、ユーザーが VPC 内または暗号化ありでのみジョブを起動するよう強制します。",
              "トレーニング用とホスティング用でロールを分けます。エンドポイントがトレーニングバケットへの書き込みアクセスを必要とすることはほとんどありません。",
              "共有の IAM ユーザーではなく **IAM Identity Center** を通じて Studio へのアクセスを付与します。"
            ] },
            { "type": "callout", "kind": "warning", "title": "本番環境では AmazonSageMakerFullAccess を避ける", "text": "広範なマネージドポリシーは学習用には便利ですが、最小権限に関する試験の正解では、特定のバケットとアクションを指定した**範囲を絞ったカスタムポリシー**が好まれます。" },
            { "type": "scenario", "situation": "データサイエンティストは、社内の VPC 内で実行され、ボリュームを暗号化するトレーニングジョブのみを開始できるようにする必要があります。", "question": "これをどのように強制しますか。", "answer": "`sagemaker:CreateTrainingJob` に対して `sagemaker:VpcSubnets` と `sagemaker:VolumeKmsKey` の値を必須とする IAM ポリシー条件を追加します。これらを含まないリクエストは拒否されます。" }
          ],
          "keyTerms": [
            { "term": "実行ロール", "def": "ユーザーに代わってジョブ、エンドポイント、ノートブックを実行するために SageMaker が引き受ける IAM ロール。" },
            { "term": "iam:PassRole", "def": "IAM ロールを AWS サービスに渡すことを許可する権限。" },
            { "term": "SageMaker Role Manager", "def": "ML のペルソナとアクティビティから最小権限のロールを作成するツール。" },
            { "term": "条件キー", "def": "リクエストの属性に基づいてリクエストを許可または拒否するポリシー要素。" }
          ],
          "examTips": [
            "「トレーニングジョブの最小権限」= 入力と出力の S3 プレフィックスに範囲を絞った実行ロール。",
            "「すべてのジョブに VPC または KMS の使用を強制」= SageMaker の作成 API に対する IAM 条件キー。",
            "クロスアカウントでのモデルやデータへのアクセス = リソースポリシー + ロールの引き受け。"
          ],
          "sources": [
            { "title": "SageMaker AI 実行ロールの使用方法", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/sagemaker-roles.html" },
            { "title": "Amazon SageMaker Role Manager", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/role-manager.html" }
          ]
        },
        {
          "id": "4.3.2",
          "skill": "Isolate and encrypt ML workloads with VPC mode, interface endpoints, network isolation, inter-container encryption and AWS KMS, and audit them.",
          "title": "ネットワーク分離、暗号化、監査",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "規制対象の ML ワークロードでは、データをパブリックインターネットから遠ざけ、あらゆる場所で暗号化する必要があります。SageMaker は**ネットワーク**、**コンテナ**、**ストレージ**の各レベルで制御を提供します。" },
            { "type": "table", "headers": ["統制", "何をするか"], "rows": [
              ["VPC モード (VpcConfig)", "トレーニングジョブとエンドポイントがプライベートサブネット内にネットワークインターフェイスを持つ"],
              ["インターフェイス VPC エンドポイント (PrivateLink)", "SageMaker API とランタイムをプライベートに呼び出す。S3 にはゲートウェイエンドポイント経由でアクセス"],
              ["ネットワーク分離", "コンテナは S3 も含め**一切のアウトバウンドネットワークアクセスを持たない** (データの入出力は SageMaker が代行)"],
              ["コンテナ間トラフィックの暗号化", "分散トレーニングにおけるノード間のトラフィックを暗号化"],
              ["AWS KMS キー", "トレーニングボリューム、S3 の出力アーティファクト、エンドポイントのストレージ、Feature Store を暗号化"],
              ["AWS CloudTrail", "誰がどの SageMaker API を呼び出したかを監査"]
            ] },
            { "type": "ul", "items": [
              "NAT ゲートウェイのないプライベートサブネットと、S3、ECR、CloudWatch、SageMaker 用の VPC エンドポイントを組み合わせると、すべてのトラフィックを AWS 内に留められます。",
              "キーのローテーションやキーポリシーを制御する必要がある場合、またはアクセスを取り消せる必要がある場合は、**カスタマーマネージド KMS キー**を使用します。",
              "パイプラインも保護します: シークレットは **AWS Secrets Manager** に保存し、コンテナイメージは **Amazon ECR** でスキャンし、モデルを承認できる人を限定します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "分離と VPC の違い", "text": "VPC モードはトラフィックが**どこへ**行くかを制御します。**ネットワーク分離**はコンテナからの**あらゆる**アウトバウンド呼び出しを止めます。信頼できないサードパーティのコードによるデータ送信を防ぐ必要がある場合の答えです。" },
            { "type": "scenario", "situation": "ある銀行は、ベンダーのアルゴリズムコンテナを顧客データでトレーニングしており、コンテナがどこにもデータを送信できないことを保証する必要があります。", "question": "どの設定が適していますか。", "answer": "トレーニングジョブで**ネットワーク分離**を有効にします (`EnableNetworkIsolation`)。SageMaker は引き続き S3 から入力を読み込み、モデルを保存しますが、コンテナ自体はネットワークにアクセスできません。" }
          ],
          "keyTerms": [
            { "term": "ネットワーク分離", "def": "トレーニングコンテナまたは推論コンテナからのすべてのアウトバウンドネットワーク呼び出しをブロックする SageMaker の設定。" },
            { "term": "インターフェイス VPC エンドポイント", "def": "VPC から AWS サービスにプライベートに到達する AWS PrivateLink エンドポイント。" },
            { "term": "コンテナ間トラフィックの暗号化", "def": "分散トレーニングでインスタンス間でやり取りされるデータの暗号化。" },
            { "term": "カスタマーマネージドキー", "def": "ポリシーやローテーションも含めて、自分で作成・管理する KMS キー。" }
          ],
          "examTips": [
            "「インターネットアクセスなしで SageMaker をプライベートに呼び出す」= VPC インターフェイスエンドポイント (PrivateLink)。",
            "「信頼できないコンテナにデータを持ち出させない」= ネットワーク分離。",
            "「トレーニングノード間のデータを暗号化」= コンテナ間トラフィックの暗号化。"
          ],
          "sources": [
            { "title": "SageMaker AI トレーニングジョブに Amazon VPC 内のリソースへのアクセスを付与する", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/train-vpc.html" },
            { "title": "トレーニングコンテナと推論コンテナをインターネットフリーモードで実行する", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/mkt-algo-model-internet-free.html" },
            { "title": "Amazon SageMaker AI のデータ保護", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/data-protection.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q1", "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "信用リスクモデルの実際の結果 (債務不履行) は、各予測の 12 か月後にしか判明しません。チームはモデルが劣化している可能性をできるだけ早く知りたいと考えています。最初に設定すべき Model Monitor の種類はどれですか。",
      "options": ["モデル品質のモニタリング", "データ品質のモニタリング", "グラウンドトゥルースを使用したバイアスドリフトのモニタリング", "毎月の手動による精度レビュー"],
      "answer": [1],
      "explanation": "データ品質のモニタリングはライブ入力をトレーニングのベースラインと比較し、ラベルを必要としないため、変化をすぐに検出できます。モデル品質のモニタリングにはグラウンドトゥルースが必要ですが、このケースでは 1 年遅れで届きます。"
    },
    {
      "id": "d4-q2", "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "リアルタイムエンドポイントで SageMaker Model Monitor のデータ品質チェックを実行するために必要な手順はどれですか。(2 つ選択してください。)",
      "options": ["エンドポイントでデータキャプチャを有効にする", "エンドポイントでネットワーク分離を有効にする", "トレーニングデータセットでベースライン作成ジョブを実行し、モニタリングスケジュールを作成する", "シャドウバリアントをデプロイする", "エンドポイントに Amazon A2I をアタッチする"],
      "answer": [0, 2],
      "explanation": "Model Monitor には、分析対象となるキャプチャ済みのリクエストと、比較対象となるベースラインおよびスケジュールが必要です。シャドウバリアントと A2I はテストと人間によるレビューのためのもので、ネットワーク分離はモニタリングとは無関係なセキュリティ設定です。"
    },
    {
      "id": "d4-q3", "skill": "4.1.1", "type": "single", "difficulty": "hard",
      "question": "解約予測モデルの精度は安定していますが、コンプライアンスチームは、予測を左右する特徴量が利用状況のメトリクスから顧客の年齢に移ったことに気付きました。この種の変化を検出するモニターはどれですか。",
      "options": ["データ品質モニター", "モデル品質モニター", "エンドポイントの呼び出しメトリクス", "特徴量アトリビューションドリフトモニター"],
      "answer": [3],
      "explanation": "特徴量アトリビューションドリフトのモニタリングは、SageMaker Clarify の SHAP 値を使用して、特徴量の重要度がベースラインから変化したことを検出します。モデル品質モニターは精度を追跡しますが、このケースでは精度は変わっていません。"
    },
    {
      "id": "d4-q4", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "あるチームは、顧客が新しいレコメンデーションモデルの推奨を受け取る前に、実際の本番リクエストでそのモデルのレイテンシーと出力を確認したいと考えています。何を使用すべきですか。",
      "options": ["新しいモデルをシャドウバリアントとする SageMaker のシャドウテスト", "トラフィックの 5% を使った A/B テスト", "先週のデータに対するバッチ変換", "自動ロールバック付きのカナリアデプロイ"],
      "answer": [0],
      "explanation": "シャドウテストでは、新しいモデルはライブリクエストのコピーを受け取りますが、返されるのは本番モデルのレスポンスだけなので、顧客に影響はありません。A/B テストやカナリアでは、新しいモデルの回答が実際の顧客に提供されます。"
    },
    {
      "id": "d4-q5", "skill": "4.1.2", "type": "single", "difficulty": "easy",
      "question": "文書処理モデルは全体的には正確ですが、ビジネス部門は信頼度が 80% 未満の予測を人がチェックすることを求めています。最も少ないカスタムコードでこれを実現するサービスはどれですか。",
      "options": ["毎週実行する Amazon SageMaker Ground Truth のラベリングジョブ", "Amazon Augmented AI (A2I) のヒューマンループ", "メール送信ステップを含む AWS Step Functions", "Amazon Comprehend のカスタム分類"],
      "answer": [1],
      "explanation": "A2I は、予測が低信頼度などの条件を満たしたときに人間によるレビューループを作成し、レビュー担当者のワークフローを管理します。Ground Truth はトレーニング用にデータセットをバッチでラベル付けするもので、本番環境で予測ごとにレビューするループではありません。"
    },
    {
      "id": "d4-q6", "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "エンドポイントの合計応答時間が 2 倍になりました。CloudWatch では ModelLatency は変わらず、OverheadLatency が急増しています。エンジニアは最初にどこを調べるべきですか。",
      "options": ["モデルのアルゴリズムとハイパーパラメータ", "モデルコンテナの GPU 使用率", "リクエストのペイロードサイズとコンテナ外の経路", "トレーニングデータの品質"],
      "answer": [2],
      "explanation": "OverheadLatency は SageMaker がコンテナの外側で費やす時間を測定するため、ModelLatency が横ばいのままこれが増加した場合は、モデル自体ではなくペイロードの増大などが原因と考えられます。モデル自身の処理時間は変わっていないため、モデルをチューニングしても効果はありません。"
    },
    {
      "id": "d4-q7", "skill": "4.2.1", "type": "single", "difficulty": "easy",
      "question": "セキュリティ監査担当者は、先週の火曜日に本番エンドポイントの設定を更新した IAM アイデンティティを知りたいと考えています。これを提供するサービスはどれですか。",
      "options": ["Amazon CloudWatch メトリクス", "SageMaker Model Monitor", "AWS X-Ray", "AWS CloudTrail"],
      "answer": [3],
      "explanation": "CloudTrail は UpdateEndpoint などの API 呼び出しを、呼び出し元のアイデンティティと時刻とともに記録します。CloudWatch メトリクスはパフォーマンスの数値を示しますが、誰が変更したかはわかりません。"
    },
    {
      "id": "d4-q8", "skill": "4.2.2", "type": "multi", "difficulty": "medium",
      "question": "あるチームは、中断可能な長時間のディープラーニングのトレーニングジョブと、24 時間 365 日安定した負荷で稼働する一連のリアルタイムエンドポイントのコストを下げたいと考えています。適切なアクションはどれですか。(2 つ選択してください。)",
      "options": ["トレーニングジョブにチェックポイント付きのマネージドスポットトレーニングを使用する", "エンドポイントをより大きなインスタンスに移行する", "安定したエンドポイント使用量に対して SageMaker Savings Plan を購入する", "データキャプチャを 100% で有効にする", "トレーニングジョブの代わりにノートブックインスタンスでトレーニングを実行する"],
      "answer": [0, 2],
      "explanation": "スポットトレーニングは中断可能なトレーニングを割引し、チェックポイントによってジョブを再開できます。一方、Savings Plan は安定した予測可能な使用量の料金を下げます。より大きなインスタンスと全量のデータキャプチャはコストを増やし、ノートブックインスタンスはアイドル中も課金され続けます。"
    },
    {
      "id": "d4-q9", "skill": "4.2.2", "type": "single", "difficulty": "medium",
      "question": "財務部門は、Cost Explorer で SageMaker の支出をプロジェクトごとに分けて確認したいと考えています。エンジニアはすべてのリソースに project タグを追加しましたが、何も表示されません。何が不足していますか。",
      "options": ["Billing コンソールで project タグをコスト配分タグとして有効化すること", "CloudTrail のデータイベントを有効にすること", "プロジェクトごとに AWS Budget を作成すること", "各プロジェクトを専用のリージョンに移すこと"],
      "answer": [0],
      "explanation": "ユーザー定義のタグは、コスト配分タグとして有効化した後にのみコストレポートに表示されます。Budgets は支出に対してアラートを出せますが、タグを Cost Explorer に表示させるわけではありません。"
    },
    {
      "id": "d4-q10", "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "ある企業は、データサイエンティストが承認済みの VPC サブネット内で実行されるトレーニングジョブしか作成できないようにする必要があります。これを強制する制御はどれですか。",
      "options": ["VPC なしのトレーニングジョブに対する CloudWatch アラーム", "CreateTrainingJob に対して sagemaker:VpcSubnets キーの条件を持つ IAM ポリシー", "コンテナ間トラフィックの暗号化を有効にする", "すべてのトレーニングジョブに付けるタグ"],
      "answer": [1],
      "explanation": "sagemaker:VpcSubnets のような IAM 条件キーは、承認済みのサブネットが指定されていない作成リクエストを拒否するため、準拠しないジョブは開始されません。アラームは、ジョブがすでに実行された後に違反を報告するだけです。"
    },
    {
      "id": "d4-q11", "skill": "4.3.2", "type": "single", "difficulty": "hard",
      "question": "ある医療企業は、AWS Marketplace のサードパーティ製アルゴリズムコンテナを患者データで実行しています。ポリシーでは、コンテナがいかなるアウトバウンドネットワーク呼び出しもできないことが求められています。ML エンジニアは何を設定すべきですか。",
      "options": ["トレーニングジョブを NAT ゲートウェイ付きのプライベートサブネットに配置する", "カスタマーマネージド KMS キーで出力を暗号化する", "トレーニングジョブでネットワーク分離を有効にする", "パブリックアクセスを拒否する S3 バケットポリシーを追加する"],
      "answer": [2],
      "explanation": "ネットワーク分離はコンテナからすべてのアウトバウンドネットワークアクセスを取り除き、入出力データの処理は引き続き SageMaker が行います。NAT ゲートウェイ付きのプライベートサブネットではアウトバウンドのインターネットトラフィックが依然として可能なため、ポリシーを満たしません。"
    },
    {
      "id": "d4-q12", "skill": "4.3.2", "type": "multi", "difficulty": "hard",
      "question": "SageMaker エンドポイントが、インターネットゲートウェイも NAT もないプライベートサブネットで稼働しています。同じ VPC 内のアプリケーションはエンドポイントをプライベートに呼び出す必要があり、VPC 内のトレーニングジョブは Amazon S3 からデータを読み取る必要があります。何を作成すべきですか。(2 つ選択してください。)",
      "options": ["SageMaker Runtime API 用のインターフェイス VPC エンドポイント", "各エンドポイントインスタンスのパブリック IP", "S3 ゲートウェイ VPC エンドポイント", "制限的なセキュリティグループを備えたインターネットゲートウェイ", "エンドポイントの前段に置く CloudFront ディストリビューション"],
      "answer": [0, 2],
      "explanation": "SageMaker Runtime 用のインターフェイスエンドポイント (PrivateLink) により VPC 内の呼び出し元がエンドポイントをプライベートに呼び出せるようになり、S3 ゲートウェイエンドポイントによりトレーニングデータへのプライベートなアクセスが可能になります。インターネットゲートウェイやパブリック IP は、インターネットを経由しないという要件に反します。"
    }
  ]
};

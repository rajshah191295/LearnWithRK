/* Domain 2: Design Resilient Architectures (26%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "回復性の高いアーキテクチャの設計",
  "weight": 26,
  "summary": "この分野では、部品の障害や負荷の急増があっても設計が動き続けるかが問われます。キューとイベントでコンポーネントを疎結合にし、ステートレスな層を自動でスケールさせ、データをアベイラビリティーゾーンとリージョンに分散し、ビジネスの RTO と RPO に合った災害対策戦略を選びます。",
  "objectives": [
    "SQS、SNS、EventBridge でプロデューサーとコンシューマーを疎結合にする。",
    "管理するサーバーなしでスケールするサーバーレスとコンテナのサービスを選ぶ。",
    "Elastic Load Balancing と Auto Scaling の背後にステートレスなウェブ層を構築する。",
    "マルチ AZ、レプリカ、グローバルなデータサービスで障害を乗り切る。",
    "バックアップと復元、パイロットライト、ウォームスタンバイ、アクティブ/アクティブを RTO と RPO の目標に合わせる。"
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "スケーラブルで疎結合なアーキテクチャの設計",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Decouple components with SQS queues, SNS topics and EventBridge events.",
          "title": "キュー、トピック、イベントによる疎結合化",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "**疎結合**なシステムでは、ある部分が遅くなったり故障したりしても他の部分が巻き込まれません。急増時に処理を取りこぼす層への定番の対策は、**間にキューを置く**ことです。プロデューサーがメッセージを書き込み、コンシューマーは自分のペースで読み取ります。" },
            { "type": "table", "headers": ["サービス", "パターン", "重要な事実"], "rows": [
              ["Amazon SQS 標準", "キュー（1 つのコンシューマーグループがプル）", "ほぼ無制限のスループット、少なくとも 1 回の配信、ベストエフォートの順序"],
              ["Amazon SQS FIFO", "順序付きキュー", "1 回限りの処理、メッセージグループ ID ごとの順序、低めのスループット（高スループットモードで向上）"],
              ["Amazon SNS", "パブリッシュ/サブスクライブのプッシュ", "1 つのメッセージを多数のサブスクライバーへ：SQS、Lambda、HTTP、メール、SMS"],
              ["Amazon EventBridge", "ルール付きのイベントバス", "内容に基づいてイベントを多数のターゲットへルーティング。SaaS や AWS サービスのイベント、スケジューラー"],
              ["Amazon MQ", "マネージドな ActiveMQ / RabbitMQ", "JMS、AMQP、MQTT を使うアプリのリフトアンドシフト"]
            ] },
            { "type": "h", "text": "押さえるべき SQS の設定" },
            { "type": "ul", "items": [
              "**可視性タイムアウト**：受信したメッセージが非表示になる時間。処理時間より長く設定しないと、メッセージが 2 回処理されます。",
              "**デッドレターキュー (DLQ)**：`maxReceiveCount` 回失敗したメッセージを受け取り、キューの詰まりを防ぎます。",
              "**ロングポーリング**（`WaitTimeSeconds` は最大 20）で空のレスポンスとコストを減らします。",
              "**メッセージの保持期間**は最大 14 日、最大メッセージサイズは 256 KB です（それより大きいペイロードは S3 に置き、ポインタを送ります）。",
              "**インスタンスあたりのキューの深さ**に基づく Auto Scaling ポリシーでコンシューマーをスケールします。"
            ] },
            { "type": "callout", "kind": "tip", "title": "ファンアウト", "text": "1 つの注文イベントを請求、配送、分析にそれぞれ独立して送るには、**3 つの SQS キュー**をサブスクライブした **SNS トピック**に発行します。各コンシューマーは自分のコピーを受け取り、単独で失敗や再試行ができます。" },
            { "type": "scenario", "situation": "画像アップロードサービスがリサイズサービスを直接呼び出しています。アップロードが急増すると、リサイズ用サーバーが処理しきれず、アップロードが失敗します。", "question": "この設計の回復性を高めるにはどうしますか？", "answer": "アップロードとリサイズの間に **SQS キュー**を置きます。メッセージが保存された時点でアップロードは成功し、ワーカーの Auto Scaling グループがバックログに応じてスケールしながらキューを処理します。" }
          ],
          "keyTerms": [
            { "term": "疎結合", "def": "あるコンポーネントの障害や遅延が、別のコンポーネントを直接壊さないように設計すること。" },
            { "term": "可視性タイムアウト", "def": "コンシューマーが受信した後、SQS メッセージが非表示になっている時間。" },
            { "term": "デッドレターキュー", "def": "何度か試行しても処理できなかったメッセージを受け取るキュー。" },
            { "term": "ファンアウト", "def": "1 つのメッセージを多数のサブスクライバーに送ること。通常は SNS から複数の SQS キューへ。" },
            { "term": "メッセージグループ ID", "def": "グループ内でメッセージの順序を保つための FIFO キューのキー。" }
          ],
          "examTips": [
            "「順序どおり、1 回だけ処理する必要がある」→ SQS FIFO。",
            "重複処理 → 可視性タイムアウトが処理時間より短い。",
            "内容に基づいてイベントを多数のターゲットへルーティングする、または SaaS のイベントに反応する → EventBridge。"
          ],
          "sources": [
            { "title": "Amazon SQS デベロッパーガイド", "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" },
            { "title": "Amazon SNS デベロッパーガイド：SQS キューへのファンアウト", "url": "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html" },
            { "title": "Amazon EventBridge ユーザーガイド", "url": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html" }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Build with serverless and container services: Lambda, API Gateway, Step Functions, ECS, EKS and Fargate.",
          "title": "サーバーレスとコンテナの構成要素",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "マネージドなコンピューティングは、故障し得るもののリストからサーバーを取り除きます。試験では、要件を満たしたうえで**運用負荷が最も少ない**答えが評価されます。" },
            { "type": "table", "headers": ["サービス", "最適な用途", "覚えておくべき制限"], "rows": [
              ["AWS Lambda", "イベント駆動のコード、API、ファイル処理", "呼び出しあたり最大 15 分。メモリは最大 10 GB"],
              ["Amazon API Gateway", "マネージドな REST、HTTP、WebSocket API", "スロットリング、キャッシュ、Cognito や Lambda オーソライザーによる認証"],
              ["AWS Step Functions", "再試行を含む複数ステップのワークフローのオーケストレーション", "Standard（長時間、監査可能）と Express（大量、短時間）"],
              ["Amazon ECS", "AWS ネイティブのオーケストレーションでコンテナを実行", "EC2 または Fargate の起動タイプ"],
              ["Amazon EKS", "AWS 上の Kubernetes", "チームがすでに Kubernetes のツールを使っている場合に選ぶ"],
              ["AWS Fargate", "ECS/EKS タスク向けのサーバーレスな容量", "パッチ適用やスケーリングが必要なインスタンスがない"]
            ] },
            { "type": "ul", "items": [
              "15 分を超えるジョブ → Lambda は不可。Fargate、AWS Batch、または短いステップを Step Functions でオーケストレーションする。",
              "VPC 内の Lambda はプライベートなリソースに到達できます。AWS のパブリック API に到達するには NAT ゲートウェイか VPC エンドポイントが必要です。",
              "互いを呼び出す Lambda を連鎖させる代わりに Step Functions を使います。状態、再試行、エラー時の分岐を処理してくれます。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "「コンテナ化されたアプリで、チームはサーバーを管理したくない」→ **ECS on Fargate**。「すでに Kubernetes に標準化している」→ **EKS**（Fargate またはマネージドノードグループ）。" },
            { "type": "scenario", "situation": "注文ワークフローでは、支払いの検証、在庫の確保、顧客へのメール送信を行い、在庫サービスが遅ければ再試行し、失敗したら返金ステップを実行する必要があります。", "question": "最小限のカスタムコードでこれを調整するサービスはどれですか？", "answer": "**AWS Step Functions**（Standard ワークフロー）。各ステップ、バックオフ付きの組み込みの再試行、返金のための catch 分岐をモデル化でき、すべての実行の履歴を視覚的に確認できます。" }
          ],
          "keyTerms": [
            { "term": "AWS Lambda", "def": "サーバーなしでイベントに応じてコードを実行し、リクエスト数と実行時間で課金されます。" },
            { "term": "AWS Fargate", "def": "ECS と EKS 上のコンテナ向けのサーバーレスなコンピューティングエンジン。" },
            { "term": "AWS Step Functions", "def": "状態、再試行、エラー処理を伴ってステップを調整するビジュアルなワークフローサービス。" },
            { "term": "Amazon API Gateway", "def": "API の作成、保護、スロットリングのためのマネージドサービス。" },
            { "term": "タスク定義", "def": "タスクのコンテナ、CPU、メモリ、IAM ロールを記述する ECS の設計図。" }
          ],
          "examTips": [
            "実行時間が 15 分を超えるなら Lambda は除外。",
            "分岐、待機、再試行を含むワークフロー → Step Functions。",
            "コンテナで運用負荷を最小にする → Fargate。"
          ],
          "sources": [
            { "title": "AWS Lambda デベロッパーガイド", "url": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html" },
            { "title": "Amazon ECS デベロッパーガイド：AWS Fargate", "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html" },
            { "title": "AWS Step Functions デベロッパーガイド", "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html" }
          ]
        },
        {
          "id": "2.1.3",
          "skill": "Scale stateless tiers with Elastic Load Balancing and EC2 Auto Scaling.",
          "title": "ロードバランシング、Auto Scaling、ステートレス設計",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "回復性のあるウェブ層は、ロードバランサーの背後で少なくとも 2 つのアベイラビリティーゾーンにまたがる、**同一でステートレスなインスタンス**のグループです。インスタンスがヘルスチェックに失敗すれば **Auto Scaling グループ**が置き換え、負荷が増えればインスタンスを追加します。" },
            { "type": "table", "headers": ["ロードバランサー", "レイヤー", "選ぶ場面"], "rows": [
              ["Application Load Balancer", "7 (HTTP/HTTPS)", "パスやホストに基づくルーティング、コンテナ、Lambda ターゲット、WAF、Cognito 認証"],
              ["Network Load Balancer", "4 (TCP/UDP/TLS)", "毎秒数百万のリクエスト、超低レイテンシー、AZ ごとの静的 IP / Elastic IP"],
              ["Gateway Load Balancer", "3 (IP)", "サードパーティのファイアウォールや検査アプライアンスの挿入"]
            ] },
            { "type": "h", "text": "インスタンスをステートレスに保つ" },
            { "type": "ul", "items": [
              "セッションデータはインスタンスではなく **ElastiCache** か **DynamoDB** に保存し、スティッキーセッションに頼らないようにします。",
              "アップロードは **S3** に、共有ファイルは **EFS** に置きます。",
              "設定を**起動テンプレート**に組み込み、新しいインスタンスがすべて同一になるようにします。",
              "ASG で **ELB ヘルスチェック**を使い、EC2 のステータスチェックに失敗したものだけでなく、アプリのチェックに失敗したインスタンスも置き換えます。"
            ] },
            { "type": "callout", "kind": "warning", "title": "単一 AZ は単一障害点", "text": "最小 2 インスタンスの ASG でも、1 つの AZ にあればその AZ とともに停止します。サブネットを**少なくとも 2 つの AZ** に分散させましょう。" },
            { "type": "scenario", "situation": "セッションがインスタンスのメモリに保存されているため、Auto Scaling グループがスケールインするたびにユーザーがログアウトされます。", "question": "スケーリングを維持したままこれを解決する変更は何ですか？", "answer": "セッション状態を **Amazon ElastiCache**（または DynamoDB）に移し、どのインスタンスでもどのユーザーにも対応できるようにします。スティッキーセッションは問題を隠すだけで、スケールイン時には破綻します。" }
          ],
          "keyTerms": [
            { "term": "Auto Scaling グループ (ASG)", "def": "希望するサイズに保たれ、ポリシーによってスケールされる EC2 インスタンスの集まり。" },
            { "term": "起動テンプレート", "def": "インスタンスの起動に使う保存済みの設定（AMI、タイプ、セキュリティグループ、ユーザーデータ）。" },
            { "term": "ヘルスチェック", "def": "ロードバランサーや ASG がインスタンスが正常かどうかを判断するための確認。" },
            { "term": "ステートレス", "def": "ユーザーデータをローカルに保持しないサーバー。どのコピーでもどのリクエストも処理できます。" },
            { "term": "クロスゾーン負荷分散", "def": "有効なすべての AZ のターゲットにトラフィックを均等に分散すること。" }
          ],
          "examTips": [
            "許可リスト用の静的 IP、TCP/UDP、極めて高い性能 → NLB。",
            "/api と /images を別々のターゲットグループへルーティング → ALB。",
            "スケールイン時にセッションが失われる → 状態を ElastiCache か DynamoDB に移す。"
          ],
          "sources": [
            { "title": "Elastic Load Balancing ユーザーガイド", "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html" },
            { "title": "Amazon EC2 Auto Scaling ユーザーガイド", "url": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "高可用性やフォールトトレランスを備えたアーキテクチャの設計",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Keep data and traffic available across AZs and Regions with Multi-AZ, replicas, global tables and Route 53.",
          "title": "マルチ AZ、マルチリージョン、DNS フェイルオーバー",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "**高可用性**とは、障害が起きてもダウンタイムがほとんどないことです。**フォールトトレランス**とは、ユーザーが何も気づかないことです。どちらも、すべての層を**複数のアベイラビリティーゾーン**に分散させることから始まり、最も厳しい要件では**リージョン**をまたいで分散させます。" },
            { "type": "table", "headers": ["機能", "目的", "読み取り可能？"], "rows": [
              ["RDS マルチ AZ（インスタンス）", "別の AZ にある同期スタンバイ。自動フェイルオーバー", "いいえ — スタンバイは読み取り不可"],
              ["RDS マルチ AZ DB クラスター", "1 つのライターと、別々の AZ にある 2 つの読み取り可能なスタンバイ", "はい"],
              ["RDS リードレプリカ", "読み取りをスケールする非同期コピー。クロスリージョンも可能で、昇格できる", "はい"],
              ["Aurora", "3 つの AZ にまたがる 6 つのデータコピー。高速フェイルオーバーできるレプリカを最大 15 個", "はい"],
              ["Aurora Global Database", "通常 1 秒未満のクロスリージョンレプリケーション。災害時にはセカンダリリージョンを昇格", "はい（セカンダリリージョンで）"],
              ["DynamoDB グローバルテーブル", "マルチリージョン、マルチアクティブの書き込み", "はい（各リージョンで読み書き可能）"],
              ["S3 クロスリージョンレプリケーション", "新しいオブジェクトを別リージョンのバケットにコピー", "はい"]
            ] },
            { "type": "h", "text": "Route 53 のルーティングポリシー" },
            { "type": "ul", "items": [
              "**フェイルオーバー**：ヘルスチェック付きのアクティブ/パッシブ。",
              "**レイテンシー**：レイテンシーが最も低いリージョンにユーザーを送る。",
              "**加重**：トラフィックを割合で分割（ブルー/グリーン、カナリア）。",
              "**位置情報 / 地理的近接性**：ユーザーの場所でルーティング（コンテンツの権利、データ所在地）。",
              "**複数値回答**：正常な IP を複数返す。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "マルチ AZ は**可用性**のため、リードレプリカは**読み取りのスケーリング**のためです。両方を求める問題では両方が必要なこともあります。あるいは 1 つのサービスで両方を提供する Aurora です。" },
            { "type": "scenario", "situation": "あるグローバルなアプリが 2 つのリージョンで動いています。プライマリリージョンに障害が起きたら、トラフィックは自動的にセカンダリへ移る必要があります。", "question": "どのような DNS 設定が必要ですか？", "answer": "プライマリのエンドポイントに**ヘルスチェック**を設定した **Route 53 フェイルオーバー**レコードのペアです。チェックが失敗すると、Route 53 はセカンダリのレコードで応答します。" }
          ],
          "keyTerms": [
            { "term": "アベイラビリティーゾーン", "def": "独立した電源とネットワークを持つ、リージョン内の 1 つ以上の分離されたデータセンター。" },
            { "term": "マルチ AZ 配置", "def": "自動フェイルオーバーを備えた、別の AZ に同期レプリケートされたスタンバイ。" },
            { "term": "リードレプリカ", "def": "読み取りのスケーリングに使う、非同期で更新されるデータベースのコピー。" },
            { "term": "Aurora Global Database", "def": "ストレージレベルの高速レプリケーションでリージョンをまたぐ Aurora データベース。" },
            { "term": "Route 53 ヘルスチェック", "def": "DNS がレコードを返すべきかを判断するチェック。" }
          ],
          "examTips": [
            "RDS マルチ AZ のスタンバイは読み取りを処理できない（インスタンス配置の場合）。",
            "マルチリージョンのアクティブ/アクティブな書き込み → DynamoDB グローバルテーブル。",
            "DNS の自動フェイルオーバー → Route 53 フェイルオーバールーティング + ヘルスチェック。"
          ],
          "sources": [
            { "title": "Amazon RDS ユーザーガイド：マルチ AZ 配置", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html" },
            { "title": "Amazon Route 53 デベロッパーガイド：ルーティングポリシー", "url": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html" },
            { "title": "Amazon Aurora ユーザーガイド：グローバルデータベース", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Match a disaster recovery strategy and AWS Backup setup to the RTO and RPO.",
          "title": "災害対策の戦略",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "すべての DR 設計は 2 つの数値で決まります。**RPO**（目標復旧時点）は、失ってもよいデータの量を時間で表したものです。**RTO**（目標復旧時間）は、停止していてよい時間です。数値が小さいほどコストは上がります。" },
            { "type": "table", "headers": ["戦略", "DR リージョンで動いているもの", "RTO / RPO", "コスト"], "rows": [
              ["バックアップと復元", "バックアップのみ（スナップショット、AWS Backup のコピー）", "数時間 / 数時間", "最低"],
              ["パイロットライト", "中核データはレプリケート。サーバーは停止中または未作成", "数十分 / 数分", "低"],
              ["ウォームスタンバイ", "スタック全体の、縮小版だが動作するコピー", "数分 / 数秒", "中"],
              ["マルチサイトのアクティブ/アクティブ", "両方のリージョンで本番環境全体がトラフィックを処理", "ほぼゼロ / ほぼゼロ", "最高"]
            ] },
            { "type": "ul", "items": [
              "**AWS Backup** は EBS、RDS、Aurora、DynamoDB、EFS、FSx、S3 などのバックアッププランを一元化し、**クロスリージョンとクロスアカウントのコピー**に対応します。",
              "**AWS Backup Vault Lock** は、管理者であっても削除できないようバックアップを改ざん不能にします（ランサムウェア対策）。",
              "**AWS Elastic Disaster Recovery** はサーバー（オンプレミスまたは EC2）を継続的にレプリケートし、数分で AWS 上に起動できるようにします。",
              "Infrastructure as Code（**AWS CloudFormation**）で、リージョンを素早く一貫して再構築できます。"
            ] },
            { "type": "callout", "kind": "note", "title": "パイロットライトとウォームスタンバイの違い", "text": "**パイロットライト**ではアプリサーバーは動いておらず、起動してスケールする必要があります。**ウォームスタンバイ**では小さなサイズですでに動いており、スケールアップするだけです。" },
            { "type": "scenario", "situation": "ある企業は、社内レポートアプリについて 4 時間のダウンタイムと 1 時間のデータ損失を許容でき、最も安い選択肢を求めています。", "question": "どの戦略が適していますか？", "answer": "AWS Backup で 1 時間ごとのバックアップを 2 つ目のリージョンにコピーする**バックアップと復元**です。それよりアクティブな方式は、RTO/RPO が求める以上のコストがかかります。" }
          ],
          "keyTerms": [
            { "term": "RPO", "def": "目標復旧時点：許容できる最大のデータ損失を時間で表したもの。" },
            { "term": "RTO", "def": "目標復旧時間：許容できる最大のダウンタイム。" },
            { "term": "パイロットライト", "def": "データはレプリケートされ、最小限の中核サービスは準備済みだが、アプリサーバーは停止している DR 戦略。" },
            { "term": "ウォームスタンバイ", "def": "縮小版で完全に動作するコピーを常に動かしておく DR 戦略。" },
            { "term": "AWS Backup Vault Lock", "def": "バックアップの削除や変更を防ぐ WORM 設定。" }
          ],
          "examTips": [
            "まず RTO/RPO の数値を読み、それを満たす最も安い戦略を選ぶ。",
            "サービスとアカウントをまたぐ、ポリシーベースの一元的なバックアップ → AWS Backup。",
            "オンプレミスのサーバーをレプリケートして AWS で素早く復旧 → Elastic Disaster Recovery。"
          ],
          "sources": [
            { "title": "Disaster Recovery of Workloads on AWS（ホワイトペーパー）", "url": "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-workloads-on-aws.html" },
            { "title": "AWS Backup デベロッパーガイド", "url": "https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "ある注文サービスには、ときどき数分間だけ通常の 10 倍のトラフィックが来て、処理層が過負荷になると注文が失われます。最小限の再設計で注文の消失を防ぐ変更はどれですか？",
      "options": ["処理層のインスタンスサイズを大きくする", "より大きな RDS インスタンスを使う", "Amazon CloudFront ディストリビューションを追加する", "注文のフロントエンドと処理層の間に Amazon SQS キューを置く"],
      "answer": [3],
      "explanation": "キューが急増を吸収し、ワーカーが自分のペースで処理できるため、何も失われません。インスタンスを大きくしても上限が上がるだけで、さらに大きな急増が来れば注文はやはり失われます。"
    },
    {
      "id": "d2-q2", "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "ワーカーがときどき同じ SQS メッセージを 2 回処理します。各メッセージの処理には約 90 秒かかります。キューはデフォルト設定です。最も可能性の高い修正はどれですか？",
      "options": ["可視性タイムアウトを処理時間より長くする", "メッセージの保持期間を短くする", "SNS トピックに切り替える", "ロングポーリングを有効にする"],
      "answer": [0],
      "explanation": "可視性タイムアウトのデフォルトは 30 秒なので、処理中にメッセージが再び見えるようになり、別のワーカーが取得します。ロングポーリングは空の受信を減らしますが、重複は防げません。"
    },
    {
      "id": "d2-q3", "skill": "2.1.1", "type": "multi", "difficulty": "medium",
      "question": "新しい顧客が登録すると、3 つの独立したサービス（ウェルカムメール、CRM 同期、不正スコアリング）がそれぞれイベントを処理する必要があり、1 つの障害が他に影響してはなりません。これを構築するコンポーネントはどれですか？（2 つ選択してください。）",
      "options": ["トピックをサブスクライブする、サービスごとの Amazon SQS キュー", "登録イベント用の Amazon SNS トピック", "3 つのサービスで共有する 1 つの SQS キュー", "Application Load Balancer", "Amazon Kinesis Data Firehose ストリーム"],
      "answer": [0, 1],
      "explanation": "SNS から SQS へのファンアウトでは、各サービスが独自の永続的なコピーを受け取り、独立して処理・再試行できます。1 つの共有キューでは各メッセージは 1 つのコンシューマーにしか届かないため、2 つのサービスがイベントを取りこぼします。"
    },
    {
      "id": "d2-q4", "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "動画処理ジョブは 1 ファイルあたり 40 分かかり、ファイルが S3 に置かれたときに起動されます。チームは管理するサーバーを持ちたくありません。ジョブを何で実行すべきですか？",
      "options": ["Amazon API Gateway", "EventBridge ルールで起動する AWS Fargate 上の Amazon ECS タスク", "AWS Lambda 関数", "毎分 S3 をポーリングする EC2 インスタンス"],
      "answer": [1],
      "explanation": "Fargate は管理するサーバーなしで必要なだけコンテナを実行でき、EventBridge は S3 のイベントでタスクを起動できます。Lambda は魅力的ですが 15 分で停止します。"
    },
    {
      "id": "d2-q5", "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "ローン承認プロセスには 8 つのステップがあり、数日かかることもある人による承認、不安定な信用調査 API の再試行、失敗時の補償ステップを含みます。最も適したサービスはどれですか？",
      "options": ["AWS Step Functions Standard ワークフロー", "AWS Step Functions Express ワークフロー", "互いを直接呼び出す Lambda 関数", "Amazon SQS FIFO キュー"],
      "answer": [0],
      "explanation": "Standard ワークフローは最大 1 年間実行でき、人による承認などのコールバック待ちに対応し、組み込みの再試行と catch 分岐を備えています。Express ワークフローは 5 分までに制限されるため、数日にわたる承認には適しません。"
    },
    {
      "id": "d2-q6", "skill": "2.1.3", "type": "single", "difficulty": "easy",
      "question": "ある企業は、クライアントの許可リスト用に AZ ごとに 1 つの静的 IP アドレスを公開する必要がある、TCP ベースのゲームサーバー用のロードバランサーを必要としています。どのロードバランサーを使うべきですか？",
      "options": ["Classic Load Balancer", "Gateway Load Balancer", "Network Load Balancer", "Application Load Balancer"],
      "answer": [2],
      "explanation": "Network Load Balancer はレイヤー 4 で TCP/UDP を扱い、AZ ごとの静的 IP または Elastic IP に対応します。ALB は HTTP/HTTPS のみを扱い、静的 IP を提供しません。"
    },
    {
      "id": "d2-q7", "skill": "2.1.3", "type": "multi", "difficulty": "medium",
      "question": "ウェブ層が 1 つの AZ の Auto Scaling グループで動いており、ユーザーセッションをインスタンスのメモリに保存しています。回復性を高める変更はどれですか？（2 つ選択してください。）",
      "options": ["セッションファイルにインスタンスストアボリュームを使う", "セッションデータを Amazon ElastiCache に移す", "Auto Scaling グループを少なくとも 2 つのアベイラビリティーゾーンに拡張する", "より大きなインスタンスを使う", "長い期間のスティッキーセッションを有効にする"],
      "answer": [1, 2],
      "explanation": "AZ への分散で単一 AZ の障害点がなくなり、外部のセッションストレージでインスタンスがステートレスになります。スティッキーセッションはユーザーを 1 つのインスタンスに留めるため、そのインスタンスが置き換えられるとやはりセッションが失われます。"
    },
    {
      "id": "d2-q8", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "RDS for PostgreSQL データベースは、自動フェイルオーバーで AZ の障害を乗り切る必要があります。また、レポート用のクエリがプライマリを遅くしています。両方のニーズに対応するソリューションはどれですか？",
      "options": ["1 時間ごとにスナップショットを取る", "マルチ AZ（インスタンス配置）のみを有効にする", "リードレプリカのみを追加する", "マルチ AZ を有効にし、レポート用にリードレプリカを追加する"],
      "answer": [3],
      "explanation": "マルチ AZ は自動フェイルオーバーを提供し、リードレプリカはレポートの負荷を肩代わりします。マルチ AZ インスタンス配置のスタンバイは読み取りを処理できないため、マルチ AZ だけではレポートの助けになりません。"
    },
    {
      "id": "d2-q9", "skill": "2.2.1", "type": "single", "difficulty": "hard",
      "question": "あるゲーム会社は、北米、欧州、アジアのプレイヤーが全員低レイテンシーで書き込め、リージョン全体に障害が起きてもデータが利用可能なデータベースを必要としています。最適な選択肢はどれですか？",
      "options": ["Amazon DynamoDB グローバルテーブル", "クロスリージョンリードレプリカを使う Amazon RDS", "Amazon ElastiCache Global Datastore", "Amazon Aurora Global Database"],
      "answer": [0],
      "explanation": "DynamoDB グローバルテーブルはマルチアクティブで、すべてのリージョンが読み書きを受け付けます。Aurora Global Database の書き込みリージョンは 1 つなので、他の大陸からの書き込みはそのリージョンまで移動します（書き込み転送を使っても送り先はそこです）。"
    },
    {
      "id": "d2-q10", "skill": "2.2.1", "type": "single", "difficulty": "easy",
      "question": "ある企業は、DNS を使ってユーザーの 10% を新しいバージョンのアプリケーションへ、90% を現行バージョンへ送りたいと考えています。どの Route 53 ルーティングポリシーが適していますか？",
      "options": ["フェイルオーバー", "位置情報", "レイテンシー", "加重"],
      "answer": [3],
      "explanation": "加重ルーティングは、レコードに割り当てた重みに従ってトラフィックを分割します。レイテンシールーティングはユーザーごとに最速のリージョンを選ぶもので、割合は設定できません。"
    },
    {
      "id": "d2-q11", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "ビジネス上重要なアプリは、別のリージョンで RTO 10 分、RPO 1 分未満を必要とし、本番環境全体を 2 つ動かすより低コストにしたいと考えています。どの DR 戦略が適していますか？",
      "options": ["パイロットライト", "マルチサイトのアクティブ/アクティブ", "バックアップと復元", "ウォームスタンバイ"],
      "answer": [3],
      "explanation": "ウォームスタンバイは、データが継続的にレプリケートされる縮小版の動作するスタックを維持するため、スケールアップするだけで済み、数分の RTO と数秒の RPO を満たします。パイロットライトではサーバーの起動と設定が必要で、10 分の RTO を逃すおそれがあります。"
    },
    {
      "id": "d2-q12", "skill": "2.2.2", "type": "multi", "difficulty": "medium",
      "question": "ある企業は、20 のアカウントにまたがる EBS、RDS、EFS のバックアップをポリシーベースで一元化し、ランサムウェアが削除できないコピーを別のリージョンに置きたいと考えています。使うべき機能はどれですか？（2 つ選択してください。）",
      "options": ["RDS 用の Amazon Data Lifecycle Manager", "毎晩の cron ジョブによる手動スナップショット", "S3 Transfer Acceleration", "AWS Backup Vault Lock", "AWS Organizations を通じたバックアップポリシーを使う AWS Backup"],
      "answer": [3, 4],
      "explanation": "AWS Backup はアカウントをまたいでバックアッププランを適用し、リージョンをまたいでコピーします。Vault Lock は復旧ポイントを改ざん不能にします。cron による手動スナップショットは運用の手間を増やし、削除からの保護もありません。"
    }
  ]
};

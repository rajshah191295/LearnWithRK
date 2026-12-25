/* Domain 3: Design High-Performing Architectures (24%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "高性能なアーキテクチャの設計",
  "weight": 24,
  "summary": "この分野では、負荷が増えても性能要件を満たすストレージ、コンピューティング、データベース、ネットワーク、データ取り込みのサービスを選ぶことが求められます。多くの問題はボトルネック（IOPS、レイテンシー、スループット、読み取り負荷、距離）を示し、最小限の変更でそれを取り除くサービスや設定を問います。",
  "objectives": [
    "ワークロードに合わせて、ブロック、ファイル、オブジェクトのストレージと適切なボリュームやファイルシステムの種類を選ぶ。",
    "性能のために EC2 ファミリー、プレイスメントグループ、スケーリングポリシー、サーバーレスの設定を選ぶ。",
    "目的別データベースを選び、キャッシュやリードレプリカを追加してレイテンシーを下げる。",
    "高速なネットワークのために CloudFront、Global Accelerator、Direct Connect、Transit Gateway を使う。",
    "スケールするストリーミング、分析、データ転送のパイプラインを設計する。"
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "高性能でスケーラブルなストレージソリューションの決定",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Choose block, file or object storage and tune it for IOPS, throughput and latency.",
          "title": "ブロック、ファイル、オブジェクトストレージの性能",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "まずアクセスパターンから考えます。**ブロック**ストレージ（EBS、インスタンスストア）は 1 つのインスタンス用のディスクです。**ファイル**ストレージ（EFS、FSx）は多数のクライアントで共有されます。**オブジェクト**ストレージ（S3）は、HTTP でアクセスする無制限のデータ向けです。" },
            { "type": "table", "headers": ["EBS タイプ", "種類", "適した用途"], "rows": [
              ["gp3", "汎用 SSD。IOPS とスループットをサイズとは独立して設定", "ほとんどのワークロード、ブートボリューム"],
              ["io2 Block Express", "プロビジョンド IOPS SSD。最高の IOPS と耐久性。マルチアタッチ", "持続的に高い IOPS が必要な重要データベース"],
              ["st1", "スループット最適化 HDD", "大きなシーケンシャル読み取り：ログ、データウェアハウス"],
              ["sc1", "コールド HDD", "めったにアクセスされないシーケンシャルデータを最低コストで"]
            ] },
            { "type": "ul", "items": [
              "**インスタンスストア**：非常に高速なローカル NVMe ですが、インスタンスが停止するとデータは失われます。キャッシュや一時領域に使います。",
              "**Amazon EFS**：Linux 向けの NFS で、自動でスケールし、マルチ AZ です。変動の大きい負荷には Elastic スループットモードを使います。",
              "**FSx for Windows File Server**：Active Directory と統合された SMB。",
              "**FSx for Lustre**：HPC や ML 向けの 1 ミリ秒未満のレイテンシー、数百 GB/s のスループット。S3 と連携します。",
              "**FSx for NetApp ONTAP / OpenZFS**：マルチプロトコルと NAS 機能のリフトアンドシフト。"
            ] },
            { "type": "h", "text": "S3 の性能" },
            { "type": "ul", "items": [
              "S3 は**プレフィックス**ごとにスケールします（それぞれ毎秒数千リクエスト）。非常に高いレートにはキーを複数のプレフィックスに分散させます。",
              "大きなオブジェクト（100 MB 超で推奨）や並列アップロードには**マルチパートアップロード**を使います。",
              "**S3 Transfer Acceleration** は CloudFront のエッジロケーションを通じて長距離のアップロードを高速化します。",
              "**バイト範囲のフェッチ**でオブジェクトの一部を並列に読み取ります。"
            ] },
            { "type": "scenario", "situation": "200 台の EC2 インスタンスで動くゲノミクスのパイプラインは、実行中に S3 の同じ 50 TB のデータセットを 1 ミリ秒未満のレイテンシーで読み取る必要があります。", "question": "どのストレージが適していますか？", "answer": "S3 バケットと連携した **Amazon FSx for Lustre** です。S3 のデータを高性能な並列ファイルシステムとしてすべてのインスタンスに提供し、結果を S3 に書き戻します。" }
          ],
          "keyTerms": [
            { "term": "IOPS", "def": "1 秒あたりの入出力操作数：小さなランダム読み書きの性能の指標。" },
            { "term": "スループット", "def": "1 秒あたりに移動するデータ量。通常は MB/s。大きなシーケンシャル I/O で重要です。" },
            { "term": "gp3", "def": "IOPS とスループットを設定できる汎用 SSD の EBS ボリューム。" },
            { "term": "インスタンスストア", "def": "ホストに物理的に接続された一時的なブロックストレージ。" },
            { "term": "Amazon FSx for Lustre", "def": "計算負荷の高いワークロード向けの高性能な並列ファイルシステム。" }
          ],
          "examTips": [
            "AZ をまたぐ共有 Linux ファイルシステム → EFS。AD 連携の Windows/SMB → FSx for Windows。",
            "S3 のデータを使う HPC → FSx for Lustre。",
            "データが停止/起動後も残る必要がある → インスタンスストアは不可。"
          ],
          "sources": [
            { "title": "Amazon EBS ユーザーガイド：ボリュームの種類", "url": "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html" },
            { "title": "Amazon S3 ユーザーガイド：パフォーマンスの設計パターン", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html" },
            { "title": "Amazon FSx for Lustre ユーザーガイド", "url": "https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "高性能で伸縮性のあるコンピューティングソリューションの設計",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Match EC2 families, placement groups, scaling policies and Lambda settings to performance needs.",
          "title": "伸縮性のあるコンピューティング：EC2、スケーリングポリシー、サーバーレスの性能",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "ボトルネックに合わせて**インスタンスファミリー**を選びます：**C**（コンピューティング）、**R/X**（メモリ）、**I/D**（ストレージ I/O）、**P/G/Inf/Trn**（アクセラレーター）、**M/T**（バランス型、バースト可能）。**Graviton**（g 付き）はコストパフォーマンスが高いことが多いです。" },
            { "type": "table", "headers": ["プレイスメントグループ", "配置", "用途"], "rows": [
              ["クラスター", "1 つの AZ 内で密集して配置", "ノード間の最低レイテンシーと最高スループット (HPC)"],
              ["分散", "各インスタンスを別々のハードウェアに配置（AZ あたり最大 7 台）", "同時に故障してはならない少数の重要なインスタンス"],
              ["パーティション", "インスタンスのグループを別々のラックに配置", "大規模な分散システム：HDFS、Cassandra、Kafka"]
            ] },
            { "type": "h", "text": "Auto Scaling ポリシー" },
            { "type": "ul", "items": [
              "**ターゲット追跡**：メトリクスを一定の値（例：CPU 50%）に保ちます。最も簡単な標準の選択です。",
              "**ステップスケーリング**：アラームの超過が大きいほど多くの容量を追加します。",
              "**スケジュール**：既知のピーク（平日の毎朝 08:00 など）。",
              "**予測**：機械学習で日次・週次のパターンを予測し、前もってスケールします。",
              "**ウォームプール**は事前に初期化したインスタンスを保持し、遅い起動時間を短縮します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "Lambda の性能", "text": "Lambda の CPU は**メモリ**に比例して増えるため、メモリを増やすと関数が速くなり、かえって安くなることもあります。レイテンシーが重要な API のコールドスタートをなくすには**プロビジョニングされた同時実行**を、1 つの関数の容量に上限を設けたり確保したりするには**予約された同時実行**を使います。" },
            { "type": "scenario", "situation": "密結合の気象シミュレーションが 32 台のインスタンスで動いており、大半の時間をノード間のメッセージ待ちに費やしています。", "question": "性能を最も改善するものは何ですか？", "answer": "対応するインスタンスタイプで **Elastic Fabric Adapter** (EFA) を使い、インスタンスを**クラスタープレイスメントグループ**で起動します。ノード間で最もレイテンシーが低く、帯域幅が最も高いネットワークが得られます。" }
          ],
          "keyTerms": [
            { "term": "クラスタープレイスメントグループ", "def": "低レイテンシーのネットワークのため、1 つの AZ 内でインスタンスを近くに配置します。" },
            { "term": "Elastic Fabric Adapter", "def": "OS バイパス通信に対応した HPC と ML 向けのネットワークインターフェイス。" },
            { "term": "ターゲット追跡スケーリング", "def": "メトリクスを目標値付近に保つよう容量を調整するポリシー。" },
            { "term": "予測スケーリング", "def": "履歴に基づいて、予測される需要に先立ってスケールすること。" },
            { "term": "プロビジョニングされた同時実行", "def": "コールドスタートを避けるため、事前に初期化された Lambda の実行環境。" }
          ],
          "examTips": [
            "既知の日次ピーク → ターゲット追跡だけでなく、スケジュールまたは予測スケーリング。",
            "インスタンス間の最低レイテンシー → クラスタープレイスメントグループ。",
            "Lambda のコールドスタートがレイテンシーを悪化させる → プロビジョニングされた同時実行。"
          ],
          "sources": [
            { "title": "Amazon EC2 ユーザーガイド：プレイスメントグループ", "url": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-groups.html" },
            { "title": "Amazon EC2 Auto Scaling：スケーリングポリシー", "url": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scale-based-on-demand.html" },
            { "title": "AWS Lambda：プロビジョニングされた同時実行の設定", "url": "https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html" }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "高性能なデータベースソリューションの決定",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Choose a purpose-built database and add read replicas, RDS Proxy or caching for performance.",
          "title": "データベースの選択と高速化",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "AWS は**目的別データベース**を提供しています。まずデータモデルとアクセスパターンを合わせ、それから調整します。" },
            { "type": "table", "headers": ["要件", "サービス"], "rows": [
              ["リレーショナル、既存のエンジン（MySQL、PostgreSQL、Oracle、SQL Server）", "Amazon RDS"],
              ["リレーショナル、より高い性能と高速フェイルオーバー、MySQL/PostgreSQL 互換", "Amazon Aurora"],
              ["あらゆる規模のキーバリュー、1 桁ミリ秒のレイテンシー、サーバーレス", "Amazon DynamoDB"],
              ["データウェアハウス、大規模データに対する複雑な SQL 分析", "Amazon Redshift"],
              ["JSON ドキュメント、MongoDB 互換", "Amazon DocumentDB"],
              ["グラフの関係性（ソーシャル、不正のネットワーク）", "Amazon Neptune"],
              ["時系列（IoT、メトリクス）", "Amazon Timestream"],
              ["Cassandra 互換のワイドカラム", "Amazon Keyspaces"]
            ] },
            { "type": "h", "text": "読み取りを速くする" },
            { "type": "ul", "items": [
              "**リードレプリカ**（RDS は最大 15、Aurora は最大 15）で読み取りの多いトラフィックを肩代わりします。Aurora の**リーダーエンドポイント**はそれらに負荷を分散します。",
              "**RDS Proxy** は接続をプールします。多数の Lambda 関数が接続を開く場合に不可欠です。",
              "**ElastiCache**（Redis OSS、Valkey、Memcached）はクエリ結果をメモリにキャッシュします。Redis 互換エンジンはレプリケーションと永続化も提供します。",
              "**DynamoDB Accelerator (DAX)** は DynamoDB 用のインメモリキャッシュで、マイクロ秒の読み取りを実現し、クライアント以外のコードの書き換えは不要です。"
            ] },
            { "type": "callout", "kind": "note", "title": "キャッシュ戦略", "text": "**遅延読み込み**はキャッシュミス時にキャッシュを埋めます（要求されたデータだけがキャッシュされますが、初回の読み取りは遅く、データが古くなることがあります）。**書き込みスルー**は書き込みのたびにキャッシュを更新します（データは新鮮ですが、誰も読まないものまでキャッシュします）。古さを抑えるには **TTL** を付けます。" },
            { "type": "scenario", "situation": "Lambda で構築したサーバーレス API が、トラフィックの急増時に Aurora MySQL データベースの接続数の上限を使い果たしています。", "question": "最善の修正は何ですか？", "answer": "Lambda と Aurora の間に **Amazon RDS Proxy** を置きます。接続をプールして再利用するため、数千の同時実行関数が少数のデータベース接続を共有できます。" }
          ],
          "keyTerms": [
            { "term": "目的別データベース", "def": "特定のデータモデルやアクセスパターン向けに設計されたデータベースエンジン。" },
            { "term": "Amazon RDS Proxy", "def": "RDS と Aurora の接続をプールするマネージドなデータベースプロキシ。" },
            { "term": "DAX", "def": "DynamoDB Accelerator。DynamoDB 用のインメモリキャッシュ。" },
            { "term": "遅延読み込み", "def": "キャッシュミスが起きて初めてデータをキャッシュに読み込むキャッシュ戦略。" },
            { "term": "リーダーエンドポイント", "def": "レプリカに接続を分散させる Aurora のエンドポイント。" }
          ],
          "examTips": [
            "読み取りの多いリレーショナルの負荷 → リードレプリカまたは ElastiCache。",
            "DynamoDB の読み取りにマイクロ秒が必要 → DAX。",
            "Lambda からの接続が多すぎる → RDS Proxy。"
          ],
          "sources": [
            { "title": "AWS 意思決定ガイド：AWS データベースサービスの選択", "url": "https://docs.aws.amazon.com/decision-guides/latest/databases-on-aws-how-to-choose/databases-on-aws-how-to-choose.html" },
            { "title": "Amazon RDS ユーザーガイド：RDS Proxy", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html" },
            { "title": "Amazon DynamoDB デベロッパーガイド：DAX", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html" }
          ]
        }
      ]
    },
    {
      "id": "3.4",
      "title": "高性能でスケーラブルなネットワークアーキテクチャの決定",
      "lessons": [
        {
          "id": "3.4.1",
          "skill": "Pick CloudFront, Global Accelerator, Direct Connect, VPN, Transit Gateway or peering for network performance.",
          "title": "エッジ、ハイブリッド、マルチ VPC のネットワーク",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "ネットワークの問題は、たいてい**距離**（リージョンから遠いユーザー）、データセンターとの**ハイブリッド**接続、互いに通信する必要がある**多数の VPC** のいずれかについてです。" },
            { "type": "table", "headers": ["サービス", "何を高速化するか", "注記"], "rows": [
              ["Amazon CloudFront", "エッジキャッシュによる HTTP(S) コンテンツと API", "静的・動的コンテンツ。Lambda@Edge と CloudFront Functions"],
              ["AWS Global Accelerator", "AWS バックボーン上の TCP/UDP トラフィック", "2 つの静的エニーキャスト IP、高速なリージョン間フェイルオーバー、キャッシュなし"],
              ["AWS Direct Connect", "AWS へのプライベートな専用回線", "安定したレイテンシー、高帯域幅。開通に数週間。デフォルトでは暗号化されない"],
              ["AWS Site-to-Site VPN", "インターネット上の暗号化された IPsec トンネル", "素早く設定できる。Direct Connect のバックアップ"],
              ["AWS Transit Gateway", "多数の VPC とオンプレミスネットワークのハブ", "推移的ルーティング、数千の VPC までスケール"],
              ["VPC ピアリング", "2 つの VPC 間の直接接続", "推移的ルーティング不可。CIDR の重複不可"]
            ] },
            { "type": "ul", "items": [
              "Direct Connect で暗号化が必要 → **Direct Connect 上で IPsec VPN** を使うか、対応する接続で MACsec を使います。",
              "Direct Connect に回復性が必要 → **2 つのロケーション**で 2 つの接続を用意するか、Direct Connect と VPN のバックアップを組み合わせます。",
              "完全なルーティングなしで多数の VPC にサービスをプライベートに共有 → **PrivateLink**。"
            ] },
            { "type": "callout", "kind": "tip", "title": "CloudFront か Global Accelerator か？", "text": "キャッシュ可能な HTTP コンテンツ → **CloudFront**。HTTP 以外（ゲームの UDP、IoT の TCP）、静的 IP、リージョン間の高速フェイルオーバー → **Global Accelerator**。" },
            { "type": "scenario", "situation": "ある企業は、複数アカウントにまたがる 30 の VPC と 2 つのデータセンターを持っています。ピアリング接続の管理が不可能になっています。", "question": "何で置き換えるべきですか？", "answer": "AWS RAM で共有した **AWS Transit Gateway** です。各 VPC と VPN または Direct Connect ゲートウェイを 1 回ずつアタッチし、ルートテーブルでどのネットワーク同士が通信できるかを制御します。" }
          ],
          "keyTerms": [
            { "term": "エッジロケーション", "def": "ユーザーの近くでコンテンツをキャッシュして配信する CloudFront の拠点。" },
            { "term": "AWS Global Accelerator", "def": "静的エニーキャスト IP を使い、ユーザーのトラフィックを AWS のグローバルネットワーク経由でルーティングします。" },
            { "term": "AWS Direct Connect", "def": "自社拠点から AWS への専用のプライベートネットワーク接続。" },
            { "term": "Transit Gateway", "def": "VPC とオンプレミスネットワークを接続するリージョン単位のネットワークハブ。" },
            { "term": "推移的ルーティング", "def": "あるネットワークを経由して別のネットワークに到達するトラフィック。VPC ピアリングでは許可されません。" }
          ],
          "examTips": [
            "多数の VPC のハブアンドスポーク → Transit Gateway。",
            "安定した高帯域幅のプライベート接続 → Direct Connect。素早く用意できる暗号化接続 → VPN。",
            "静的 IP とグローバルな TCP/UDP の高速化 → Global Accelerator。"
          ],
          "sources": [
            { "title": "Amazon CloudFront デベロッパーガイド", "url": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html" },
            { "title": "AWS Global Accelerator デベロッパーガイド", "url": "https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html" },
            { "title": "Amazon VPC Transit Gateway", "url": "https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html" }
          ]
        }
      ]
    },
    {
      "id": "3.5",
      "title": "高性能なデータ取り込みと変換のソリューションの決定",
      "lessons": [
        {
          "id": "3.5.1",
          "skill": "Design streaming, analytics and data transfer pipelines with Kinesis, Glue, Athena, DataSync and the Snow Family.",
          "title": "データの取り込み、分析、転送",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "データ取り込みの問題では、データがどう届くか（ストリーミングかバッチか、ネットワーク経由かデバイスか）と、どこで変換・クエリするかが問われます。" },
            { "type": "table", "headers": ["サービス", "用途"], "rows": [
              ["Amazon Kinesis Data Streams", "カスタムコンシューマーによるリアルタイムストリーム。シャードを管理するかオンデマンドモードを使う。最大 365 日の再生"],
              ["Amazon Data Firehose", "S3、Redshift、OpenSearch、HTTP へのストリームのフルマネージド配信。バッファリングと簡単な変換"],
              ["Amazon MSK", "Kafka API を使うチーム向けのマネージドな Apache Kafka"],
              ["AWS Glue", "サーバーレス ETL と、テーブルスキーマのデータカタログ"],
              ["Amazon Athena", "S3 のデータに直接実行するサーバーレス SQL。スキャンしたデータ量で課金"],
              ["Amazon EMR", "ビッグデータ処理のためのマネージドな Spark、Hadoop、Hive クラスター"],
              ["AWS Lake Formation", "きめ細かな権限でデータレイクを構築・統制"],
              ["Amazon QuickSight", "ビジネスインテリジェンスのダッシュボード"]
            ] },
            { "type": "h", "text": "AWS へのデータの移動" },
            { "type": "ul", "items": [
              "**AWS DataSync**：NFS/SMB/HDFS/オブジェクトストレージから S3、EFS、FSx への、オンラインでスケジュール可能な高速コピー。",
              "**AWS Snowball Edge**：ネットワークが遅すぎるときに数十 TB からペタバイト規模のデータを運ぶ物理デバイス。エッジコンピューティングにも使えます。",
              "**AWS Transfer Family**：S3 や EFS に保存するマネージドな SFTP、FTPS、FTP、AS2 エンドポイント。",
              "**AWS Storage Gateway**：ハイブリッドアクセス — S3 File Gateway（NFS/SMB から S3）、Volume Gateway（iSCSI）、Tape Gateway（仮想テープ）。",
              "**AWS DMS**：データベースを移行し、継続的にレプリケートします。エンジンを変更する場合は Schema Conversion Tool を使います。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "S3 のデータを **Parquet などの列指向形式**に変換してパーティション分割します。Athena がスキャンするデータが減るため、クエリが速く安くなります。" },
            { "type": "scenario", "situation": "ある企業は、すでに混雑している 1 Gbps 回線のデータセンターから、600 TB を 3 週間以内に移す必要があります。", "question": "どの方法が適していますか？", "answer": "**AWS Snowball Edge** デバイスを複数注文します。1 Gbps では、全速力でも 600 TB に 2 か月をはるかに超える時間がかかるため、オフライン転送の方が速く、その後の変更分は DataSync でコピーできます。" }
          ],
          "keyTerms": [
            { "term": "シャード", "def": "Kinesis データストリームの容量の単位。" },
            { "term": "Amazon Data Firehose", "def": "ストリーミングデータをストレージや分析の送信先に読み込むマネージドサービス。" },
            { "term": "AWS Glue Data Catalog", "def": "Athena、EMR、Redshift Spectrum が使うテーブル定義の中央メタデータストア。" },
            { "term": "AWS DataSync", "def": "データのコピーを自動化・高速化するオンラインのデータ転送サービス。" },
            { "term": "列指向形式", "def": "分析を速くするためにデータを列ごとに格納する、Parquet などのファイル形式。" }
          ],
          "examTips": [
            "コードなしでストリーミングデータを S3/Redshift に読み込む → Firehose。カスタムのリアルタイムコンシューマー → Data Streams。",
            "サーバーなしで S3 にアドホック SQL → Athena。",
            "巨大なデータ、遅い回線、厳しい期限 → Snowball Edge。継続的なオンライン同期 → DataSync。"
          ],
          "sources": [
            { "title": "Amazon Kinesis Data Streams デベロッパーガイド", "url": "https://docs.aws.amazon.com/streams/latest/dev/introduction.html" },
            { "title": "Amazon Athena ユーザーガイド", "url": "https://docs.aws.amazon.com/athena/latest/ug/what-is.html" },
            { "title": "AWS DataSync ユーザーガイド", "url": "https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "EC2 上の自己管理型データベースは、安定した 1 ミリ秒未満のレイテンシーで持続的に 60,000 IOPS を必要とし、データは停止後も保持される必要があります。どのストレージを使うべきですか？",
      "options": ["EBS st1", "インスタンスストア", "EBS io2 Block Express", "Amazon EFS"],
      "answer": [2],
      "explanation": "io2 Block Express は、永続的なブロックストレージで高く安定したプロビジョンド IOPS を提供します。インスタンスストアは高速ですが、インスタンスが停止するとデータが失われます。"
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "3 つの AZ にある数十台の Linux EC2 インスタンスが、自動的に拡張する共有の POSIX ファイルシステムを必要としています。どのサービスが適していますか？",
      "options": ["Amazon S3 Glacier", "Amazon FSx for Windows File Server", "Amazon EFS", "マルチアタッチを使う Amazon EBS"],
      "answer": [2],
      "explanation": "EFS は、AZ にまたがって自動的にスケールする Linux 向けのマネージドな NFS ファイルシステムです。EBS のマルチアタッチは特定のボリュームタイプで 1 つの AZ 内でのみ機能し、クラスター対応のファイルシステムが必要です。"
    },
    {
      "id": "d3-q3", "skill": "3.1.1", "type": "multi", "difficulty": "medium",
      "question": "世界中のユーザーが 1 つの S3 バケットに 5 GB の動画ファイルをアップロードしており、遅くて失敗するアップロードに不満を持っています。最も効果的な変更はどれですか？（2 つ選択してください。）",
      "options": ["バケットを S3 One Zone-IA に切り替える", "S3 Transfer Acceleration を有効にする", "S3 のバージョニングを有効にする", "マルチパートアップロードを使う", "S3 サーバーアクセスログを有効にする"],
      "answer": [1, 3],
      "explanation": "マルチパートアップロードはパートを並列に送り、失敗したパートだけを再試行します。Transfer Acceleration はアップロードを近くのエッジロケーション経由でルーティングします。バージョニングとログはアップロード速度には何の効果もありません。"
    },
    {
      "id": "d3-q4", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "あるEC サイトのトラフィックは平日の毎朝 09:00 に急増し、新しいインスタンスが使えるようになるまで 8 分かかるため、ユーザーは毎朝遅いページを目にします。最善の修正はどれですか？",
      "options": ["CPU だけのターゲット追跡ポリシーを使う", "一日中より大きなインスタンスタイプを使う", "サイトをクラスタープレイスメントグループに移す", "スケジュールまたは予測スケーリングを追加し、09:00 前に容量を増やす"],
      "answer": [3],
      "explanation": "スケジュールまたは予測スケーリングは既知のピークに先立ってインスタンスを起動し、8 分の準備時間をカバーします。ターゲット追跡は負荷が上がってから反応するため、ユーザーはやはり遅い時間帯を経験します。"
    },
    {
      "id": "d3-q5", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "AWS Lambda 上のレイテンシーに敏感な API で、静かな期間の後の最初のリクエストの応答が遅くなります。何を設定すべきですか？",
      "options": ["プロビジョニングされた同時実行", "デッドレターキュー", "予約された同時実行", "より大きな /tmp ストレージサイズ"],
      "answer": [0],
      "explanation": "プロビジョニングされた同時実行は実行環境を初期化済みの状態に保ち、コールドスタートの遅延をなくします。予約された同時実行は同時実行数に上限を設けたり確保したりするだけで、事前にウォームアップはしません。"
    },
    {
      "id": "d3-q6", "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "DynamoDB テーブルが商品カタログを支えており、非常に多くの繰り返し読み取りでマイクロ秒の応答時間が必要になりました。コードの変更は最小限にする必要があります。何を追加すべきですか？",
      "options": ["Amazon Redshift", "DynamoDB Accelerator (DAX)", "DynamoDB グローバルテーブル", "Aurora リードレプリカ"],
      "answer": [1],
      "explanation": "DAX は DynamoDB 互換のインメモリキャッシュで、クライアントの変更だけでマイクロ秒の読み取りを実現します。グローバルテーブルはリージョン間でレプリケートするもので、読み取りを 1 桁ミリ秒より速くはしません。"
    },
    {
      "id": "d3-q7", "skill": "3.3.1", "type": "single", "difficulty": "easy",
      "question": "不正対策チームは、「このアカウントと電話番号を共有するアカウントとデバイスを共有しているのはどのアカウントか」といった関係をミリ秒で照会する必要があります。どのデータベースが適していますか？",
      "options": ["Amazon RDS for MySQL", "Amazon Keyspaces", "Amazon Timestream", "Amazon Neptune"],
      "answer": [3],
      "explanation": "Neptune は、何段階にもわたる関係を素早くたどるために作られたグラフデータベースです。リレーショナルデータベースでもモデル化できますが、グラフが大きくなると多段の結合を伴うクエリが遅くなります。"
    },
    {
      "id": "d3-q8", "skill": "3.3.1", "type": "multi", "difficulty": "hard",
      "question": "Amazon RDS for MySQL 上のニュースサイトは、同じ記事が何百万回も読まれるため、速報時に遅くなります。データベースの負荷を最も減らすアクションはどれですか？（2 つ選択してください。）",
      "options": ["記事のクエリをキャッシュするために Amazon ElastiCache を追加する", "バックアップの保持期間を延ばす", "RDS リードレプリカを追加し、読み取りトラフィックをそちらに送る", "マルチ AZ を有効にする", "ストレージを gp3 から st1 に切り替える"],
      "answer": [0, 2],
      "explanation": "キャッシュは繰り返しの読み取りをメモリから返し、リードレプリカは残りの読み取りを分散します。マルチ AZ は魅力的に見えますが、そのスタンバイ（インスタンス配置）は読み取りを処理せず、可用性を高めるだけです。"
    },
    {
      "id": "d3-q9", "skill": "3.4.1", "type": "single", "difficulty": "medium",
      "question": "マルチプレイヤーゲームは UDP を使い、世界中のプレイヤーが 2 つのリージョンのサーバーに接続します。企業はジッターの低減、2 つの静的 IP アドレス、リージョン間の高速フェイルオーバーを求めています。どのサービスが適していますか？",
      "options": ["Amazon CloudFront", "AWS Direct Connect", "AWS Global Accelerator", "Amazon Route 53 のレイテンシールーティング"],
      "answer": [2],
      "explanation": "Global Accelerator は 2 つの静的エニーキャスト IP と素早いリージョン間フェイルオーバーで、TCP と UDP を AWS バックボーン経由で運びます。CloudFront は HTTP(S) コンテンツ向けで、生の UDP のゲームトラフィック向けではありません。"
    },
    {
      "id": "d3-q10", "skill": "3.4.1", "type": "single", "difficulty": "medium",
      "question": "ある企業は、データセンターから AWS への安定した 10 Gbps のプライベート接続を必要としており、トラフィックは暗号化されなければなりません。要件を満たす設計はどれですか？",
      "options": ["AWS Direct Connect 接続上の IPsec Site-to-Site VPN", "HTTPS を使う Amazon CloudFront", "データセンターへの VPC ピアリング", "AWS Direct Connect のみ"],
      "answer": [0],
      "explanation": "Direct Connect は安定した帯域幅を提供し、その上の IPsec VPN が暗号化を加えます。Direct Connect だけではプライベートですがデフォルトでは暗号化されず、そこが引っかけです。"
    },
    {
      "id": "d3-q11", "skill": "3.5.1", "type": "single", "difficulty": "easy",
      "question": "クリックストリームのイベントを、管理するサーバーやカスタムコンシューマーなしで、圧縮した Parquet 形式でほぼリアルタイムに S3 に配信する必要があります。最も適したサービスはどれですか？",
      "options": ["Amazon SQS", "AWS DataSync", "Amazon Data Firehose", "EC2 上のカスタムコンシューマーを使う Amazon Kinesis Data Streams"],
      "answer": [2],
      "explanation": "Firehose はフルマネージドで、データをバッファリング・圧縮し、S3 に配信する前にレコードを Parquet に変換できます。Data Streams では自分で構築・運用するコンシューマーが必要です。"
    },
    {
      "id": "d3-q12", "skill": "3.5.1", "type": "multi", "difficulty": "medium",
      "question": "アナリストが S3 の CSV ログに Amazon Athena でアドホック SQL を実行しています。クエリが遅く高価です。最も効果的な変更はどれですか？（2 つ選択してください。）",
      "options": ["データを Apache Parquet に変換する", "S3 Transfer Acceleration を有効にする", "S3 バケットのストレージクォータを増やす", "データを日付でパーティション分割する", "データを S3 Glacier Flexible Retrieval に移す"],
      "answer": [0, 3],
      "explanation": "列指向の Parquet ファイルと日付によるパーティションで Athena がスキャンするデータが大幅に減り、時間とコストが下がります（Athena はスキャンしたデータ量で課金）。Glacier に移すと、Athena でデータを直接クエリできなくなります。"
    }
  ]
};

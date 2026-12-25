/* Domain 4: Design Cost-Optimized Architectures (20%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "コストを最適化したアーキテクチャの設計",
  "weight": 20,
  "summary": "この分野では、最小のコストで要件を満たせるかが問われます。ストレージクラスとライフサイクルルール、コンピューティングのパターンごとの適切な購入オプション、費用対効果の高いデータベースのキャパシティモード、不要なデータ転送料金を避けるネットワーク経路を選び、AWS のコストツールで支出を追跡します。",
  "objectives": [
    "アクセスパターンから S3 のストレージクラスとライフサイクルルールを選ぶ。",
    "Cost Explorer、Budgets、タグ、コストと使用状況レポートで支出を可視化・管理する。",
    "ワークロードごとにオンデマンド、Savings Plans、リザーブドインスタンス、スポットを組み合わせる。",
    "コンピューティングを適正化し、安くなる場面ではサーバーレスを選ぶ。",
    "要件を損なわずにデータベースとデータ転送のコストを下げる。"
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "コストを最適化したストレージソリューションの設計",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Choose S3 storage classes, lifecycle rules and EBS/EFS options from access patterns.",
          "title": "ストレージクラスとライフサイクル",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "ストレージのコストは、**データがどのくらいの頻度で読まれるか**と、**どのくらい速く取り出す必要があるか**で決まります。コールドなクラスほど保存は安いですが、取り出しに料金がかかり、**最小保存期間**があります。" },
            { "type": "table", "headers": ["S3 クラス", "アクセスパターン", "注記"], "rows": [
              ["S3 Standard", "頻繁", "取り出し料金なし。マルチ AZ"],
              ["S3 Intelligent-Tiering", "不明、または変化する", "オブジェクトを階層間で自動的に移動。オブジェクトごとに少額のモニタリング料金。取り出し料金なし"],
              ["S3 Standard-IA", "低頻度だが、ミリ秒での取り出しが必要", "最小 30 日。取り出し料金あり"],
              ["S3 One Zone-IA", "低頻度で、再作成できるデータ", "単一 AZ。Standard-IA より安価"],
              ["S3 Glacier Instant Retrieval", "四半期に 1 回程度、ミリ秒", "最小 90 日"],
              ["S3 Glacier Flexible Retrieval", "アーカイブ、数分から数時間", "最小 90 日。一括取り出しは無料"],
              ["S3 Glacier Deep Archive", "アーカイブ、めったに読まない、最大 12–48 時間", "最低コスト。最小 180 日"]
            ] },
            { "type": "ul", "items": [
              "**ライフサイクルルール**は、N 日後にオブジェクトをよりコールドなクラスへ移行し、古いオブジェクトや最新でないバージョンを失効させます。",
              "**S3 Storage Lens** と **Storage Class Analysis** で、適切な移行時期を見つけます。",
              "同じ性能なら通常 **EBS gp3** の方が gp2 より安価です。アタッチされていないボリュームは削除し、古いスナップショットは**スナップショットアーカイブ階層**に移します。",
              "ライフサイクル管理を伴う **EFS 低頻度アクセス / アーカイブ**クラスで、ファイルストレージのコストを下げます。"
            ] },
            { "type": "callout", "kind": "warning", "title": "最小期間に注意", "text": "2 週間後に削除されるオブジェクトを Standard-IA に移すと、30 日分の最小料金を払うため**かえって高くなる**ことがあります。また、IA クラスでは小さなオブジェクト（128 KB 未満）も 128 KB として課金されます。" },
            { "type": "scenario", "situation": "あるメディア企業は未編集の映像を保管しています。最初の 30 日間は頻繁に編集され、その後 1 年間はほとんど触られず、その後は 7 年間保管する必要がありますが、ほぼ読まれません。", "question": "最も費用対効果の高い計画は何ですか？", "answer": "最初の 30 日は S3 Standard、ライフサイクルで **Standard-IA**（または Glacier Instant Retrieval）に移行し、1 年後に **Glacier Deep Archive** へ移行し、保持期間の終わりに失効ルールを設定します。" }
          ],
          "keyTerms": [
            { "term": "ストレージクラス", "def": "独自の料金、可用性、取り出し特性を持つ S3 の階層。" },
            { "term": "ライフサイクルルール", "def": "オブジェクトを自動的に移行または失効させる S3 の設定。" },
            { "term": "S3 Intelligent-Tiering", "def": "使用状況に基づいてオブジェクトをアクセス階層間で移動させるクラス。" },
            { "term": "最小保存期間", "def": "あるクラスのオブジェクトに対して課金される最小日数。" },
            { "term": "取り出し料金", "def": "IA クラスや Glacier クラスからデータを読み出す際の GB あたりの料金。" }
          ],
          "examTips": [
            "予測できないアクセス → Intelligent-Tiering。",
            "再作成できる低頻度のデータ → One Zone-IA。",
            "アーカイブの読み出しが 12 時間以内なら問題ない → Glacier Deep Archive。"
          ],
          "sources": [
            { "title": "Amazon S3 ユーザーガイド：ストレージクラス", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html" },
            { "title": "Amazon S3 ユーザーガイド：オブジェクトのライフサイクルの管理", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html" }
          ]
        },
        {
          "id": "4.1.2",
          "skill": "See and control spending with Cost Explorer, Budgets, cost allocation tags, the Cost and Usage Report and Trusted Advisor.",
          "title": "コストの可視化とガバナンス",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "見えないものは最適化できません。AWS には、それぞれ異なるコストの問いに答えるツールがいくつかあります。" },
            { "type": "table", "headers": ["ツール", "答える問い"], "rows": [
              ["AWS Cost Explorer", "サービス、アカウント、タグ別にいくら使い、今後の予測はどうか？ Savings Plans と RI の推奨も"],
              ["AWS Budgets", "コスト、使用量、カバレッジがしきい値を超えたときにアラートまたはアクション"],
              ["AWS コストと使用状況レポート（データエクスポート）", "最も詳細な明細単位の請求データ。S3 に配信され、Athena や QuickSight で利用"],
              ["コスト配分タグ", "このコストはどのチーム、プロジェクト、環境のものか？"],
              ["AWS Cost Anomaly Detection", "支出が突然、予期せず跳ね上がっていないか？"],
              ["AWS Trusted Advisor", "アイドル状態のロードバランサー、使用率の低いインスタンス、アタッチされていないボリュームなど"],
              ["AWS Pricing Calculator", "計画中のアーキテクチャはいくらかかるか？"]
            ] },
            { "type": "ul", "items": [
              "レポートに表示される前に、請求コンソールで**ユーザー定義のコスト配分タグ**を有効化します。",
              "AWS Organizations の**一括請求**を使い、ボリュームディスカウントや Savings Plans がアカウント間で適用されるようにします。",
              "**Budgets のアクション**は、予算を超えたときに IAM ポリシーや SCP を適用したり、インスタンスを停止したりできます。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "「月間支出が 10,000 ドルを超える見込みになったら財務チームに通知する」→ 予測ベースのアラートを使う **AWS Budgets**。実際の請求額だけを見る CloudWatch の請求アラームではありません。" },
            { "type": "scenario", "situation": "経営陣は、15 のアカウントにまたがる製品チームごとのコストを示す月次のチャージバックレポートを求めています。", "question": "アーキテクトは何を設定すべきですか？", "answer": "（タグポリシーで）**チームのコスト配分タグ**を強制し、請求で有効化し、タグでグループ化した **Cost Explorer** でレポートします。詳細が必要ならコストと使用状況レポートを Athena でクエリします。" }
          ],
          "keyTerms": [
            { "term": "AWS Cost Explorer", "def": "AWS のコストと使用量を表示、分析、予測するツール。" },
            { "term": "AWS Budgets", "def": "コストや使用量のしきい値を設定し、アラートと任意のアクションを実行します。" },
            { "term": "コスト配分タグ", "def": "コストをそのタグでグループ化できるよう、請求用に有効化したタグ。" },
            { "term": "一括請求", "def": "組織内の全アカウントを 1 つの請求にまとめ、割引を共有する仕組み。" },
            { "term": "コストと使用状況レポート", "def": "S3 に配信される、最も詳細な AWS の請求データセット。" }
          ],
          "examTips": [
            "予測される支出でアラート → AWS Budgets。",
            "チーム/プロジェクトごとのコスト → コスト配分タグ。",
            "アイドル状態や使用率の低いリソースを素早く見つける → Trusted Advisor または Compute Optimizer。"
          ],
          "sources": [
            { "title": "AWS コスト管理ユーザーガイド：Cost Explorer", "url": "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html" },
            { "title": "AWS コスト管理ユーザーガイド：AWS Budgets", "url": "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html" }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "コストを最適化したコンピューティングソリューションの設計",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Combine On-Demand, Savings Plans, Reserved Instances and Spot, and right-size with Compute Optimizer and Graviton.",
          "title": "EC2 の購入オプションと適正化",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "各**使用パターン**を料金モデルに合わせます。実際のフリートの多くは組み合わせています：コミットしたベースライン、ピーク用のオンデマンド、中断できるものにはスポット。" },
            { "type": "table", "headers": ["オプション", "オンデマンドと比べた割引", "適した用途"], "rows": [
              ["オンデマンド", "なし", "短期、予測できない、または新しいワークロード"],
              ["Compute Savings Plans", "最大約 66%", "安定した支出だが、インスタンスファミリーやリージョンを変えたり、Fargate/Lambda に移ったりする可能性がある"],
              ["EC2 Instance Savings Plans", "最大約 72%", "1 つのリージョンで 1 つのインスタンスファミリーを安定して使用"],
              ["リザーブドインスタンス（スタンダード / コンバーティブル）", "最大約 72%", "安定した使用。RDS、ElastiCache、Redshift、OpenSearch の予約もこのモデル"],
              ["スポットインスタンス", "最大約 90%", "耐障害性があり柔軟なジョブ：バッチ、CI、ビッグデータ、ASG 背後のステートレスなウェブ"],
              ["Dedicated Hosts", "割高", "ソケット単位やコア単位のライセンス（BYOL）、コンプライアンス"],
              ["オンデマンドキャパシティ予約", "なし（使っても使わなくても支払う）", "イベントのために AZ 内の容量を確保。Savings Plans と組み合わせると割引"]
            ] },
            { "type": "h", "text": "適正化" },
            { "type": "ul", "items": [
              "**AWS Compute Optimizer** は、実際の使用状況からインスタンスタイプ、サイズ、EBS ボリューム、Lambda のメモリを推奨します。",
              "**Graviton**（Arm）インスタンスは、互換性のあるソフトウェアで最大約 40% 優れたコストパフォーマンスを示すことがよくあります。",
              "本番以外のインスタンスは業務時間外に停止またはスケジュールします（Instance Scheduler）。",
              "変動が大きい、またはアイドルが多いワークロードには**サーバーレス**（Lambda、Fargate）を選び、アイドル状態のサーバーに支払わないようにします。"
            ] },
            { "type": "callout", "kind": "tip", "title": "スポットを上手に使う", "text": "多数のインスタンスタイプと AZ にまたがる**混合インスタンスの Auto Scaling グループ**を **price-capacity-optimized** 配分戦略で使い、チェックポイントで 2 分前の中断通知に対応します。" },
            { "type": "scenario", "situation": "ある企業は 40 台のインスタンスを一年中 24 時間動かしていますが、来年はワークロードの半分を Fargate 上のコンテナに移す予定です。", "question": "縛られずに節約できるコミットメントはどれですか？", "answer": "**Compute Savings Plan** です。あらゆるファミリーとリージョンの EC2、および Fargate と Lambda に適用されるため、移行後も割引が続きます。EC2 Instance Savings Plans では Fargate はカバーされません。" }
          ],
          "keyTerms": [
            { "term": "Savings Plan", "def": "1 年または 3 年間、一定額のコンピューティング支出（$/時間）をコミットする代わりに低い料金を得る仕組み。" },
            { "term": "リザーブドインスタンス", "def": "割引を受けるため、インスタンス構成を 1 年または 3 年間コミットすること。" },
            { "term": "スポットインスタンス", "def": "大幅な割引で使える EC2 の余剰容量。AWS は 2 分前の通知で回収できます。" },
            { "term": "AWS Compute Optimizer", "def": "使用状況のメトリクスに基づいて最適な AWS リソースを推奨します。" },
            { "term": "適正化", "def": "インスタンスタイプとサイズを実際のワークロードのニーズに合わせること。" }
          ],
          "examTips": [
            "中断可能で柔軟 → スポット。24 時間 365 日安定 → Savings Plans または RI。",
            "コミットメントで Lambda/Fargate もカバーする必要がある → Compute Savings Plan。",
            "コア単位のライセンス → Dedicated Hosts。"
          ],
          "sources": [
            { "title": "Amazon EC2 ユーザーガイド：インスタンスの購入オプション", "url": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-purchasing-options.html" },
            { "title": "Savings Plans ユーザーガイド", "url": "https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html" },
            { "title": "AWS Compute Optimizer ユーザーガイド", "url": "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html" }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "コストを最適化したデータベースソリューションの設計",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Choose database capacity modes, serverless options, reservations and retention that cut cost.",
          "title": "データベースのコスト最適化",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "データベースは常時稼働していることが多いため、キャパシティモデルが重要です。負荷は**安定しているか、急増するか、一日の大半はアイドルか**を考えましょう。" },
            { "type": "table", "headers": ["状況", "費用対効果の高い選択"], "rows": [
              ["予測できない、または新しいトラフィックの DynamoDB", "オンデマンドキャパシティモード"],
              ["安定して予測できるトラフィックの DynamoDB", "Auto Scaling 付きのプロビジョンドキャパシティ（さらにリザーブドキャパシティ）"],
              ["夜間と週末はアイドルで、日中は急増するリレーショナルデータベース", "Aurora Serverless v2"],
              ["何年も 24 時間 365 日稼働するリレーショナルデータベース", "RDS または Aurora のリザーブドインスタンス"],
              ["めったに読まれない DynamoDB の項目", "DynamoDB Standard-IA テーブルクラス"],
              ["期限切れになるデータ（セッション、一時的なレコード）", "項目を無料で削除する DynamoDB TTL"]
            ] },
            { "type": "ul", "items": [
              "プライマリをより大きく高価なインスタンスにスケールする代わりに、読み取りを**キャッシュ**に肩代わりさせます。",
              "**自動バックアップの保持期間**はポリシーが求める範囲にとどめ、長期のコピーは AWS Backup のコールドストレージでより安いストレージに移します。",
              "ディスクを最初から過剰にプロビジョニングせず、**RDS ストレージの自動スケーリング**を有効にします。",
              "開発/テスト用の RDS インスタンスは使わないときに停止します（7 日後に自動的に再起動します）。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "本番の OLTP データベースでの重い分析は高価で遅くなります。**Redshift** に移すか、S3 へのエクスポートを **Athena** でクエリします。" },
            { "type": "scenario", "situation": "あるスタートアップが DynamoDB 上で新しいモバイルアプリを立ち上げますが、トラフィックがどうなるか見当がつきません。", "question": "どのキャパシティモードを使うべきですか？", "answer": "**オンデマンド**モードです。即座にスケールし、リクエストごとに課金されるため、スロットリングやアイドル状態のプロビジョンドキャパシティへの支払いのリスクがありません。トラフィックが安定したら、後からプロビジョンドに切り替えます。" }
          ],
          "keyTerms": [
            { "term": "オンデマンドキャパシティモード", "def": "キャパシティ計画なしで、読み取り・書き込みリクエストごとに課金される DynamoDB の方式。" },
            { "term": "プロビジョンドキャパシティ", "def": "読み取り・書き込みキャパシティユニットを設定する DynamoDB のモード。Auto Scaling も使えます。" },
            { "term": "Aurora Serverless v2", "def": "負荷に応じて細かな単位でスケールする Aurora の容量。" },
            { "term": "DynamoDB TTL", "def": "項目ごとの有効期限。期限後に DynamoDB が無料で項目を削除します。" },
            { "term": "リザーブド DB インスタンス", "def": "RDS や Aurora のインスタンスを 1 年または 3 年間コミットする割引。" }
          ],
          "examTips": [
            "不明なトラフィック → DynamoDB オンデマンド。安定 → プロビジョンド + Auto Scaling。",
            "断続的なリレーショナルの負荷 → Aurora Serverless v2。",
            "何年も常時稼働するデータベース → リザーブドインスタンス。"
          ],
          "sources": [
            { "title": "Amazon DynamoDB デベロッパーガイド：読み取り/書き込みキャパシティモード", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html" },
            { "title": "Amazon Aurora ユーザーガイド：Aurora Serverless v2", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html" }
          ]
        }
      ]
    },
    {
      "id": "4.4",
      "title": "コストを最適化したネットワークアーキテクチャの設計",
      "lessons": [
        {
          "id": "4.4.1",
          "skill": "Reduce data transfer and network costs with endpoints, placement, CloudFront and the right hybrid link.",
          "title": "データ転送とネットワークのコスト",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "AWS **への**データ転送は無料です。インターネットへの**送信**、**リージョン間**、**AZ 間**のデータには料金がかかります。NAT ゲートウェイには時間料金と GB あたりの処理料金が加わります。" },
            { "type": "table", "headers": ["コストの要因", "より安い設計"], "rows": [
              ["プライベートインスタンスが NAT ゲートウェイ経由で S3/DynamoDB に到達", "ゲートウェイ VPC エンドポイント（無料）"],
              ["EC2/S3 からインターネットユーザーへ大量のデータを配信", "Amazon CloudFront（エッジからの送信料金が低く、キャッシュでオリジンへのトラフィックを削減）"],
              ["異なる AZ にある通信量の多いサービス", "可用性が許す範囲で、密結合のコンポーネントを同じ AZ に置く"],
              ["開発アカウントで AZ ごとに 1 つの NAT ゲートウェイ", "本番以外では NAT ゲートウェイを減らす（可用性の低下を受け入れる）"],
              ["VPN/インターネット経由の大量で安定したハイブリッドトラフィック", "AWS Direct Connect（データ送信料金が低い）"],
              ["Transit Gateway を通る多数の VPC 間の通信", "通信量の多いペアには VPC ピアリング（GB あたりの処理料金なし）"]
            ] },
            { "type": "ul", "items": [
              "リージョン間のデータのレプリケーションには転送料金がかかります。DR に必要なものだけをレプリケートしましょう。",
              "同じ AZ 内で**プライベート IP** を使うと、パブリック IP や Elastic IP 経由で発生し得る料金を避けられます。",
              "データを圧縮し、API のレスポンスをキャッシュして、送信バイト数を減らします。"
            ] },
            { "type": "callout", "kind": "note", "title": "コストと回復性のバランス", "text": "すべてを 1 つの AZ に置くのが最も安価ですが、可用性の要件を満たしません。試験の正解は、まず記載された**すべての**要件を満たし、そのうえでコストを最小化するものです。" },
            { "type": "scenario", "situation": "プライベートサブネットのデータ処理フリートが NAT ゲートウェイ経由で S3 から月 50 TB を取得しており、NAT の請求が最大の項目になっています。", "question": "最も手早い節約策は何ですか？", "answer": "プライベートのルートテーブルに **S3 ゲートウェイエンドポイント**を追加します。S3 のトラフィックが NAT ゲートウェイを迂回するため、GB あたりの処理料金がなくなり、ゲートウェイエンドポイント自体も無料です。" }
          ],
          "keyTerms": [
            { "term": "データ送信（アウト）", "def": "AWS からインターネットへ出ていくトラフィック。GB 単位で課金されます。" },
            { "term": "AZ 間のデータ転送", "def": "アベイラビリティーゾーン間のトラフィック。双方向で課金されます。" },
            { "term": "NAT ゲートウェイの処理料金", "def": "NAT ゲートウェイを通過するデータに対する GB あたりの料金。" },
            { "term": "ゲートウェイ VPC エンドポイント", "def": "S3 または DynamoDB への無料のプライベートな経路。" },
            { "term": "エグレス", "def": "外向きのネットワークトラフィック。" }
          ],
          "examTips": [
            "S3/DynamoDB のトラフィックで NAT のコストが高い → ゲートウェイエンドポイント。",
            "世界中のユーザーがコンテンツをダウンロード → CloudFront が送信料金とオリジンの負荷を下げる。",
            "安定した大量のオンプレミスとのトラフィック → VPN より Direct Connect。"
          ],
          "sources": [
            { "title": "Amazon VPC ユーザーガイド：NAT ゲートウェイの料金とベストプラクティス", "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html" },
            { "title": "AWS Well-Architected コスト最適化の柱：データ転送", "url": "https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/plan-for-data-transfer.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q1", "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "ある企業は、アクセスパターンがまったく予測できない数百万のオブジェクトを保存しており、ライフサイクルルールを管理せずにコストを節約したいと考えています。どの S3 ストレージクラスが適していますか？",
      "options": ["S3 Standard", "S3 One Zone-IA", "S3 Intelligent-Tiering", "S3 Glacier Deep Archive"],
      "answer": [2],
      "explanation": "Intelligent-Tiering は取り出し料金なしでオブジェクトを階層間で自動的に移動するため、不明なパターンに適しています。One Zone-IA は GB あたりは安いですが、取り出し料金がかかり、低頻度のアクセスを前提としています。"
    },
    {
      "id": "d4-q2", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "サムネイルは元画像から再生成でき、月に 1 回程度読まれますが、要求されたときはミリ秒で読み込まれる必要があります。最も費用対効果の高いクラスはどれですか？",
      "options": ["S3 Standard-IA", "S3 One Zone-IA", "S3 Glacier Flexible Retrieval", "S3 Standard"],
      "answer": [1],
      "explanation": "One Zone-IA はミリ秒でアクセスできる最も安いクラスで、1 つの AZ の喪失を許容できる再作成可能なデータに適しています。Glacier Flexible Retrieval は数分から数時間かかるため、レイテンシーの要件を満たしません。"
    },
    {
      "id": "d4-q3", "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "ログファイルは 30 日間クエリされ、監査のため 7 年間保管され、90 日以降はほとんど読まれません。コストを最小化するライフサイクルアクションはどれですか？（2 つ選択してください。）",
      "options": ["S3 Transfer Acceleration を有効にする", "7 年後にオブジェクトを失効させる", "1 日後に S3 Standard-IA に移行する", "90 日後に S3 Glacier Deep Archive に移行する", "すべてのログを S3 Standard に保管する"],
      "answer": [1, 3],
      "explanation": "Deep Archive はほとんど読まれないデータに最も安いクラスで、保持期間後に失効させれば不要なデータへの支払いが止まります。1 日後の Standard-IA への移行は魅力的に見えますが、30 日の最小期間に反し、クエリの多い期間に取り出し料金が加わります。"
    },
    {
      "id": "d4-q4", "skill": "4.1.2", "type": "single", "difficulty": "easy",
      "question": "財務部門は、今月の AWS 支出の予測が計画額を上回ったらメールを受け取りたいと考えています。どのサービスを使うべきですか？",
      "options": ["AWS Budgets", "AWS コストと使用状況レポート", "AWS Trusted Advisor", "Amazon CloudWatch Logs"],
      "answer": [0],
      "explanation": "AWS Budgets は実際のコストだけでなく予測コストでもアラートを出せます。コストと使用状況レポートは詳細なデータを提供しますが、アラートは送りません。"
    },
    {
      "id": "d4-q5", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "ある企業は、多数の共有アカウントにまたがる AWS の請求額のうち、各製品チームの負担分を示したいと考えています。最初に何をすべきですか？",
      "options": ["AWS Shield Advanced を有効にする", "リソースに一貫したチームタグを付け、コスト配分タグとして有効化する", "チームごとにリザーブドインスタンスを購入する", "チームごとに別々の AWS Organization を作る"],
      "answer": [1],
      "explanation": "有効化したコスト配分タグにより、Cost Explorer とコストと使用状況レポートでコストをチーム別にグループ化できます。別々の組織にすると複雑さが増し、一括請求のメリットも失われます。"
    },
    {
      "id": "d4-q6", "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "夜間のバッチジョブが画像を処理しています。チェックポイントから停止・再開でき、1 時間遅れて終わっても問題ありません。最も費用対効果の高い購入オプションはどれですか？",
      "options": ["EC2 Instance Savings Plan", "オンデマンドインスタンス", "Dedicated Hosts", "スポットインスタンス"],
      "answer": [3],
      "explanation": "スポットは中断可能で柔軟な作業に最大の割引を提供し、チェックポイントが回収に対応します。Savings Plan は元を取るのに 24 時間安定した使用が必要ですが、夜間のジョブにはそれがありません。"
    },
    {
      "id": "d4-q7", "skill": "4.2.1", "type": "single", "difficulty": "hard",
      "question": "ある企業のコンピューティング支出は安定していますが、来年にかけてワークロードを EC2 から AWS Lambda と Fargate に移し、リージョンを変える可能性もあります。柔軟性を保ちながら節約を最大化するコミットメントはどれですか？",
      "options": ["Compute Savings Plan", "スポットインスタンス", "3 年間のスタンダードリザーブドインスタンス", "EC2 Instance Savings Plan"],
      "answer": [0],
      "explanation": "Compute Savings Plans はインスタンスファミリーやリージョンをまたいで、さらに Fargate と Lambda にも適用されます。EC2 Instance Savings Plans とスタンダード RI はインスタンスファミリーとリージョンに縛られ、Lambda や Fargate はカバーしません。"
    },
    {
      "id": "d4-q8", "skill": "4.2.1", "type": "multi", "difficulty": "medium",
      "question": "あるウェブアプリケーションは一日中 10 台の安定したベースラインがあり、最大 30 台までの予測できない短いピークがあります。すべてのトラフィックに対応しつつコストを最小化する選択はどれですか？（2 つ選択してください。）",
      "options": ["10 台のベースラインを Savings Plan またはリザーブドインスタンスでカバーする", "30 台すべてを一日中オンデマンドで動かす", "ピーク時は Auto Scaling グループでオンデマンドまたはスポットの容量を使う", "ベースラインに Dedicated Hosts を使う", "30 台分のリザーブドインスタンスを購入する"],
      "answer": [0, 2],
      "explanation": "安定したベースラインだけをコミットし、ピークは従量課金で支払います。30 台を予約すると割引は最大に見えますが、一日の大半で 20 台分のアイドルなインスタンスに支払うことになります。"
    },
    {
      "id": "d4-q9", "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "Aurora MySQL 上の社内レポート用データベースは、業務時間中は忙しく、夜間と週末はほぼアイドルです。管理の手間を最も少なくしてコストを下げる変更はどれですか？",
      "options": ["最大サイズの 3 年リザーブドインスタンスを購入する", "リードレプリカを増やす", "データを DynamoDB に移す", "Aurora Serverless v2 に移行する"],
      "answer": [3],
      "explanation": "Aurora Serverless v2 は負荷が下がると容量を縮小するため、アイドル時のピーク容量に支払わなくなります。リザーブドインスタンスは固定サイズを割り引くもので、夜間には無駄になります。"
    },
    {
      "id": "d4-q10", "skill": "4.3.1", "type": "single", "difficulty": "easy",
      "question": "DynamoDB テーブルに、24 時間後には不要になるユーザーセッションが保存されています。追加のコードなしで、古いセッションの保存料金を払わないようにするにはどうすればよいですか？",
      "options": ["ポイントインタイムリカバリを有効にする", "有効期限の属性で DynamoDB TTL を有効にする", "プロビジョンドキャパシティに切り替える", "夜間に Lambda でスキャンして削除するジョブを実行する"],
      "answer": [1],
      "explanation": "TTL は期限切れの項目を自動的に削除し、その削除は書き込みキャパシティを消費しません。スキャンして削除するジョブでも機能しますが、読み書きのキャパシティを消費し、保守するコードが必要です。"
    },
    {
      "id": "d4-q11", "skill": "4.4.1", "type": "single", "difficulty": "medium",
      "question": "プライベートサブネットの EC2 インスタンスが、NAT ゲートウェイ経由で同じリージョンの Amazon S3 に月 40 TB を送っています。最も費用対効果の高い変更はどれですか？",
      "options": ["Elastic IP を付けてインスタンスをパブリックサブネットに移す", "S3 用のゲートウェイ VPC エンドポイントを追加する", "S3 Transfer Acceleration を有効にする", "NAT ゲートウェイを NAT インスタンスに置き換える"],
      "answer": [1],
      "explanation": "ゲートウェイエンドポイントは時間料金も GB あたりの料金もなく S3 のトラフィックをプライベートにルーティングし、NAT の処理料金をなくします。パブリックサブネットでも NAT は不要になりますがセキュリティが弱まるため、試験では最善の答えとはみなされません。"
    },
    {
      "id": "d4-q12", "skill": "4.4.1", "type": "multi", "difficulty": "hard",
      "question": "ある動画サイトは、1 つのリージョンの EC2 から世界中のユーザーに大きなファイルを配信しており、データ送信が最大のコストです。コストを下げるアクションはどれですか？（2 つ選択してください。）",
      "options": ["S3 CRR ですべての AWS リージョンにファイルをレプリケートする", "2 つ目の NAT ゲートウェイを追加する", "EC2 インスタンスの前に AWS Global Accelerator を使う", "Amazon CloudFront 経由でファイルを配信する", "ファイルを EC2 ではなく、CloudFront のオリジンとして S3 に保存する"],
      "answer": [3, 4],
      "explanation": "CloudFront はエッジでコンテンツをキャッシュし、送信料金も低く、S3 をオリジンにすれば EC2 の配信コストがなくなります（S3 から CloudFront への転送は無料）。すべてのリージョンへのレプリケーションは、コストを下げるどころかストレージとレプリケーションの転送コストを増やします。"
    }
  ]
};

/* Domain 4: Troubleshooting and Optimization (18%). All explanations, scenarios and questions are our own writing.
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "トラブルシューティングと最適化",
  "weight": 18,
  "summary": "この分野では、AWS 上のアプリケーションが失敗する理由や遅い理由を突き止め、より速く安くできるかを問います。ログ、メトリクス、エラーコードを読んで根本原因にたどり着き、CloudTrail とデプロイイベントで何が変わったかを確認します。構造化ログ、カスタムメトリクス、アラーム、X-Ray トレースでコードを計測し、ユーザーから報告される前に問題が見えるようにします。最後に、Lambda、キャッシュ、メッセージング、データアクセスを性能とコストの面で調整します。",
  "objectives": [
    "Logs Insights で CloudWatch Logs を検索し、メトリクスフィルターでログのパターンをメトリクスに変換できるようになります。",
    "よくあるエラーの兆候(AccessDenied、4xx と 5xx、429、502、504、Lambda のタイムアウト、DynamoDB と KMS のスロットリング)を読み、考えられる原因を挙げられるようになります。",
    "CloudTrail、CloudFormation のスタックイベント、CodeDeploy のログを使って、失敗した呼び出しやデプロイを説明できるようになります。",
    "ログレベルと相関 ID 付きの構造化 JSON ログを書けるようになります。",
    "PutMetricData または Embedded Metric Format でカスタムメトリクスを発行し、それにアラームを設定できるようになります。",
    "静的、複合、異常検出のアラームを選び分け、SNS で通知をルーティングできるようになります。",
    "AWS X-Ray または AWS Distro for OpenTelemetry でアプリケーションを計測し、注釈、メタデータ、サンプリングルールを正しく使えるようになります。",
    "レイテンシーとコストのために Lambda のメモリと同時実行を調整できるようになります。",
    "適切なキャッシュ層を選び、ロングポーリング、バッチ処理、イベントフィルタリングで無駄な呼び出しを減らせるようになります。"
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "根本原因分析を支援する",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Find the root cause of application errors by reading CloudWatch logs and metrics, error codes, CloudTrail events and deployment logs.",
          "title": "ログとメトリクスによる根本原因分析",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "根本原因分析は**推測ではなく証拠**から始まります。AWS では、証拠はたいてい 3 か所にあります。**CloudWatch Logs**(コードが出力した内容)、**CloudWatch メトリクス**(頻度と所要時間)、**AWS CloudTrail**(誰がどの AWS API を呼び出し、それが許可されたか)です。試験ではよく、エラーメッセージや症状が示され、次にどの情報源や修正に進むかが問われます。" },
            { "type": "h", "text": "CloudWatch Logs の基本" },
            { "type": "ul", "items": [
              "**ロググループ**は 1 つのアプリケーションや関数のログを保持します(Lambda は /aws/lambda/function-name を使います)。各インスタンスや実行環境は、グループ内の自分の**ログストリーム**に書き込みます。",
              "**保持期間**はロググループごとに設定します。デフォルトは**無期限**なので、コストを管理するには保持期間を設定します。",
              "Lambda は呼び出しごとに **REPORT** 行を書き込み、所要時間、課金対象の時間、メモリサイズ、最大使用メモリ、(コールドスタート時は)初期化時間を記録します。",
              "**CloudWatch Logs Insights** はパイプ形式の言語で 1 つ以上のロググループをクエリします。例: fields @timestamp, @message | filter @message like /ERROR/ | stats count(*) by bin(5m)。",
              "**メトリクスフィルター**は、一致するログ行を、グラフ化やアラームに使える CloudWatch メトリクスに変換します。数えるのは作成後に届いたログイベントだけで、過去にさかのぼりません。"
            ] },
            { "type": "table", "headers": ["兆候", "通常の意味", "最初に確認すること"], "rows": [
              ["AccessDenied / AccessDeniedException", "呼び出し元のロールに権限がない、またはリソースポリシー、SCP、KMS キーポリシーが拒否している", "実行ロールのポリシーと CloudTrail のイベント (errorCode、userIdentity)"],
              ["HTTP 4xx (400、403、404)", "クライアントが誤ったものを送ったか、許可されていない", "リクエストの形、オーソライザー、API キー、パスとメソッド"],
              ["HTTP 5xx", "サーバー側または統合が失敗した", "バックエンド(Lambda、コンテナ)のログで例外を確認する"],
              ["429 / TooManyRequestsException / ThrottlingException", "レートまたは同時実行の制限に達した", "API Gateway のスロットリングと使用量プラン、Lambda の同時実行、サービスクォータ。バックオフ付きの再試行を加える"],
              ["API Gateway からの 502 Bad Gateway", "Lambda プロキシ統合が不正な形式の応答を返した(または関数がエラーになった)", "関数が statusCode、headers、文字列の body を返しているか"],
              ["API Gateway からの 504 Gateway Timeout", "統合が統合タイムアウト(デフォルト 29 秒)以内に応答しなかった", "バックエンドが遅い。処理を非同期にするか高速化する"],
              ["Lambda: Task timed out after N seconds", "関数が設定されたタイムアウトに達した", "下流の呼び出しが遅い、VPC のルートがない(NAT なし)、メモリが少なすぎる"],
              ["Lambda: メモリ不足 / ランタイムの終了", "最大使用メモリがメモリ設定に達した", "REPORT 行の Max Memory Used を確認し、メモリを増やす"],
              ["ProvisionedThroughputExceededException", "DynamoDB の読み込みや書き込みが、テーブル、インデックス、パーティションのキャパシティを超えた", "ホットなパーティションキー、キャパシティ設定、GSI のキャパシティ。SDK のバックオフ付き再試行"],
              ["KMS の ThrottlingException", "1 秒あたりの KMS リクエストが多すぎる", "データキーのキャッシュ、S3 バケットキー、クォータの引き上げ"]
            ] },
            { "type": "h", "text": "何が変わったか: CloudTrail とデプロイのログ" },
            { "type": "ul", "items": [
              "**CloudTrail のイベント履歴**は、設定なしでリージョンごとに 90 日分の管理イベントを保持します。より長く保存するには**証跡**または CloudTrail Lake を使い、必要なときは**データイベント**(S3 オブジェクトの読み込みや Lambda の呼び出しなど)を有効にします。データイベントはデフォルトでオフです。",
              "各イベントには **userIdentity**、eventName、sourceIPAddress が記録され、呼び出しが失敗した場合は **errorCode** と errorMessage も記録されるため、「誰がこれを削除したか」「なぜこれが拒否されたか」を調べる最適なツールです。",
              "**CloudFormation のスタックイベント**は、すべてのリソースのステータスを順に一覧表示します。**最初の** CREATE_FAILED または UPDATE_FAILED イベントに本当の理由があり、その後のロールバックイベントはその結果です。",
              "**CodeDeploy** では、どのライフサイクルフックが失敗したかがコンソールに表示されます。EC2 では、エージェントがインスタンス上に独自のログとデプロイごとのスクリプト出力を書き込むため、失敗した AfterInstall や ValidateService のスクリプトはそこでデバッグします。"
            ] },
            { "type": "callout", "kind": "tip", "title": "最初のエラーをたどる", "text": "スタックイベント、デプロイのログ、アプリケーションのログでは、**最も早い**失敗までさかのぼります。ロールバックや後続のエラーの連鎖が、重要な 1 行を隠していることがよくあります。" },
            { "type": "scenario", "situation": "API Gateway の背後にある Lambda 関数を、RDS データベースにアクセスできるよう開発者が VPC に移したところ、504 エラーを返すようになりました。この関数はパブリックなサードパーティ API も呼び出しています。CloudWatch Logs には、すべてのリクエストで「Task timed out after 30.00 seconds」と記録されています。", "question": "最も可能性の高い根本原因と修正は何ですか。", "answer": "VPC 内の関数は、サブネットが **NAT ゲートウェイ**経由でルーティングされていない限り、**インターネットにアクセスできません**。パブリック API への呼び出しは Lambda のタイムアウトまで止まったままになり、それより先に API Gateway が 29 秒の統合タイムアウトで打ち切って 504 になります。関数を NAT ゲートウェイへのルートがあるプライベートサブネットに置き(AWS のサービスには VPC エンドポイントを使い)、Lambda のタイムアウトとクライアントのタイムアウトを適切に保ちます。" }
          ],
          "keyTerms": [
            { "term": "ロググループ", "def": "1 つのアプリケーションのログストリームを入れる CloudWatch Logs のコンテナ。独自の保持期間の設定を持つ。" },
            { "term": "CloudWatch Logs Insights", "def": "ロググループをまたいでログデータを検索・集計するための対話型クエリ言語とコンソール。" },
            { "term": "メトリクスフィルター", "def": "一致するログイベントが届くたびに CloudWatch メトリクスを発行する、ロググループ上のパターン。" },
            { "term": "AWS CloudTrail", "def": "呼び出し元、時刻、パラメータ、エラーコードを含む、アカウント内の AWS API 呼び出しの記録。" },
            { "term": "スタックイベント", "def": "CloudFormation スタックのリソースのステータス変化を順に並べた一覧。デプロイが失敗した理由を見つけるのに使う。" }
          ],
          "examTips": [
            "「誰がやったか」「なぜこの API 呼び出しが拒否されたか」なら CloudTrail、「コードが何を出力したか」なら CloudWatch Logs です。",
            "Lambda プロキシ統合を使う API Gateway の 502 は、たいてい不正な形式の応答を意味し、504 はバックエンドが遅いことを意味します。",
            "既存のログのパターンを検索・集計するなら Logs Insights、今後のパターンにアラームを設定するならメトリクスフィルターです。",
            "スロットリングエラーは、ジッター付きエクスポネンシャルバックオフによる再試行で対処し、次にキャパシティやクォータを引き上げます。"
          ],
          "sources": [
            { "title": "Amazon CloudWatch Logs: CloudWatch Logs Insights によるログデータの分析", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html" },
            { "title": "Amazon CloudWatch Logs: フィルターを使ったログイベントからのメトリクスの作成", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html" },
            { "title": "AWS CloudTrail ユーザーガイド", "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html" }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "オブザーバビリティのためにコードを計測する",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Instrument applications with structured logs, custom CloudWatch metrics, alarms and dashboards.",
          "title": "ロギング、カスタムメトリクス、アラーム",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "オブザーバビリティとは、**新しいコードをリリースせずに**、実行中のシステムについての新しい問いに答えられることです。そのために開発者には 3 つのものが必要です。機械が解析できる**ログ**、ビジネスと技術の健全性を表す**メトリクス**、問題があるときに人に知らせる**アラーム**です。" },
            { "type": "h", "text": "構造化ロギング" },
            { "type": "ul", "items": [
              "自由形式のテキストではなく **JSON オブジェクト**をログに出力し、Logs Insights が level、orderId、durationMs などのフィールドで直接フィルタリングできるようにします。",
              "**ログレベル**(DEBUG、INFO、WARN、ERROR)を使い、レベルは設定から指定します。Lambda は、JSON のログ形式と、関数に設定するアプリケーションとシステムのログレベルを含む**高度なログ制御**にも対応しています。",
              "すべての行に**相関 ID**(ヘッダーやメッセージ属性でサービス間を受け渡すリクエスト ID)を加え、関数やキューをまたいで 1 つのリクエストを追跡できるようにします。",
              "シークレットや個人データをそのままログに出してはいけません。CloudWatch Logs の**データ保護ポリシー**で機密値をマスクできます。",
              "**Powertools for AWS Lambda**(Python、TypeScript、Java、.NET)は、すぐに使える構造化ロギング、EMF によるメトリクス、トレースのヘルパーを提供します。"
            ] },
            { "type": "table", "headers": ["発行方法", "仕組み", "向いている用途"], "rows": [
              ["PutMetricData API", "コードが名前空間、メトリクス名、ディメンション、値、単位を指定して CloudWatch を直接呼び出す", "EC2 やコンテナ上の長時間動くアプリ。1 回の呼び出しで複数の値をまとめて送る"],
              ["Embedded Metric Format (EMF)", "コードが _aws メタデータブロック付きの JSON ログ行を出力し、CloudWatch がログからメトリクスを非同期に抽出する", "Lambda とコンテナ: 追加の API 呼び出しやレイテンシーがなく、ログ行には詳細がすべて残る"],
              ["メトリクスフィルター", "既存のログに対するパターンがメトリクスを作る", "コードを変えずにエラーやキーワードを数える"],
              ["CloudWatch エージェント", "EC2 やオンプレミスのサーバーから OS レベルのメトリクス(メモリ、ディスク)とログを収集する", "メモリ使用量など、EC2 がデフォルトでは送らないメトリクス"]
            ] },
            { "type": "ul", "items": [
              "**ディメンション**は、メトリクスの識別情報の一部となる名前と値のペア(Service=checkout など)です。一意の組み合わせごとに別のメトリクスになるため、ユーザー ID のようなカーディナリティの高い値は避けます。",
              "**標準解像度**は 1 分です。**高解像度**のカスタムメトリクスは **1 秒**まで細かくでき、それに対するアラームは 10 秒または 30 秒の期間を使えます。",
              "**ダッシュボード**は、1 つのサービスのメトリクス、Logs Insights の結果、アラームを 1 画面にまとめます。"
            ] },
            { "type": "ul", "items": [
              "**メトリクスアラーム**は、メトリクスを複数の評価期間にわたって**静的なしきい値**と比較し、OK、ALARM、INSUFFICIENT_DATA の間で状態を変えます。",
              "**異常検出**アラームは、期待される値の帯(日次や週次のパターンを含む)を学習し、メトリクスが帯から外れると発生します。",
              "**複合アラーム**は他のアラームを AND、OR、NOT で組み合わせ、ノイズを減らします。たとえば、エラーが多く、かつレイテンシーが高い場合にだけ担当者を呼び出します。",
              "アラームのアクションでは、**SNS トピック**(メール、チャット、Lambda)への発行や、Auto Scaling や EC2 のアクションを実行でき、CodeDeploy の**自動ロールバック**にも使えます。",
              "**CloudWatch Application Signals** は、計測されたサービスのリクエスト、エラー、レイテンシーのメトリクスを自動で収集し、**SLO** を追跡できます。"
            ] },
            { "type": "callout", "kind": "warning", "title": "頻繁に通る処理を遅くしない", "text": "Lambda の呼び出しのたびに PutMetricData を同期的に呼ぶと、レイテンシーと API 呼び出しが増えます。Lambda では、関数が戻った後に CloudWatch がメトリクスに変換する **EMF** のログ行を優先します。" },
            { "type": "scenario", "situation": "あるチームは Lambda で注文サービスを運用しています。プロダクトオーナーは支払い方法ごとの注文数のグラフを求めており、オンコールのエンジニアは、エラー率が高く、かつ p99 レイテンシーも目標を超えている場合にだけ呼び出されたいと考えています。どちらか一方だけなら短時間の一時的な変動であることが多いためです。", "question": "開発者は計測とアラートをどう設定すべきですか。", "answer": "注文ごとに、メトリクス OrdersPlaced と PaymentType ディメンションを持つ **EMF** のログ行を出力し、追加の API 呼び出しなしで CloudWatch にメトリクスを作らせます。エラー率と p99 の所要時間にそれぞれアラームを作り、AND で組み合わせてページャー用の **SNS** トピックに通知する**複合アラーム**を作成します。" }
          ],
          "keyTerms": [
            { "term": "構造化ロギング", "def": "ツールがフィールドでフィルタリングや集計をできるよう、ログエントリをキーと値のデータ(通常は JSON)として書くこと。" },
            { "term": "相関 ID", "def": "1 つのリクエストを処理するすべてのサービスに受け渡される一意の ID。ログを結び付けられる。" },
            { "term": "Embedded Metric Format (EMF)", "def": "ログイベントからカスタムメトリクスを抽出するよう CloudWatch に指示する JSON ログの仕様。" },
            { "term": "観点", "def": "メトリクスの識別情報の一部となり、メトリクスを切り分けられる名前と値のペア。" },
            { "term": "複合アラーム", "def": "他のアラームの状態に対するルール(AND、OR、NOT)で状態が決まるアラーム。" },
            { "term": "異常検出", "def": "メトリクスの期待される範囲を学習し、値がそこから外れるとアラームを出す CloudWatch のモデル。" }
          ],
          "examTips": [
            "レイテンシーとコードを最小にして Lambda からカスタムメトリクスを出すなら Embedded Metric Format です。",
            "EC2 のメモリとディスクの使用量はデフォルトのメトリクスではありません。CloudWatch エージェントをインストールします。",
            "アラームを複合アラームにまとめてノイズを減らします。",
            "1 分未満の粒度のメトリクスが必要なら、高解像度(1 秒)のカスタムメトリクスを発行します。"
          ],
          "sources": [
            { "title": "Amazon CloudWatch: ログへのメトリクスの埋め込み", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Embedded_Metric_Format.html" },
            { "title": "Amazon CloudWatch: カスタムメトリクスの発行", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/publishingMetrics.html" },
            { "title": "Amazon CloudWatch: Amazon CloudWatch アラームの使用", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html" }
          ]
        },
        {
          "id": "4.2.2",
          "skill": "Trace requests across services with AWS X-Ray or AWS Distro for OpenTelemetry and use annotations, metadata and sampling correctly.",
          "title": "AWS X-Ray による分散トレース",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "ログは 1 つのコンポーネントが何をしたかを伝えます。**トレース**は、**1 つのリクエスト**が API Gateway、Lambda、DynamoDB、SQS などのサービスを通過する間に何が起きたか、そして**どこで時間がかかったか**を伝えます。AWS X-Ray はトレースを収集して**トレースマップ**(サービスマップ)として描き、遅い箇所や失敗している箇所を目立たせます。" },
            { "type": "h", "text": "主要な概念" },
            { "type": "table", "headers": ["概念", "内容"], "rows": [
              ["トレース", "1 つのトレース ID で結び付けられた、1 つのリクエストに関するすべてのデータ"],
              ["セグメント", "1 つのサービスがリクエストのために行った処理(Lambda 関数など)"],
              ["サブセグメント", "セグメント内のより細かい部分: 下流の AWS SDK 呼び出し、HTTP 呼び出し、自分のコードのブロック"],
              ["トレースヘッダー", "サービス間でトレース ID とサンプリングの判断を運ぶ X-Amzn-Trace-Id ヘッダー"],
              ["注釈", "X-Ray が**インデックス化**するキーと値のペア(文字列、数値、ブール値)で、トレースのフィルタリングに使える"],
              ["メタデータ", "オブジェクトを含む任意のキーと値のデータ。トレースとともに保存されるが**インデックス化されず**、検索できない"],
              ["サンプリングルール", "トレースするリクエストの割合を決める。デフォルトでは毎秒最初の 1 件と、それ以降のリクエストの 5% を記録する"]
            ] },
            { "type": "h", "text": "トレースを有効にする" },
            { "type": "ol", "items": [
              "Lambda 関数で**アクティブトレース**を、API Gateway のステージで **X-Ray トレース**を有効にします。すると Lambda がトレースエージェントを実行してくれるので、デーモンをインストールする必要はありません。",
              "実行ロールにデータ送信の権限を与えます: **xray:PutTraceSegments** と **xray:PutTelemetryRecords**(AWSXRayDaemonWriteAccess マネージドポリシーに含まれています)。",
              "コードを計測します。AWS SDK クライアントと HTTP クライアントをラップして下流の呼び出しをサブセグメントとして表示させ、customerTier や orderId のような注釈を追加します。",
              "EC2、ECS、オンプレミスでは、トレースデータを転送するために **X-Ray デーモン**(UDP ポート 2000 で待ち受け)または **AWS Distro for OpenTelemetry (ADOT) コレクター** / CloudWatch エージェントを実行します。"
            ] },
            { "type": "callout", "kind": "note", "title": "OpenTelemetry が今後の方向性", "text": "AWS は新しい計測には ADOT または CloudWatch エージェントを通じた **OpenTelemetry** を推奨しており、従来の X-Ray SDK とデーモンはメンテナンスモードです。試験では引き続き X-Ray の用語(セグメント、注釈、サンプリング)が使われ、それらは OpenTelemetry のスパンと属性に直接対応します。" },
            { "type": "ul", "items": [
              "後で検索したいものには**注釈**を使い、大きなデバッグデータや入れ子のデバッグデータは**メタデータ**に入れます。",
              "すべてのトラフィックを 100% トレースして料金を払うのではなく、**カスタムサンプリングルール**(サービス名、URL パス、メソッドで指定)で、デバッグ中のルートだけサンプリングを増やします。",
              "トレースマップには各ノードのレイテンシーとエラー率が表示され、**トレース分析**では遅いトレースと速いトレースを注釈で比較できます。"
            ] },
            { "type": "scenario", "situation": "あるチェックアウト API は、一部の顧客に対してだけ応答が遅くなっています。関数はすでに X-Ray でトレースされており、開発者は各顧客のロイヤルティ階層をトレースのメタデータに保存しました。コンソールでは階層でトレースをフィルタリングできません。", "question": "何を変えるべきですか。", "answer": "階層をメタデータではなく**注釈**として保存します。注釈はインデックス化され、annotation.tier = \"gold\" のようなフィルター式に使えるため、開発者は階層ごとにレイテンシーを比較できます。メタデータはトレースとともに保持されますが、検索はできません。" }
          ],
          "keyTerms": [
            { "term": "セグメント", "def": "トレースされたリクエストのために 1 つのサービスが行った処理の記録。時間とエラーを含む。" },
            { "term": "サブセグメント", "def": "セグメント内の入れ子になった時間の記録。DynamoDB や外部 API への呼び出しなど。" },
            { "term": "注釈", "def": "トレースのフィルタリングやグループ化に使える、セグメント上のインデックス化されたキーと値のペア。" },
            { "term": "サンプリングルール", "def": "毎秒のリザーバーと固定レートによって、X-Ray が記録するリクエスト数を決めるルール。" },
            { "term": "AWS Distro for OpenTelemetry (ADOT)", "def": "トレースとメトリクスを収集して X-Ray と CloudWatch に送るための、AWS がサポートする OpenTelemetry のディストリビューション。" }
          ],
          "examTips": [
            "値でトレースをフィルタリングや検索するなら注釈、詳細を添付するだけならメタデータです。",
            "Lambda のトレースが見つからないなら、アクティブトレースと実行ロールの xray:PutTraceSegments を確認します。",
            "EC2 やオンプレミスのトレースには X-Ray デーモンか ADOT コレクターが必要ですが、Lambda には不要です。",
            "「どの下流サービスがレイテンシーを増やしているかを見つける」なら、X-Ray のサブセグメントとトレースマップです。"
          ],
          "sources": [
            { "title": "AWS X-Ray デベロッパーガイド: 概念", "url": "https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html" },
            { "title": "AWS Lambda: AWS X-Ray を使った Lambda 関数の呼び出しの可視化", "url": "https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html" }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "AWS のサービスと機能を使用してアプリケーションを最適化する",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Improve application performance and cost by tuning Lambda, adding caching, and reducing wasted calls in messaging and data access.",
          "title": "性能とコストの最適化",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "最適化の問題では、**測定された問題**(高いレイテンシー、スロットリング、高額な請求)が示され、**最小の労力やコスト**でそれを解決する変更が問われます。データから始めましょう。CloudWatch のメトリクス、X-Ray のトレース、Lambda の REPORT 行が、時間とお金がどこに使われているかを示します。" },
            { "type": "h", "text": "AWS Lambda のチューニング" },
            { "type": "ul", "items": [
              "**メモリ**(128 MB ~ 10,240 MB)は **CPU とネットワークの割り当て**も決めます。約 1,769 MB で関数は 1 vCPU 相当を得ます。メモリを増やすと CPU を多く使うコードが大幅に速く終わり、総コストが**下がる**ことがよくあります。",
              "**AWS Lambda Power Tuning**(オープンソースの Step Functions ステートマシン)は、関数を複数のメモリサイズで実行し、速度とコストを比較したグラフを作ります。**AWS Compute Optimizer** も実際の使用状況から Lambda のメモリサイズを推奨します。",
              "SDK クライアントとデータベース接続は**ハンドラーの外**で作成し、ウォーム状態の呼び出しで再利用します。リレーショナルデータベースには **RDS Proxy** を使います。",
              "**プロビジョンド同時実行**は環境を初期化済みに保ち、予測可能なトラフィックのコールドスタートのレイテンシーをなくします。**SnapStart** は Java などの対応ランタイムで初期化時間を短縮します。",
              "**予約同時実行**は関数に上限を設け、他の関数を圧迫したり下流のデータベースに過負荷をかけたりしないようにします。リージョンの**アカウントの同時実行クォータ**は Service Quotas で引き上げられます。"
            ] },
            { "type": "table", "headers": ["キャッシュ", "前に置く対象", "使う場面"], "rows": [
              ["API Gateway のキャッシュ (REST API)", "統合(ステージごと)", "同一の GET リクエストが繰り返される。TTL はデフォルト 300 秒、最大 3,600 秒"],
              ["Amazon CloudFront", "S3、ALB、API Gateway などのオリジン", "世界中のユーザー向けのコンテンツと API の応答。オリジンの負荷も減らす"],
              ["Amazon ElastiCache (Valkey、Redis OSS、Memcached)", "任意のデータベースや計算結果", "セッションデータ、リーダーボード、高コストなクエリ結果のミリ秒未満の読み込み"],
              ["DynamoDB Accelerator (DAX)", "DynamoDB テーブル", "コードをほとんど変えずにマイクロ秒の読み込みが必要な、読み込み中心の DynamoDB ワークロード"],
              ["Lambda 環境内のインメモリ", "ウォーム状態の呼び出し間で再利用する値", "短い TTL でキャッシュする小さな設定やシークレット"]
            ] },
            { "type": "h", "text": "無駄な処理を減らす" },
            { "type": "ul", "items": [
              "**SQS のロングポーリング**(WaitTimeSeconds は最大 20)はメッセージが届いた時点ですぐに戻り、空の応答に料金を払わずに済みます。ReceiveMessage は 1 回の呼び出しで最大 10 件のメッセージを受け取れます。",
              "SQS、Kinesis、DynamoDB Streams を使う Lambda では、**バッチサイズ**を大きくし**バッチウィンドウ**を設定すると、少ない回数で中身の多い呼び出しになります。イベントソースマッピングは**イベントフィルタリング**にも対応しているため、不要なレコードで関数が呼び出されることはありません。",
              "**SNS のサブスクリプションフィルターポリシー**と **EventBridge のルールパターン**は、各コンシューマーに必要なイベントだけを送ります。",
              "**S3 Transfer Acceleration** はエッジロケーションを通じて遠距離のアップロードを高速化します。**マルチパートアップロード**と**バイト範囲のフェッチ**は大きな転送を並列化します。",
              "DynamoDB では、Scan ではなく **Query** を使い、**射影式**で返す属性を減らし、よく分散したパーティションキーを使い、スパイクがあるか予測できないトラフィックには**オンデマンド**キャパシティを使います。",
              "コードを書き直す前に、プロファイリング(言語のプロファイラーや Application Signals など)で負荷の高いメソッドを見つけます。"
            ] },
            { "type": "callout", "kind": "tip", "title": "ボトルネックに合わせて対策を選ぶ", "text": "コールドスタートならプロビジョンド同時実行か SnapStart、CPU による遅さならメモリの増加、同一の読み込みの繰り返しならキャッシュ、スロットリングならキャパシティ、クォータ、バックオフです。試験では、**測定された原因を狙う最小の変更**が正解になります。" },
            { "type": "scenario", "situation": "ある画像処理の Lambda 関数は 512 MB で動き、画像 1 枚に約 9 秒かかり、CPU がボトルネックです。トラフィックは安定しており、チームはより速く、かつコストを増やさないようにしたいと考えています。", "question": "開発者はまず何を試すべきですか。", "answer": "より大きなメモリサイズで **Lambda Power Tuning** を実行します(または Compute Optimizer を確認します)。CPU はメモリに比例するため、大きな設定では数分の一の時間で終わる可能性があり、呼び出しあたりのコストは同じか下がり、レイテンシーは改善します。遅さの原因はコールドスタートではなく処理そのものなので、プロビジョンド同時実行は役に立ちません。" }
          ],
          "keyTerms": [
            { "term": "AWS Lambda Power Tuning", "def": "関数を複数のメモリサイズで実行し、速度とコストの最適なバランスを報告するオープンソースのツール。" },
            { "term": "プロビジョンド同時実行", "def": "コールドスタートのレイテンシーをなくす初期化済みの Lambda 実行環境。設定している間は課金される。" },
            { "term": "ロングポーリング", "def": "最大 20 秒メッセージを待つ SQS の ReceiveMessage のモード。空の応答とコストを減らす。" },
            { "term": "DynamoDB Accelerator (DAX)", "def": "結果整合性のある読み込みをマイクロ秒で返す、DynamoDB 用のマネージドなインメモリキャッシュ。" },
            { "term": "イベントフィルタリング", "def": "イベントソースマッピング、SNS サブスクリプション、EventBridge ルールのルールで、不要なイベントをコンシューマーに届く前に捨てる。" }
          ],
          "examTips": [
            "CPU がボトルネックで遅い Lambda はメモリを増やします。メモリを増やすと総コストが下がることもあります。",
            "予測可能なトラフィックでのコールドスタートのレイテンシーには、プロビジョンド同時実行(対応ランタイムなら SnapStart)です。",
            "SQS の空の受信が多く請求額が高いなら、ロングポーリングを有効にします。",
            "コードの変更を最小にしてマイクロ秒が必要な読み込み中心の DynamoDB には DAX、ストアをまたぐ汎用のキャッシュには ElastiCache です。",
            "関数が無視するイベントで Lambda の呼び出しが多すぎるなら、ソースでフィルタリングを追加します。"
          ],
          "sources": [
            { "title": "AWS Lambda: Lambda 関数のメモリの設定", "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html" },
            { "title": "Amazon SQS: ショートポーリングとロングポーリング", "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html" },
            { "title": "Amazon API Gateway: REST API のキャッシュ設定", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q1", "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "Lambda プロキシ統合を使う API Gateway の REST API の背後にある開発者の Lambda 関数は、ログ上はエラーなく実行されていますが、すべてのクライアントが 502 Bad Gateway を受け取ります。関数はキー message と items を持つ単純な Python の辞書を返しています。最も可能性の高い原因はどれですか。",
      "options": ["最後の変更後に API Gateway のステージが再デプロイされていない", "関数のタイムアウトが API Gateway の統合タイムアウトより長い", "関数が、statusCode と文字列の body を持つ、プロキシ統合が期待する応答の形を返していない", "実行ロールに CloudWatch Logs への書き込み権限がない"],
      "answer": [2],
      "explanation": "Lambda プロキシ統合では、API Gateway は statusCode、任意の headers、文字列の body を持つオブジェクトを期待し、それ以外は不正な形式の応答として扱って 502 を返します。タイムアウトの不一致では 502 ではなく 504 になり、ログの権限がなくてもクライアントが受け取る内容は変わりません。"
    },
    {
      "id": "d4-q2", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "夜間に、あるアプリケーションが使う S3 バケットのバケットポリシーが変更され、アプリが AccessDenied で失敗し始めました。チームは、どの IAM プリンシパルがいつ変更したかを知る必要があります。開発者はどこを調べるべきですか。",
      "options": ["PutBucketPolicy イベントで絞り込んだ AWS CloudTrail のイベント履歴", "アプリケーションの Lambda ロググループに対する CloudWatch Logs Insights", "GetObject リクエストの S3 サーバーアクセスログ", "アプリケーションの AWS X-Ray トレースマップ"],
      "answer": [0],
      "explanation": "CloudTrail は PutBucketPolicy のような管理 API の呼び出しを、呼び出し元の ID、時刻、送信元 IP を含めて記録し、イベント履歴は設定なしで 90 日分を保持します。アプリケーションのログと X-Ray が示すのは失敗しているリクエストで、誰がポリシーを変えたかではなく、アクセスログはオブジェクトへのリクエストが中心です。"
    },
    {
      "id": "d4-q3", "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "ある Lambda 関数は、プロビジョンドモードの DynamoDB テーブルに注文レコードを書き込んでいます。セールイベント中、テーブル全体の消費キャパシティはプロビジョンド量を大きく下回っているのに、ログには ProvisionedThroughputExceededException エラーが多数記録されています。この問題に最も効果的なアクションはどれですか。(2 つ選択してください。)",
      "options": ["書き込みを速くするため、関数のメモリを増やす", "書き込みがパーティションに分散するよう、パーティションキーをカーディナリティの高い値に変える", "テーブルで DynamoDB Streams のトリガーを有効にする", "SDK がスロットリングされた書き込みをジッター付きエクスポネンシャルバックオフで再試行するようにする", "テーブルを関数と同じ VPC に移す"],
      "answer": [1, 3],
      "explanation": "総消費量が低いのにスロットリングされるのはホットパーティションの兆候で、よく分散したパーティションキーで解決でき、バックオフ付きの再試行は短いバーストを吸収します。メモリを増やすと書き込みがさらに速く送られてスロットリングが悪化し、Streams や VPC への配置は書き込みキャパシティを変えません。"
    },
    {
      "id": "d4-q4", "skill": "4.1.1", "type": "single", "difficulty": "hard",
      "question": "CloudFormation スタックの更新が UPDATE_ROLLBACK_COMPLETE で終わりました。イベントタブには数十のエントリがあり、その多くはリソースのロールバックや削除に関するものです。根本原因を最も早く見つける方法はどれですか。",
      "options": ["スタックを削除し、終了保護を有効にして再デプロイする", "ロールバックをまとめている、一覧の先頭にある最新のイベントを読む", "スタックでドリフト検出を実行する", "更新の中で最も早い UPDATE_FAILED イベントを見つけ、そのステータスの理由を読む"],
      "answer": [3],
      "explanation": "最初に失敗したリソースのステータスの理由に本当のエラーがあり、その後はすべてその失敗に反応したロールバックです。最新のイベントはロールバックが終わったことを伝えるだけで、ドリフト検出は実際のリソースとテンプレートを比較するもので、失敗した更新を説明するものではありません。"
    },
    {
      "id": "d4-q5", "skill": "4.2.1", "type": "single", "difficulty": "easy",
      "question": "開発者は、Lambda 関数から処理した支払いごとにカスタムメトリクスを、追加のレイテンシーを最小にし、関数から余分な AWS API 呼び出しをせずに発行したいと考えています。何を使うべきですか。",
      "options": ["ハンドラー内で呼び出しごとに 1 回 PutMetricData を呼ぶ", "CloudWatch の Embedded Metric Format でログ行を書く", "件数を DynamoDB テーブルに保存し、ダッシュボードでグラフ化する", "関数で X-Ray のアクティブトレースを有効にする"],
      "answer": [1],
      "explanation": "EMF のログ行は標準出力に出力され、CloudWatch がログからメトリクスを非同期に抽出するため、関数はメトリクスの API を呼び出しません。PutMetricData でも動きますが、呼び出しごとに同期のネットワーク呼び出しが加わり、X-Ray が生成するのはトレースでありカスタムのビジネスメトリクスではありません。"
    },
    {
      "id": "d4-q6", "skill": "4.2.1", "type": "multi", "difficulty": "medium",
      "question": "あるチームは、SQS と HTTP で互いを呼び出す複数のマイクロサービスを Lambda で運用しています。エンジニアは、1 つの顧客リクエストをすべてのサービスのログでたどるのに苦労しています。これを最も簡単にする変更はどれですか。(2 つ選択してください。)",
      "options": ["一貫したフィールド名を持つ構造化 JSON でログを書く", "すべてのロググループの保持期間を延ばす", "すべてのサービスのログを 1 つのログストリームに送る", "本番でログレベルを DEBUG に下げる", "サービス間で相関 ID を受け渡し、すべてのログ行に含める"],
      "answer": [0, 4],
      "explanation": "共通の相関 ID があれば、1 つの Logs Insights クエリで 1 つのリクエストの行をロググループをまたいで結び付けられ、JSON のフィールドによってそのフィルターが確実になります。保持期間を延ばしたりログを詳細にしたりしてもエントリは結び付かず、多数の同時実行環境が 1 つのログストリームを共有するのは現実的ではありません。"
    },
    {
      "id": "d4-q7", "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "5XXError アラームが自然に回復する短いスパイクで発生するため、オンコールのチームが頻繁に呼び出されています。チームは、5XX エラーが多く、かつ p99 レイテンシーのアラームも ALARM 状態のときにだけ呼び出されたいと考えています。開発者は何を設定すべきですか。",
      "options": ["2 つのメトリクスを足し合わせるメトリクス計算式", "5XXError メトリクスに対する異常検出の帯", "既存の 2 つのアラームに AND を使い、SNS アクションを持つ複合アラーム", "API Gateway のアクセスログに対するメトリクスフィルター"],
      "answer": [2],
      "explanation": "複合アラームは他のアラームの状態を AND、OR、NOT で組み合わせるため、両方の条件が真の場合にだけ呼び出します。異常検出は 1 つのメトリクスの判定方法を変えますが、2 つ目のアラームを条件にすることはできず、メトリクスを足しても AND のルールは表現できません。"
    },
    {
      "id": "d4-q8", "skill": "4.2.2", "type": "single", "difficulty": "easy",
      "question": "開発者は、チームがコンソールでフィルター式を使って失敗した注文のすべてのトレースを見つけられるよう、X-Ray のトレースに orderStatus の値を追加します。値はどのように記録すべきですか。",
      "options": ["セグメントのメタデータとして", "CloudWatch メトリクスのディメンションとして", "応答のカスタム HTTP ヘッダーとして", "セグメントの注釈として"],
      "answer": [3],
      "explanation": "注釈は X-Ray によってインデックス化されるため、フィルター式やトレース分析に使えます。メタデータはトレースとともに保存されますがインデックス化されないため、まさにそれが理由でチームは検索できません。"
    },
    {
      "id": "d4-q9", "skill": "4.2.2", "type": "multi", "difficulty": "medium",
      "question": "開発者は Lambda 関数のコードで X-Ray を有効にしましたが、コンソールにその関数のトレースが表示されません。これを解決する可能性が最も高い確認事項はどれですか。(2 つ選択してください。)",
      "options": ["Lambda レイヤーに X-Ray デーモンをインストールする", "デフォルトのルールでサンプリングレートを 100% に上げる", "関数の設定でアクティブトレースを有効にする", "関数を NAT ゲートウェイのある VPC に追加する", "実行ロールで xray:PutTraceSegments と xray:PutTelemetryRecords を許可する"],
      "answer": [2, 4],
      "explanation": "Lambda はアクティブトレースが有効な場合にのみトレースデータを送り、実行ロールにはセグメントとテレメトリを書き込む権限が必要です。Lambda はトレースエージェントを自分で実行するのでデーモンは不要で、デフォルトのサンプリングルールでもある程度のトレースは記録されるため、サンプリングだけではトレースがゼロであることを説明できません。"
    },
    {
      "id": "d4-q10", "skill": "4.2.2", "type": "single", "difficulty": "hard",
      "question": "トラフィックの多い API が、デフォルトのサンプリングルールで X-Ray によってトレースされています。チームは POST /refunds ルートの断続的なエラーをデバッグしており、他のすべてのルートのトレースコストを上げずに、そのリクエストをより多くトレースしたいと考えています。何をすべきですか。",
      "options": ["/refunds への POST リクエストに一致し、固定レートを高くしたカスタムサンプリングルールを作成する", "デフォルトのルールの固定レートを 100% に変更する", "返金の詳細を注釈からメタデータに移す", "API Gateway で /refunds 以外のすべてのルートのトレースを無効にする"],
      "answer": [0],
      "explanation": "カスタムサンプリングルールはサービス、HTTP メソッド、URL パスで一致させることができ、レートを高くした最も具体的なルールは返金にだけ適用されます。デフォルトのレートを上げるとすべてのトラフィックがトレースされてコストが何倍にもなり、API Gateway のステージレベルのトレースはルートごとにオフにできません。"
    },
    {
      "id": "d4-q11", "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "256 MB に設定された、CPU がボトルネックの Lambda 関数は、1 回の実行に 12 秒かかります。コストレビューで、この関数は安定したトラフィックで 1 時間に数千回呼び出されていることがわかりました。所要時間を短くするために、できればコストを上げずに、開発者がまず行うべきことは何ですか。",
      "options": ["関数にプロビジョンド同時実行を設定する", "Lambda Power Tuning で大きなメモリ設定を試し、速度とコストのバランスが最も良い点を選ぶ", "関数のタイムアウトを 15 分に延ばす", "現在のピークと同じ値の予約同時実行を追加する"],
      "answer": [1],
      "explanation": "Lambda はメモリに比例して CPU を割り当てるため、CPU がボトルネックの関数はメモリを増やすと大幅に速くなり、1 回あたりのコストが変わらないか下がることがよくあり、Power Tuning はそれを測定します。プロビジョンド同時実行が取り除くのはコールドスタートの初期化だけで、ここではそれはボトルネックではありません。タイムアウトや予約同時実行でコードが速くなることはありません。"
    },
    {
      "id": "d4-q12", "skill": "4.3.1", "type": "multi", "difficulty": "hard",
      "question": "あるアプリケーションは、API Gateway の REST API と Lambda を通じて DynamoDB テーブルから商品の詳細を読み込んでいます。同じ数百件の商品が 1 日に数百万回リクエストされ、レイテンシーを下げる必要がありますが、データが変わるのは 1 日に数回だけです。コードの変更を最小にして、レイテンシーとバックエンドの負荷を減らす変更はどれですか。(2 つ選択してください。)",
      "options": ["GET メソッドで適切な TTL の API Gateway キャッシュを有効にする", "読み込みをテーブルの並列スキャンに切り替える", "関数の予約同時実行を引き上げる", "テーブルの前に DAX クラスターを置き、関数で DAX クライアントを使う", "すべてのリクエストで強い整合性のある読み込みを使う"],
      "answer": [0, 3],
      "explanation": "API Gateway のキャッシュは繰り返される同一の GET リクエストに Lambda をまったく呼び出さずに応答し、DAX はクライアントの小さな変更でホットな項目をメモリから返します。Scan はキーによる検索よりはるかに多くのデータを読み、強い整合性のある読み込みはコストが高く DAX の項目キャッシュから返されないため、どちらも逆効果です。"
    }
  ]
};

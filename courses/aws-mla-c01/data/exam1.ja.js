/* Practice exam 1 for MLA-C01: the official domain weights with all-new questions (our own writing).
   `domain` is the domain number of each question. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "模擬試験 1",
  "durationMinutes": 130,
  "description": "オリジナル問題 50 問、制限時間 130 分。本試験と同じ配分です: ドメイン 1 (28%) 14 問、ドメイン 2 (26%) 13 問、ドメイン 3 (22%) 11 問、ドメイン 4 (24%) 12 問。",
  "questions": [
    {
      "id": "e1-q1", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "あるチームは 5 TB のクリックストリームデータを CSV として Amazon S3 に保存しています。Athena クエリとトレーニングジョブは 120 列のうち 6 列しか読み取りませんが、スキャンが遅く高コストです。最も効果的な変更はどれですか。",
      "options": ["CSV ファイルを ZIP で圧縮する", "データを日付でパーティション分割した Apache Parquet に変換する", "データを Amazon EBS ボリュームに移す", "CSV ファイルを 1 KB のオブジェクトに分割する"],
      "answer": [1],
      "explanation": "Parquet は列指向形式なので、クエリやジョブは必要な列だけを読み取り、パーティション分割により日付単位でまとめてスキップできます。ZIP 圧縮はファイルを小さくしますが、すべての行と列を読み取る必要は残り、小さすぎるオブジェクトはスキャンを遅くします。"
    },
    {
      "id": "e1-q2", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "ある銀行は、到着したカード取引の中から異常なものをその場で検出する必要があります。ラベル付きの不正の例はほとんどありません。最も適した SageMaker 組み込みアルゴリズムはどれですか。",
      "options": ["二値分類モードの Linear Learner", "DeepAR", "Random Cut Forest", "BlazingText"],
      "answer": [2],
      "explanation": "Random Cut Forest は教師なしの異常検出アルゴリズムなので、不正のラベルを必要としません。Linear Learner による分類には、不正と正常のラベル付きの例が十分に必要ですが、この銀行にはそれがありません。"
    },
    {
      "id": "e1-q3", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "マーケティングチームは、キャンペーン計画のために 3,000 万行の全顧客リストを週に 1 回スコアリングします。その間にモデルを呼び出すアプリケーションはありません。スコアを生成する最も費用対効果の高い方法はどれですか。",
      "options": ["Auto Scaling 付きのリアルタイムエンドポイント", "顧客ごとに 1 回呼び出すサーバーレス推論", "顧客ごとに 1 リクエストを送る非同期推論", "SageMaker バッチ変換ジョブ"],
      "answer": [3],
      "explanation": "バッチ変換は S3 内のデータセット全体をスコアリングし、完了するとインスタンスを停止するため、実行の合間には課金されません。エンドポイントを 3,000 万回呼び出すとリクエストのオーバーヘッドが増え、リアルタイムエンドポイントの場合は 1 週間ずっとアイドル状態のインスタンスのコストもかかります。"
    },
    {
      "id": "e1-q4", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "価格設定モデルは昨年のデータでトレーニングされました。市場の変化後、入力特徴量「バスケットサイズ」の分布が大きく変化しました。ライブエンドポイントでこれを自動的に検出するツールはどれですか。",
      "options": ["SageMaker Model Monitor のデータ品質モニタリング", "SageMaker Debugger", "AWS Trusted Advisor", "SageMaker Autopilot"],
      "answer": [0],
      "explanation": "Model Monitor のデータ品質ジョブは、キャプチャしたライブ入力をトレーニングのベースラインと比較し、分布の違反を報告します。SageMaker Debugger はトレーニング中のテンソルを調べるもので、ライブの推論トラフィックは対象外です。"
    },
    {
      "id": "e1-q5", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "あるデータセットには、欠損値が 3% あり、極端な外れ値もいくつかある「income」列があります。このデータで線形モデルをトレーニングします。最も適した前処理はどれですか。",
      "options": ["income 列を完全に削除する", "欠損値を中央値で補完し、外れ値を高いパーセンタイルで上限処理する", "欠損値を 0 に置き換え、外れ値はそのまま残す", "欠損値のある行を複製する"],
      "answer": [1],
      "explanation": "中央値は外れ値に対して頑健であり、上限処理 (ウィンソライズ) によって少数の極端な値が線形モデルを支配するのを防げます。0 で埋めると非常に低い収入を作り出して特徴量を歪めてしまいます。これは魅力的に見えても有害な近道です。"
    },
    {
      "id": "e1-q6", "domain": 2, "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "あるディープラーニングのトレーニングジョブは 20 時間実行され、中断を許容できます。チームは、中断時に進捗を失うことなく、コストをできる限り削減したいと考えています。何をすべきですか。",
      "options": ["より大きな GPU インスタンスを使用して早く終わらせる", "SageMaker ノートブックインスタンスでジョブを実行する", "Amazon S3 にチェックポイントを保存するマネージドスポットトレーニングを使用する", "エポック数を 1 に減らす"],
      "answer": [2],
      "explanation": "マネージドスポットトレーニングは余剰キャパシティを大幅な割引価格で使用し、チェックポイントによって中断後もジョブを再開できます。より大きなインスタンスは早く終わるかもしれませんがオンデマンド料金がかかり、エポック数を減らすとモデルの品質が損なわれます。"
    },
    {
      "id": "e1-q7", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "IoT センサーが毎秒 50,000 件の小さな JSON レコードを送信しています。チームは、管理するサーバーなしで、数分ごとに Parquet ファイルとして Amazon S3 に配信したいと考えています。適したサービスはどれですか。",
      "options": ["レコード形式の変換を使用する Amazon Data Firehose", "AWS DataSync", "Amazon SQS と EC2 上の cron ジョブ", "AWS Snowball Edge"],
      "answer": [0],
      "explanation": "Amazon Data Firehose はストリーミングレコードをバッファリングし、S3 に書き込む前に JSON を Parquet に変換でき、フルマネージドです。DataSync はストレージシステム間でファイルを移動するもので、レコードストリームを取り込むものではありません。"
    },
    {
      "id": "e1-q8", "domain": 3, "skill": "3.3.1", "type": "single", "difficulty": "easy",
      "question": "ML チームは、特定の S3 プレフィックスに新しい月次データファイルが置かれるたびに、再トレーニングを自動的に開始したいと考えています。再トレーニングのワークフローはすでに SageMaker パイプラインになっています。最もシンプルなトリガーはどれですか。",
      "options": ["データサイエンティストが毎月手動でパイプラインを開始する", "1 分ごとにバケットをポーリングする EC2 インスタンス", "AWS Glue クローラーのスケジュール", "S3 のオブジェクト作成イベントでパイプラインを開始する Amazon EventBridge ルール"],
      "answer": [3],
      "explanation": "EventBridge は S3 のオブジェクト作成イベントに一致させ、ターゲットとして SageMaker パイプラインを直接開始できます。EC2 インスタンスからのポーリングでも動作しますが、運用と支払いが必要なサーバーが増えます。"
    },
    {
      "id": "e1-q9", "domain": 4, "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "あるトレーニングジョブは s3://ml-data/churn/ から読み取り、s3://ml-models/churn/ に書き込む必要があります。最小権限に従った実行ロールの設定はどれですか。",
      "options": ["AmazonSageMakerFullAccess と AmazonS3FullAccess をアタッチする", "ml-data/churn/* に対する s3:GetObject と ml-models/churn/* に対する s3:PutObject に加え、ログと ECR の読み取りを許可するカスタムポリシー", "トレーニングスクリプトでアカウントのルート認証情報を使用する", "アカウント内のすべてのバケットに対して s3:* を許可するポリシー"],
      "answer": [1],
      "explanation": "正確なプレフィックスとアクションに範囲を絞ったカスタムポリシーなら、ジョブには必要な権限だけが与えられます。広範なマネージドポリシーは便利ですが、ジョブがすべてのバケットを読み書きできてしまい、最小権限に反します。"
    },
    {
      "id": "e1-q10", "domain": 2, "skill": "2.3.1", "type": "single", "difficulty": "medium",
      "question": "がん検診の分類器は、より多くの健康な患者が追加検査に回されることになっても、真の陽性症例の見逃しをできるだけ少なくする必要があります。モデル選択の指針とすべきメトリクスはどれですか。",
      "options": ["適合率（Precision）", "正確性", "特異度", "再現率（Recall）"],
      "answer": [3],
      "explanation": "再現率は実際の陽性のうちモデルが捕捉した割合を測るため、これを最大化すると見逃しが最小になります。適合率は誤警報の回避に焦点を当てるもので、このシナリオでは誤警報は明示的に許容されています。"
    },
    {
      "id": "e1-q11", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "easy",
      "question": "順序のない 40 個の値を持つ「country」特徴量を線形モデルに入力します。最も適切なエンコーディングはどれですか。",
      "options": ["ワンホットエンコーディング", "整数 1–40 へのラベルエンコーディング", "最小-最大スケーリング", "対数変換"],
      "answer": [0],
      "explanation": "ワンホットエンコーディングは、順序を暗示することなく順序のないカテゴリを表現します。ラベルエンコーディングでは、国 40 が国 1 より「大きい」という誤った考えを線形モデルに与えてしまいます。"
    },
    {
      "id": "e1-q12", "domain": 3, "skill": "3.2.2", "type": "single", "difficulty": "medium",
      "question": "あるリアルタイムエンドポイントは、日中に予測できない形で増減するトラフィックを処理する必要があります。ML エンジニアが最初に設定すべきスケーリングポリシーはどれですか。",
      "options": ["決まった時刻にスケーリングするスケジュールに基づくスケーリング", "インスタンス数の手動変更", "ディスク使用率に基づくステップスケーリング", "SageMakerVariantInvocationsPerInstance に基づくターゲット追跡"],
      "answer": [3],
      "explanation": "インスタンスあたりの呼び出し数に基づくターゲット追跡は、インスタンスあたりの負荷を選択したレベルに保つよう容量を自動的に調整するため、予測できないトラフィックに適しています。スケジュールに基づくスケーリングは既知のパターンにしか機能しません。"
    },
    {
      "id": "e1-q13", "domain": 1, "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "ローン承認モデルをトレーニングする前に、チームはトレーニングデータで特定の性別グループが著しく過小に表現されていないかを知りたいと考えています。適したツールとメトリクスはどれですか。",
      "options": ["SageMaker Model Monitor のモデル品質、RMSE", "SageMaker Debugger、勾配消失ルール", "SageMaker Clarify のトレーニング前バイアスレポート、クラスの不均衡 (CI)", "Amazon Macie、機密データの検出"],
      "answer": [2],
      "explanation": "Clarify のトレーニング前バイアスレポートは、モデルが存在する前の段階で、ファセットグループ間のクラス不均衡などのデータセットのバイアスを測定します。Macie は S3 内の機密データを検出しますが、データの代表性は測定しません。"
    },
    {
      "id": "e1-q14", "domain": 4, "skill": "4.2.2", "type": "single", "difficulty": "easy",
      "question": "複数のデータサイエンティストが、SageMaker ノートブックインスタンスを週末の間も起動したままにしています。最小限の労力でこの無駄を減らす方法はどれですか。",
      "options": ["Savings Plan を購入する", "ノートブックをより大きなインスタンスに移行する", "CloudWatch のログ記録を無効にする", "アイドル状態のノートブックを自動的に停止するライフサイクル設定を使用する"],
      "answer": [3],
      "explanation": "自動停止のライフサイクル設定は、一定時間操作がないノートブックをシャットダウンし、アイドル時の課金を止めます。Savings Plan は料金単価を下げますが、本来発生すべきでないアイドル時間の料金は引き続き支払うことになります。"
    },
    {
      "id": "e1-q15", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "あるモデルのトレーニング精度は 99% に達していますが、検証データでは 78% にとどまっています。最も効果が見込める変更はどれですか。",
      "options": ["モデルの複雑さを増やす", "ドロップアウトや L2 などの正則化を追加し、早期停止を使用する", "より多くのエポック数でトレーニングする", "検証セットを削除する"],
      "answer": [1],
      "explanation": "トレーニング精度と検証精度の大きな差は過学習を意味し、正則化と早期停止によって軽減できます。エポック数を増やしたりモデルを大きくしたりすると、通常は過学習が悪化します。"
    },
    {
      "id": "e1-q16", "domain": 1, "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "あるチームは、S3 にあるカスタマーサポートの文字起こしをモデルのトレーニングに使用する前に、個人を特定できる情報 (PII) を削除する必要があります。PII の検出と処理に役立つサービスはどれですか。(2 つ選択してください。)",
      "options": ["Amazon Comprehend の PII 検出と編集 (マスキング)", "Amazon Macie の機密データ検出", "Amazon Polly", "AWS Compute Optimizer", "Amazon Rekognition Video"],
      "answer": [0, 1],
      "explanation": "Comprehend はテキスト内の PII エンティティを検出してマスキングでき、Macie は S3 バケット全体の機密データを検出します。Polly はテキストを音声に変換し、Compute Optimizer はコンピューティングのサイズを最適化するサービスで、どちらも PII は扱いません。"
    },
    {
      "id": "e1-q17", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "あるチームは、p99 レイテンシーを 200 ms 未満に保ちながら、自社のモデルで推論あたりのコストが最も低いインスタンスタイプを知る必要があります。何を使用すべきですか。",
      "options": ["SageMaker Inference Recommender", "AWS Pricing Calculator のみ", "SageMaker Clarify", "Amazon CloudWatch Synthetics"],
      "answer": [0],
      "explanation": "Inference Recommender は候補となるインスタンスタイプでモデルの負荷テストを行い、レイテンシー、スループット、コストを報告します。Pricing Calculator は料金を示しますが、各インスタンスでモデルがどのように動作するかはわかりません。"
    },
    {
      "id": "e1-q18", "domain": 4, "skill": "4.3.2", "type": "single", "difficulty": "medium",
      "question": "ある企業のポリシーでは、SageMaker API のトラフィックがパブリックインターネットを経由することを禁止しています。ノートブックとアプリケーションは NAT ゲートウェイのないプライベートサブネットで実行されています。SageMaker を呼び出せるようにするものはどれですか。",
      "options": ["各インスタンスにパブリック IP を割り当てる", "SageMaker API と Runtime 用のインターフェイス VPC エンドポイント (AWS PrivateLink)", "インターネットゲートウェイ", "インターネットへの AWS Direct Connect"],
      "answer": [1],
      "explanation": "インターフェイス VPC エンドポイントを使うと、プライベートサブネット内のリソースが AWS ネットワーク経由で SageMaker API にアクセスできます。パブリック IP やインターネットゲートウェイを使うとトラフィックがインターネットを経由し、ポリシーに違反します。"
    },
    {
      "id": "e1-q19", "domain": 2, "skill": "2.1.2", "type": "single", "difficulty": "easy",
      "question": "ある企業は、モデルをトレーニングせずに、スキャンした請求書から印字テキストや手書きテキスト、表、フォームのフィールドを抽出したいと考えています。適したサービスはどれですか。",
      "options": ["Amazon Rekognition", "Amazon Comprehend", "Amazon Textract", "Amazon Translate"],
      "answer": [2],
      "explanation": "Textract は、ドキュメントからテキスト、表、フォームを抽出するマネージドサービスです。Rekognition は画像内のテキストを検出しますが、Textract のように表やフォームの構造を理解することはできません。"
    },
    {
      "id": "e1-q20", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "hard",
      "question": "16 台の GPU インスタンスで実行される分散トレーニングジョブが数百万個の小さな画像ファイルを読み込んでおり、GPU がデータを待ってアイドル状態になっています。データは Amazon S3 にあります。このボトルネックを最もよく解消するストレージオプションはどれですか。",
      "options": ["データを 1 台のインスタンス上の Amazon EBS gp3 ボリュームにコピーする", "S3 バケットにリンクした Amazon FSx for Lustre を使用する", "画像を Amazon DynamoDB に保存する", "S3 Glacier Instant Retrieval を使用する"],
      "answer": [1],
      "explanation": "FSx for Lustre は高スループットの並列ファイルシステムで、S3 にリンクして多数のトレーニングインスタンスに高速にデータを供給できます。EBS ボリュームは 1 台のインスタンスにアタッチされるもので、この目的で 16 ノード間で共有することはできません。"
    },
    {
      "id": "e1-q21", "domain": 3, "skill": "3.3.2", "type": "single", "difficulty": "medium",
      "question": "あるチームは、新しいモデルバージョンに 20% ずつ 5 段階の均等なステップでトラフィックを流し、レイテンシーのアラームが発生した場合は自動的にロールバックしたいと考えています。該当する SageMaker のデプロイオプションはどれですか。",
      "options": ["カナリアトラフィックシフト", "一括 (All-at-once) のブルー/グリーン", "重みを固定した A/B テスト", "デプロイガードレールを使用した線形トラフィックシフト"],
      "answer": [3],
      "explanation": "線形トラフィックシフトは、ベイク期間を挟みながら均等なステップでトラフィックを移行し、ガードレールは CloudWatch アラームに応じてロールバックします。カナリアは小さな一部を移行した後に残りのトラフィックをすべて移行するもので、5 段階の均等なステップではありません。"
    },
    {
      "id": "e1-q22", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "あるストリーミングサービスは、実際のユーザーの 10% を新しいランキングモデルに振り分け、現在のモデルと視聴時間を比較したいと考えています。ML エンジニアは何を設定すべきですか。",
      "options": ["1 つのエンドポイント上に重み 90 と 10 の 2 つの本番稼働用バリアント", "シャドウバリアント", "両方のモデルでのバッチ変換", "Amazon A2I による人間によるレビュー"],
      "answer": [0],
      "explanation": "重み付けされた本番稼働用バリアントはライブトラフィックを分割するため、実際のユーザーが各モデルを体験し、ビジネス指標を比較できます。シャドウバリアントは回答をユーザーに返さないため、視聴時間を測定できません。"
    },
    {
      "id": "e1-q23", "domain": 2, "skill": "2.2.3", "type": "single", "difficulty": "medium",
      "question": "あるチームは、承認されたすべてのモデルバージョンをメトリクスやリネージとともに追跡し、承認済みのバージョンのみを本番環境にデプロイしたいと考えています。どの機能を使用すべきですか。",
      "options": ["Amazon S3 のバージョニング", "モデルパッケージグループと承認ステータスを備えた SageMaker Model Registry", "AWS CodeArtifact", "Amazon ECR のイメージタグ"],
      "answer": [1],
      "explanation": "Model Registry はモデルバージョンをグループ単位で保存し、メトリクス、リネージ、およびデプロイパイプラインが確認できる承認ステータスを保持します。S3 のバージョニングは古いファイルを保持しますが、承認やモデルのメタデータという概念はありません。"
    },
    {
      "id": "e1-q24", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "easy",
      "question": "コーディングスキルのないビジネスアナリストが、データセットを視覚的にクリーニング・正規化し、その手順を再利用可能なレシピとして保存する必要があります。最も適したサービスはどれですか。",
      "options": ["Spark を使用した Amazon EMR", "AWS Lambda", "AWS Glue DataBrew", "Amazon Kinesis Data Streams"],
      "answer": [2],
      "explanation": "Glue DataBrew は、250 種類以上の変換をレシピとして保存できる、ビジュアルでノーコードのデータ準備ツールです。Spark を使用した EMR は強力ですが、コードの記述とクラスターの管理が必要です。"
    },
    {
      "id": "e1-q25", "domain": 3, "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "あるプラットフォームチームは、ループや再利用可能なコンポーネントを使って TypeScript で SageMaker エンドポイントを定義し、なおかつ CloudFormation を通じてデプロイしたいと考えています。適したツールはどれですか。",
      "options": ["シェルスクリプト内の AWS CLI", "SageMaker コンソール", "AWS Cloud Development Kit (CDK)", "AWS Systems Manager Run Command"],
      "answer": [2],
      "explanation": "AWS CDK を使うと、TypeScript などの言語でインフラストラクチャを記述し、CloudFormation に合成 (synthesize) できます。CLI を使ったシェルスクリプトは命令型であり、CloudFormation のスタック管理やドリフト検出の機能がありません。"
    },
    {
      "id": "e1-q26", "domain": 4, "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "新しいコンテナをデプロイした後、リアルタイムエンドポイントが返す Invocation5XXErrors が増加しました。エンジニアは根本原因をどこで調べるべきですか。",
      "options": ["AWS Cost Explorer", "Amazon CloudWatch Logs にあるエンドポイントのコンテナログ", "AWS Trusted Advisor のチェック", "トレーニング用バケットの S3 サーバーアクセスログ"],
      "answer": [1],
      "explanation": "5XX エラーはモデルコンテナから発生しており、そのスタックトレースやメッセージはエンドポイントの CloudWatch Logs にあります。Cost Explorer や Trusted Advisor はアプリケーションのエラーを表示しません。"
    },
    {
      "id": "e1-q27", "domain": 1, "skill": "1.3.2", "type": "single", "difficulty": "medium",
      "question": "ある不正検出データセットでは、陽性ケースが 1% です。チームはデータをランダムにトレーニングセットとテストセットに分割していますが、一部のテストセットには不正ケースがほとんど含まれません。どうすべきですか。",
      "options": ["各セットで不正の比率を維持する層化分割を使用する", "より小さなテストセットを使用する", "データを日付順に並べ替え、最初の 80% をテストに使用する", "テストセットから不正ケースを削除する"],
      "answer": [0],
      "explanation": "層化分割では、すべての分割でクラス比率が同じに保たれるため、テストセットには評価用の不正ケースが必ず含まれます。テストセットを小さくすると、まれなケースがさらに出現しにくくなるため、問題が悪化します。"
    },
    {
      "id": "e1-q28", "domain": 2, "skill": "2.3.2", "type": "single", "difficulty": "hard",
      "question": "ディープニューラルネットワークのトレーニング損失が最初の数エポックの後に改善しなくなり、チームは初期の層の勾配がゼロに向かって縮小していると疑っています。トレーニング中にこれを検出できるツールはどれですか。",
      "options": ["SageMaker Clarify のバイアスレポート", "SageMaker Model Monitor", "勾配消失ルールを使用した SageMaker Debugger", "AWS X-Ray"],
      "answer": [2],
      "explanation": "SageMaker Debugger はトレーニング中にテンソルを取得し、組み込みの勾配消失ルールによって小さくなりすぎた勾配を検出します。Model Monitor はデプロイ済みのエンドポイントを監視するもので、トレーニングプロセスは監視しません。"
    },
    {
      "id": "e1-q29", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "hard",
      "question": "あるトレーニングジョブは、S3 から大きなファイルで構成された 2 TB のデータセットを読み込みます。このジョブはトレーニング開始前にすべてをダウンロードするのに 40 分を費やしています。アルゴリズムはファイルを順次読み込みます。最小限の労力で起動時間を短縮できる入力モードの変更はどれですか。",
      "options": ["FastFile モードを使用し、ファイルを S3 からオンデマンドでストリーミングする", "トレーニングボリュームのサイズを増やす", "File モードでインスタンス数を増やす", "データを JSON に変換する"],
      "answer": [0],
      "explanation": "FastFile モードは S3 オブジェクトをファイルとして公開し、読み込み時にストリーミングするため、完全なダウンロードなしでトレーニングを開始できます。File モードでインスタンスを増やしても、開始前にデータをコピーすることに変わりはありません。"
    },
    {
      "id": "e1-q30", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "hard",
      "question": "ある SaaS プロバイダーは、2,000 社の顧客それぞれに個別の小さな PyTorch モデルをホストしています。すべて同じコンテナを使用し、ほとんどはまれにしか呼び出されず、最初の呼び出し時の短い遅延は許容されます。コストを最小化するホスティング設計はどれですか。",
      "options": ["ml.t2.medium 上の 2,000 個のリアルタイムエンドポイント", "S3 からオンデマンドでモデルをロードする 1 つのマルチモデルエンドポイント", "プロビジョニングされた同時実行を備えた 2,000 個のサーバーレスエンドポイント", "リクエストごとのバッチ変換ジョブ"],
      "answer": [1],
      "explanation": "マルチモデルエンドポイントは、コンテナを共有する多数のモデルを小規模なフリートから提供し、各モデルを最初の呼び出し時に S3 からロードします。個別のエンドポイントは、たとえ小さなものでも、固定コストが 2,000 倍になります。"
    },
    {
      "id": "e1-q31", "domain": 4, "skill": "4.3.2", "type": "single", "difficulty": "medium",
      "question": "コンプライアンス上、セキュリティチームがキーを無効にすることで、モデルアーティファクトとトレーニングボリュームへのアクセスを取り消せる必要があります。これらはどのように暗号化すべきですか。",
      "options": ["SSE-S3 マネージドキーを使用する", "AWS 内では暗号化は不要である", "ジョブとエンドポイントの設定で指定したカスタマーマネージド AWS KMS キーを使用する", "アーティファクトをパスワード付きで zip 圧縮する"],
      "answer": [2],
      "explanation": "カスタマーマネージド KMS キーにより、企業はキーポリシーを管理でき、キーを無効にしてアクセスを遮断できます。SSE-S3 はデータを暗号化しますが、企業が個別に無効化や監査をできないキーを使用します。"
    },
    {
      "id": "e1-q32", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "ある小売業者は、5,000 製品の日次売上を予測する必要があります。各製品には数年分の履歴と共通の季節パターンがあります。この用途向けに設計された SageMaker の組み込みアルゴリズムはどれですか。",
      "options": ["k-means", "DeepAR", "Object2Vec", "主成分分析 (PCA)"],
      "answer": [1],
      "explanation": "DeepAR は、多数の関連する時系列にわたって 1 つの再帰型モデルをトレーニングし、予測のための共通パターンを学習します。k-means はデータをクラスタリングするもので、将来の値は予測しません。"
    },
    {
      "id": "e1-q33", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "オンラインモデルとバッチモデルの両方が同じ顧客特徴量を使用しています。チームでは、トレーニングに使用する特徴量と推論時に提供される特徴量の間に差異が繰り返し発生しています。最も効果的なものはどれですか。",
      "options": ["特徴量をスプレッドシートに保存する", "各アプリケーションで特徴量を個別に再計算する", "推論により大きなインスタンスを使用する", "トレーニング用のオフラインストアと推論用のオンラインストアを備えた SageMaker Feature Store を使用する"],
      "answer": [3],
      "explanation": "Feature Store は各特徴量の定義を 1 つに保ち、トレーニングデータ用のオフラインストアと推論用の低レイテンシーなオンラインストアを提供するため、トレーニングとサービングの間のスキューを減らせます。特徴量を個別に再計算することこそが不一致の原因です。"
    },
    {
      "id": "e1-q34", "domain": 3, "skill": "3.3.2", "type": "multi", "difficulty": "medium",
      "question": "あるチームは、GitHub のトレーニングコードへのコミットごとにユニットテストを実行し、新しいトレーニングコンテナイメージをビルドする CI/CD パイプラインを求めています。適した AWS サービスはどれですか。(2 つ選択してください。)",
      "options": ["AWS Glue DataBrew", "AWS CodeConnections を介した GitHub ソースを使用する AWS CodePipeline", "テストを実行し、イメージをビルドして Amazon ECR にプッシュする AWS CodeBuild", "Amazon Athena", "Amazon Macie"],
      "answer": [1, 2],
      "explanation": "CodePipeline は CodeConnections を介して GitHub からコミットを取得し、各ステージをオーケストレーションします。CodeBuild はテストを実行してイメージをビルドします。Macie、DataBrew、Athena はデータサービスであり、ビルドツールではありません。"
    },
    {
      "id": "e1-q35", "domain": 4, "skill": "4.1.1", "type": "multi", "difficulty": "hard",
      "question": "あるチームは、分類エンドポイントの実運用での精度を毎日測定したいと考えています。実際の結果は各予測の 24 時間後に判明します。必要な手順はどれですか。(2 つ選択してください。)",
      "options": ["S3 の CloudTrail データイベントを有効にする", "グラウンドトゥルースのラベルを S3 にアップロードし、モデル品質モニタリングジョブをスケジュールする", "エンドポイントで SageMaker Debugger を有効にする", "エンドポイントでデータキャプチャを有効にする", "エンドポイントをサーバーレスに設定する"],
      "answer": [1, 3],
      "explanation": "モデル品質モニタリングは、キャプチャした予測とアップロードされたグラウンドトゥルースのラベルを結合し、スケジュールに従って精度を計算します。Debugger はトレーニング時のツールであり、CloudTrail は API アクティビティを記録するだけです。"
    },
    {
      "id": "e1-q36", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "hard",
      "question": "XGBoost モデルのハイパーパラメータチューニングは、多くの質の悪いトライアルが最後まで実行されるため、時間がかかりすぎています。チームは、見込みのないトライアルをチューナーが早期に停止し、予算をより有効に使うことを望んでいます。適した SageMaker AMT の戦略はどれですか。",
      "options": ["グリッドサーチ", "ランダムサーチ", "Hyperband", "手動チューニング"],
      "answer": [2],
      "explanation": "Hyperband は有望な設定にリソースを割り当て、弱いトライアルを早期に停止します。グリッドサーチはすべての組み合わせを最後まで試すため、この問題では最も遅い選択肢です。"
    },
    {
      "id": "e1-q37", "domain": 1, "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "日次の AWS Glue ETL ジョブは、受信データの 'customer_id' 列に 5% を超える null 値が含まれる場合に停止してアラートを出す必要があります。このチェックを追加する最も直接的な方法はどれですか。",
      "options": ["失敗時のアクションを設定した、ジョブ内の AWS Glue Data Quality ルール (DQDL)", "Amazon Inspector のスキャン", "SageMaker Clarify のバイアスレポート", "Amazon CloudWatch の請求アラーム"],
      "answer": [0],
      "explanation": "Glue Data Quality では、完全性のしきい値などのルールを DQDL で記述し、ルールが失敗したときにアクションを実行できます。Clarify はバイアスを測定するもので、受信する ETL データの完全性は測定しません。"
    },
    {
      "id": "e1-q38", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "easy",
      "question": "勾配ブースティング木モデル (XGBoost) が、小さな表形式のペイロードに対して予測を提供しています。そのエンドポイントの出発点として、通常最もコスト効率が高いインスタンスタイプはどれですか。",
      "options": ["ml.p4d.24xlarge", "ml.g5.12xlarge", "ml.trn1.32xlarge", "ml.c6i.large"],
      "answer": [3],
      "explanation": "表形式データに対する XGBoost の推論は通常 CPU バウンドであり、コンピューティング最適化の CPU インスタンスで十分に動作します。GPU や Trainium のインスタンスは深層学習向けに設計されており、わずかな効果のために大幅にコストが高くなります。"
    },
    {
      "id": "e1-q39", "domain": 4, "skill": "4.2.2", "type": "single", "difficulty": "medium",
      "question": "経営陣は、リサーチチームの SageMaker の月間支出予測が 20,000 USD を超える可能性がある場合に、メールでアラートを受け取りたいと考えています。リソースには team=research のタグが付けられ、そのタグは有効化されています。何を設定すべきですか。",
      "options": ["チームタグでフィルタリングし、予測ベースのアラートを設定した AWS Budget", "CPUUtilization に対する CloudWatch アラーム", "AWS Trusted Advisor", "SageMaker Savings Plan"],
      "answer": [0],
      "explanation": "AWS Budgets はコスト配分タグでフィルタリングし、予測支出に基づいてアラートを出せます。CloudWatch の CPU アラームは負荷を追跡するもので、金額は追跡しません。"
    },
    {
      "id": "e1-q40", "domain": 2, "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "あるチームは、管理するインフラストラクチャなしで API を通じて基盤モデルを使用し、自社データでモデルをカスタマイズするオプションも備えた生成 AI アシスタントを構築したいと考えています。最も適したサービスはどれですか。",
      "options": ["Amazon Bedrock", "モデルを自分でインストールした Amazon EC2", "Amazon Lex V1", "SageMaker 組み込みの Linear Learner"],
      "answer": [0],
      "explanation": "Amazon Bedrock はサーバーレス API を通じて基盤モデルを提供し、ファインチューニングやナレッジベースによる検索などのカスタマイズをサポートします。EC2 で自分でモデルをホストすると、サーバー、スケーリング、パッチ適用を管理する必要があります。"
    },
    {
      "id": "e1-q41", "domain": 4, "skill": "4.2.1", "type": "single", "difficulty": "easy",
      "question": "ML チームは、ポーリングスクリプトを作成・実行することなく、アカウント内のいずれかの SageMaker トレーニングジョブが失敗するたびにメールを受け取りたいと考えています。最もシンプルな解決策はどれですか。",
      "options": ["毎朝 SageMaker コンソールを確認する", "トレーニングジョブを一覧表示する Lambda 関数を 1 分ごとに実行する", "SageMaker トレーニングジョブの状態が Failed に変化したときに一致し、Amazon SNS トピックをターゲットとする Amazon EventBridge ルール", "トレーニングジョブで SageMaker Model Monitor を有効にする"],
      "answer": [2],
      "explanation": "SageMaker はトレーニングジョブの状態変化を EventBridge に送信し、Failed ステータスに一致するルールで SNS に発行してメールを送れます。ポーリングする Lambda も機能しますが、チームが避けたいカスタムスクリプトそのものであり、Model Monitor はエンドポイントを監視するもので、トレーニングジョブは監視しません。"
    },
    {
      "id": "e1-q42", "domain": 3, "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "あるワークフローでは、Glue ジョブを実行し、次に SageMaker トレーニングジョブを実行し、その後 Lambda 関数を呼び出して、外部のチケット管理システムを通じた人間による承認を待つ必要があります。多くの AWS サービスにまたがっています。最小限のカスタムコードで最も適したオーケストレーターはどれですか。",
      "options": ["EC2 インスタンス上の cron ジョブ", "AWS Step Functions", "Amazon SQS のみ", "AWS Batch"],
      "answer": [1],
      "explanation": "Step Functions はネイティブ統合によって多くの AWS サービスを連携させ、承認などのコールバックの待機をサポートします。SQS はメッセージを保持できますが、複数ステップのワークフローはオーケストレーションしません。"
    },
    {
      "id": "e1-q43", "domain": 4, "skill": "4.3.1", "type": "single", "difficulty": "hard",
      "question": "データサイエンティストにはトレーニングジョブの作成を許可する必要がありますが、SageMaker に渡せるのは承認済みのロール 'SageMakerTrainingRole' のみに限定する必要があります。どの権限を制限すべきですか。",
      "options": ["sagemaker:CreateEndpoint", "s3:GetObject", "承認済みロールの ARN に限定した iam:PassRole", "kms:Decrypt"],
      "answer": [2],
      "explanation": "ユーザーが SageMaker にロールを渡すには iam:PassRole が必要なため、そのリソースを 1 つのロール ARN に限定すれば、より強力なロールを渡すことを防げます。CreateEndpoint を制限しても、トレーニングジョブが使用するロールには何の影響もありません。"
    },
    {
      "id": "e1-q44", "domain": 2, "skill": "2.3.1", "type": "single", "difficulty": "medium",
      "question": "ある回帰モデルが住宅価格を予測します。ビジネス上、非常にコストが高い大きな誤差が最も重視されます。大きな誤差に最も大きなペナルティを与えるメトリクスはどれですか。",
      "options": ["平均絶対誤差 (MAE)", "正確性", "F1 スコア", "二乗平均平方根誤差 (RMSE)"],
      "answer": [3],
      "explanation": "RMSE は平均を取る前に誤差を二乗するため、大きな誤差の重みがはるかに大きくなります。MAE は誤差の各単位を同じように扱い、正解率と F1 は分類のメトリクスです。"
    },
    {
      "id": "e1-q45", "domain": 1, "skill": "1.2.1", "type": "multi", "difficulty": "medium",
      "question": "あるチームは、トレーニングデータを準備するために、50 TB の生ログに対して大規模な Spark 変換を実行する必要があります。この用途で Spark を実行できるサービスはどれですか。(2 つ選択してください。)",
      "options": ["AWS Budgets", "Amazon EMR", "AWS Glue ETL ジョブ", "Amazon Rekognition", "Amazon Polly"],
      "answer": [1, 2],
      "explanation": "Amazon EMR と AWS Glue はどちらも Apache Spark を大規模に実行でき、Glue はサーバーレス、EMR はクラスターをより細かく制御できます。Polly、Budgets、Rekognition は Spark でデータを処理しません。"
    },
    {
      "id": "e1-q46", "domain": 3, "skill": "3.2.2", "type": "single", "difficulty": "hard",
      "question": "あるエンドポイントでは、パートナーのバッチシステムが開始される平日の 08:30 に毎回トラフィックが急増します。ターゲット追跡は反応しますが、数分間レイテンシーが SLA に違反します。最善の改善策はどれですか。",
      "options": ["ターゲット追跡の値をインスタンスあたり 1 回の呼び出しに下げる", "Auto Scaling を削除し、最大規模のフリートを終日稼働させる", "バッチ変換に切り替える", "08:30 より前に最小キャパシティを引き上げるスケジュールされたスケーリングアクションを追加する"],
      "answer": [3],
      "explanation": "スケジュールされたスケーリングは既知の急増の前にキャパシティを追加するため、トラフィックが到着したときにはインスタンスの準備ができています。最大規模のフリートを終日稼働させるとレイテンシーは解決しますが、それ以外の時間帯の費用が無駄になります。"
    },
    {
      "id": "e1-q47", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "hard",
      "question": "あるチームは、切り替え前に 1 週間、実際の本番リクエストの 100% を使って新しい不正検出モデルのレイテンシーと判定を検証したいと考えていますが、顧客への判定には一切影響を与えたくありません。何を使用すべきですか。",
      "options": ["50/50 の A/B テスト", "10% のカナリアデプロイ", "先月のデータによるオフライン評価", "SageMaker のシャドウテスト"],
      "answer": [3],
      "explanation": "シャドウテストはライブリクエストを新しいモデルにコピーしてその応答を記録し、現在のモデルの判定のみを返します。A/B やカナリアのロールアウトでは、新しいモデルが実際の顧客に対して判定を下すことになります。"
    },
    {
      "id": "e1-q48", "domain": 2, "skill": "2.2.3", "type": "multi", "difficulty": "hard",
      "question": "あるチームは、精度がわずかに低下することを許容したうえで、メモリが限られた小型のエッジデバイスに大規模なビジョンモデルをデプロイする必要があります。モデルサイズを削減する手法はどれですか。(2 つ選択してください。)",
      "options": ["より低い精度の重みへの量子化", "層の数を増やす", "重要度の低い重みの枝刈り (プルーニング)", "推論時にドロップアウトを追加する", "より多くのエポック数でトレーニングする"],
      "answer": [0, 2],
      "explanation": "量子化は重みを少ないビット数で保存し、枝刈りは寄与の小さい重みを削除するため、どちらもモデルを縮小します。層やエポックを増やしてもサイズは減らず、ドロップアウトはトレーニング時の手法です。"
    },
    {
      "id": "e1-q49", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "あるチームは、クリックストリームに対して 5 分間のローリング集計をリアルタイムで計算し、オンラインモデル用の特徴量として書き込む必要があります。このステートフルなストリーム処理向けに設計されたサービスはどれですか。",
      "options": ["Amazon Managed Service for Apache Flink", "Amazon S3 Batch Operations", "AWS Glue クローラー", "Amazon Athena"],
      "answer": [0],
      "explanation": "Managed Service for Apache Flink は、ウィンドウ集計などのステートフルなストリーム処理をリアルタイムで実行します。Athena は S3 に保存されたデータをクエリするもので、継続的なストリーミングウィンドウ向けには作られていません。"
    },
    {
      "id": "e1-q50", "domain": 2, "skill": "2.3.2", "type": "single", "difficulty": "medium",
      "question": "ある貸金業者は、モデルが下した個々の融資判定について、どの特徴量が判定を左右したかを規制当局に説明する必要があります。これを提供する SageMaker の機能はどれですか。",
      "options": ["SageMaker Debugger のプロファイラー", "SageMaker Clarify の SHAP ベースの説明可能性", "SageMaker Model Monitor のデータ品質", "SageMaker Inference Recommender"],
      "answer": [1],
      "explanation": "Clarify は、各特徴量が 1 つの予測にどれだけ寄与したかを示す SHAP 値を計算します。Debugger のプロファイラーはトレーニング中のシステムリソースの使用状況を報告するもので、予測ごとの説明は提供しません。"
    }
  ]
});

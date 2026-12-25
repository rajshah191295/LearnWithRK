/* Domain 3: Deployment (24%). All explanations, scenarios and questions are our own writing (CONTRIBUTING.md).
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "デプロイ",
  "weight": 24,
  "summary": "この分野では、コードを開発者のノート PC から AWS の本番環境へ安全かつ再現可能な方法で持っていけるかを確認します。AWS SAM、CloudFormation、コンテナイメージでアプリケーションをパッケージ化し、設定をコードの外に置き、リリース前に開発ステージでテストします。そして CodePipeline、CodeBuild、CodeDeploy でリリースを自動化し、Lambda、EC2、ECS、Elastic Beanstalk に適したデプロイ戦略(ローリング、イミュータブル、ブルー/グリーン、カナリア、線形)を選びます。多くの問題は、ダウンタイムゼロ、迅速なロールバック、影響範囲の限定といったリリースの目標を示し、どの設定やサービスでそれを実現するかを問います。",
  "objectives": [
    "パラメータ、組み込み関数、出力、変更セットを使って AWS SAM と CloudFormation のテンプレートを書き、デプロイできるようになります。",
    "アプリケーションとその依存関係のために、.zip パッケージ、Lambda レイヤー、Amazon ECR のコンテナイメージを選び分けられるようになります。",
    "環境変数、Parameter Store、AWS AppConfig で、設定と機能フラグをコードの外に置けるようになります。",
    "サーバーレスのコードを SAM CLI でローカルに、Lambda のバージョン、エイリアス、ステージ変数で開発ステージでテストできるようになります。",
    "ダウンタイムとロールバックの目標を満たすデプロイ戦略(一括、ローリング、イミュータブル、ブルー/グリーン、カナリア、線形)を選べるようになります。",
    "CodeDeploy と SAM の DeploymentPreference で、フックとアラームによるロールバックを伴って Lambda のトラフィックを段階的に移行できるようになります。",
    "CodePipeline、CodeBuild の buildspec.yml、CodeDeploy の appspec.yml で CI/CD パイプラインを構築できるようになります。",
    "適切なデプロイポリシーで Elastic Beanstalk と Amazon ECS のアプリケーションをデプロイ・更新できるようになります。"
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "AWS にデプロイするアプリケーションのアーティファクトを準備する",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Package and deploy applications as infrastructure as code with AWS SAM, CloudFormation and container images.",
          "title": "AWS SAM と CloudFormation によるパッケージ化",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "AWS では、アプリケーションのリリースはコードだけではありません。コードと、それが必要とするリソース(関数、テーブル、キュー、API、ロール)を合わせたものです。**AWS CloudFormation** はこれらすべてをテンプレートに記述し、1 つの**スタック**として作成します。**AWS SAM**(Serverless Application Model)はサーバーレスのテンプレートを短く書く方法で、**Transform: AWS::Serverless-2016-10-31** という行が、デプロイ時に SAM のリソースを通常の CloudFormation リソースに展開するよう CloudFormation に指示します。" },
            { "type": "h", "text": "見分けられるようにすべきテンプレートのセクション" },
            { "type": "table", "headers": ["セクションまたは機能", "何をするか", "使用例"], "rows": [
              ["パラメータ", "デプロイ時に渡す値", "ステージ名、メモリサイズ、インスタンスタイプ"],
              ["Mappings", "!FindInMap で読む固定のルックアップテーブル", "リージョンごとの AMI ID"],
              ["Conditions", "テストが真の場合にだけリソースを作成する", "prod の場合だけアラームを作成する"],
              ["Resources", "唯一の必須セクション: 何を構築するか", "AWS::Serverless::Function, AWS::DynamoDB::Table"],
              ["Outputs", "デプロイ後に表示される値。エクスポートできる", "API の URL、テーブル名"],
              ["!Ref / !GetAtt / !Sub", "リソースを参照する、属性の 1 つを読む、文字列を組み立てる", "!GetAtt MyQueue.Arn"],
              ["Export + !ImportValue", "同じアカウントとリージョンの別のスタックと出力を共有する", "ネットワークスタックが VPC ID をエクスポートする"]
            ] },
            { "type": "h", "text": "SAM のリソースとコマンド" },
            { "type": "ul", "items": [
              "**AWS::Serverless::Function**(コード、ハンドラー、ランタイム、イベント、ポリシー)、**AWS::Serverless::Api** と **AWS::Serverless::HttpApi**、**AWS::Serverless::SimpleTable**(単一のプライマリキーを持つ DynamoDB テーブル)。",
              "**sam build** は依存関係をインストールしてアーティファクトを準備し、**sam deploy** はそれらを S3 または ECR にアップロードしてスタックを作成または更新します(sam package は以前の別個のアップロード手順です)。",
              "**sam deploy --guided** は設定を一度だけ尋ね、繰り返しのデプロイのために samconfig.toml に保存します。",
              "**変更セット**は、更新を実行する前に何が追加、変更、置換されるかをプレビューします。リスクのある本番の更新に使います。",
              "**ネストされたスタック** (AWS::CloudFormation::Stack) は共通のテンプレートを再利用し、エクスポートは独立したスタック同士をつなぎます。エクスポートが他でインポートされているスタックは、インポートがなくなるまでそのエクスポートを削除できません。"
            ] },
            { "type": "table", "headers": ["形式", "限界", "選ぶ場面"], "rows": [
              [".zip アーカイブ(直接アップロードまたは S3 から)", "直接アップロードは zip で 50 MB、レイヤーを含め解凍後 250 MB", "マネージドランタイム上の一般的な関数"],
              ["Lambda レイヤー", "関数あたり最大 5 個。解凍後 250 MB の制限に含まれる", "多数の関数でライブラリやランタイムを共有する"],
              ["Amazon ECR のコンテナイメージ", "最大 10 GB のイメージ", "大きな依存関係(ML ライブラリ)や、Docker のツールに統一しているチーム"]
            ] },
            { "type": "callout", "kind": "note", "title": "AWS CDK", "text": "**AWS CDK** を使うと、TypeScript、Python、Java などの言語でインフラストラクチャを定義できます。**cdk synth** がコードを CloudFormation テンプレートに変換し、**cdk deploy** がそれをデプロイするため、CDK アプリも CloudFormation スタックとして動きます。" },
            { "type": "scenario", "situation": "あるチームは、共有のネットワークスタックと複数のアプリケーションスタックを管理しています。アプリケーションスタックには VPC とサブネットの ID がハードコードされており、ネットワークを作り直したときに壊れました。", "question": "スタック同士をどうつなぐべきですか。", "answer": "ネットワークスタックに、VPC とサブネットの ID について **Export 名付きの Outputs** を追加し、アプリケーションスタックでは **!ImportValue** で読み込みます。すると CloudFormation が依存関係を追跡し、使用中のエクスポートの削除をブロックします。" }
          ],
          "keyTerms": [
            { "term": "AWS SAM", "def": "サーバーレスアプリケーション向けの短いリソースタイプを追加する、オープンソースのフレームワークおよび CloudFormation の変換。" },
            { "term": "変更セット", "def": "CloudFormation がスタックに加える変更のプレビュー。確認してから実行する。" },
            { "term": "組み込み関数", "def": "!Ref、!GetAtt、!Sub、!ImportValue のような、デプロイ時に解決されるテンプレートの組み込み関数。" },
            { "term": "ネストされたスタック", "def": "別のスタックのリソースとして作成されるスタック。共通のテンプレート部品の再利用に使う。" },
            { "term": "Lambda レイヤー", "def": "多数の関数で共有できる、ライブラリなどの内容を含む .zip アーカイブ。" }
          ],
          "examTips": [
            "Transform: AWS::Serverless-2016-10-31 があれば SAM テンプレートで、CloudFormation が展開します。",
            "実行前に、更新でデータベースが置換されるかを確認したい → 変更セットを作成する。",
            "独立したスタック間で値を共有する → Outputs の Export と !ImportValue。スタック内でテンプレートを再利用する → ネストされたスタック。",
            "関数の依存関係が解凍後 250 MB を超える → ECR のコンテナイメージ(最大 10 GB)としてパッケージ化する。"
          ],
          "sources": [
            { "title": "AWS SAM デベロッパーガイド: AWS SAM とは", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html" },
            { "title": "AWS CloudFormation ユーザーガイド: 組み込み関数リファレンス", "url": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference.html" },
            { "title": "AWS Lambda デベロッパーガイド: Lambda のクォータ", "url": "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Separate configuration and dependencies from code using environment variables, Parameter Store, AWS AppConfig, layers and CodeArtifact.",
          "title": "アプリケーションの設定と依存関係",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "同じビルドを dev、test、prod で実行し、変わるのは**設定**だけにすべきです。テーブル名、エンドポイント、ログレベル、機能のスイッチはコードの外に置き、再ビルドなしで変更できるようにします。シークレットはコードにも平文の環境変数にも置きません。" },
            { "type": "table", "headers": ["オプション", "最適な用途", "コードを再デプロイせずに変更できるか"], "rows": [
              ["Lambda の環境変数", "TABLE_NAME のような関数ごとのシンプルな設定", "いいえ: 変更すると関数の新しい設定が公開される"],
              ["Systems Manager Parameter Store", "/myapp/prod/db-host のような階層の共有設定", "はい(コードが実行時に読み込んでキャッシュする場合)"],
              ["AWS Secrets Manager", "ローテーションが必要な認証情報", "はい(実行時に読み込む)"],
              ["AWS AppConfig", "検証付きで段階的に展開する機能フラグと設定", "はい(デプロイ戦略と自動ロールバック付き)"]
            ] },
            { "type": "h", "text": "1 分でわかる AWS AppConfig" },
            { "type": "ul", "items": [
              "アプリケーションと環境ごとに、**機能フラグ**や自由形式の設定プロファイルを保存します。",
              "**バリデーター**(JSON Schema または Lambda 関数)は、不正な設定をデプロイ前に拒否します。",
              "**デプロイ戦略**は、AppConfig.Linear50PercentEvery30Seconds や AppConfig.AllAtOnce のように、変更を時間をかけて展開します。",
              "環境に **CloudWatch アラーム**を関連付けると、アラームが発生したときに AppConfig が設定を自動でロールバックします。",
              "Lambda 関数は **AppConfig Agent Lambda 拡張機能**を通じて設定を読み込み、拡張機能はそれをローカルにキャッシュします。"
            ] },
            { "type": "ul", "items": [
              "**AWS::SSM::Parameter::Value<String>** タイプのパラメータは Parameter Store の名前を受け取り、CloudFormation がデプロイ時に現在の値を読み込みます。",
              "{{resolve:ssm:/myapp/prod/api-url}} や {{resolve:secretsmanager:MySecret:SecretString:password}} のような**動的参照**は、テンプレートに値を書かずにテンプレートへ取り込みます。",
              "ステージごとにテンプレートを編集するのではなく、環境固有の値はテンプレートの **Parameters** や SAM の samconfig.toml の環境として渡します。"
            ] },
            { "type": "ul", "items": [
              "依存関係は **requirements.txt**、**package.json**、**pom.xml** に宣言し、ビルド(sam build または CodeBuild)でインストールします。インストール済みのライブラリはコミットしません。",
              "多数の関数で共有するライブラリは、関数のコードとは別にバージョン管理される **Lambda レイヤー**に入れます。",
              "コンテナでは、**Dockerfile** がベースイメージから FROM で始まり(AWS は Lambda のベースイメージを提供しています)、コードをコピーし、依存関係をインストールし、CMD にハンドラーを設定します。",
              "**AWS CodeArtifact** はプライベートな npm、PyPI、Maven、NuGet のパッケージをホストし、アップストリーム接続を通じてパブリックリポジトリをプロキシできます。開発者は一時的なトークンでサインインします (aws codeartifact login)。"
            ] },
            { "type": "callout", "kind": "warning", "title": "シークレット", "text": "パスワードや API キーを平文の Lambda 環境変数やテンプレートのデフォルト値に置いてはいけません。**Secrets Manager** または **SecureString** パラメータを使い、最小権限の IAM 権限で実行時に読み込みます。" },
            { "type": "scenario", "situation": "ある製品チームは、新しいコードをデプロイせずに、新しいチェックアウト機能を一部のリクエストだけで有効にし、エラー率を監視して、エラーが増えたら数秒でオフにしたいと考えています。", "question": "開発者は何を使うべきですか。", "answer": "段階的なデプロイ戦略でデプロイする **AWS AppConfig の機能フラグ**と、環境の **CloudWatch アラーム**です。不正な変更は自動でロールバックされ、フラグをオフにするのにコードのデプロイは不要です。" }
          ],
          "keyTerms": [
            { "term": "AWS AppConfig", "def": "検証済みの設定と機能フラグを、自動ロールバック付きで段階的にデプロイする Systems Manager の機能。" },
            { "term": "機能フラグ", "def": "新しいデプロイなしに、実行時にコードの経路をオン・オフする設定のスイッチ。" },
            { "term": "動的参照", "def": "Parameter Store や Secrets Manager から値を読み込む、CloudFormation テンプレート内の {{resolve:...}} プレースホルダー。" },
            { "term": "AWS CodeArtifact", "def": "npm、PyPI、Maven などのパッケージ用のマネージドなプライベートアーティファクトリポジトリ。" },
            { "term": "デプロイ戦略 (AppConfig)", "def": "設定がどれだけ速くターゲットに届き、完了前に AppConfig がどれだけアラームを監視するかのルール。" }
          ],
          "examTips": [
            "展開前に設定を検証し、アラームでロールバックする → AWS AppConfig。",
            "パブリックの npm や PyPI のキャッシュコピーを持つプライベートなパッケージリポジトリ → アップストリーム接続付きの CodeArtifact。",
            "多数の環境で同じテンプレートを使う → ステージごとのテンプレートのコピーではなく、Parameters、SSM パラメータタイプ、動的参照。",
            "シークレットの値は、コード、テンプレート、平文の環境変数のどこにも置いてはいけません。"
          ],
          "sources": [
            { "title": "AWS AppConfig ユーザーガイド: AWS AppConfig とは", "url": "https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html" },
            { "title": "AWS CloudFormation ユーザーガイド: 動的参照", "url": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/dynamic-references.html" },
            { "title": "AWS CodeArtifact ユーザーガイド: CodeArtifact とは", "url": "https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "開発環境でアプリケーションをテストする",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Test serverless code locally and in dev stages using the SAM CLI, mocks, Lambda versions and aliases, and API Gateway stages.",
          "title": "開発環境でのテスト",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "優れたチームは層に分けてテストします。コミットのたびに AWS の呼び出しをモックした高速な**ユニットテスト**を行い、SAM CLI で**ローカル実行**し、dev または test ステージの実際の AWS リソースに対して**統合テスト**を行います。コードが初めて本物のサービスに触れる場所が本番であってはなりません。" },
            { "type": "h", "text": "ローカルテスト用の SAM CLI コマンド" },
            { "type": "table", "headers": ["コマンド", "何をするか"], "rows": [
              ["sam local invoke", "イベントファイルを使って、Docker コンテナで 1 つの関数を 1 回実行する"],
              ["sam local start-api", "リクエストを関数にルーティングするローカル HTTP サーバーを実行する"],
              ["sam local start-lambda", "AWS SDK や CLI から関数を呼び出せるローカルエンドポイントを実行する"],
              ["sam local generate-event", "S3、SQS、API Gateway などのサンプルイベントを作成する"],
              ["sam sync --watch", "SAM Accelerate: コードの変更を数秒でクラウドの dev スタックに反映する(本番用ではない)"]
            ] },
            { "type": "ul", "items": [
              "**ユニットテスト**: SDK をモック(botocore Stubber、moto、aws-sdk-client-mock など)して、テストを高速かつオフラインで実行します。",
              "**Lambda コンソールのテストイベント**は保存してチームで共有でき、繰り返し可能な手動確認に使えます。",
              "**API Gateway のモック統合**はバックエンドなしで固定の応答を返すため、フロントエンドのチームは Lambda のコードができる前から作業できます。",
              "ブランチや開発者ごとに専用のスタック(ステージ名パラメータなど)を用意し、テストが衝突しないようにします。"
            ] },
            { "type": "h", "text": "バージョン、エイリアス、ステージ変数" },
            { "type": "ul", "items": [
              "**$LATEST** は編集可能なバージョンです。**バージョンを発行する**と、コードと設定が独自の ARN を持つ不変の番号付きバージョンとして固定されます。",
              "**エイリアス**(dev、test、prod)はバージョンを指す名前付きのポインターです。クライアントはエイリアスの ARN を呼び出すため、リリースの昇格は呼び出し元を変えるのではなくエイリアスを移動して行います。",
              "エイリアスは**重み**で 2 つのバージョン間にトラフィックを分割でき、これがカナリアリリースの基礎になります。",
              "**API Gateway のステージ**(dev、test、prod)は**ステージ変数**を持てます。統合先を :${stageVariables.lambdaAlias} で終わる関数 ARN にすると、ステージごとに別のエイリアスを呼び出せます。",
              "ステージ変数でエイリアスを指す場合は、**エイリアスごとに** API Gateway に権限(関数のリソースポリシーで lambda:InvokeFunction)を与えないと、呼び出しが失敗します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "1 つの API で、API を複製せずに複数の環境を扱うという問題では、たいてい **Lambda エイリアス**を指す**ステージ変数付きのステージ**が求められています。" },
            { "type": "scenario", "situation": "開発者が Lambda 関数を編集しており、変更のたびに dev アカウントの実際の DynamoDB テーブルで試したいと考えていますが、sam deploy をすべて実行すると毎回数分かかります。", "question": "このサイクルを速くするものは何ですか。", "answer": "dev スタックに対して **sam sync --watch**(SAM Accelerate)を使います。コードの変更が数秒で関数に直接同期され、test と本番には引き続き sam deploy を使います。" }
          ],
          "keyTerms": [
            { "term": "Lambda のバージョン", "def": "独自の ARN を持つ、関数のコードと設定の不変のスナップショット。" },
            { "term": "Lambda エイリアス", "def": "バージョンを指す名前付きのポインター。2 つのバージョン間でトラフィックを分割することもできる。" },
            { "term": "ステージ変数", "def": "API Gateway のステージ上の名前と値のペア。Lambda エイリアス名などとして統合で使う。" },
            { "term": "sam local invoke", "def": "テストイベントを使って Docker コンテナで関数をローカル実行する SAM CLI コマンド。" },
            { "term": "モック統合", "def": "バックエンドを呼び出さずに応答を返す API Gateway の統合。" }
          ],
          "examTips": [
            "ノート PC でサンプルイベントを使って Lambda 関数を実行する → sam local invoke(Docker が必要)。",
            "クライアントを変えずに prod を新しいコードに移す → バージョンを発行して prod エイリアスを更新する。",
            "バージョンは不変で、編集できるのは $LATEST だけです。",
            "ステージ変数とエイリアスを組み合わせる場合、参照するすべてのエイリアスに呼び出し権限が必要です。"
          ],
          "sources": [
            { "title": "AWS Lambda デベロッパーガイド: Lambda 関数のエイリアス", "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-aliases.html" },
            { "title": "Amazon API Gateway デベロッパーガイド: ステージ変数", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/stage-variables.html" },
            { "title": "AWS Lambda デベロッパーガイド: Lambda 関数のバージョン", "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-versions.html" }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "デプロイのテストを自動化する",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Choose a deployment strategy and automate safe traffic shifting with hooks and alarm-based rollback.",
          "title": "デプロイ戦略と自動テスト",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "デプロイ戦略は、ユーザーがどれだけ早く新しいコードに触れるか、そしてどれだけ簡単に元に戻せるかを決めます。速い戦略は安くて単純で、安全な戦略は新しいバージョンの健全性が確認されるまで古いバージョンを動かし続けます。" },
            { "type": "table", "headers": ["戦略", "仕組み", "ダウンタイム", "ロールバック"], "rows": [
              ["一括", "すべてのターゲットを同時に更新する", "あり(短時間)", "古いバージョンを再デプロイする(遅い)"],
              ["ローリング", "ターゲットをバッチ単位で更新する", "なし(ただしキャパシティが減る)", "バッチを再デプロイする"],
              ["追加バッチ付きローリング", "先に新しいバッチを追加してからローリングする", "なし(キャパシティを完全に維持)", "バッチを再デプロイする"],
              ["イミュータブル", "新しいインスタンス一式を起動してから入れ替える", "なし", "新しいインスタンスを終了する(速い)"],
              ["ブルー/グリーン", "新しい環境一式を動かし、トラフィックを切り替える", "なし", "トラフィックを元に戻す(最速)"],
              ["カナリア", "まず一部だけを送り、残りを 1 回で移す", "なし", "トラフィックを自動で元に戻す"],
              ["線形", "一定の間隔で均等な段階ごとにトラフィックを移す", "なし", "トラフィックを自動で元に戻す"]
            ] },
            { "type": "h", "text": "CodeDeploy と SAM による Lambda のトラフィック移行" },
            { "type": "ul", "items": [
              "CodeDeploy は Lambda **エイリアス**の重みを古いバージョンから新しいバージョンへ移します。",
              "事前定義の設定: **LambdaCanary10Percent5Minutes**(10%、5 分後に 100%)、**LambdaLinear10PercentEvery1Minute**(1 分ごとに 10% ずつ)、**LambdaAllAtOnce**。カスタム設定も使えます。",
              "SAM では、**AutoPublishAlias** と、Type(Canary10Percent5Minutes など)、**Alarms**、**Hooks**(PreTraffic、PostTraffic)を持つ **DeploymentPreference** を設定します。",
              "フック関数はテストを実行し、**PutLifecycleEventHookExecutionStatus** を Succeeded または Failed で呼び出して結果を報告する必要があります。失敗するとデプロイが止まり、ロールバックされます。",
              "移行中に、指定した **CloudWatch アラーム**のどれかが ALARM 状態になると、CodeDeploy はトラフィックを自動で古いバージョンに戻します。"
            ] },
            { "type": "h", "text": "API Gateway のカナリアリリース" },
            { "type": "p", "text": "REST API のステージには**カナリア設定**を持たせられます。リクエストの一定割合をカナリアデプロイ(独自のステージ変数の値も設定可能)に送り、残りは現在のデプロイを使います。メトリクスが良好ならカナリアを**昇格**し、そうでなければ削除します。" },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "「まず少ない割合、その後すべて」という言葉は**カナリア**、「時間をかけて均等に増やす」は**線形**、「2 つ目の完全な環境で即座に切り戻す」は**ブルー/グリーン**に対応します。" },
            { "type": "scenario", "situation": "決済用の Lambda 関数を、不良リリースにさらされるユーザーを 10% 以下に抑えて更新する必要があり、エラー率が上がったら誰も見ていなくてもリリースがロールバックされなければなりません。", "question": "開発者は何を設定すべきですか。", "answer": "SAM テンプレートで **AutoPublishAlias** と **Canary10Percent5Minutes** の **DeploymentPreference** を設定し、関数のエラーに対する **CloudWatch アラーム**と、スモークテストを実行する PreTraffic フックを付けます。フックが失敗するかアラームが発生すると、CodeDeploy が自動でロールバックします。" }
          ],
          "keyTerms": [
            { "term": "カナリアデプロイ", "def": "トラフィックの一部を決められた時間だけ新しいバージョンに送り、その後残りを一度に移す。" },
            { "term": "線形デプロイ", "def": "一定の間隔で均等な増分ずつ、トラフィックを新しいバージョンに移す。" },
            { "term": "DeploymentPreference", "def": "アラームとフックを使って、CodeDeploy にエイリアスのトラフィックを段階的に移させる SAM の関数プロパティ。" },
            { "term": "トラフィックフック", "def": "リリースを検証するために、トラフィック移行の前後に CodeDeploy が実行する Lambda 関数。" },
            { "term": "ブルー/グリーンデプロイ", "def": "古い環境(ブルー)と新しい環境(グリーン)を並べて動かし、トラフィックを切り替える。" }
          ],
          "examTips": [
            "Lambda のリリース中に自動ロールバックする → DeploymentPreference(または CodeDeploy のデプロイグループ)の CloudWatch アラーム。",
            "フックの Lambda は PutLifecycleEventHookExecutionStatus を呼び出す必要があり、呼び出さないとデプロイは待ち続けた後に失敗します。",
            "まず影響を最小にし、その後すばやく全トラフィックへ → カナリア。一定の均等な段階 → 線形。",
            "ダウンタイムなしで最速のロールバック → ローリングではなくブルー/グリーンまたはイミュータブル。"
          ],
          "sources": [
            { "title": "AWS SAM デベロッパーガイド: サーバーレスアプリケーションの段階的なデプロイ", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html" },
            { "title": "AWS CodeDeploy ユーザーガイド: デプロイ設定", "url": "https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html" },
            { "title": "Amazon API Gateway デベロッパーガイド: カナリアリリースのデプロイ", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/canary-release.html" }
          ]
        }
      ]
    },
    {
      "id": "3.4",
      "title": "AWS の CI/CD サービスを使用してコードをデプロイする",
      "lessons": [
        {
          "id": "3.4.1",
          "skill": "Build a release pipeline with CodePipeline, CodeBuild buildspec.yml and CodeDeploy appspec.yml, including approvals and rollbacks.",
          "title": "CodePipeline、CodeBuild、CodeDeploy",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "AWS のデベロッパーツールはリリースを 3 つの仕事に分けます。**CodePipeline** が流れを調整し、**CodeBuild** がコンパイルとテストを行い、**CodeDeploy** が結果を EC2 やオンプレミスのサーバー、Lambda、ECS に配置します。各パイプラインは**アクション**で構成される**ステージ**(Source、Build、Test、Deploy)を持ち、アーティファクトは S3 のアーティファクトバケットを介してステージ間を移動します。" },
            { "type": "ul", "items": [
              "**AWS CodeConnections**(旧 CodeStar Connections)で **GitHub、GitLab、Bitbucket** に接続します。Amazon S3 と Amazon ECR もソースにできます。AWS CodeCommit は 2024 年半ばから新規顧客の受け付けを終了しているため、新しいプロジェクトは外部の Git プロバイダーを使います。",
              "V2 パイプラインは、ブランチ、ファイルパス、Git タグで絞り込む**トリガー**と、パイプラインレベルの**変数**に対応しています。",
              "**手動承認**アクションはパイプラインを一時停止し(本番の前など)、SNS トピックを通じてレビュー担当者に通知できます。"
            ] },
            { "type": "table", "headers": ["部分", "目的"], "rows": [
              ["version: 0.2", "現在の buildspec の形式"],
              ["env: variables / parameter-store / secrets-manager", "通常の変数と、Parameter Store や Secrets Manager から安全に取得する値"],
              ["phases: install, pre_build, build, post_build", "ランタイムのインストール、ログインとテスト、コンパイル、その後パッケージ化やイメージのプッシュ"],
              ["artifacts", "次のパイプラインステージに渡すファイル"],
              ["cache: paths", "ビルド間で依存関係(node_modules や .m2 など)を再利用して高速化する"],
              ["reports", "テストとカバレッジのレポートを公開する"]
            ] },
            { "type": "p", "text": "buildspec.yml はデフォルトでソースのルートに置きます。CodeBuild には、ECR へのプッシュやパラメータの読み込みなど、ビルドが触れるすべてに対する権限を持つ**サービスロール**が必要です。" },
            { "type": "table", "headers": ["コンピューティングプラットフォーム", "自分で書くライフサイクルフック(順序どおり)"], "rows": [
              ["EC2 / オンプレミス", "ApplicationStop → BeforeInstall → AfterInstall → ApplicationStart → ValidateService(DownloadBundle と Install は CodeDeploy が実行する)"],
              ["AWS Lambda", "BeforeAllowTraffic → AfterAllowTraffic"],
              ["Amazon ECS", "BeforeInstall → AfterInstall → AfterAllowTestTraffic → BeforeAllowTraffic → AfterAllowTraffic"]
            ] },
            { "type": "ul", "items": [
              "EC2 とオンプレミスのターゲットには、実行中の **CodeDeploy エージェント**と、S3 からリビジョンを読めるインスタンスプロファイルが必要です。",
              "**デプロイグループ**は、ターゲット(EC2 タグ、Auto Scaling グループ、Lambda 関数、ECS サービス)と、デプロイ設定、アラーム、ロールバックの設定を指定します。",
              "デプロイが失敗したときや CloudWatch アラームが発生したときの**自動ロールバック**を有効にします。CodeDeploy は最後に正常だったリビジョンを再デプロイします。"
            ] },
            { "type": "callout", "kind": "warning", "title": "よくある失敗", "text": "EC2 のデプロイがあるインスタンスで始まらない場合は、まず **CodeDeploy エージェント**がインストールされて動いているか、**インスタンスプロファイル**が S3 のアーティファクトバケットを読めるかを確認します。" },
            { "type": "scenario", "situation": "あるチームの CodeBuild プロジェクトは、統合テストのためにデータベースのパスワードを必要としています。現在それは GitHub リポジトリの buildspec.yml に平文の変数として保存されています。", "question": "どう修正すべきですか。", "answer": "パスワードを **Secrets Manager** に保存し、buildspec の **env: secrets-manager** セクションで参照します。CodeBuild のサービスロールには、そのシークレットだけを読む権限を与えます。値がリポジトリに現れることはありません。" }
          ],
          "keyTerms": [
            { "term": "buildspec.yml", "def": "各フェーズで実行するコマンドと出力するアーティファクトを CodeBuild に指示する YAML ファイル。" },
            { "term": "appspec.yml", "def": "何をインストールし、どのフックスクリプトや関数を実行するかを CodeDeploy に指示するファイル。" },
            { "term": "デプロイグループ", "def": "CodeDeploy のデプロイに使うターゲットと設定(デプロイ設定、アラーム、ロールバック)の集まり。" },
            { "term": "AWS CodeConnections", "def": "AWS のデベロッパーツールを GitHub、GitLab、Bitbucket とつなぐサービス(旧 CodeStar Connections)。" },
            { "term": "手動承認アクション", "def": "誰かが承認または却下するまでパイプラインを止める CodePipeline のアクション。" }
          ],
          "examTips": [
            "EC2 のフックの順序を覚えましょう: ApplicationStop、BeforeInstall、AfterInstall、ApplicationStart、ValidateService。",
            "Lambda の appspec のフックは BeforeAllowTraffic と AfterAllowTraffic だけです。",
            "ビルドでのシークレット → 平文の変数ではなく、buildspec の env の parameter-store または secrets-manager。",
            "依存関係を毎回ダウンロードしてビルドが遅い → CodeBuild のキャッシュを有効にする。",
            "本番前に人の承認が必要 → SNS 通知付きの手動承認アクション。"
          ],
          "sources": [
            { "title": "AWS CodeBuild ユーザーガイド: ビルド仕様リファレンス", "url": "https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html" },
            { "title": "AWS CodeDeploy ユーザーガイド: AppSpec の hooks セクション", "url": "https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-hooks.html" },
            { "title": "AWS CodePipeline ユーザーガイド: AWS CodePipeline とは", "url": "https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html" }
          ]
        },
        {
          "id": "3.4.2",
          "skill": "Deploy and update applications on Elastic Beanstalk and Amazon ECS with the right deployment policy.",
          "title": "Elastic Beanstalk とコンテナのデプロイ",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "**AWS Elastic Beanstalk** は、マネージドプラットフォーム(Node.js、Python、Java、.NET、Docker など)でウェブアプリを実行します。**アプリケーションバージョン**をアップロードすると、Beanstalk が**環境**の中に EC2 インスタンス、ロードバランサー、Auto Scaling グループを作成します。**ウェブサーバー環境**は HTTP を処理し、**ワーカー環境**はローカルのデーモンを通じて SQS キューからジョブを読み込み、cron.yaml による定期タスクも実行できます。" },
            { "type": "h", "text": "Beanstalk のデプロイポリシー" },
            { "type": "table", "headers": ["ポリシー", "デプロイ中のキャパシティ", "スピード", "失敗した場合"], "rows": [
              ["一括", "一時的にゼロになる(ダウンタイム)", "最速", "古いバージョンを手動で再デプロイする"],
              ["ローリング", "1 バッチ分減る", "中程度", "インスタンスごとにバージョンが混在する。手動で再デプロイする"],
              ["追加バッチ付きローリング", "完全: 先に追加のバッチを起動する", "中程度", "手動で再デプロイする"],
              ["イミュータブル", "完全: 一時的な Auto Scaling グループに新しいインスタンスを起動する", "遅い", "新しいインスタンスを終了する。古いインスタンスはそのまま"],
              ["トラフィック分割", "完全: 新しいインスタンスが決められた割合のトラフィックを受ける", "遅い", "トラフィックは自動で古いインスタンスに戻る"]
            ] },
            { "type": "ul", "items": [
              "Beanstalk での**ブルー/グリーン**: 環境を複製し、複製にデプロイしてから**環境 URL を入れ替え**ます(CNAME スワップ)。ロールバックするには入れ替え直します。両方の環境から使えるよう、データベースは環境の外に置きます。",
              "ソースバンドル内の **.ebextensions/*.config** ファイルはオプションを設定しパッケージをインストールします。Amazon Linux 2 以降のプラットフォームでは **.platform/hooks** がスクリプトを実行します。",
              "**保存された設定**は環境の設定を記録し、同一の環境を作成できるようにします。",
              "**マネージドプラットフォーム更新**は、毎週のメンテナンスウィンドウでマイナー更新とパッチ更新を適用します。"
            ] },
            { "type": "h", "text": "Amazon ECS のデプロイ" },
            { "type": "ul", "items": [
              "**ローリング更新**(デフォルト): minimumHealthyPercent と maximumPercent によって、一度に停止する古いタスクと起動する新しいタスクの数が決まります。**デプロイサーキットブレーカー**は、新しいタスクが失敗し続けると自動でロールバックできます。",
              "**ブルー/グリーン**: ロードバランサーの背後で新しいタスクセットを動かしてトラフィックを移します。**CodeDeploy**(カナリア、線形、一括とテストトラフィックのフック)か、ECS 組み込みのブルー/グリーンデプロイを使います。",
              "イメージは **Amazon ECR** にプッシュし、Git のコミット ID のような一意の値でタグ付けします。**タグのイミュータビリティ**を有効にすれば、v1.4.2 のようなタグが上書きされることはありません。変化する latest タグからのデプロイは避けます。",
              "**AWS App Runner** は、ECS クラスターを管理したくない場合に、イメージやソースリポジトリから最小限の設定でコンテナのウェブサービスを構築・実行します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "キャパシティを減らさず、最速かつ最も安全にロールバックできる Beanstalk → **イミュータブル**。ダウンタイムゼロで、まず別の URL で新しいバージョンをテストできる → **CNAME スワップによるブルー/グリーン**。" },
            { "type": "scenario", "situation": "あるチームは、本番の Elastic Beanstalk 環境をフル負荷で運用しています。先月、ローリングデプロイが失敗し、フリートでバージョンが混在してキャパシティが低下しました。", "question": "今後はどのデプロイポリシーを使うべきですか。", "answer": "**イミュータブル**です。新しいインスタンスは一時的な Auto Scaling グループで起動し、ヘルスチェックに合格してから参加するため、キャパシティが減ることはなく、失敗時は新しいインスタンスを終了するだけで元に戻せます。" }
          ],
          "keyTerms": [
            { "term": "Elastic Beanstalk 環境", "def": "アプリケーションの 1 つのバージョンを実行する AWS リソース(EC2、ロードバランサー、Auto Scaling)の集まり。" },
            { "term": "イミュータブルデプロイ", "def": "新しいインスタンス群にデプロイし、正常になってから運用に投入する方式。" },
            { "term": "CNAME スワップ", "def": "2 つの環境の URL を入れ替えてトラフィックを切り替える、ブルー/グリーン用の Beanstalk の操作。" },
            { "term": ".ebextensions", "def": "Beanstalk 環境をカスタマイズする、ソースバンドル内の .config ファイルのフォルダー。" },
            { "term": "ECR のタグのイミュータビリティ", "def": "既存のイメージタグが上書きされないようにするリポジトリの設定。" },
            { "term": "デプロイサーキットブレーカー", "def": "失敗しているローリングデプロイを止め、最後に動いていたバージョンにロールバックできる ECS の設定。" }
          ],
          "examTips": [
            "一括 = ダウンタイム、ローリング = キャパシティ減、追加バッチ付きローリング = キャパシティ維持、イミュータブル = キャパシティ維持と容易なロールバック。",
            "Beanstalk のブルー/グリーンはデプロイポリシーではありません。2 つの環境と環境 URL の入れ替えです。",
            "Beanstalk でキューから長時間のバックグラウンドジョブを処理する → ワーカー環境。",
            "カナリアまたは線形のトラフィック移行を伴う ECS のブルー/グリーン → ECS デプロイグループを使う CodeDeploy。"
          ],
          "sources": [
            { "title": "AWS Elastic Beanstalk デベロッパーガイド: デプロイポリシーと設定", "url": "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.rolling-version-deploy.html" },
            { "title": "AWS Elastic Beanstalk デベロッパーガイド: ブルー/グリーンデプロイ", "url": "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.CNAMESwap.html" },
            { "title": "Amazon ECS デベロッパーガイド: デプロイタイプ", "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-types.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "開発者は、RDS データベースを含む本番の CloudFormation スタックを更新する必要があります。新しいテンプレートを適用する前に、チームリーダーはいずれかのリソースが置換されるかを知りたいと考えています。開発者は何をすべきですか。",
      "options": [
        "終了保護を有効にして更新を実行する",
        "validate-template コマンドでテンプレートを検証する",
        "変更セットを作成し、提案された変更を確認する",
        "テンプレートを新しいスタックにデプロイし、2 つを比較する"
      ],
      "answer": [2],
      "explanation": "変更セットは、追加、変更、削除される各リソースと、変更に置換が必要かどうかを、実行するまで何も変えずに示します。validate-template は構文を確認するだけで、終了保護が止めるのはスタックの削除であり、更新中のリソースの置換ではありません。"
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "multi", "difficulty": "medium",
      "question": "あるデータサイエンスチームは、解凍後の合計が 1.8 GB になる機械学習ライブラリを含む Python の Lambda 関数をパッケージ化しています。他の複数の関数は同じ小さなユーティリティモジュールを使っています。これらの要件を満たす方法はどれですか。(2 つ選択してください。)",
      "options": [
        "関数を S3 バケットから .zip アーカイブとしてアップロードする",
        "ML 関数を Amazon ECR に保存するコンテナイメージとしてパッケージ化する",
        "ML ライブラリを 5 つの Lambda レイヤーに分割する",
        "共有のユーティリティモジュールを、他の関数が使う Lambda レイヤーに入れる",
        "ライブラリを /tmp に置き、呼び出しのたびにダウンロードする"
      ],
      "answer": [1, 3],
      "explanation": "コンテナイメージは最大 10 GB なので 1.8 GB の ML ライブラリが収まり、レイヤーは小さな共通コードを関数間で共有する標準的な方法です。S3 からの .zip もレイヤーも解凍後 250 MB の制限に含まれるため、レイヤーに分割しても役に立たず、毎回 /tmp にダウンロードするとコールドスタートの遅延とコストが増えます。"
    },
    {
      "id": "d3-q3", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "あるモバイルバックエンドのチームは、新しい料金機能を一部のユーザーで有効にし、展開前に JSON スキーマで設定を検証し、5xx エラーの CloudWatch アラームが発生したら自動でロールバックしたいと考えています。設定の変更にコードのデプロイは不要でなければなりません。どのサービスを使うべきですか。",
      "options": [
        "パイプラインで更新する Lambda の環境変数",
        "標準の String パラメータを使う Systems Manager Parameter Store",
        "自動ローテーション付きの AWS Secrets Manager",
        "デプロイ戦略を使う AWS AppConfig の機能フラグ"
      ],
      "answer": [3],
      "explanation": "AWS AppConfig は、機能フラグ、スキーマまたは Lambda のバリデーター、段階的なデプロイ戦略、関連付けた CloudWatch アラームが発生したときの自動ロールバックに対応しています。Parameter Store は値を保持できますが、組み込みの検証、段階的な展開、アラームによるロールバックはなく、Secrets Manager は認証情報向けです。"
    },
    {
      "id": "d3-q4", "skill": "3.1.2", "type": "single", "difficulty": "easy",
      "question": "ある企業のビルドサーバーは、npm パッケージをパブリックレジストリから直接ダウンロードしています。セキュリティ部門は、ビルドが承認済みのプライベートリポジトリだけを使い、それを通じてパブリックパッケージも取得できることを求めています。開発者は何を構築すべきですか。",
      "options": [
        "パブリック npm レジストリへのアップストリーム接続を持つ AWS CodeArtifact リポジトリ",
        "すべての npm パッケージのコピーを保存する Amazon S3 バケット",
        "会社が使うすべての npm パッケージを含む Lambda レイヤー",
        "npm パッケージをイメージとして保存する Amazon ECR リポジトリ"
      ],
      "answer": [0],
      "explanation": "CodeArtifact はプライベートな npm リポジトリをホストし、外部のアップストリーム接続を通じてパブリックパッケージを取得・キャッシュできるため、ビルドは管理された 1 つのレジストリを指せます。S3 バケットやレイヤーは npm がバージョンを解決できるパッケージレジストリではなく、ECR が保存するのはコンテナイメージであり npm パッケージではありません。"
    },
    {
      "id": "d3-q5", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "API Gateway の REST API に dev と prod のステージがあります。統合先は、エイリアス名を示すステージ変数で終わる Lambda 関数 ARN です。prod ステージへの呼び出しは内部サーバーエラーを返しますが、dev は動きます。prod エイリアスは存在します。最も可能性の高い原因はどれですか。",
      "options": [
        "ステージ変数は Lambda 統合で使えない",
        "関数のリソースポリシーが、API Gateway による prod エイリアスの呼び出しを許可していない",
        "prod エイリアスが発行済みバージョンではなく $LATEST を指している",
        "API が dev ステージに再デプロイされていない"
      ],
      "answer": [1],
      "explanation": "統合でエイリアスにステージ変数を使う場合、API Gateway には呼び出す各エイリアスに対する lambda:InvokeFunction 権限が必要です。それがないと、dev は動いても prod ステージは失敗します。ステージ変数は Lambda 統合で完全にサポートされており、$LATEST を指すエイリアスでも呼び出しは可能です。"
    },
    {
      "id": "d3-q6", "skill": "3.2.1", "type": "multi", "difficulty": "medium",
      "question": "開発者は、SAM アプリケーションをデプロイ前にノート PC でテストしたいと考えています。サンプルの S3 イベントで 1 つの関数を実行し、ブラウザーから API エンドポイントを呼び出します。どの SAM CLI コマンドを使うべきですか。(2 つ選択してください。)",
      "options": [
        "sam local generate-event s3 put を実行し、そのイベントで sam local invoke を実行する",
        "sam deploy --guided で本番スタックにデプロイする",
        "sam package でアーティファクトを S3 にアップロードする",
        "sam logs で CloudWatch のログをストリーミングする",
        "sam local start-api"
      ],
      "answer": [0, 4],
      "explanation": "sam local generate-event はサンプルの S3 イベントを作成し、sam local invoke はそれを使ってローカルのコンテナで関数を実行します。sam local start-api はブラウザー向けに localhost で API ルートを提供します。sam deploy と sam package はローカルでテストするのではなくコードを AWS に送り、sam logs はデプロイ済みの関数のログを読むだけです。"
    },
    {
      "id": "d3-q7", "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "開発者が AWS SAM を使って、注文処理の Lambda 関数の新しいバージョンをリリースします。チームは、5 分間はトラフィックの 10% を新しいバージョンに送り、その後すべてのトラフィックを送り、エラーが増えたら自動でロールバックしたいと考えています。開発者は関数に何を追加すべきですか。",
      "options": [
        "ReservedConcurrentExecutions の値 10",
        "2 つのエイリアスと、10% の API Gateway カナリアリリース",
        "AutoPublishAlias と、CloudWatch アラーム付きの Canary10Percent5Minutes タイプの DeploymentPreference",
        "AutoPublishAlias と、Linear10PercentEvery1Minute タイプの DeploymentPreference"
      ],
      "answer": [2],
      "explanation": "Canary10Percent5Minutes は 5 分間トラフィックの 10% を新しいバージョンに送り、その後残りを送ります。指定した CloudWatch アラームにより、CodeDeploy は自動でロールバックします。線形のオプションは代わりに毎分 10% ずつ移し、予約同時実行はトラフィックの分割ではなくスケーリングを制限します。"
    },
    {
      "id": "d3-q8", "skill": "3.3.1", "type": "multi", "difficulty": "hard",
      "question": "あるチームは、PreTraffic フック関数を使って Lambda で CodeDeploy のトラフィック移行を行っています。フックのテストは合格しているのに、デプロイは長い間進行中のままで、その後失敗します。この動作を説明する、または正しい修正を示す記述はどれですか。(2 つ選択してください。)",
      "options": [
        "フックは API Gateway のエンドポイントから HTTP 200 を返す必要がある",
        "PreTraffic フックは AllAtOnce 設定でのみ実行される",
        "フック関数は、Succeeded のステータスで PutLifecycleEventHookExecutionStatus を呼び出す必要がある",
        "フック関数の実行ロールには codedeploy:PutLifecycleEventHookExecutionStatus の権限が必要である",
        "フックの実行前に、新しい関数バージョンを削除する必要がある"
      ],
      "answer": [2, 3],
      "explanation": "CodeDeploy は、フックが PutLifecycleEventHookExecutionStatus で結果を報告するのを待ちます。この呼び出しがないか拒否されると、テストが合格していてもデプロイはタイムアウトして失敗します。フックはすべての Lambda のデプロイ設定で実行され、API Gateway 経由ではなく CodeDeploy から直接呼び出されます。"
    },
    {
      "id": "d3-q9", "skill": "3.4.1", "type": "single", "difficulty": "easy",
      "question": "開発者が、EC2 インスタンス上のアプリケーション用に CodeDeploy の appspec.yml を書いています。新しいファイルがコピーされる前に、スクリプトでウェブサーバーを停止する必要があります。スクリプトはどのライフサイクルフックに置くべきですか。",
      "options": [
        "AfterInstall",
        "ValidateService",
        "ApplicationStart",
        "ApplicationStop"
      ],
      "answer": [3],
      "explanation": "ApplicationStop は EC2 またはオンプレミスのデプロイの最初のフックで、新しいリビジョンのダウンロードとインストールの前に実行されるため、実行中のサービスを停止する場所として適しています。AfterInstall と ApplicationStart はファイルのコピー後に実行され、ValidateService はデプロイを確認するために最後に実行されます。"
    },
    {
      "id": "d3-q10", "skill": "3.4.1", "type": "single", "difficulty": "medium",
      "question": "あるパイプラインは AWS CodeConnections を通じて GitHub をソースとし、その後 CodeBuild を実行します。毎回のビルドで同じ Maven の依存関係のダウンロードに数分かかっており、チームは本番のデプロイステージの前に人がリリースを承認するようにもしたいと考えています。開発者は何をすべきですか。",
      "options": [
        "ソースを AWS CodeCommit に移し、承認用に 2 つ目の CodeBuild プロジェクトを追加する",
        "buildspec.yml に Maven リポジトリのパスを指定した cache セクションを追加し、本番ステージの前に手動承認アクションを追加する",
        "CodeBuild のコンピューティングタイプを大きくし、承認用に CodeDeploy の ValidateService フックを追加する",
        "依存関係をリポジトリにコミットし、Source ステージに SNS トピックを追加する"
      ],
      "answer": [1],
      "explanation": "buildspec の cache セクションはビルド間で依存関係のフォルダーを保持し、CodePipeline の手動承認アクションは誰かが承認するまでリリースを一時停止します。大きなコンピューティングタイプでも繰り返しのダウンロードは避けられず、ValidateService は人による承認ではなく自動のヘルスチェックで、CodeCommit は新規顧客の受け付けを終了しています。"
    },
    {
      "id": "d3-q11", "skill": "3.4.2", "type": "single", "difficulty": "medium",
      "question": "ある企業は、高負荷の Elastic Beanstalk ウェブアプリを運用しています。デプロイ中もキャパシティを完全に維持する必要があり、新しいバージョンがヘルスチェックに失敗した場合のロールバックは迅速で、既存のインスタンスに触れてはなりません。開発者はどのデプロイポリシーを選ぶべきですか。",
      "options": [
        "イミュータブル",
        "ローリング",
        "一括",
        "追加バッチ付きローリング"
      ],
      "answer": [0],
      "explanation": "イミュータブルデプロイは一時的な Auto Scaling グループで新しいインスタンスを起動し、正常になってから追加するため、キャパシティは完全に保たれ、失敗時は新しいインスタンスを終了するだけで元に戻せます。追加バッチ付きローリングもキャパシティを保ちますが、既存のインスタンスをその場で更新するため、失敗したリリースはバッチごとに再デプロイする必要があります。"
    },
    {
      "id": "d3-q12", "skill": "3.4.2", "type": "multi", "difficulty": "hard",
      "question": "あるチームは、Amazon ECR のイメージからコンテナ化されたサービスを Amazon ECS にデプロイしています。先週、誰かが古いタグで新しいイメージをプッシュし、本番でテストされていないコードが動き始めました。チームは、失敗しているローリングデプロイを手作業なしで元に戻したいとも考えています。開発者はどのアクションを取るべきですか。(2 つ選択してください。)",
      "options": [
        "タスクが最新のビルドを取得できるよう、常に latest タグのイメージをデプロイする",
        "ECR リポジトリでタグのイミュータビリティを有効にし、イメージにコミット ID をタグ付けする",
        "サービスの minimumHealthyPercent を 0 に設定する",
        "サービスを Elastic Beanstalk のワーカー環境に移す",
        "ロールバック付きの ECS デプロイサーキットブレーカーを有効にする"
      ],
      "answer": [1, 4],
      "explanation": "タグのイミュータビリティにより誰も既存のタグを上書きできなくなり、コミットに基づく一意のタグで各デプロイを追跡できます。ロールバック付きのデプロイサーキットブレーカーは失敗し続けるタスクを検知し、サービスを最後に動いていたデプロイに戻します。一方、変化する latest タグをデプロイすると、チームが経験したずれがまさに起こります。"
    }
  ]
};

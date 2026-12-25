/* Domain 2: Security (26%). All explanations, scenarios and questions are our own writing.
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "セキュリティ",
  "weight": 26,
  "summary": "この分野では、誰が呼び出しているかを証明し、必要なことだけを許可し、データをどこでも保護するアプリケーションを書けるかを問います。IAM ロールと一時的な認証情報でコードに権限を与え、Amazon Cognito でユーザーをサインインさせ、オーソライザーで API を保護します。AWS KMS とサービス側の暗号化でデータを暗号化し、転送中は TLS を強制し、パスワード、API キーなどのシークレットは実行時に Secrets Manager や Parameter Store から読み込んでコードに含めないようにします。",
  "objectives": [
    "IAM ポリシーを読み、明示的な拒否を含むポリシー評価の結果を予測できるようになります。",
    "EC2、ECS、Lambda のワークロードに、アクセスキーではなくロールで権限を与えられるようになります。",
    "クロスアカウントやサービス間のアクセスに STS AssumeRole とリソースベースのポリシーを使えるようになります。",
    "サインインと AWS へのアクセスのために、Cognito のユーザープールと ID プールを選び分けられるようになります。",
    "Cognito、Lambda、IAM、JWT のオーソライザーで API Gateway の API を保護できるようになります。",
    "エンベロープ暗号化と、Encrypt ではなく GenerateDataKey を呼ぶべき場面を説明できるようになります。",
    "適切な S3 サーバー側暗号化のオプションを選び、バケットポリシーで TLS を強制できるようになります。",
    "Secrets Manager や Parameter Store でシークレットを保管・ローテーションし、Lambda でキャッシュできるようになります。",
    "機密データをコード、環境変数、ログに含めないようにできるようになります。"
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "アプリケーションと API の認証と認可を実装する",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Give application code least-privilege access with IAM roles, policies and temporary credentials, including across accounts.",
          "title": "アプリケーションコードのための IAM",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "コードが行うすべての AWS API 呼び出しは認証情報で署名され、**IAM ポリシー**と照合されます。開発者としてのルールは単純で、コードに長期のアクセスキーを持たせてはいけません。代わりに **IAM ロール**の下で実行し、AWS STS から**一時的な認証情報**を受け取ります。SDK は認証情報プロバイダーチェーンを通じてそれを自動的に見つけます。" },
            { "type": "table", "headers": ["ワークロード", "ロールの取得方法", "メモ"], "rows": [
              ["Amazon EC2", "インスタンスにアタッチしたインスタンスプロファイル", "SDK がインスタンスメタデータサービスから認証情報を読む(IMDSv2 を使う)"],
              ["Amazon ECS タスク", "タスク定義のタスクロール", "別のタスク実行ロールは ECS 自体のためのもの: イメージの取得、ログの書き込み"],
              ["AWS Lambda", "関数の実行ロール", "認証情報は実行環境ごとに環境変数として注入される"],
              ["開発者のノート PC / CI", "IAM Identity Center または AssumeRole", "保存したキーではなく短期間のセッション"]
            ] },
            { "type": "ol", "items": [
              "すべては**暗黙的な拒否**から始まります。",
              "適用されるポリシーのどれかに一致する**明示的な Deny** があれば、答えは拒否です。何もそれを覆せません。",
              "そうでなければ、ID ベースまたはリソースベースのポリシーがアクションを **Allow** していれば(そして権限の境界、SCP、セッションポリシーがブロックしていなければ)、答えは許可です。",
              "**クロスアカウント**アクセスでは、双方が許可する必要があります。呼び出し元の ID ポリシーと、相手アカウントのリソースポリシー(またはロールの信頼ポリシー)です。"
            ] },
            { "type": "h", "text": "ID ベースのポリシーとリソースベースのポリシー" },
            { "type": "ul", "items": [
              "**ID ベースのポリシー**はユーザー、グループ、ロールにアタッチし、その ID が何をできるかを示します。",
              "**リソースベースのポリシー**はリソース(S3 バケット、SQS キュー、KMS キー、Lambda 関数)にアタッチし、それを使える**プリンシパル**を指定します。",
              "**Lambda のリソースポリシー**は、誰が関数を呼び出せるかを制御します。たとえば s3.amazonaws.com や別のアカウントを許可します。ステートメントは AddPermission で追加します。",
              "**ロールの信頼ポリシー**は、誰がそのロールに対して **sts:AssumeRole** を呼び出せるかを示すリソースベースのポリシーです。"
            ] },
            { "type": "callout", "kind": "tip", "title": "一時的な認証情報", "text": "**AssumeRole** は、期限付き(デフォルト 1 時間、ロールの最大セッション時間として最長 12 時間)のアクセスキー ID、シークレットアクセスキー、**セッショントークン**を返します。呼び出しが ExpiredToken で失敗したら、長期キーに切り替えるのではなく認証情報を更新します。" },
            { "type": "p", "text": "**ABAC**(属性ベースのアクセス制御)はタグを比較するポリシーを書く方法です。たとえば aws:ResourceTag/project が aws:PrincipalTag/project と一致する場合だけアクセスを許可すれば、1 つのポリシーで多数のチームに対応できます。リリース前にポリシーを確認するには **IAM ポリシーシミュレーター**を使い、アカウント外と共有されているリソースの発見や CloudTrail のアクティビティからの最小権限ポリシーの生成には **IAM Access Analyzer** を使います。" },
            { "type": "scenario", "situation": "アカウント A の Lambda 関数が、アカウント B のバケットのオブジェクトを読み込む必要があります。開発者は実行ロールに s3:GetObject を追加しましたが、呼び出しはまだ AccessDenied を返します。", "question": "何が足りないのでしょうか。", "answer": "クロスアカウントアクセスでは双方の許可が必要です。アカウント B は、アカウント A の実行ロールに s3:GetObject を許可する**バケットポリシー**を追加する必要があります(または、アカウント A が、読み込みを許可するポリシーを持つアカウント B のロールを引き受けます)。オブジェクトが SSE-KMS を使っている場合は、アカウント B の **KMS キーポリシー**でもロールに復号を許可する必要があります。" }
          ],
          "keyTerms": [
            { "term": "実行ロール", "def": "Lambda 関数が引き受ける IAM ロール。そのポリシーによって、コードが呼び出せる AWS API が決まる。" },
            { "term": "明示的な拒否", "def": "リクエストに一致する Deny ステートメント。どの Allow よりも常に優先される。" },
            { "term": "リソースベースのポリシー", "def": "リソースにアタッチし、どのプリンシパルがそれを使えるかを指定するポリシー。" },
            { "term": "AssumeRole", "def": "ロールの一時的な認証情報を返す STS API。クロスアカウントや委任アクセスに使う。" },
            { "term": "信頼ポリシー", "def": "ロールを誰が引き受けられるかを列挙する、ロール上のリソースベースのポリシー。" },
            { "term": "ABAC", "def": "属性ベースのアクセス制御。プリンシパルとリソースのタグを比較して権限を決める。" }
          ],
          "examTips": [
            "アクセスキーをコード、設定ファイル、環境変数に置く選択肢はすべて誤りです。ロールを選びます。",
            "アカウントをまたいだ AccessDenied は、たいてい一方(リソースポリシー、信頼ポリシー、KMS キーポリシー)が欠けていることを意味します。",
            "別のサービスやアカウントに Lambda 関数の呼び出しを許可するには、関数のリソースベースのポリシーにステートメントを追加します。",
            "ECS では、アプリケーションの権限はタスク実行ロールではなくタスクロールに付けます。"
          ],
          "sources": [
            { "title": "IAM ユーザーガイド: ポリシーの評価ロジック", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html" },
            { "title": "IAM ユーザーガイド: IAM ロール", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html" },
            { "title": "Lambda デベロッパーガイド: リソースベースのポリシー", "url": "https://docs.aws.amazon.com/lambda/latest/dg/access-control-resource-based.html" }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Authenticate users with Amazon Cognito and authorize API calls with API Gateway authorizers.",
          "title": "Amazon Cognito と API オーソライザー",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Amazon Cognito には混同しやすい 2 つの部分があります。**ユーザープール**はユーザーディレクトリで、ユーザーをサインインさせて **JSON Web Token (JWT)** を返します。**ID プール**はトークンを**一時的な AWS 認証情報**と交換し、ブラウザーやモバイルアプリが AWS のサービスを直接呼び出せるようにします。" },
            { "type": "table", "headers": ["", "ユーザープール", "ID プール"], "rows": [
              ["答える問い", "このユーザーは誰か", "このユーザーにどの AWS 認証情報を与えるか"],
              ["出力", "ID トークン、アクセストークン、更新トークン (JWT)", "IAM ロールにマッピングされた STS の一時的な AWS 認証情報"],
              ["サインインの方法", "ユーザー名とパスワード、MFA、マネージドログイン(ホストされた UI)、SAML、OIDC、ソーシャルプロバイダー", "ユーザープール、ソーシャルプロバイダー、SAML、OIDC、デベロッパー認証 ID のトークンを受け付ける"],
              ["ゲストユーザー", "なし", "あり(認証されていないロールを通じて)"],
              ["主な用途", "自分の API やアプリの保護", "モバイルアプリから S3 に直接アップロードしたり DynamoDB を読み込んだりする"]
            ] },
            { "type": "h", "text": "ユーザープールの 3 つのトークン" },
            { "type": "ul", "items": [
              "**ID トークン**: ユーザーに関するクレーム(メール、名前、グループ)。アプリでユーザーを識別するのに使います。",
              "**アクセストークン**: スコープとグループ。API やユーザープール API への呼び出しの認可に使います。",
              "**更新トークン**: 再サインインせずに新しい ID トークンとアクセストークンを取得します(有効期間がずっと長い)。"
            ] },
            { "type": "h", "text": "API Gateway のオーソライザーの選択肢" },
            { "type": "table", "headers": ["オーソライザー", "対応する API", "選ぶ場面"], "rows": [
              ["Cognito ユーザープールオーソライザー", "REST API", "ユーザーがすでに Cognito ユーザープールでサインインしている。コード不要"],
              ["JWT オーソライザー", "HTTP API", "Cognito または任意の OIDC/OAuth 2.0 発行者のトークンを、発行者とオーディエンスで検証する"],
              ["Lambda オーソライザー (TOKEN)", "REST API", "サードパーティのトークンなど、1 つのベアラートークンヘッダーに対する独自のロジック"],
              ["Lambda オーソライザー (REQUEST)", "REST API と HTTP API", "ヘッダー、クエリ文字列、ステージ変数、コンテキストを組み合わせて判断する"],
              ["IAM 認可", "REST、HTTP、WebSocket", "呼び出し元が、署名バージョン 4 でリクエストに署名する AWS プリンシパルである"]
            ] },
            { "type": "callout", "kind": "warning", "title": "オーソライザーのキャッシュ", "text": "Lambda オーソライザーの結果は、ID ソースごとに TTL の間(デフォルト 300 秒、最大 3,600 秒)**キャッシュ**できます。キャッシュされたポリシーは API 全体に適用されるため、最初に呼ばれたメソッドだけを許可するポリシーだと、他のメソッドで予期しない 403 エラーが起きることがあります。呼び出し元が使えるすべてのリソースを含むポリシーを返すか、TTL を短くします。" },
            { "type": "scenario", "situation": "あるモバイルアプリは Cognito ユーザープールでユーザーをサインインさせています。チームは、ファイルを API 経由にせず、アプリから S3 のユーザーごとのプレフィックスに写真を直接アップロードさせたいと考えています。", "question": "何を追加すべきですか。", "answer": "ユーザープールを信頼する **Cognito ID プール**です。サインインしたユーザーはトークンを、認証済み IAM ロールの一時的な認証情報と交換します。そのロールのポリシーは ${cognito-identity.amazonaws.com:sub} ポリシー変数を使ってアップロード先をプレフィックスに限定します。" }
          ],
          "keyTerms": [
            { "term": "ユーザープール", "def": "サインアップとサインインを処理し、JWT を発行する Cognito のユーザーディレクトリ。" },
            { "term": "ID プール", "def": "ID トークンを一時的な AWS 認証情報と交換する Cognito の機能。ゲストにも対応する。" },
            { "term": "JWT", "def": "JSON Web Token。クレームを持つ署名付きトークンで、ユーザープールの ID トークンやアクセストークンなど。" },
            { "term": "Lambda オーソライザー", "def": "リクエストを許可するかを判断するために API Gateway が呼び出し、IAM ポリシーを返す Lambda 関数。" },
            { "term": "SigV4", "def": "署名バージョン 4。AWS SDK が認証情報でリクエストに署名する方式で、IAM 認可で使われる。" }
          ],
          "examTips": [
            "「ユーザーをサインインさせる」「アプリのユーザー向けに API を保護する」ならユーザープール、「ユーザーに AWS 認証情報を与える」「ゲストアクセス」なら ID プールです。",
            "REST API で独自やサードパーティのトークンを使うなら Lambda オーソライザー、REST API で Cognito のトークンを使うなら Cognito オーソライザーです。",
            "HTTP API は JWT オーソライザーを使います。REST API の Cognito ユーザープールオーソライザーのタイプには対応していません。",
            "AWS プリンシパルからのサービス間の呼び出しには、SigV4 による IAM 認可を使います。"
          ],
          "sources": [
            { "title": "Amazon Cognito デベロッパーガイド", "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html" },
            { "title": "API Gateway デベロッパーガイド: Lambda オーソライザー", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-use-lambda-authorizer.html" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "AWS のサービスを使用して暗号化を実装する",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Encrypt application data with AWS KMS keys, envelope encryption, key policies and encryption context.",
          "title": "AWS KMS とエンベロープ暗号化",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "**AWS Key Management Service (KMS)** はキーを作成して保護し、キーが暗号化されないままハードウェアセキュリティモジュールの外に出ることはありません。コードは KMS に暗号処理を依頼し、すべての呼び出しは**キーポリシー**と照合されて CloudTrail に記録されます。" },
            { "type": "table", "headers": ["キーの種類", "管理者", "制御できること"], "rows": [
              ["AWS 所有キー", "AWS(アカウント間で共有)", "なし。アカウントでは見えない。無料"],
              ["AWS マネージドキー (aws/s3、aws/lambda など)", "AWS(自分のアカウント内)", "表示と監査はできるがポリシーは変更できない。毎年ローテーションされる"],
              ["カスタマーマネージドキー", "自分", "キーポリシー、グラント、ローテーションのスケジュール、有効化/無効化、削除、クロスアカウントでの使用"]
            ] },
            { "type": "h", "text": "エンベロープ暗号化を使う理由" },
            { "type": "p", "text": "**Encrypt** API が受け付けるプレーンテキストは最大 **4 KB** で、大きなファイルを KMS に送ると遅くなります。代わりに**エンベロープ暗号化**を使います。" },
            { "type": "ol", "items": [
              "**GenerateDataKey** を呼び出します。KMS はプレーンテキストのデータキーと、同じキーを自分の KMS キーで暗号化したものを返します。",
              "プレーンテキストのデータキーでデータをローカルで暗号化し、その後メモリから消去します。",
              "**暗号化されたデータキー**を暗号文の隣に保存します。",
              "読み込むときは、暗号化されたデータキーに対して **Decrypt** を呼び出し、その後データをローカルで復号します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "スロットリング", "text": "KMS には暗号操作に対するリージョンごとのリクエストクォータがあります。オブジェクトごとに KMS を呼び出す大量処理のアプリは **ThrottlingException** を受けることがあります。対策は、バックオフ付きの再試行、AWS Encryption SDK による**データキーのキャッシュ**、**S3 バケットキー**の利用、クォータの引き上げ申請です。" },
            { "type": "ul", "items": [
              "**キーポリシー**: すべての KMS キーに 1 つあり、それが(直接、または IAM ポリシーを有効にすることで)アクセスを許可していなければ、誰もそのキーを使えません。",
              "**グラント**: 一時的でプログラムによる権限で、ユーザーに代わって動作する AWS のサービスがよく使います。リタイアや取り消しができます。",
              "**暗号化コンテキスト**: 暗号文に結び付けられた、秘密ではないキーと値のペアです。復号時にも同じコンテキストを渡す必要があり、監査のために CloudTrail に記録されます。",
              "対称のカスタマーマネージドキーの**自動ローテーション**は任意です(デフォルトは 365 日ごとで、変更可能)。古いキーマテリアルは古いデータの復号用に残るため、再暗号化は不要です。",
              "**マルチリージョンキー**はリージョン間でキーマテリアルとキー ID を共有するため、あるリージョンで暗号化したデータを別のリージョンで復号できます。"
            ] },
            { "type": "scenario", "situation": "あるアプリは 50 MB のレポートを保存前に暗号化します。開発者が各ファイルに対して kms:Encrypt を直接呼び出すと、検証エラーになります。", "question": "コードをどう変えるべきですか。", "answer": "**エンベロープ暗号化**を使います。GenerateDataKey を呼び出し(またはこれを自動で行う AWS Encryption SDK を使い)、データキーでレポートをローカルで暗号化し、暗号化されたデータキーをレポートと一緒に保存します。KMS の Encrypt が扱えるのは 4 KB までです。" }
          ],
          "keyTerms": [
            { "term": "カスタマーマネージドキー", "def": "キーポリシーやローテーションを含め、自分で作成して管理する KMS キー。" },
            { "term": "データキー", "def": "KMS の外でデータを暗号化するために KMS が生成する対称キー。" },
            { "term": "エンベロープ暗号化", "def": "データキーでデータを暗号化し、そのデータキーを KMS キーで暗号化すること。" },
            { "term": "キーポリシー", "def": "KMS キーへのアクセスを制御するリソースベースのポリシー。" },
            { "term": "暗号化コンテキスト", "def": "暗号文に結び付けられ、復号時に一致する必要があり、監査のために記録されるキーと値のペア。" }
          ],
          "examTips": [
            "4 KB を超えるデータ → Encrypt ではなく GenerateDataKey とエンベロープ暗号化。",
            "忙しいアプリで KMS から ThrottlingException → データキーのキャッシュ、S3 バケットキー、バックオフ、クォータの引き上げ。",
            "キーポリシー、ローテーション、クロスアカウント共有を制御する必要がある → カスタマーマネージドキー。",
            "コード変更後に Decrypt が InvalidCiphertextException で失敗する → 同じ暗号化コンテキストを渡しているか確認する。"
          ],
          "sources": [
            { "title": "AWS KMS デベロッパーガイド: 概念", "url": "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html" },
            { "title": "AWS Encryption SDK デベロッパーガイド", "url": "https://docs.aws.amazon.com/encryption-sdk/latest/developer-guide/introduction.html" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Protect data at rest and in transit with S3 encryption options, bucket policies, ACM certificates and service-level encryption.",
          "title": "保存時と転送時の暗号化",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "AWS のデータサービスの多くは、設定またはデフォルトで保存時に暗号化します。試験でのあなたの仕事は、管理と監査の要件を満たすオプションを選び、転送中のデータが **TLS** を使うようにすることです。" },
            { "type": "table", "headers": ["S3 のオプション", "キーを持つ者", "選ぶ場面"], "rows": [
              ["SSE-S3", "S3 (AES-256)。新しいオブジェクトのデフォルト", "追加コストや監査なしで保存時の暗号化だけが必要"],
              ["SSE-KMS", "KMS キー(AWS マネージドまたはカスタマーマネージド)", "キーのアクセス制御、CloudTrail によるキー使用の監査、ローテーションの制御が必要"],
              ["DSSE-KMS", "KMS(2 層の暗号化)", "コンプライアンス規則で 2 層の暗号化が求められている"],
              ["SSE-C", "リクエストのたびに自分でキーを渡す", "キーを自分で管理する必要がある。S3 はキーを保存しない。HTTPS が必須"],
              ["クライアント側の暗号化", "自分のアプリケーション", "データがコードを出る前に暗号化されている必要がある"]
            ] },
            { "type": "callout", "kind": "tip", "title": "S3 バケットキー", "text": "SSE-KMS では、オブジェクトの操作のたびに KMS の呼び出しが発生しうるため、**S3 バケットキー**を有効にすると、S3 が短期間有効なバケットレベルのキーを使い、KMS へのリクエスト(とコスト、スロットリング)を大幅に減らせます。" },
            { "type": "h", "text": "バケットポリシーでルールを強制する" },
            { "type": "ul", "items": [
              "**aws:SecureTransport** が false のリクエストをすべて拒否して HTTPS を強制します。",
              "**s3:x-amz-server-side-encryption** が aws:kms でない限り PutObject を拒否します(または s3:x-amz-server-side-encryption-aws-kms-key-id で特定のキーを必須にします)。",
              "バケットに**デフォルトの暗号化**を設定し、ヘッダーなしでアップロードされたオブジェクトも意図どおりに暗号化されるようにします。"
            ] },
            { "type": "h", "text": "TLS 証明書とその他のサービス" },
            { "type": "ul", "items": [
              "**AWS Certificate Manager (ACM)** は無料のパブリック証明書を発行し、統合されたサービス(ALB、CloudFront、API Gateway のカスタムドメイン)向けに自動で更新します。",
              "**CloudFront**(およびエッジ最適化の API Gateway ドメイン)の証明書は **us-east-1** にある必要があります。リージョン API と ALB は自分のリージョンの証明書を使います。",
              "**DynamoDB** は常に保存時に暗号化します。AWS 所有キー、AWS マネージドキー、カスタマーマネージドキーから選びます。",
              "**SQS** と **SNS** はサーバー側の暗号化に対応しています(SQS はデフォルトで SSE-SQS を使い、キーを制御するなら SSE-KMS を選びます)。その場合、プロデューサーにはそのキーへの kms:GenerateDataKey、コンシューマーには kms:Decrypt が必要です。",
              "**Lambda の環境変数**は保存時に暗号化されます。コードが復号するまで値を暗号化したままにする必要がある場合は、カスタマーマネージドキーと暗号化ヘルパーを使いますが、本物のシークレットには Secrets Manager を優先します。"
            ] },
            { "type": "scenario", "situation": "セキュリティレビューで、バケットは会社のカスタマーマネージド KMS キーで暗号化されていないアップロードと、プレーンな HTTP によるリクエストをすべて拒否しなければならないとされました。", "question": "何を設定しますか。", "answer": "2 つの Deny ステートメントを持つ**バケットポリシー**です。1 つは aws:SecureTransport が false のリクエストに対するもの、もう 1 つは KMS キー ID の条件が承認済みのキーと一致しない PutObject に対するものです。さらに、バケットのデフォルトの暗号化をそのキーによる SSE-KMS に設定し、バケットキーを有効にします。" }
          ],
          "keyTerms": [
            { "term": "SSE-KMS", "def": "KMS キーを使う S3 のサーバー側暗号化。アクセス制御とキー使用の CloudTrail ログが付く。" },
            { "term": "SSE-C", "def": "顧客がリクエストごとに送るキーによる S3 のサーバー側暗号化。S3 はキーを保存しない。" },
            { "term": "S3 バケットキー", "def": "KMS キーから派生したバケットレベルのキーで、SSE-KMS での KMS 呼び出し回数を減らす。" },
            { "term": "aws:SecureTransport", "def": "リクエストが TLS を使っているときに true になる条件キー。プレーンな HTTP を拒否するのに使う。" },
            { "term": "ACM", "def": "AWS Certificate Manager。AWS のサービス向けに TLS 証明書をプロビジョニングし更新する。" }
          ],
          "examTips": [
            "誰がキーを使ったかを監査する、またはキーを制御する → SSE-S3 ではなく SSE-KMS。",
            "S3 へのアップロードで KMS の呼び出しが多い、または KMS のスロットリング → S3 バケットキーを有効にする。",
            "HTTPS を強制する → aws:SecureTransport が false のときに Deny するバケットポリシー。",
            "CloudFront のカスタムドメインの証明書 → us-east-1 の ACM でリクエストする。"
          ],
          "sources": [
            { "title": "Amazon S3 ユーザーガイド: 暗号化によるデータの保護", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html" },
            { "title": "Amazon S3 ユーザーガイド: S3 バケットキー", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-key.html" },
            { "title": "AWS Certificate Manager ユーザーガイド", "url": "https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html" }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "アプリケーションコード内の機密データを管理する",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Store, rotate and retrieve secrets with Secrets Manager and Parameter Store, and keep sensitive data out of code and logs.",
          "title": "Secrets Manager、Parameter Store と機密データ",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "ソースコード内のデータベースパスワードは、Git の履歴、ビルドログ、リポジトリをクローンしたすべてのノート PC に残ります。対策は、**シークレットをマネージドなストアに保管し**、コードのロールに読み取り権限を与え、**実行時に取得する**ことです。" },
            { "type": "table", "headers": ["", "AWS Secrets Manager", "SSM Parameter Store"], "rows": [
              ["用途", "シークレット: データベースの認証情報、API キー、トークン", "設定値とシンプルなシークレット"],
              ["ローテーション", "Lambda 関数による組み込みの自動ローテーション。RDS、Aurora、Redshift、DocumentDB にはマネージドローテーション", "組み込みのローテーションはない(自分で作る)"],
              ["暗号化", "常に KMS で暗号化", "SecureString は KMS を使う。String と StringList は平文"],
              ["サイズと階層", "シークレットあたり最大 64 KB", "標準: 4 KB、無料。アドバンスト: 8 KB、パラメータポリシーあり、有料"],
              ["コスト", "シークレットごとの月額料金と API 呼び出しの料金", "標準パラメータは追加料金なし(高スループットは有料)"],
              ["その他の機能", "リソースポリシーによるクロスアカウント共有、マルチリージョンレプリケーション", "/app/prod/db-url のような階層、バージョン、ラベル"]
            ] },
            { "type": "callout", "kind": "tip", "title": "すばやく選ぶ", "text": "問題文にデータベース認証情報の**自動ローテーション**とあれば **Secrets Manager** を選びます。一部の値を暗号化した**設定**を安価または無料で保存するとあれば、SecureString を使う **Parameter Store** を選びます。" },
            { "type": "h", "text": "シークレットを効率的に取得する" },
            { "type": "ul", "items": [
              "シークレットは**初期化時に 1 回**(Lambda ハンドラーの外で)読み込んでキャッシュし、リクエストのたびに API を呼び出さないようにします。",
              "**AWS Parameters and Secrets Lambda Extension** は実行環境の中でローカルの HTTP キャッシュ(デフォルトはポート 2773)を動かし、レイテンシーと API コストを減らします。",
              "Secrets Manager 用のクライアント側キャッシュライブラリは、他のランタイムで同じことを行います。ローテーション後の値を取り込めるよう、キャッシュの TTL は十分短くします。",
              "ロールには secretsmanager:GetSecretValue または ssm:GetParameter が必要で、カスタマーマネージドキーを使う場合は kms:Decrypt も必要です。",
              "CloudFormation は動的参照 (resolve:secretsmanager と resolve:ssm-secure) でデプロイ時にシークレットを解決できます。"
            ] },
            { "type": "h", "text": "ログに機密データを残さない" },
            { "type": "ul", "items": [
              "トークン、パスワード、カード番号をそのままログに出してはいけません。代わりに ID と結果を記録します。",
              "**CloudWatch Logs のデータ保護ポリシー**は、ロググループ内のメールアドレスや認証情報などの機密データを検出して**マスク**し、監査結果を残します。",
              "**Amazon Macie** は S3 バケットをスキャンし、PII などの機密データを発見して報告します。",
              "データを分類(公開、社内、機密、極秘)し、どのフィールドに暗号化とマスキングが必要かをチームがわかるようにします。"
            ] },
            { "type": "scenario", "situation": "ある Lambda 関数は RDS のパスワードを平文の環境変数から読み込んでいます。セキュリティチームは、関数を再デプロイせずに 30 日ごとにパスワードをローテーションしたいと考えています。", "question": "開発者は何をすべきですか。", "answer": "パスワードを **Secrets Manager** に移して 30 日ごとの**自動ローテーション**を設定し、実行ロールに secretsmanager:GetSecretValue を許可し、関数にシークレットを取得してキャッシュさせます(Parameters and Secrets Lambda Extension を使うなど)。コードは常に現在のバージョンを読むため、ローテーションに再デプロイは必要ありません。" }
          ],
          "keyTerms": [
            { "term": "Secrets Manager", "def": "データベースの認証情報などのシークレットを保存、暗号化し、自動でローテーションするサービス。" },
            { "term": "Parameter Store", "def": "階層型の設定データと SecureString のシークレットを扱う Systems Manager の機能。" },
            { "term": "SecureString", "def": "KMS キーで暗号化される Parameter Store のパラメータタイプ。" },
            { "term": "ローテーション", "def": "シークレットの値を定期的に置き換えること。Secrets Manager はローテーション用の Lambda 関数でこれを行う。" },
            { "term": "データ保護ポリシー", "def": "ログイベント内の機密データを検出してマスクする CloudWatch Logs の設定。" }
          ],
          "examTips": [
            "データベース認証情報の自動ローテーション → Secrets Manager。",
            "設定と一部の暗号化した値を最も安く保存する → Parameter Store の SecureString(標準階層)。",
            "Lambda が呼び出しのたびに Secrets Manager を呼んで遅い、またはスロットリングされる → 初期化コードでキャッシュするか、Parameters and Secrets Lambda Extension を使う。",
            "CloudWatch Logs に PII が出ている → データ保護ポリシーでマスクする。S3 内の PII → Macie で見つける。"
          ],
          "sources": [
            { "title": "AWS Secrets Manager ユーザーガイド", "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" },
            { "title": "AWS Systems Manager ユーザーガイド: Parameter Store", "url": "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "開発者が、S3 バケットにファイルを書き込む Python アプリケーションを Amazon EC2 にデプロイしています。現在のコードは、リポジトリ内の設定ファイルからアクセスキーとシークレットキーを読み込んでいます。アプリケーションにアクセスを与える最も安全な方法はどれですか。",
      "options": [
        "キーを EC2 のユーザーデータに移し、リポジトリに置かないようにする。",
        "キーをインスタンスの環境変数として保存する。",
        "S3 への書き込み権限を持つ IAM ロールをインスタンスプロファイルでインスタンスにアタッチし、キーを削除する。",
        "設定ファイルを KMS キーで暗号化し、起動時に復号する。"
      ],
      "answer": [2],
      "explanation": "インスタンスプロファイルはインスタンスにロールを与え、SDK はインスタンスメタデータサービスから短期間の認証情報を自動的に取得します。他の選択肢は、移動や暗号化をしても、漏えいの恐れがあり自然には失効しない長期のアクセスキーに頼っています。"
    },
    {
      "id": "d2-q2", "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "Lambda 関数が使う IAM ロールに、すべてのテーブルに対する dynamodb:* を許可するポリシーがあります。同じロールには、すべてのリソースに対する dynamodb:DeleteTable を Deny するポリシーもあります。開発者のコードが DeleteTable を呼び出すとどうなりますか。",
      "options": [
        "ワイルドカードの Allow のほうがサービスについて具体的なので、呼び出しは成功する。",
        "明示的な Deny は常に Allow より優先されるため、呼び出しは拒否される。",
        "テーブルにそれを許可するリソースベースのポリシーがある場合にのみ、呼び出しは成功する。",
        "結果は、どちらのポリシーが先にロールにアタッチされたかによって決まる。"
      ],
      "answer": [1],
      "explanation": "IAM のポリシー評価では、順序や具体性に関係なく、明示的な Deny が常にどの Allow よりも優先されます。アタッチの順序は影響せず、リソースベースのポリシーも明示的な Deny を覆せません。"
    },
    {
      "id": "d2-q3", "skill": "2.1.2", "type": "single", "difficulty": "easy",
      "question": "あるスタートアップがモバイルゲームを作っています。プレイヤーはメールまたは Google アカウントでサインアップとサインインができる必要があり、API Gateway のバックエンド REST API はサインインしたプレイヤーだけを受け付ける必要があります。独自コードが最も少なくて済むソリューションはどれですか。",
      "options": [
        "プレイヤーごとに IAM ユーザーを作成し、API で IAM 認可を使う。",
        "DynamoDB のパスワードテーブルを確認する Lambda オーソライザーを書く。",
        "認証されていないアクセスを有効にした Cognito ID プールを使う。",
        "Google フェデレーション付きの Cognito ユーザープールを使い、API に Cognito ユーザープールオーソライザーを設定する。"
      ],
      "answer": [3],
      "explanation": "Cognito ユーザープールはサインアップ、サインイン、ソーシャルフェデレーションを処理し、組み込みの Cognito ユーザープールオーソライザーがコードなしで REST API 上のトークンを検証します。ID プールはユーザーをサインインさせるのではなく AWS 認証情報を配るもので、プレイヤーごとの IAM ユーザーや手書きのパスワード確認は安全でなく、スケールも困難です。"
    },
    {
      "id": "d2-q4", "skill": "2.1.2", "type": "multi", "difficulty": "medium",
      "question": "ある企業が API Gateway で REST API を公開しています。パートナーはサードパーティの ID プロバイダーが発行した独自のベアラートークンを送ります。一部のリクエストでは、判断にクエリ文字列のパートナー ID も必要です。有効な構成はどれですか。(2 つ選択してください。)",
      "options": [
        "Authorization ヘッダーとクエリ文字列を読む、REQUEST タイプの Lambda オーソライザー。",
        "サードパーティのプロバイダーの署名キーで構成した Cognito ユーザープールオーソライザー。",
        "ベアラートークンだけが必要なルート向けの、TOKEN タイプの Lambda オーソライザー。",
        "パートナーのトークンを SigV4 署名として送る IAM 認可。",
        "唯一の認証方法として使う、使用量プラン内の API キー。"
      ],
      "answer": [0, 2],
      "explanation": "Lambda オーソライザーは独自のロジックを実行します。TOKEN タイプは 1 つのヘッダートークンを受け取り、REQUEST タイプはヘッダー、クエリ文字列などのリクエストデータをまとめて読めます。Cognito オーソライザーは Cognito ユーザープールのトークンしか検証せず、IAM 認可には AWS で署名したリクエストが必要で、API キーは計測とスロットリング用であり認証用ではありません。"
    },
    {
      "id": "d2-q5", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "開発者は、アプリケーション内で 200 MB の動画ファイルを保存前にカスタマーマネージド KMS キーで暗号化する必要があります。コードはどの方法を使うべきですか。",
      "options": [
        "GenerateDataKey を呼び出し、プレーンテキストのデータキーでファイルをローカルで暗号化し、暗号化されたデータキーをファイルと一緒に保存する。",
        "各ファイルを 4 KB のチャンクに分割し、チャンクごとに KMS の Encrypt API を呼び出す。",
        "リクエスト本文にファイル全体を入れて KMS の Encrypt API を 1 回呼び出す。",
        "KMS のキーマテリアルをエクスポートし、アプリケーションで直接使う。"
      ],
      "answer": [0],
      "explanation": "4 KB を超えるデータには、GenerateDataKey によるエンベロープ暗号化が想定されたパターンです。データはローカルで暗号化され、KMS に送られるのは小さなデータキーだけです。4 KB のチャンクごとに Encrypt を呼ぶと非常に遅く、すぐに KMS のリクエストクォータに達します。また、KMS のキーマテリアルはエクスポートできません。"
    },
    {
      "id": "d2-q6", "skill": "2.2.1", "type": "multi", "difficulty": "hard",
      "question": "トラフィックの多いサービスが、小さなレコードを 1 件ずつ AWS KMS の個別のデータキーで暗号化しています。ピーク時にサービスは KMS から ThrottlingException エラーを受け取ります。問題を軽減するアクションはどれですか。(2 つ選択してください。)",
      "options": [
        "呼び出しがカウントされないよう、カスタマーマネージドキーから AWS 所有キーに切り替える。",
        "AWS Encryption SDK のデータキーキャッシュを使い、1 つのデータキーを多数のレコードで再利用する。",
        "KMS キーで自動キーローテーションを有効にする。",
        "各リクエストにより大きな暗号化コンテキストを追加する。",
        "スロットリングされた呼び出しをエクスポネンシャルバックオフで再試行し、必要なら KMS のクォータ引き上げを申請する。"
      ],
      "answer": [1, 4],
      "explanation": "データキーのキャッシュは GenerateDataKey の呼び出し回数を減らし、エクスポネンシャルバックオフとクォータの引き上げは残るバーストに対処します。キーのローテーションと暗号化コンテキストはリクエスト量を変えず、アプリケーションは自分の KMS 呼び出しで AWS 所有キーを直接使えません。"
    },
    {
      "id": "d2-q7", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "あるアプリケーションが、カスタマーマネージドキーによる SSE-KMS を使う S3 バケットに、1 日に数百万件の小さなオブジェクトをアップロードしています。KMS の請求額が高く、ときどきアップロードが KMS のスロットリングで失敗します。SSE-KMS を維持したまま最も簡単に解決する方法はどれですか。",
      "options": [
        "バケットを SSE-C に切り替え、リクエストのたびにキーを送る。",
        "2 つ目の KMS キーを作成し、コードで交互に使う。",
        "バケットの SSE-KMS 設定で S3 バケットキーを有効にする。",
        "デフォルトの暗号化をオフにし、大きなオブジェクトだけを暗号化する。"
      ],
      "answer": [2],
      "explanation": "S3 バケットキーを使うと、S3 は KMS キーから派生したバケットレベルのキーを使うため、SSE-KMS を維持したまま KMS への呼び出しを大幅に減らせます。SSE-C は暗号化モデルを変え、キー管理を開発者に移します。一部のオブジェクトの暗号化をやめると、セキュリティ要件を満たさなくなります。"
    },
    {
      "id": "d2-q8", "skill": "2.2.2", "type": "single", "difficulty": "easy",
      "question": "コンプライアンスチームは、S3 バケットへのすべてのリクエストに HTTPS を使うことを求めています。開発者はこれをどう強制すべきですか。",
      "options": [
        "バケットで SSE-S3 によるデフォルトの暗号化を有効にする。",
        "aws:SecureTransport が false のときにすべてのアクションを拒否するステートメントをバケットポリシーに追加する。",
        "S3 バージョニングと MFA Delete を有効にする。",
        "ACM でパブリック証明書をリクエストし、バケットにアタッチする。"
      ],
      "answer": [1],
      "explanation": "aws:SecureTransport 条件キーはプレーンな HTTP リクエストで false になるため、その条件での Deny がそれらをブロックします。デフォルトの暗号化が保護するのは保存時のデータで転送中ではなく、ACM 証明書は S3 バケットに直接アタッチできません。"
    },
    {
      "id": "d2-q9", "skill": "2.3.1", "type": "single", "difficulty": "easy",
      "question": "あるチームが、アプリケーション用の Amazon RDS for MySQL のパスワードを保管しています。セキュリティポリシーでは、コードを変えずにパスワードを 60 日ごとに自動で変更することが求められています。パスワードはどのサービスに保管すべきですか。",
      "options": [
        "String パラメータを使う Systems Manager Parameter Store。",
        "暗号化された Lambda の環境変数。",
        "SSE-KMS で暗号化した非公開の S3 オブジェクト。",
        "自動ローテーションを有効にした AWS Secrets Manager。"
      ],
      "answer": [3],
      "explanation": "Secrets Manager には RDS 認証情報をスケジュールに沿って自動でローテーションする機能が組み込まれており、アプリケーションは現在の値を読み続けられます。Parameter Store、環境変数、S3 オブジェクトには組み込みのローテーションがないため、チームは独自のローテーション処理を書いて運用する必要があります。"
    },
    {
      "id": "d2-q10", "skill": "2.3.1", "type": "multi", "difficulty": "medium",
      "question": "ある Lambda 関数は、呼び出しのたびに GetSecretValue を呼んで Secrets Manager から API キーを読み込んでいます。レイテンシーが高く、Secrets Manager の請求額が増えています。これを改善する変更はどれですか。(2 つ選択してください。)",
      "options": [
        "API キーをデプロイパッケージにハードコードする。",
        "関数のタイムアウトを 15 分に延ばす。",
        "AWS Parameters and Secrets Lambda Extension を使い、シークレットをローカルにキャッシュする。",
        "ハンドラーの外の初期化コードでシークレットを取得し、呼び出し間で再利用する。",
        "代わりにキーを平文の環境変数に保存する。"
      ],
      "answer": [2, 3],
      "explanation": "拡張機能のローカルキャッシュも、初期化コードでシークレットを 1 回だけ取得する方法も、シークレットを Secrets Manager に保管したまま API 呼び出しとレイテンシーを減らします。ハードコードや平文の環境変数はシークレットを露出させ、タイムアウトを延ばしても繰り返しの呼び出しは減りません。"
    },
    {
      "id": "d2-q11", "skill": "2.1.1", "type": "multi", "difficulty": "hard",
      "question": "アカウント B の S3 バケットが、オブジェクト作成時にアカウント A の Lambda 関数を呼び出すように構成されています。イベント通知の設定が権限エラーで失敗します。開発者はアカウント A で何を設定すべきですか。(2 つ選択してください。)",
      "options": [
        "Lambda 関数のリソースベースのポリシーに、バケット ARN をソースとして s3.amazonaws.com による呼び出しを許可するステートメントを追加する。",
        "関数自身の実行ロールに lambda:InvokeFunction をアタッチする。",
        "S3 サービスが使う IAM ユーザーをアカウント A に作成する。",
        "ソースアカウントの条件で権限を絞り、バケット所有者のアカウントだけが関数をトリガーできるようにする。",
        "S3 が自分の認証情報を使えるよう、関数の実行ロールを無効にする。"
      ],
      "answer": [0, 3],
      "explanation": "誰が Lambda 関数を呼び出せるかは関数のリソースベースのポリシーで制御されるため、そこで S3 に lambda:InvokeFunction を許可する必要があり、ソース ARN とソースアカウントで範囲を絞るのが理想です。実行ロールに呼び出し権限を追加するのはよくある誤りです。実行ロールが制御するのは関数が何を呼び出せるかで、誰が関数を呼び出せるかではありません。"
    },
    {
      "id": "d2-q12", "skill": "2.1.2", "type": "single", "difficulty": "hard",
      "question": "ある REST API は、結果のキャッシュを 300 秒に設定した Lambda オーソライザーを使っています。オーソライザーは現在のリクエストのメソッド ARN だけを許可するポリシーを返します。ユーザーから、GET /orders を呼び出した後、数分以内に GET /profile を呼び出すと 403 が返るという報告があります。最善の修正はどれですか。",
      "options": [
        "オーソライザーのキャッシュ TTL を 3,600 秒に延ばす。",
        "ポリシーは変えずに、オーソライザーを TOKEN タイプから REQUEST タイプに切り替える。",
        "オーソライザーからポリシーではなく 401 ステータスコードを返す。",
        "ユーザーに権限のあるすべてのメソッドとリソースを許可するポリシーを返すか、キャッシュをオフにする。"
      ],
      "answer": [3],
      "explanation": "キャッシュされたポリシーは同じトークンに対して API 全体で再利用されるため、GET /orders だけに限定したポリシーでは、キャッシュが切れるまで GET /profile が拒否されます。許可されたすべてのリソースを含むポリシーを返す(またはキャッシュを無効にする)と解決しますが、TTL を延ばすと問題が長引くだけです。"
    }
  ]
};

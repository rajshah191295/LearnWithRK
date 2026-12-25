/* Domain 1: Design Secure Architectures (30%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "セキュアなアーキテクチャの設計",
  "weight": 30,
  "summary": "最も配点の大きい分野です。誰が・何が AWS リソースにアクセスできるかを制御し、ネットワーク層とアプリケーション層でワークロードを保護し、保管中と転送中のデータに適切な管理策を選べるかが問われます。多くの場合複数アカウントにまたがり、運用負荷を抑えつつ「最も安全な」選択肢を求めるシナリオが出題されます。",
  "objectives": [
    "IAM ロール、ポリシー、アクセス許可の境界で最小権限を適用する。",
    "AWS Organizations、SCP、IAM Identity Center で多数のアカウントを統制する。",
    "セキュリティグループ、ネットワーク ACL、VPC エンドポイントで VPC の層を設計する。",
    "AWS WAF、Shield、CloudFront、Cognito でインターネット向けアプリケーションを保護する。",
    "データストアごとに暗号化、キー管理、監査の管理策を選ぶ。"
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "AWS リソースへのセキュアなアクセスの設計",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Grant the least privilege needed using IAM users, groups, roles and the right policy types.",
          "title": "IAM のアイデンティティ、ポリシー、最小権限",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "AWS Identity and Access Management (IAM) は、すべてのリクエストについて 2 つの問いに答えます。**誰が呼び出しているか**（認証）と、**それが許可されているか**（認可）です。試験では、安全な答えはほぼ必ず、長期間有効なアクセスキーよりも**一時的な認証情報を使うロール**を優先します。" },
            { "type": "table", "headers": ["アイデンティティ", "用途", "認証情報"], "rows": [
              ["ルートユーザー", "アカウントレベルのごく一部の作業のみ（請求設定、アカウントの閉鎖）", "パスワード + MFA。アクセスキーは作らない"],
              ["IAM ユーザー", "長期キーが必要なまれなケース。人にはフェデレーションを優先", "パスワードやアクセスキー"],
              ["IAM グループ", "多数のユーザーに同じポリシーを付与する", "なし（リクエストに署名するアイデンティティではない）"],
              ["IAM ロール", "EC2、Lambda、ECS タスク、他アカウント、フェデレーションユーザー", "AWS STS からの一時的な認証情報"]
            ] },
            { "type": "h", "text": "リクエストの評価方法" },
            { "type": "ol", "items": [
              "すべては**暗黙的な拒否**から始まります。",
              "適用されるいずれかのポリシーにある**明示的な拒否**が常に優先されます。",
              "SCP、リソースコントロールポリシー、アクセス許可の境界は**上限**の権限を定めるもので、それだけで権限を付与することはありません。",
              "リクエストが成功するには、アイデンティティベースまたはリソースベースのポリシーによる**許可**が必要です。"
            ] },
            { "type": "ul", "items": [
              "**アイデンティティベースのポリシー**はユーザー、グループ、ロールにアタッチします。再利用とバージョン管理ができるカスタマー管理ポリシーを優先しましょう。",
              "**リソースベースのポリシー**（S3 バケットポリシー、KMS キーポリシー、SQS キューポリシー）はプリンシパルを指定し、アカウントをまたいでアクセスを許可できます。",
              "**アクセス許可の境界**は、開発者が作成したロールやユーザーが持てる権限に上限を設けます。管理の委任に役立ちます。",
              "**条件**でさらにアクセスを絞り込めます。例：`aws:SourceIp`、`aws:PrincipalOrgID`、`aws:MultiFactorAuthPresent`。"
            ] },
            { "type": "callout", "kind": "warning", "title": "インスタンスにアクセスキーを置かない", "text": "EC2 上のアプリケーションが S3 を呼び出す必要があるなら、**インスタンスプロファイル**（IAM ロール）をアタッチします。コードや AMI に埋め込んだキーは典型的な誤答です。" },
            { "type": "scenario", "situation": "チームリーダーは、開発者が自分の Lambda 関数用に IAM ロールを作成できるようにしたいが、管理者権限を持つロールは決して作らせたくありません。", "question": "どの管理策が適していますか？", "answer": "セキュリティチームが管理する**アクセス許可の境界**をアタッチした場合に限り、開発者がロールを作成できるようにします。作成されたロールは、AdministratorAccess をアタッチしても境界を超えることはできません。" }
          ],
          "keyTerms": [
            { "term": "最小権限", "def": "タスクに必要な権限だけを付与し、それ以上は与えないこと。" },
            { "term": "IAM ロール", "def": "ポリシーを持つが長期の認証情報を持たないアイデンティティ。呼び出し元はこれを引き受けて一時的な認証情報を得ます。" },
            { "term": "インスタンスプロファイル", "def": "IAM ロールを EC2 インスタンスに渡すためのコンテナ。" },
            { "term": "アクセス許可の境界", "def": "IAM ユーザーやロールが持てる権限の上限を定める管理ポリシー。" },
            { "term": "明示的な拒否", "def": "ポリシー評価でいかなる Allow よりも優先される Deny ステートメント。" }
          ],
          "examTips": [
            "「EC2 上のアプリが AWS へのアクセスを必要とする」→ インスタンスプロファイル経由の IAM ロール。アクセスキーは使わない。",
            "ルートユーザーは MFA で保護し、アクセスキーを作成しない。",
            "2 つのポリシーが矛盾したら、明示的な Deny が必ず勝つ。"
          ],
          "sources": [
            { "title": "IAM ユーザーガイド：IAM のセキュリティのベストプラクティス", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html" },
            { "title": "IAM ユーザーガイド：ポリシーの評価論理", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html" }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Secure many accounts with AWS Organizations, SCPs, IAM Identity Center, federation and cross-account roles.",
          "title": "マルチアカウントのアクセスとフェデレーション",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "実際の企業は、環境やチームを分け、影響範囲を限定するために**多数の AWS アカウント**を運用します。**AWS Organizations** はアカウントを組織単位 (OU) にまとめ、一括請求を提供し、ガードレールとして**サービスコントロールポリシー (SCP)** を適用できます。" },
            { "type": "ul", "items": [
              "**SCP** はメンバーアカウント内のすべてのプリンシパル（ルートユーザーを含む）の権限の上限を制限します。何も付与**しません**し、管理アカウントには影響しません。",
              "**AWS Control Tower** は Organizations の上に、予防的・発見的コントロールを備えた統制されたマルチアカウントのランディングゾーンを構築します。",
              "**IAM Identity Center** は、独自のディレクトリまたは外部 ID プロバイダー（SAML 2.0 / SCIM）を使い、従業員にアクセス許可セットで全アカウントへのシングルサインオンを提供します。",
              "**Amazon Cognito** は顧客（アプリ）ユーザー向けで、従業員向けではありません。"
            ] },
            { "type": "h", "text": "クロスアカウントアクセス" },
            { "type": "p", "text": "アカウント B がアカウント A で作業できるようにするには、A に、**信頼ポリシー**でアカウント B を指定したロールを作成します（第三者には**外部 ID** を付けることもできます）。B のユーザーは **AWS STS AssumeRole** を呼び出して一時的な認証情報を得ます。あるいは、一部のサービスは相手アカウントを直接指定する**リソースベースのポリシー**を受け付けます（S3、KMS、SQS、SNS、Lambda）。" },
            { "type": "table", "headers": ["要件", "最適な選択"], "rows": [
              ["どのアカウントも承認済みリージョン以外を使えないようにする", "aws:RequestedRegion に対して Deny する SCP"],
              ["従業員が 1 回のサインインで 40 アカウントを使う", "アクセス許可セットを使った IAM Identity Center"],
              ["別アカウントの監査担当者が 1 つのバケットを読む", "バケットポリシーまたはクロスアカウントロール"],
              ["パートナーの SaaS ツールにアクセスが必要", "外部 ID 付きのクロスアカウントロール"]
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "`s3:*` だけを許可する SCP は、誰にも S3 へのアクセスを与えません。ユーザーにはそれを許可する IAM ポリシーが別途必要です。SCP はフィルターし、IAM が付与します。" }
          ],
          "keyTerms": [
            { "term": "サービスコントロールポリシー (SCP)", "def": "メンバーアカウントで利用可能な権限の上限を定める Organizations のポリシー。" },
            { "term": "組織単位 (OU)", "def": "ポリシーを共有する、組織内のアカウントのグループ。" },
            { "term": "IAM Identity Center", "def": "複数のアカウントとアプリケーションに対する、AWS の従業員向けシングルサインオンサービス。" },
            { "term": "AssumeRole", "def": "ロールの一時的な認証情報を返す STS の API。" },
            { "term": "外部 ID", "def": "第三者との「混乱した代理」問題を防ぐ、ロールの信頼ポリシー内の値。" }
          ],
          "examTips": [
            "「管理者を含むすべてのアカウントで…を禁止する」→ SCP。",
            "アカウント横断の従業員 SSO → IAM Identity Center。アプリの顧客 → Cognito。",
            "第三者のアクセス → クロスアカウントロール + 外部 ID。キーの共有はしない。"
          ],
          "sources": [
            { "title": "AWS Organizations ユーザーガイド：サービスコントロールポリシー", "url": "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html" },
            { "title": "IAM Identity Center ユーザーガイド", "url": "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html" }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "セキュアなワークロードとアプリケーションの設計",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Layer VPC controls: subnets, security groups, network ACLs, NAT and VPC endpoints.",
          "title": "VPC のネットワークセキュリティ",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "安全な VPC では、ロードバランサーと NAT ゲートウェイだけを**パブリックサブネット**（インターネットゲートウェイへのルートあり）に置き、アプリケーションサーバーとデータベースは**プライベートサブネット**に置きます。プライベートサブネットのインスタンスは、アウトバウンド接続のみを許可する **NAT ゲートウェイ**経由で更新のためにインターネットへ出ます。" },
            { "type": "table", "headers": ["", "セキュリティグループ", "ネットワーク ACL"], "rows": [
              ["適用対象", "Elastic Network Interface（インスタンスレベル）", "サブネット全体"],
              ["状態", "ステートフル：戻りのトラフィックは自動的に許可", "ステートレス：戻りのトラフィックにも専用のルールが必要（エフェメラルポート）"],
              ["ルール", "許可のみ", "許可と拒否。番号順に評価"],
              ["主な用途", "主なファイアウォール。他のセキュリティグループを参照できる", "サブネットの境界で特定の IP 範囲をブロックする"]
            ] },
            { "type": "h", "text": "VPC エンドポイントでトラフィックをプライベートに保つ" },
            { "type": "ul", "items": [
              "Amazon S3 と DynamoDB 用の**ゲートウェイエンドポイント**：ルートテーブルのターゲットで、時間料金はかかりません。",
              "その他ほとんどのサービス用の**インターフェイスエンドポイント**（AWS PrivateLink）：サブネット内にプライベート IP を持つ ENI で、時間単位と GB 単位で課金されます。",
              "**エンドポイントポリシー**と、`aws:SourceVpce` を使うバケットポリシーで、使えるエンドポイントとバケットを制限します。",
              "**VPC フローログ**は、トラブルシューティングと監査のために許可・拒否されたトラフィックを記録します。"
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "セキュリティグループを連鎖させます：データベースの SG は、CIDR 範囲ではなく**アプリ層のセキュリティグループ ID** からのポート 3306 のみを受け付けるようにします。インスタンスがスケールしても機能し続けます。" },
            { "type": "scenario", "situation": "プライベートサブネットの EC2 インスタンスが、NAT ゲートウェイ経由で大きなファイルを S3 にアップロードしています。セキュリティチームはトラフィックをインターネット経路から外したく、財務チームは NAT のデータ料金を下げたいと考えています。", "question": "アーキテクトは何を追加すべきですか？", "answer": "プライベートサブネットのルートテーブルに **S3 用のゲートウェイ VPC エンドポイント**を追加します。トラフィックは AWS ネットワーク内にとどまり、NAT ゲートウェイと違ってゲートウェイエンドポイントには時間料金もデータ処理料金もかかりません。" }
          ],
          "keyTerms": [
            { "term": "セキュリティグループ", "def": "ネットワークインターフェイスにアタッチする、ステートフルで許可のみの仮想ファイアウォール。" },
            { "term": "ネットワーク ACL", "def": "順序付きの許可・拒否ルールを持つ、ステートレスなサブネットレベルのファイアウォール。" },
            { "term": "NAT ゲートウェイ", "def": "プライベートサブネットからインターネットへのアウトバウンド IPv4 接続を可能にするマネージドサービス。" },
            { "term": "ゲートウェイエンドポイント", "def": "ルートテーブルで機能する、S3 と DynamoDB 用の無料の VPC エンドポイント。" },
            { "term": "AWS PrivateLink", "def": "VPC 内のインターフェイスエンドポイントを通じたサービスへのプライベート接続。" }
          ],
          "examTips": [
            "「悪意のある IP を 1 つブロックする」→ ネットワーク ACL の拒否ルール（セキュリティグループは拒否できない）。",
            "NACL を使ったときだけ戻りのトラフィックが失敗する → アウトバウンドでエフェメラルポート 1024–65535 を開く。",
            "S3/DynamoDB へのプライベートアクセス → ゲートウェイエンドポイント。他のサービス → インターフェイスエンドポイント。"
          ],
          "sources": [
            { "title": "Amazon VPC ユーザーガイド：セキュリティグループ", "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html" },
            { "title": "Amazon VPC ユーザーガイド：ネットワーク ACL", "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html" },
            { "title": "AWS PrivateLink：ゲートウェイエンドポイント", "url": "https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html" }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Protect applications and detect threats with WAF, Shield, CloudFront, Cognito, Secrets Manager and GuardDuty.",
          "title": "アプリケーションの保護と脅威の検出",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "インターネット向けアプリには、**エッジ**での保護、**ユーザー**のサインイン、**シークレット**の安全な取り扱い、継続的な**脅威検出**が必要です。それぞれに専用のマネージドサービスがあります。" },
            { "type": "table", "headers": ["サービス", "役割"], "rows": [
              ["AWS WAF", "CloudFront、ALB、API Gateway、AppSync に対するレイヤー 7 のルール：SQL インジェクション、XSS、レート制限、地域一致、マネージドルールグループ"],
              ["AWS Shield Standard / Advanced", "DDoS 保護。Standard は自動かつ無料、Advanced は対応チームのサポートとコスト保護を追加"],
              ["Amazon CloudFront + OAC", "S3 のコンテンツを CloudFront 経由でのみ配信し、バケットは非公開のまま"],
              ["Amazon Cognito", "サインアップ／サインイン用のユーザープール、一時的な AWS 認証情報用の ID プール"],
              ["AWS Secrets Manager", "データベースの認証情報や API キーを保存し、自動でローテーション"],
              ["Amazon GuardDuty", "CloudTrail、VPC フローログ、DNS ログからの脅威検出"],
              ["Amazon Inspector", "EC2、コンテナイメージ、Lambda の脆弱性スキャン"],
              ["AWS Security Hub", "検出結果とベストプラクティスチェックの一元的なビュー"]
            ] },
            { "type": "callout", "kind": "note", "title": "Secrets Manager か Parameter Store か？", "text": "どちらも暗号化した値を保存します。**組み込みのローテーション**が必要なとき（例：RDS のパスワード）は **Secrets Manager** を選びます。めったに変わらない設定値には Parameter Store の SecureString の方が安価です。" },
            { "type": "ul", "items": [
              "WAF は EC2 インスタンスではなく **ALB または CloudFront** に設定します。",
              "**レートベースのルール**で HTTP フラッドやクレデンシャルスタッフィングを抑えます。",
              "Cognito ユーザープールは ALB や API Gateway と直接連携して認証を行います。"
            ] },
            { "type": "scenario", "situation": "あるモバイルゲームは、各サーバーの設定ファイルにデータベースのパスワードを保存しています。監査担当者は、コードを再デプロイせずに 30 日ごとにパスワードを変更することを求めています。", "question": "チームは何を使うべきですか？", "answer": "認証情報を自動ローテーションを有効にした **AWS Secrets Manager** に保存し、アプリケーションは IAM ロールを通じて実行時に読み取ります。ローテーションはデータベースとシークレットを同時に更新します。" }
          ],
          "keyTerms": [
            { "term": "AWS WAF", "def": "ルールに基づいて HTTP(S) リクエストをフィルタリングするウェブアプリケーションファイアウォール。" },
            { "term": "オリジンアクセスコントロール (OAC)", "def": "CloudFront が非公開の S3 オリジンへのリクエストに署名できるようにする仕組み。" },
            { "term": "Cognito ユーザープール", "def": "アプリのサインアップとサインイン用のマネージドなユーザーディレクトリ。" },
            { "term": "Amazon GuardDuty", "def": "アカウントとネットワークのアクティビティを分析するマネージドな脅威検出サービス。" },
            { "term": "シークレットのローテーション", "def": "認証情報をスケジュールに従って自動的に置き換えること。" }
          ],
          "examTips": [
            "SQL インジェクション / XSS / レート制限 → AWS WAF。",
            "専門家の支援とコスト保護が必要な大規模 DDoS → Shield Advanced。",
            "認証情報の自動ローテーション → Secrets Manager。"
          ],
          "sources": [
            { "title": "AWS WAF デベロッパーガイド", "url": "https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html" },
            { "title": "AWS Secrets Manager ユーザーガイド", "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" },
            { "title": "Amazon GuardDuty ユーザーガイド", "url": "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html" }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "適切なデータセキュリティ管理策の決定",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Choose encryption at rest and in transit with AWS KMS, CloudHSM and ACM.",
          "title": "保管中と転送中の暗号化",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "暗号化キーの標準的な答えは **AWS KMS** です。サービスは**エンベロープ暗号化**を使います。KMS がデータキーを保護し、データキーがデータを暗号化します。選択のポイントは主に、**誰がキーを管理するか**と**誰がその使用を監査できるか**です。" },
            { "type": "table", "headers": ["キーの種類", "統制", "使う場面"], "rows": [
              ["AWS 所有キー", "なし。利用者からは見えない", "一部サービスのデフォルト。監査が不要な場合"],
              ["AWS マネージドキー (aws/s3、aws/ebs…)", "AWS がローテーション。ポリシーは変更できない", "CloudTrail で可視化できるシンプルな暗号化"],
              ["カスタマーマネージドキー", "キーポリシー、ローテーション、グラント、削除を自分で管理", "クロスアカウント共有、職務分離、独自のローテーション"],
              ["AWS CloudHSM", "自分で管理するシングルテナントの HSM", "自分が管理する専用の FIPS 140-3 ハードウェアを求めるコンプライアンス"]
            ] },
            { "type": "h", "text": "S3 の暗号化オプション" },
            { "type": "ul", "items": [
              "**SSE-S3**：S3 がキーを管理します。新しいオブジェクトではデフォルトで有効です。",
              "**SSE-KMS**：KMS キーを使い、キーの使用を CloudTrail で監査できます。リクエスト数が多いと KMS のクォータに達することがあるため、**S3 バケットキー**を有効にして KMS の呼び出しとコストを減らします。",
              "**DSSE-KMS**：厳格なコンプライアンスのための 2 層の暗号化。",
              "**SSE-C**：リクエストごとにキーを送ります。AWS はキーを保存しません。",
              "**クライアント側の暗号化**：データはアプリケーションを出る前に暗号化されます。"
            ] },
            { "type": "p", "text": "転送中は、あらゆる場所で TLS を使います。**AWS Certificate Manager (ACM)** は、ELB、CloudFront、API Gateway で使うパブリック証明書を無料で発行・更新します。S3 では、`aws:SecureTransport` が false のリクエストを拒否するバケットポリシーで HTTPS を強制します。" },
            { "type": "callout", "kind": "warning", "title": "暗号化されていない既存の RDS データベースを暗号化する", "text": "その場で暗号化を有効にすることはできません。スナップショットを取得し、**暗号化を有効にしてスナップショットをコピー**し、そこから新しいインスタンスを復元します。" },
            { "type": "scenario", "situation": "ある企業は、暗号化された EBS スナップショットを別の分析用アカウントと共有する必要があります。", "question": "何が必要ですか？", "answer": "スナップショットは、キーポリシーで分析用アカウントを許可した**カスタマーマネージド KMS キー**で暗号化されている必要があります。AWS マネージドキーで暗号化されたスナップショットはアカウント間で共有できません。" }
          ],
          "keyTerms": [
            { "term": "エンベロープ暗号化", "def": "データをデータキーで暗号化し、そのデータキーを KMS キーで暗号化すること。" },
            { "term": "カスタマーマネージドキー", "def": "自分で作成・管理する KMS キー。キーポリシーも含めて管理します。" },
            { "term": "キーポリシー", "def": "KMS キーへのアクセスを制御するリソースポリシー。" },
            { "term": "S3 バケットキー", "def": "S3 から KMS への呼び出しを減らす、バケットレベルのキー。" },
            { "term": "AWS Certificate Manager", "def": "AWS のサービス向けに TLS 証明書を発行、デプロイ、更新します。" }
          ],
          "examTips": [
            "誰がキーを使ったか監査が必要 → SSE-KMS（CloudTrail が使用のたびに記録）。",
            "暗号化されたスナップショットやバケットのクロスアカウント共有 → カスタマーマネージドキー。",
            "自分だけが管理する専用 HSM → CloudHSM。"
          ],
          "sources": [
            { "title": "AWS KMS デベロッパーガイド：概念", "url": "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html" },
            { "title": "Amazon S3 ユーザーガイド：暗号化によるデータの保護", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html" }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Protect and govern data with S3 access controls, Object Lock, Macie, CloudTrail, Config and backups.",
          "title": "データ保護、ガバナンス、監査",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "暗号化は管理策の 1 つにすぎません。データには、**アクセス制御**、規則が求める場合の**改ざん不能性**、機密コンテンツの**検出**、誰が何をしたかの**監査証跡**も必要です。" },
            { "type": "ul", "items": [
              "アカウントレベルの **S3 ブロックパブリックアクセス**は、誤ってバケットが公開されるのを防ぎます。",
              "条件（`aws:PrincipalOrgID`、`aws:SourceVpce`）付きの**バケットポリシー**で、誰がどこからアクセスできるかを制限します。",
              "**バージョニング**はすべてのバージョンを保持し、**MFA Delete** はバージョンの削除から保護します。",
              "**S3 オブジェクトロック**（WORM）：**コンプライアンスモード**では、ルートを含め誰も保持期限前に削除できません。**ガバナンスモード**では特別な権限で上書きできます。**リーガルホールド**には終了日がありません。"
            ] },
            { "type": "table", "headers": ["サービス", "答える問い"], "rows": [
              ["AWS CloudTrail", "誰が、いつ、どこから、どの API を呼び出したか？"],
              ["AWS Config", "このリソースは時間とともにどう変化し、ルールに準拠しているか？"],
              ["Amazon Macie", "S3 のどこに個人情報や機密データがあるか？"],
              ["AWS Backup", "保持期間とロックされたボールトで、バックアップが一元的に取得されているか？"]
            ] },
            { "type": "callout", "kind": "tip", "title": "試験のヒント", "text": "組織全体の監査証跡には、CloudTrail で**組織の証跡**を作成し、中央のログアーカイブアカウントに配信し、改ざんを検出できるよう**ログファイルの検証**を有効にします。" },
            { "type": "scenario", "situation": "ある銀行は取引記録を 7 年間変更せずに保管する必要があり、規制当局は管理者であっても期限前に削除してはならないとしています。", "question": "どの S3 機能がこれを満たしますか？", "answer": "保持期間 7 年の**コンプライアンスモードの S3 オブジェクトロック**です。ガバナンスモードは特権ユーザーが回避できるため不適切です。" }
          ],
          "keyTerms": [
            { "term": "S3 オブジェクトロック", "def": "S3 オブジェクトのバージョンに対する WORM（書き込み 1 回、読み取り複数回）保護。" },
            { "term": "コンプライアンスモード", "def": "保持期間が終わるまで、どのユーザーも上書きできないオブジェクトロックのモード。" },
            { "term": "AWS CloudTrail", "def": "AWS アカウントの API アクティビティを記録します。" },
            { "term": "AWS Config", "def": "リソースの設定を記録し、コンプライアンスルールを評価します。" },
            { "term": "Amazon Macie", "def": "機械学習とパターンマッチングで S3 内の機密データを検出します。" }
          ],
          "examTips": [
            "S3 内の PII を見つける → Macie。脅威を検出する → GuardDuty。API 呼び出しを監査する → CloudTrail。",
            "「ルートを含め誰も削除できない」→ コンプライアンスモードのオブジェクトロック。",
            "設定のドリフトとコンプライアンスを追跡 → AWS Config ルール。"
          ],
          "sources": [
            { "title": "Amazon S3 ユーザーガイド：オブジェクトロック", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html" },
            { "title": "AWS CloudTrail ユーザーガイド", "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html" },
            { "title": "Amazon Macie ユーザーガイド", "url": "https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "Amazon EC2 上のアプリケーションが 1 つの S3 バケットからオブジェクトを読み取る必要があります。セキュリティチームはサーバー上に長期の認証情報を置くことを禁止しています。アーキテクトはどうすべきですか？",
      "options": ["バケットを公開し、ネットワーク ACL で制限する", "ルートユーザーのキーを AMI に埋め込む", "IAM ユーザーのアクセスキーをアプリケーションの設定ファイルに保存する", "インスタンスプロファイルを通じて、バケットへの読み取り権限を持つ IAM ロールをアタッチする"],
      "answer": [3],
      "explanation": "インスタンスプロファイルは、自動でローテーションされる STS の一時的な認証情報をインスタンスに与え、1 つのバケットへの最小権限のアクセスを可能にします。設定ファイル内のアクセスキーは長期の認証情報であり、まさにチームが禁止したものです。"
    },
    {
      "id": "d1-q2", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "AWS Organizations で 60 の AWS アカウントを持つ企業は、アカウント管理者を含め、どのメンバーアカウントの誰も AWS CloudTrail を無効にできないようにする必要があります。継続的な作業が最も少ないソリューションはどれですか？",
      "options": ["AWS Config ルールを使い、CloudTrail が停止したら再開する", "すべてのユーザーに cloudtrail:StopLogging を拒否する IAM ポリシーをアタッチする", "cloudtrail:StopLogging と cloudtrail:DeleteTrail を拒否する SCP をルート OU にアタッチする", "各アカウントの所有者に MFA Delete を有効にするよう依頼する"],
      "answer": [2],
      "explanation": "ルートにアタッチした SCP は、管理者を含むすべてのメンバーアカウントのすべてのプリンシパルに適用され、アカウント内から外すことはできません。ユーザーごとの IAM ポリシーは 60 アカウントで維持する必要があり、管理者が簡単にデタッチできてしまいます。"
    },
    {
      "id": "d1-q3", "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "パブリックサブネットのウェブサーバーが 1 つの IP アドレスから攻撃されています。サーバーのセキュリティグループは 0.0.0.0/0 からの HTTPS を許可しています。サブネット全体でそのアドレスを素早くブロックするにはどうすればよいですか？",
      "options": ["サーバーをプライベートサブネットに移動する", "サブネットのネットワーク ACL にその IP アドレスの拒否ルールを追加する", "セキュリティグループにその IP アドレスの拒否ルールを追加する", "インターネットゲートウェイを削除する"],
      "answer": [1],
      "explanation": "ネットワーク ACL は明示的な拒否ルールに対応し、サブネット全体に適用されます。セキュリティグループには許可ルールしかないため、「拒否」は追加できません。"
    },
    {
      "id": "d1-q4", "skill": "1.2.1", "type": "multi", "difficulty": "medium",
      "question": "プライベートサブネットのインスタンスが、トラフィックをインターネット経由にせずに Amazon DynamoDB と AWS Secrets Manager を呼び出す必要があります。作成すべきリソースはどれですか？（2 つ選択してください。）",
      "options": ["DynamoDB の VPC への VPC ピアリング接続", "各プライベートサブネットの NAT ゲートウェイ", "インターネットゲートウェイ", "Secrets Manager 用のインターフェイス VPC エンドポイント", "DynamoDB 用のゲートウェイ VPC エンドポイント"],
      "answer": [3, 4],
      "explanation": "DynamoDB は（S3 と同様に）ゲートウェイエンドポイントに対応し、Secrets Manager にはインターフェイスエンドポイント（PrivateLink）でプライベートに到達します。NAT ゲートウェイは依然としてインターネット経路でサービスのパブリックエンドポイントにトラフィックを送り、また顧客から見えるピアリング先の DynamoDB の VPC は存在しません。"
    },
    {
      "id": "d1-q5", "skill": "1.2.2", "type": "single", "difficulty": "easy",
      "question": "Application Load Balancer の背後にあるオンラインショップで、SQL インジェクションの試行とボットによるログインリクエストの急増が見られます。マネージドルールとレート制限で両方に対処できるサービスはどれですか？",
      "options": ["Amazon GuardDuty", "ALB 上の AWS WAF", "Amazon Inspector", "AWS Shield Standard"],
      "answer": [1],
      "explanation": "AWS WAF は HTTP リクエストを検査し、SQL インジェクション用のマネージドルールとレートベースのルールを提供します。Shield Standard はネットワーク層の DDoS を防御するもので、SQL インジェクションのようなアプリケーション層の攻撃には対応しません。"
    },
    {
      "id": "d1-q6", "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "静的アセットを S3 バケットから Amazon CloudFront 経由で配信しています。ユーザーが CloudFront を迂回してバケットの URL から直接ダウンロードしています。アーキテクトはどうすべきですか？",
      "options": ["ディストリビューションにオリジンアクセスコントロールを設定し、バケットポリシーで CloudFront のみを許可する", "S3 Transfer Acceleration を有効にする", "バケットにネットワーク ACL を追加する", "S3 のバージョニングを有効にする"],
      "answer": [0],
      "explanation": "オリジンアクセスコントロールでは CloudFront がリクエストに署名し、バケットポリシーはそのディストリビューションだけを許可するため、バケットを非公開のままにできます。Transfer Acceleration はアップロードを高速化するもので、アクセスを制限しません。"
    },
    {
      "id": "d1-q7", "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "あるヘルスケア企業は、S3 のデータを暗号化し、キーを使える人を制御し、キーのすべての使用を監査担当者に示す必要があります。運用負荷が最も少なく要件を満たすのはどれですか？",
      "options": ["チームが保守するライブラリによるクライアント側の暗号化", "カスタマーマネージドキーを使った SSE-KMS", "オンプレミスに保存したキーを使う SSE-C", "SSE-S3"],
      "answer": [1],
      "explanation": "カスタマーマネージドキーを使う SSE-KMS では、自分で管理するキーポリシーと、使用ごとの CloudTrail の記録が得られ、暗号化は S3 が行います。SSE-S3 はより簡単ですが、キーごとのアクセス制御やキー使用の監査はできません。"
    },
    {
      "id": "d1-q8", "skill": "1.3.1", "type": "single", "difficulty": "hard",
      "question": "既存の Amazon RDS for MySQL インスタンスは暗号化なしで作成されました。企業は保管時の暗号化を求めるようになりました。正しい方法はどれですか？",
      "options": ["パラメータグループで SSL 接続を有効にする", "インスタンスを変更し、「暗号化を有効にする」にチェックを入れる", "暗号化されたリードレプリカを作成し、ソースは残す", "スナップショットを作成し、暗号化を有効にしてコピーし、そのコピーから新しいインスタンスを復元する"],
      "answer": [3],
      "explanation": "暗号化されていない既存の RDS インスタンスで暗号化を有効にすることはできません。スナップショットのコピーと復元の手順で暗号化されたコピーを作ります。SSL は転送中のデータしか保護せず、また暗号化されていないソースから暗号化されたリードレプリカは作成できません。"
    },
    {
      "id": "d1-q9", "skill": "1.3.2", "type": "single", "difficulty": "easy",
      "question": "コンプライアンス規則では、S3 の監査ファイルは、ルートユーザーを含む誰によっても 5 年間削除・上書きされてはなりません。これを満たす機能はどれですか？",
      "options": ["ガバナンスモードの S3 オブジェクトロック", "コンプライアンスモードの S3 オブジェクトロック", "S3 のバージョニングのみ", "Glacier Deep Archive への S3 ライフサイクルルール"],
      "answer": [1],
      "explanation": "コンプライアンスモードでは、保持期限が過ぎるまですべてのユーザーによる削除が防止されます。ガバナンスモードは特別な権限を持つユーザーが回避できるため、「ルートを含む」を満たしません。"
    },
    {
      "id": "d1-q10", "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "セキュリティチームは、(1) クレジットカード番号を含むバケットを見つけ、(2) 先週誰がバケットポリシーを変更したかを知りたいと考えています。使うべきサービスはどれですか？（2 つ選択してください。）",
      "options": ["Amazon Detective", "Amazon Inspector", "AWS Shield", "Amazon Macie", "AWS CloudTrail"],
      "answer": [3, 4],
      "explanation": "Macie は S3 内のカード番号などの機密データを検出し、CloudTrail は呼び出し元の ID とともに PutBucketPolicy の API 呼び出しを記録します。Inspector はソフトウェアの脆弱性をスキャンするもので、データの内容は見ません。"
    },
    {
      "id": "d1-q11", "skill": "1.1.2", "type": "multi", "difficulty": "hard",
      "question": "サードパーティの監視ベンダーが、顧客のアカウントの CloudWatch メトリクスに読み取り専用でアクセスする必要があります。AWS のベストプラクティスに沿った手順はどれですか？（2 つ選択してください。）",
      "options": ["ロールの信頼ポリシーで外部 ID を必須にする", "ベンダーのツールが失敗しないよう AdministratorAccess をアタッチする", "ベンダー用の IAM ユーザーを作成し、アクセスキーをメールで送る", "ベンダーの AWS アカウントを信頼する IAM ロールを作成する", "ルートユーザーのパスワードをベンダーと共有する"],
      "answer": [0, 3],
      "explanation": "クロスアカウントロールはベンダーに一時的な認証情報を与え、外部 ID は「混乱した代理」問題から保護します。長期のアクセスキーをメールで送るのは手軽に見えますが、ローテーションが必要で漏えいし得る認証情報が残ります。"
    },
    {
      "id": "d1-q12", "skill": "1.1.1", "type": "single", "difficulty": "medium",
      "question": "ある開発者の IAM ポリシーはすべてのリソースで s3:* を許可していますが、バケットポリシーにはバックアップ用ロール以外の全員に対する s3:DeleteObject の明示的な Deny があります。開発者がオブジェクトを削除しようとするとどうなりますか？",
      "options": ["結果はどちらのポリシーが先に作成されたかによる", "明示的な拒否はあらゆる許可より優先されるため、削除は拒否される", "アイデンティティポリシーが s3:* を許可しているため、削除は成功する", "MFA を使った場合に限り削除は成功する"],
      "answer": [1],
      "explanation": "IAM のポリシー評価では、適用されるいずれかのポリシーにある明示的な Deny が常に Allow より優先されます。広範な s3:* の許可は魅力的に見えますが、バケットポリシーの拒否には勝てません。"
    }
  ]
};

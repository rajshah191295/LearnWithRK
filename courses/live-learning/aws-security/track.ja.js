/* Cloud Security on AWS track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'ID とアクセス（IAM）',
      rows: [
        ['評価の順番', 'どこかに明示的な Deny → なければ Allow → なければ暗黙的な拒否'],
        ['ポリシーの種類', 'ID、リソース、SCP、アクセス許可の境界、セッションポリシー。アカウントをまたぐなら両側の許可が必要'],
        ['キーではなくロール', 'インスタンスプロファイル、Lambda 実行ロール、ECS タスクロール。人は IAM Identity Center + MFA'],
        ['AKIA… / ASIA…', '長期アクセスキー / STS の一時的な認証情報'],
        ['ルートユーザー', 'MFA を有効、アクセスキーなし、必要な少数の作業にだけ使う'],
        ['危険な権限', '* に対する iam:PassRole、ポリシーの編集（CreatePolicyVersion、Attach*/Put*）、別のロールとして動くコードの更新']
      ]
    },
    {
      h: 'ネットワークのコントロール',
      rows: [
        ['セキュリティグループ', 'リソースにかけるステートフルな許可リスト。ほかのセキュリティグループを参照できる'],
        ['ネットワーク ACL', 'サブネットにかけるステートレスで番号付きの許可・拒否ルール。応答のためエフェメラルポート（1024–65535）を許可'],
        ['プライベートサブネット', 'アプリサーバーとデータベースにはパブリック IP を付けず、公開するのはロードバランサーだけ'],
        ['VPC エンドポイント', 'インターネットを通らずに S3 などのサービスに届く。ポリシーで aws:SourceVpce を使う'],
        ['管理者のアクセス', '0.0.0.0/0 に開けた SSH より Session Manager を使う']
      ]
    },
    {
      h: 'データ保護',
      rows: [
        ['エンベロープ暗号化', 'データキーがデータを暗号化し、KMS キーがデータキーを暗号化する。KMS キーは KMS から出ない'],
        ['カスタマーマネージドキー', '自分のキーポリシー、ローテーション、無効化のスイッチ、使うたびの CloudTrail の記録'],
        ['ブロックパブリックアクセス', 'アカウント単位で有効にする。公開 ACL やバケットポリシーより優先される'],
        ['データペリメーターの条件キー', 'aws:PrincipalOrgID, aws:SourceVpce, aws:SecureTransport'],
        ['KMS Encrypt の上限', '直接の呼び出し 1 回で平文は最大 4 KB']
      ]
    },
    {
      h: 'ログ記録、検知、対応',
      rows: [
        ['CloudTrail', 'すべての API 呼び出し: 誰が、何を、どこから、どのリージョンで、エラー。管理イベントは既定で記録'],
        ['データイベント', 'S3 オブジェクトと Lambda の呼び出し。必要な証跡で有効にする'],
        ['通知する対象', 'ルートの活動、StopLogging/DeleteTrail、ログイン失敗の連続、公開アクセスの変更、普段と違うリージョン'],
        ['GuardDuty · Security Hub', 'マネージドな脅威検出 · 検出結果とベストプラクティスの確認を 1 か所に'],
        ['キー漏えいのランブック', '無効化 → 全拒否 + セッション失効 → キー ID で CloudTrail を検索 → 居座りを除去 → 振り返り']
      ]
    },
    {
      h: 'ガバナンスと日本',
      rows: [
        ['AWS Organizations + SCP', 'ワークロードごとにアカウントを分ける。SCP はアカウント内のどの ID にも上限をかける'],
        ['日本のリージョン', '東京 ap-northeast-1、大阪 ap-northeast-3'],
        ['FISC / 個人情報保護法 / ISMAP', '金融の基準 / プライバシー法（PPC）/ 政府のクラウド制度。公式の情報源を確認すること'],
        ['AWS Artifact', 'AWS 自身の監査レポート。責任共有のうち AWS 側だけをカバーする'],
        ['トリアージ', 'スコア = 重大度 × 露出。スプリントを上から埋め、先送りはリスク登録簿で公開する']
      ]
    }
  ],
  project: {
    title: 'アカウントのセキュリティ自己点検を作る',
    intro: 'AWS アカウントの設定のスナップショット（JSON 風の架空の dict）を読み、このトラックで学んだ典型的な設定ミスを見つけ、重大度 × 露出で採点し、スプリント計画付きの 1 ページの報告を出す小さな Python ツールを書きます。標準ライブラリだけを使うので、どこでも動きます。',
    steps: [
      '<b>スナップショットを読み込む。</b> スターターの <code>ACCOUNT</code> の dict から始めます。ユーザーとキー、セキュリティグループ、バケット、証跡の設定、使っているリージョンです。',
      '<b>ルールごとにチェックを 1 つ書く。</b> MFA のないルート、90 日より古いアクセスキー、0.0.0.0/0 に開いた SSH や RDP、ブロックパブリックアクセスのないバケット、記録していない CloudTrail、東京と大阪以外のリソース。',
      '<b>検出結果をタプルで返す。</b> 各チェックは <code>(id, title, severity, exposed, effort_days)</code> を返し、次のステップで順位を付けられるようにします。',
      '<b>採点して順位を付ける。</b> 重大度の重み（critical 9、high 7、medium 4、low 1）× 露出していれば 2。スコア順、次に工数順に並べます。',
      '<b>スプリントを計画する。</b> 人日の予算を上から埋め、残りは担当者の欄を空けて先送りとして挙げます。',
      '<b>報告を出力する。</b> 今回のスプリントで直すもの、先送り、リスクスコア全体のうち解消した割合を示します。'
    ],
    starter: [
      '# Account security self-check (fictional snapshot, standard library only)',
      'ACCOUNT = {',
      '    "root_mfa": False,',
      '    "keys": [("ci-deployer", 400), ("report-bot", 30)],   # (user, age in days)',
      '    "security_groups": {"sg-bastion": [(22, "0.0.0.0/0")],',
      '                        "sg-app": [(8080, "sg-alb")]},',
      '    "buckets": {"logs-old": {"block_public": False},',
      '                "kite-finance": {"block_public": True}},',
      '    "trail_logging": True,',
      '    "regions_in_use": ["ap-northeast-1", "sa-east-1"],',
      '}',
      'HOME = {"ap-northeast-1", "ap-northeast-3"}',
      'WEIGHT = {"CRITICAL": 9, "HIGH": 7, "MEDIUM": 4, "LOW": 1}',
      '',
      'def check_root(acct):',
      '    if not acct["root_mfa"]:',
      '        return [("ROOT-MFA", "Root user has no MFA", "CRITICAL", True, 1)]',
      '    return []',
      '',
      '# TODO: check_keys, check_open_ports, check_buckets, check_trail, check_regions',
      'CHECKS = [check_root]',
      '',
      'findings = [f for check in CHECKS for f in check(ACCOUNT)]',
      'for f in findings:',
      '    print(f)'
    ].join('\n'),
    done: [
      '6 つのチェックが動き、それぞれが検出結果のタプルのリストを返す',
      'スターターのスナップショットからちょうど 5 件の検出結果が出る（ルートの MFA、古い CI キー、開いた SSH、公開された logs-old バケット、sa-east-1 の使用）',
      '検出結果が重大度 × 露出、次に工数の順に並ぶ',
      '人日の予算で「今回のスプリント」と「先送り」に分かれる',
      '報告に、リスクスコア全体のうち解消した割合が出る'
    ],
    stretch: [
      'スナップショットを JSON ファイルから読み、予算をコマンドライン引数で受け取る。',
      '権限昇格のチェックを加える: * に対する iam:PassRole と計算資源の起動権限を両方持つユーザーを挙げる。',
      '日本の顧客向け報告のために、検出結果ごとに短い日本語の要約行を書く。'
    ]
  }
};

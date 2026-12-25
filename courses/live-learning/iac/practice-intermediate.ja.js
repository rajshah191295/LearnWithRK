/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (state v41 → v42 → v43; dev 1 / stg 2 / prod 4 = 7 servers, max 6 per env;
 * 4 module resources × 2 calls = 8 to add). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'remote-state': {
    quiz: [
      { q: 'あおいさんが apply 中に、ベンさんが同じ state で terraform apply を実行しました。どうなりますか？', o: ['両方の apply が走り、Terraform が結果をまとめる', 'ベンさんに "Error acquiring the state lock" が表示され、待つ必要がある', 'あおいさんの apply がキャンセルされる', 'ベンさんの apply は古い state のバージョンに対して走る'], a: 1,
        why: 'ロックにより、state に書き込める操作は一度に 1 つだけです。ベンさんは誰がロックを持っているかを見て、後でやり直します。' },
      { q: 'なぜ state バケットのバージョニングを有効にするのですか？', o: ['今の state が壊れたときに古い state へ戻すため', 'plan を速くするため', 'それがないと Terraform が動かないため', '別のリージョンにコピーを置くため'], a: 0,
        why: 'バージョニングは以前の state ファイルを残すので、誤った書き込みや削除を元に戻せます。' },
      { q: 'CI のジョブがクラッシュしてロックが残りました。terraform force-unlock の前に何をすべきですか？', o: ['state ファイルを削除して再インポートする', '何もしない。force-unlock は常に安全', '-lock=false を付けて apply する', 'ロック情報を確認し、実行中のものがないことを確かめる'], a: 3,
        why: '書き込み中の実行があるのにロックを外すと、state が壊れることがあります。まず誰が何のためにロックを持っているかを確認しましょう。' },
      { q: 'あおいさんの apply（state v42）の後、ベンさんが自分の変更を apply します。その apply で state はどのバージョンになりますか？', o: ['v42', 'v41', 'v43', 'v44'], a: 2,
        why: '書き込みが成功するたびにバージョンが増えます：v41 → v42（あおい）→ v43（ベン）。ベンさんはあおいさんの変更を含めるため、v42 で plan する必要があります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> チームは state をローカルに置いています。東京の S3 バケット <code>sakura-tfstate</code>、キー <code>app/prod/terraform.tfstate</code>、暗号化とロック付きの backend ブロックを書き、既存の state を移すコマンドも書いてください。',
      hint: 'bucket、key、region、encrypt とロックのオプションが必要です。その後、移行のフラグを付けて init します。',
      solution: 'terraform {\n  backend "s3" {\n    bucket       = "sakura-tfstate"\n    key          = "app/prod/terraform.tfstate"\n    region       = "ap-northeast-1"\n    encrypt      = true\n    use_lockfile = true\n  }\n}\n\n# then: terraform init -migrate-state',
      lang: 'hcl'
    }
  },
  'variables-envs': {
    quiz: [
      { q: '同じコードで dev は 1 台、stg は 2 台、prod は 4 台のサーバーを動かします。Web サーバーは合計何台ですか？', o: ['4', '6', '8', '7'], a: 3,
        why: '1 + 2 + 4 = 7。1 つのコードベースに 3 組の入力です。' },
      { q: '誰かが -var instance_count=9 で plan を実行しました。validation は最大 6 までです。どうなりますか？', o: ['validation のエラーメッセージで plan が止まる', 'Terraform が 6 台作る', 'Terraform が 9 台作って警告する', '既定値の 1 が使われる'], a: 0,
        why: 'validation は plan の前に走ります。値は、自分で書いた error_message とともに拒否されます。' },
      { q: 'locals ブロックの主な役割は何ですか？', o: ['秘密情報を安全に保存する', '値に一度だけ名前を付け、モジュール内で再利用する', '別の state から値を読む', 'コマンドラインから値を設定する'], a: 1,
        why: 'locals は local.name や local.tags のような名前付きの式で、同じものを繰り返し書かずに済みます。' },
      { q: 'データベースのパスワードを sensitive = true の変数で渡しています。その値はまだどこにありますか？', o: ['どこにもない。apply の後に消える', 'plan の出力だけ', 'state ファイル', '.terraform フォルダー'], a: 2,
        why: 'sensitive は出力で値を隠しますが、state には保存されます。state を守り、シークレットマネージャーを優先しましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> "dev"、"stg"、"prod" だけを受け付ける変数 <code>env</code> と、prod のときだけ true になる local <code>is_prod</code> を追加してください。それを使ってデータベースの <code>deletion_protection</code> を設定します。',
      hint: 'contains() を使った validation と、locals の中の比較を使います。',
      solution: 'variable "env" {\n  type = string\n  validation {\n    condition     = contains(["dev", "stg", "prod"], var.env)\n    error_message = "env must be dev, stg or prod."\n  }\n}\n\nlocals {\n  is_prod = var.env == "prod"\n}\n\nresource "aws_db_instance" "main" {\n  # ... engine, size, credentials ...\n  deletion_protection = local.is_prod\n}',
      lang: 'hcl'
    }
  },
  'modules': {
    quiz: [
      { q: 'web-service モジュールは 4 つのリソースを作ります。2 回呼び出すと、最初の plan には何が表示されますか？', o: ['4 to add', '8 to add', '2 to add', '6 to add'], a: 1,
        why: 'モジュールの呼び出しごとに専用のコピーができます：4 × 2 = 8 リソース。' },
      { q: 'レジストリのモジュールで version = "~> 5.0" は何を許しますか？', o: ['ちょうど 5.0 だけ', 'どのバージョンでも', '5.x ならどれでも。ただし 6.0 は不可', '5.0 未満のバージョンだけ'], a: 2,
        why: '~> 5.0 は 5.0 以上 6.0 未満という意味です。マイナー更新は入りますが、次のメジャーバージョンは入りません。' },
      { q: '呼び出し側はモジュールの中の値をどう読むべきですか？', o: ['output を通して。例：module.shop_api.url', '直接。例：module.shop_api.aws_lb.main.dns_name', 'モジュールの state ファイルから', '値を手で変数にコピーして'], a: 0,
        why: 'output はモジュールの公開インターフェースです。リソースは非公開のままなので、呼び出し側を壊さずにモジュールの中を変えられます。' },
      { q: 'モジュールのバージョン 2.0.0 で入力の名前が変わります。最も安全な展開方法は？', o: ['すべての呼び出し元を 1 つの PR で更新する', '全員に届くようにバージョンの固定を外す', 'チームごとにモジュールをフォークする', '呼び出し元を 1 つ更新して plan を読み、次へ進む'], a: 3,
        why: '破壊的な変更は、毎回レビューした plan とともに呼び出し元を 1 つずつ展開し、古いバージョンも使えるように残します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> web-service モジュールの 3 つ目の呼び出し元 <code>coupon_api</code> をタグ v1.4.0、サーバー 3 台で追加し、その URL の output も書いてください。plan で追加されるリソースはいくつですか？',
      hint: '他の module ブロックの形をまねましょう。モジュールは毎回同じ 4 つのリソースを作ります。',
      solution: 'module "coupon_api" {\n  source         = "git::https://git.example.com/platform/tf-modules.git//web-service?ref=v1.4.0"\n  name           = "coupon-api"\n  instance_count = 3\n}\n\noutput "coupon_api_url" {\n  value = module.coupon_api.url\n}\n\n# plan: 4 to add (one more copy of the module\'s 4 resources)',
      lang: 'hcl'
    }
  },
  'iac-pipeline': {
    quiz: [
      { q: 'なぜパイプラインでは fmt と validate を plan の前に走らせるのですか？', o: ['plan がその出力ファイルを必要とするから', '安く、クラウドへのアクセスが不要で、すぐに失敗するから', 'state をロックするから', 'GitHub が必須にしているから'], a: 1,
        why: '安いチェックを先に：時間と認証情報を plan に使う前に、スタイルや構文のエラーが数秒で見つかります。' },
      { q: 'OIDC は CI のジョブに何を与えますか？', o: ['リポジトリに保存された恒久的なアクセスキー', 'すべてのアカウントの管理者権限', 'この実行だけの短命なクラウド認証情報。保存された鍵はない', 'state ファイルのコピー'], a: 2,
        why: 'ジョブは署名付きトークンで自分を証明し、一時的な認証情報を受け取ります。漏れて困る長期の情報はありません。' },
      { q: 'なぜプルリクエストの plan ジョブは読み取り専用ロールを使うのですか？', o: ['PR のブランチは信頼できず、インフラを変えられてはいけないから', '読み取り専用ロールの方が速いから', '書き込み権限があると terraform plan が失敗するから', 'お金を節約するため'], a: 0,
        why: 'PR は誰でも開けます。読み取り専用ロールなら、悪意のある変更でも、レビューされてマージされるまでインフラに触れられません。' },
      { q: '本番の apply はどこで実行すべきですか？', o: ['一番ベテランのエンジニアのノート PC', 'どのジョブでも、どのブランチでも', 'plan を実行した場所ならどこでも', 'CI で、main から、レビューと承認の後に'], a: 3,
        why: 'パイプラインから apply すれば、すべての変更がレビューされ、記録され、繰り返し可能になり、ノート PC に本番の書き込み権限は不要になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> あなたのパイプラインは、シークレットに保存した管理者キーを使い、どのブランチへの push でも apply しています。行うべき変更を重要な順に挙げてください。',
      hint: 'どのブランチか、どの認証情報か、どの権限か、どの人の手順かを考えましょう。',
      solution: '# 1. Apply only on main, after a reviewed and merged PR\n# 2. Replace the stored admin key with OIDC (short-lived credentials)\n# 3. Two roles: tf-plan (read-only, PRs) and tf-apply (write, main only)\n# 4. Required approval on the production environment\n# 5. Post the plan on every PR; apply the saved plan file\n# 6. Add fmt, validate, tflint and a security scan before plan',
      lang: 'yaml'
    }
  }
});

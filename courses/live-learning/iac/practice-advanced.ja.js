/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (12 stacks, 2 drifted; layers 80 / 120 / 300 / 700 = 1,200 resources at 0.45 s each).
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'drift-import': {
    quiz: [
      { q: 'terraform plan -refresh-only は何を表示しますか？', o: ['Terraform の外で行われた変更。クラウドの変更は提案しない', 'これから作成されるリソースだけ', '次のモジュールアップグレードの plan', 'state にないリソースの一覧'], a: 0,
        why: '実際の値をリフレッシュし、Terraform の外で変わった点を報告します。apply しても更新されるのは state だけです。' },
      { q: '障害対応中に誰かがコンソールで SSH 22 を開け、ドリフトが見つかりました。最初にすることは？', o: ['すぐに apply して閉じる', 'セキュリティグループを削除する', 'なぜ起きたかを調べ、元に戻すか取り込むかを決める', 'ingress に ignore_changes を追加する'], a: 2,
        why: 'ドリフトはミスのこともあれば緊急の修正のこともあります。意図して判断しましょう。apply して元に戻すか、PR でコードを変えて取り込みます。' },
      { q: '夜間ジョブが 12 スタックで plan -detailed-exitcode を実行し、2 つが終了コード 2 を返しました。どういう意味ですか？', o: ['2 スタックでエラーが起きた', '2 スタックに apply すべき変更がある（ドリフトか未適用のコード）', '2 スタックは差分なし', 'ジョブが 2 回走った'], a: 1,
        why: 'exit 0 = 変更なし、1 = エラー、2 = 変更あり。つまり 10 は差分なしで、2 つに対応が必要です。' },
      { q: 'import ブロックと生成した設定を追加した後、apply の前の plan には何が表示されるべきですか？', o: ['リソースを整える更新がいくつか', '一からやり直すための置き換え', '何も表示されない', 'インポートだけで、add、change、destroy はすべて 0'], a: 3,
        why: 'インポートは実物をそのまま記録するべきです。変更が出るなら、コードがまだ実際のリソースと一致していません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 手作業で作ったバケット <code>sakura-invoices</code> を Terraform の管理下に入れる必要があります。import ブロックと、その設定の下書きを作るコマンドを書き、plan で何を確認するかを述べてください。',
      hint: 'import ブロックには to と id が必要です。plan のフラグの 1 つで、生成した設定をファイルに書き出せます。',
      solution: 'import {\n  to = aws_s3_bucket.invoices\n  id = "sakura-invoices"\n}\n\n# terraform plan -generate-config-out=generated.tf\n# Check: "1 to import, 0 to add, 0 to change, 0 to destroy".\n# Tidy generated.tf (remove defaults), plan again, then apply.',
      lang: 'hcl'
    }
  },
  'refactor-lifecycle': {
    quiz: [
      { q: 'resource "aws_s3_bucket" "logs" の名前を "audit_logs" に変え、他には何も追加しません。plan には何が表示されますか？', o: ['No changes', 'logs を削除して audit_logs を作成', 'その場での名前変更', 'エラー：バケットの重複'], a: 1,
        why: 'Terraform はオブジェクトをアドレスで追跡します。履歴のない新しいアドレスは新しいリソースに見え、古いものは削除されたように見えます。' },
      { q: 'moved ブロックは何をしますか？', o: ['実際のリソースを別のリージョンへ移す', 'バケット間でデータをコピーする', 'オブジェクトが新しいアドレスにあると Terraform に伝え、state を追従させる', 'state を新しいバックエンドへ移す'], a: 2,
        why: 'moved が変えるのは state 内のアドレスだけです。実際のリソースには触れず、plan は add 0 / destroy 0 になります。' },
      { q: 'lifecycle { prevent_destroy = true } を持つリソースを削除する plan になりました。どうなりますか？', o: ['plan がエラーで失敗する', '警告の後にリソースが削除される', 'Terraform は黙ってそれを飛ばす', 'Terraform が 2 回目の承認を求める'], a: 0,
        why: 'prevent_destroy は、そのリソースの削除を含む plan をエラーにするので、その変更は apply できません。' },
      { q: '一瞬も欠けてはいけない TLS 証明書に合う lifecycle の設定はどれですか？', o: ['ignore_changes', 'prevent_destroy', 'depends_on', 'create_before_destroy'], a: 3,
        why: 'create_before_destroy は先に新しい証明書を作り、後で古いものを削除するので、空白の時間がありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>aws_instance.web</code> をモジュール呼び出し <code>module.web</code> に移します（中のリソースは <code>aws_instance.this</code>）。サーバーが置き換えられないようにするものを書いてください。',
      hint: 'moved ブロックはモジュール内のアドレスも指せます。',
      solution: 'moved {\n  from = aws_instance.web\n  to   = module.web.aws_instance.this\n}\n\n# plan should show: aws_instance.web has moved to\n# module.web.aws_instance.this, and 0 to add, 0 to destroy',
      lang: 'hcl'
    }
  },
  'aws-cdk': {
    quiz: [
      { q: 'cdk synth は何を生成しますか？', o: ['Terraform の plan', 'CloudFormation テンプレート', '動いているスタック', 'Docker イメージ'], a: 1,
        why: 'synth はプログラムを実行し、cdk.out に CloudFormation テンプレートを書き出します。デプロイするのは CloudFormation です。' },
      { q: 'bucket.grantWrite(fn) は何をしますか？', o: ['バケットを公開する', '関数のコードをバケットにアップロードする', 'cdk deploy を実行するユーザーに書き込み権限を与える', '関数がバケットに書き込めるよう IAM ポリシーを追加する'], a: 3,
        why: 'grant メソッドは、そのバケットとその関数のロールに範囲を絞った IAM 権限を書いてくれます。' },
      { q: 'terraform plan に当たる CDK のコマンドはどれですか？', o: ['cdk diff', 'cdk synth', 'cdk bootstrap', 'cdk ls'], a: 0,
        why: 'cdk diff は合成したテンプレートとデプロイ済みのものを比べ、変更を一覧にします。' },
      { q: 'CloudFormation スタックの更新が途中で失敗しました。既定ではどうなりますか？', o: ['スタックは更新途中のまま残る', 'すべてのリソースが削除される', 'CloudFormation が最後の正常な状態へロールバックする', 'CDK が永遠に再試行する'], a: 2,
        why: 'CloudFormation は失敗した更新を自動でロールバックします。スタックはロールバック完了の状態で終わります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> ShopStack に SQS キューを追加し、MakeReceipt 関数がそこへメッセージを送れるようにしてください。IAM のコードはできるだけ少なくします。',
      hint: 'L2 の Queue コンストラクトと、その grant メソッドを使います。',
      solution: "import * as sqs from 'aws-cdk-lib/aws-sqs';\n\n// inside the ShopStack constructor, after fn is created:\nconst queue = new sqs.Queue(this, 'ReceiptEvents', {\n  encryption: sqs.QueueEncryption.SQS_MANAGED,\n});\nqueue.grantSendMessages(fn);\n\n// then: cdk diff ShopStack-dev, review, cdk deploy ShopStack-dev",
      lang: 'typescript'
    }
  },
  'blast-radius': {
    quiz: [
      { q: 'レイヤーのリソースは 80、120、300、700 です。分ける前の 1 つの state にはいくつのリソースがありましたか？', o: ['1,100', '1,200', '700', '1,300'], a: 1,
        why: '80 + 120 + 300 + 700 = 1,200。分割前は、そのすべてを毎回の plan でリフレッシュしていました。' },
      { q: '1 リソースあたり 0.45 秒なら、apps レイヤー（700 リソース）の plan はおよそどれくらいかかりますか？', o: ['9 分', '45 秒', '5 分 15 秒', '2 分'], a: 2,
        why: '700 × 0.45 = 315 秒 = 5 分 15 秒。全体では 1,200 × 0.45 = 540 秒 = 9 分です。' },
      { q: 'apps レイヤーはネットワークレイヤーからサブネット ID をどう取得すべきですか？', o: ['terraform_remote_state で名前付きの output を読む', 'ID を apps のコードにコピーする', '両方のレイヤーを 1 つの state に戻す', '毎回コンソールで調べる'], a: 0,
        why: '少数の output がレイヤー間の契約です。貼り付けた ID は気づかないうちに壊れます。' },
      { q: 'plan の JSON に対する conftest のようなポリシーゲートの主な価値は？', o: ['plan が速くなる', 'コードレビューの代わりになる', 'plan ファイルを暗号化する', '絶対に破ってはいけないルールが、すべての plan で自動的にチェックされる'], a: 3,
        why: '機械が毎回厳格なルールをチェックするので、疲れたレビュアーがデータベースの置き換えや開いた SSH を誤って承認することがありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> タイプが <code>aws_db_instance</code> のリソースが削除または置き換えられる plan を拒否するポリシーの概要を（言葉か Rego で）書いてください。',
      hint: 'plan の JSON では、resource_changes の各要素に type と change.actions（例：["delete", "create"]）があります。',
      solution: '# Rego (OPA / Conftest), simplified\npackage main\n\ndeny contains msg if {\n  rc := input.resource_changes[_]\n  rc.type == "aws_db_instance"\n  rc.change.actions[_] == "delete"\n  msg := sprintf("%s would be deleted or replaced", [rc.address])\n}',
      lang: 'notes'
    }
  }
});

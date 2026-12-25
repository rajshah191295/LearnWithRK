/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (3 environments × 40 min vs 4 min; /16 = 65,536 and /24 = 256 addresses, 251 usable;
 * plan 2 add / 1 change / 2 destroy). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-iac': {
    quiz: [
      { q: 'ほしマートは dev、stg、prod を手作業で作り、stg だけ SSH が開いたままになりました。根本的な問題は何ですか？', o: ['クラウドコンソールが信頼できない', 'SSH は決して使うべきではない', '各環境が別々の手作業のコピーで、唯一の正しい情報源がなかった', 'ステージングは存在すべきではない'], a: 2,
        why: '手作業のコピーは次第にずれ、どれが正しいかを示すものがありません。Git にある 1 つのファイルをツールで適用すれば、違いはなくなります。' },
      { q: '1 つの環境の構築に手作業で 40 分、コードなら 4 分かかります。コードで 3 環境を作ると何分ですか？', o: ['12 分', '4 分', '40 分', '120 分'], a: 0,
        why: '3 × 4 = 12 分、手作業なら 3 × 40 = 120 分です。さらに大きな利点は、3 つとも同一になることです。' },
      { q: 'Terraform のコードで「宣言的」とはどういう意味ですか？', o: ['各手順を順番に並べる', 'コードは変数を宣言するだけ', '変更はコンソールで行い、その後で宣言する', '最終状態を記述し、手順はツールが考える'], a: 3,
        why: '何が存在すべきかを書きます。Terraform はそれを実際に存在するものと比べ、何を作成・変更・削除するかを決めます。' },
      { q: 'インフラの変更をプルリクエストで行う一番の理由はどれですか？', o: ['すべてのクラウドプロバイダーが義務付けている', '何かが変わる前にチームメイトが小さな差分をレビューし、履歴も残る', 'プルリクエストを使うと apply が速くなる', 'state ファイルが不要になる'], a: 1,
        why: 'レビューはミスがクラウドに届く前に見つけ、Git は誰が何をなぜ変えたかを残します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> チームは今も新しいプロジェクトごとに、コンソールのクリックで S3 バケットを作っています。変数 <code>project</code> を名前に使うバケットの Terraform を書き、どのプロジェクトも同じ設定になるようにしてください。',
      hint: '変数を宣言し、バケット名の中で "${var.project}" として使います。',
      solution: 'variable "project" {\n  type = string\n}\n\nresource "aws_s3_bucket" "data" {\n  bucket = "hoshi-${var.project}-data"\n}\n\n# terraform apply -var project=points',
      lang: 'hcl'
    }
  },
  'hcl-graph': {
    quiz: [
      { q: 'resource "aws_subnet" "app" { ... } のアドレスは何ですか？', o: ['app.aws_subnet', 'aws_subnet.app', 'subnet/app', 'resource.app'], a: 1,
        why: 'アドレスは TYPE.NAME です。他のブロックからは aws_subnet.app として参照し、属性は aws_subnet.app.id のように書きます。' },
      { q: '/24 のサブネットにはアドレスがいくつあり、AWS で使えるのはいくつですか？', o: ['254 と 254', '65,536 と 65,531', '256 と 256', '256 と 251'], a: 3,
        why: '/24 には 2^8 = 256 個のアドレスがあります。AWS は各サブネットで 5 個を予約するので、残りは 251 個です。' },
      { q: 'サーバーはサブネットとセキュリティグループの両方を参照しています。いつ作成されますか？', o: ['両方が存在した後', '最も重要なので最初に', 'ファイル内のブロックの順番どおり', 'VPC と同時に'], a: 0,
        why: '参照は依存関係を作ります。サーバーは両方を待ち、サブネットとセキュリティグループは VPC の後に並行して作成できます。' },
      { q: 'なぜ subnet_id = "subnet-0a12" より subnet_id = aws_subnet.app.id の方が良いのですか？', o: ['短いから', 'HCL ではハードコードした ID が禁止されているから', '順序が決まり、どのアカウントやリージョンでも動くから', 'サブネットが大きくなるから'], a: 2,
        why: '参照は Terraform に依存関係を伝え、常に正しいオブジェクトを指します。貼り付けた ID は新しい環境で壊れます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> レッスンの VPC に 2 つ目のサブネット <code>db</code>（10.0.2.0/24）を追加し、両方のサブネット ID を表示する output を書いてください。Terraform はどの波で作成しますか？',
      hint: '新しいサブネットも app サブネットと同じように VPC を参照します。',
      solution: 'resource "aws_subnet" "db" {\n  vpc_id     = aws_vpc.main.id\n  cidr_block = "10.0.2.0/24"\n}\n\noutput "subnet_ids" {\n  value = [aws_subnet.app.id, aws_subnet.db.id]\n}\n\n# wave 1: VPC\n# wave 2: app subnet, db subnet, security group (parallel)\n# wave 3: instance',
      lang: 'hcl'
    }
  },
  'plan-apply': {
    quiz: [
      { q: 'terraform plan はクラウドアカウントの何を変更しますか？', o: ['+ が付いたリソースだけ', '何も変えない。違いを報告するだけ', 'クラウド上の state ファイルだけ', 'すべて。ただしドライラン用のリージョンで'], a: 1,
        why: 'plan はコード、state、実際のリソースを読んで違いを表示します。変更するコマンドは apply です。' },
      { q: 'plan に作成 1、その場での更新 1、置き換え 1、削除 1 があります。要約の行は何と表示されますか？', o: ['2 to add, 1 to change, 2 to destroy', '1 to add, 2 to change, 1 to destroy', '1 to add, 1 to change, 1 to destroy', '2 to add, 2 to change, 2 to destroy'], a: 0,
        why: '置き換えは 2 回数えられます。add として 1 回、destroy として 1 回です。つまり add は 1 + 1、change は 1、destroy は 1 + 1 です。' },
      { q: 'データベースの横に表示されたとき、最も立ち止まって考えるべき記号はどれですか？', o: ['+', '~', '<=（読み取り）', '-/+'], a: 3,
        why: '-/+ はデータベースが削除されて作り直されるという意味です。データの計画がなければ、それはデータ消失です。' },
      { q: 'なぜ terraform plan -out=tfplan の後に terraform apply tfplan を使うのですか？', o: ['速いから', 'state のロックを飛ばせるから', 'apply がレビューした plan をそのまま実行するから', '機密の値を隠すから'], a: 2,
        why: '保存した plan は、レビューの後に出てきた変更を拾いません。保存しなければ、apply は新しい plan を作ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> チームメイトの plan が <code>Plan: 3 to add, 1 to change, 2 to destroy.</code> で終わり、その中に <code>-/+ aws_db_instance.orders</code> という行があります。あなたが残すレビューコメントと、実行してもらうコマンドを書いてください。',
      hint: 'add と destroy のうちいくつが置き換えによるものかを数えましょう。なぜデータベースを置き換える必要があるのかを尋ねます。',
      solution: '# Review comment\n# The -/+ on aws_db_instance.orders counts as 1 add + 1 destroy,\n# so the real plan is: 2 creates, 1 update, 1 other destroy, 1 DB replace.\n# Replacing orders = new empty database. Which attribute forces it?\n# Please do not apply until we have a data plan (snapshot/restore).\n\nterraform plan -out=tfplan\nterraform show tfplan | grep -B2 -A8 "aws_db_instance.orders"',
      lang: 'shell'
    }
  },
  'state-basics': {
    quiz: [
      { q: 'state ファイルが主に保存するものは何ですか？', o: ['Terraform のコード', 'プロバイダーのプラグイン', 'plan の履歴', '各リソースのアドレスと、実際の ID や属性との対応'], a: 3,
        why: 'state は aws_instance.web と i-07f3 を結び付けて属性を記録するので、Terraform は自分が何を管理しているかが分かります。' },
      { q: 'state ファイルは失われましたが、リソースは動いたままです。次の plan は何を提案しますか？', o: ['何もしない。クラウドからリフレッシュする', 'すべてのリソースをもう一度作成する', 'すべてを削除する', 'すべてを自動でインポートする'], a: 1,
        why: 'state がなければ、Terraform はこれらのリソースが自分のものだと分からないので、すべてをもう一度作る plan になります。' },
      { q: 'なぜ terraform.tfstate を Git にコミットしてはいけないのですか？', o: ['平文の秘密情報が入ることがあり、コピーはすぐ古くなるから', 'Git は JSON を保存できないから', 'どの Git サーバーにも大きすぎるから', 'Terraform が apply のたびに削除するから'], a: 0,
        why: 'パスワードのような属性が state に保存されることがあります。Git のコピーは、2 人が apply すると衝突もします。' },
      { q: '何も変えずに state のアドレスを見られるコマンドはどれですか？', o: ['terraform state rm', 'terraform apply -refresh-only', 'terraform state list', 'terraform state mv'], a: 2,
        why: 'state list と state show は読むだけです。rm と mv は state を変え、apply -refresh-only はリフレッシュした値を書き込みます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 新しいチームメイトが「このフォルダーで Terraform は何を管理していて、Web サーバーの実際の ID は何？」と聞いてきました。コマンドと、初日に伝える state のルールを 1 つ書いてください。',
      hint: '読み取り専用の state コマンドが 2 つあれば十分です。',
      solution: 'terraform state list\n# aws_instance.web\n# aws_vpc.main\n\nterraform state show aws_instance.web\n# id = "i-07f3" ...\n\n# Day-one rule: never edit or commit terraform.tfstate;\n# it can hold secrets, and it lives in the remote backend.',
      lang: 'shell'
    }
  }
});

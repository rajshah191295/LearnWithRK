/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (DR 12 + 35 + 95 + 20 + 5 = 167 min vs RTO 240; 4 + 3 × 2 = 10 accounts;
 * 340 resources at 60 a week = 6 weeks). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dr-osaka': {
    quiz: [
      { q: '大阪での最初の訓練の apply が、東京では動く AMI ID で失敗します。なぜですか？', o: ['大阪は EC2 に対応していない', 'AMI ID はリージョンごとに異なる', 'Terraform のバージョンが古すぎる', 'state ファイルが東京にある'], a: 1,
        why: 'AMI はリージョンごとのリソースで、ID もリージョンごとです。ハードコードせず、データソースで（名前やタグで）探しましょう。' },
      { q: '新しいリージョンで作り直すとき、Terraform が戻さないものは何ですか？', o: ['セキュリティグループ', 'サブネット', 'データベースの中のデータ', 'IAM ロール'], a: 2,
        why: 'Terraform はインフラを作り直します。データはレプリケーションかリージョン間のバックアップから戻す必要があり、それが普通は一番遅い工程です。' },
      { q: '時間を計った訓練は 12 + 35 + 95 + 20 + 5 分で、RTO は 240 分です。結果は？', o: ['167 分：目標内', '240 分：ちょうど目標どおり', '187 分：目標内', '267 分：目標超過'], a: 0,
        why: '12 + 35 + 95 + 20 + 5 = 167 で、240 分の目標より 73 分短いです。' },
      { q: 'この訓練の後、チームが最初に改善すべき工程はどれですか？', o: ['DNS の切り替え（5 分）', 'ネットワーク（12 分）', 'アプリ（20 分）', 'データの復元（95 分）'], a: 3,
        why: 'データの復元は 167 分のうち 95 分、約 57% です。一番大きな部分を改善すれば、効果も一番大きくなります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> あなたのモジュールは <code>"hoshi-receipts"</code> という名前のバケットを作り、<code>ami = "ami-0abc1234"</code> を使っています。東京でも大阪でも apply できるよう、両方の行を書き直してください。',
      hint: 'バケット名にリージョンを入れ、イメージはデータソースで探します。',
      solution: 'variable "region" { type = string }\n\ndata "aws_ami" "web" {\n  most_recent = true\n  owners      = ["self"]\n  filter {\n    name   = "name"\n    values = ["hoshi-web-*"]\n  }\n}\n\nresource "aws_s3_bucket" "receipts" {\n  bucket = "hoshi-receipts-${var.region}"\n}\n\n# in the instance: ami = data.aws_ami.web.id',
      lang: 'hcl'
    }
  },
  'jp-client': {
    quiz: [
      { q: 'かえでリテールには共有アカウントが 4 つ、システムが 3 つあり、それぞれ stg と prod があります。アカウントはいくつですか？', o: ['7', '9', '10', '12'], a: 2,
        why: '4 + 3 × 2 = 10。新しいシステムを 1 つ追加すると、アカウントの module 呼び出しが 2 つ増えます。' },
      { q: 'クライアントは、すべての設定を一覧にしたパラメータシートを求めています。最善の方法は？', o: ['変更のたびに Terraform の state やコードから生成する', 'プロジェクトの最後に Excel に入力する', 'コードがドキュメントなので断る', 'コンソールのスクリーンショットを撮る'], a: 0,
        why: '生成したシートは常にデプロイ済みの内容と一致し、更新も簡単です。手で入力したものは古くなります。' },
      { q: 'IaC は正式な変更申請のプロセスにどう合わせますか？', o: ['プロセスを置き換える', 'プロセスをなくした後にだけ使う', '先に変更を適用し、後で記録する', 'PR のリンクと plan の出力を証跡にし、承認の後に apply する'], a: 3,
        why: 'クライアントのプロセスは守り、より良い証跡を渡します。パイプラインは記録された承認の後にだけ apply します。' },
      { q: '小売のクライアントには年末の変更凍結期間があります。それを尊重する計画はどれですか？', o: ['リスクが低いので、凍結期間中に小さな変更を適用する', '本番の変更は前後に予定し、凍結期間中はパイプラインで本番の apply をブロックする', '顧客からは見えないので、インフラについては無視する', '凍結期間中はノート PC からだけ apply する'], a: 1,
        why: '凍結期間は一番忙しい時期を守るためのものです。それを避けて計画し、日付はパイプラインに守らせましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> ランディングゾーンをかえでリテール自身のチームに引き継ぐための、短いチェックリスト（5〜7 項目）を書いてください。',
      hint: 'コード、ドキュメント、アクセス、運用、オーナーについて考えましょう。',
      solution: '- Repository access and branch protection handed over\n- README: layout, environments, how to run plan and apply\n- Module docs: inputs, outputs, versions, changelog\n- Runbook: pipeline, approvals, restore state, break-glass access\n- Generated parameter sheet and architecture diagram\n- State owners: one team per state, backend and access listed\n- Open issues and next steps, agreed with the client',
      lang: 'notes'
    }
  },
  'clickops-migration': {
    quiz: [
      { q: 'さくらロジスティクスには手作業で作ったリソースが 340 個あり、週に約 60 個をインポートします。何週間の計画になりますか？', o: ['5', '6', '7', '4'], a: 1,
        why: '340 ÷ 60 = 5.67 なので 6 週間です（最後の週は短くなります）。' },
      { q: '最初にインポートすべきグループはどれですか？', o: ['すぐに成果が出る一番小さなグループ', '一番安いストレージ', '高リスクのグループ：ネットワーク、IAM、データベース', '一番大きいコンピュート'], a: 2,
        why: '想定外のことが起きたときの痛手が大きいところから先にインポートし、最も危険なリソースを早くレビューの対象にします。' },
      { q: 'あるバッチの plan に "40 to import, 3 to change" と表示されました。どうしますか？', o: ['plan が 0 to change になるまでコードを直し、それから apply する', '変更は小さいので apply する', 'その 3 つのリソースはずっと対象外にする', '削除して作り直す'], a: 0,
        why: 'インポートは実物を記録するべきです。変更が出るのはコードが本番と違うからで、apply すると何かを壊すかもしれません。' },
      { q: 'すべてのリソースを Terraform に入れた後、ドリフトの再発を防ぐものは？', o: ['何も必要ない', '毎月のリマインダーメール', '年に 1 回 plan を実行する', 'コンソールは読み取り専用、変更はパイプライン経由だけ、緊急用ロールとアラート'], a: 3,
        why: '人が手で変更できる限り、いずれ変更されます。抜け道をふさぎ、記録の残る緊急用の経路を用意しましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 340 個のうち、高リスクのグループはネットワーク 40、IAM 70、データベース 30 です。これらをインポートした後の管理率は何 % で、経営陣に何を報告しますか？',
      hint: '3 つのグループを足し、合計で割って四捨五入します。',
      solution: '# 40 + 70 + 30 = 140 of 340 resources\n# 140 / 340 = 0.41 -> 41% managed\n#\n# Report: "Week 3: all high-risk resources (network, IAM, databases)\n# are in Terraform with zero-change plans: 41% coverage.\n# Compute and storage next; 100% expected in week 6,\n# then console access becomes read-only."',
      lang: 'notes'
    }
  }
});

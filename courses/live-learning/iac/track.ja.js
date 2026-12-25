/* Infrastructure as Code track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '日常のコマンド',
      rows: [
        ['terraform init', 'プロバイダーとモジュールをダウンロードし、バックエンドに接続'],
        ['terraform fmt -check / validate', 'スタイルと構文のチェック。クラウドは呼ばない'],
        ['terraform plan -out=tfplan', '変更を表示して保存。まだ何も変わらない'],
        ['terraform apply tfplan', '保存してレビューした plan をそのまま apply'],
        ['terraform state list / show', 'state の中を見る（読み取り専用）'],
        ['terraform plan -refresh-only', 'ドリフトを表示：Terraform の外で行われた変更'],
        ['terraform plan -detailed-exitcode', 'exit 0 = 変更なし、1 = エラー、2 = 変更あり']
      ]
    },
    {
      h: 'plan の読み方',
      rows: [
        ['+', '作成'],
        ['~', 'その場で更新'],
        ['-/+', '置き換え：削除してから作成（add 1 + destroy 1 として数える）'],
        ['-', '削除'],
        ['forces replacement', 'リソースを置き換えさせる属性'],
        ['Plan: X to add, Y to change, Z to destroy', '件数が想定どおりか確認する']
      ]
    },
    {
      h: 'HCL の部品',
      rows: [
        ['resource "TYPE" "NAME"', 'Terraform が作成・管理するもの。アドレスは TYPE.NAME'],
        ['data "TYPE" "NAME"', 'すでに存在するものを読む'],
        ['variable / locals / output', '入力 / 名前付きの値 / 結果'],
        ['module "NAME" { source = ... }', '再利用できるコードを呼ぶ。version か ref を固定'],
        ['count / for_each', '数やマップから複数のコピーを作る'],
        ['~> 5.0', 'バージョン制約：5.0 以上、6.0 未満']
      ]
    },
    {
      h: 'state とチーム',
      rows: [
        ['リモートバックエンド', '共有の state は 1 つ：S3、Azure Storage、GCS、HCP Terraform'],
        ['ロック', '書き込みは一度に 1 つ（S3 の use_lockfile、Terraform 1.11 以降）'],
        ['バージョニング + 暗号化', '古い state を復元し、state 内の秘密情報を守る'],
        ['force-unlock', '実行中のものがないと確かめた後でだけ'],
        ['レイヤー', 'network、data、platform、apps で state を分ける'],
        ['terraform_remote_state', '別のレイヤーの output を読む']
      ]
    },
    {
      h: '安全な変更',
      rows: [
        ['moved { from, to }', '削除と作成なしでアドレスの名前を変える・移動する'],
        ['import { to, id }', '既存のリソースを管理下に入れる（1.5 以降）'],
        ['removed { from }', '削除せずに管理から外す（1.7 以降）'],
        ['prevent_destroy', 'リソースが削除される plan は失敗する'],
        ['create_before_destroy', '先に新しいコピーを作り、その後で古いものを削除'],
        ['ポリシー・アズ・コード', 'plan の JSON に OPA/Conftest、Sentinel、Checkov を使う']
      ]
    },
    {
      h: 'AWS CDK',
      rows: [
        ['cdk bootstrap', 'アカウントとリージョンを一度だけ準備'],
        ['cdk synth', 'プログラム → CloudFormation テンプレート'],
        ['cdk diff', 'デプロイ済みのスタックと比べる（plan に相当）'],
        ['cdk deploy', 'CloudFormation がスタックを作成・更新し、失敗したらロールバック'],
        ['L1 / L2 / L3', '素の CloudFormation / 整えられたコンストラクト / パターン']
      ]
    }
  ],
  project: {
    title: 'レビュー付き・2 環境の静的サイトスタック',
    intro: 'ほしマートのキャンペーンサイトのために、小さくても本番に近い形の Terraform プロジェクトを作ります。モジュール 1 つ、それぞれ state を持つ 2 つの環境、プルリクエストで plan するパイプライン、そしてガードレールです。サンドボックスの AWS アカウントで実行しても、アカウントがなければ <code>terraform validate</code> と <code>plan</code> で止めてもかまいません。',
    steps: [
      '<b>モジュール。</b> <code>modules/site</code> を書きます。S3 バケット（名前に env とリージョンを含める）、パブリックアクセスのブロック、バージョニングの有効化、そして output <code>bucket_name</code> です。',
      '<b>環境。</b> <code>envs/dev</code> と <code>envs/prod</code> を作り、それぞれ専用の入力と専用のバックエンドキーでモジュールを呼び出します。',
      '<b>変数。</b> dev か prod だけを許す validation 付きの <code>env</code> 変数と、<code>locals</code> に共通のタグを追加します。',
      '<b>ガードレール。</b> バケットに <code>lifecycle { prevent_destroy = true }</code> を追加します。lifecycle の値はリテラルでなければならない（変数は使えない）ので、両方の環境が守られます。dev を空にしたいときは、先にレビュー済みの PR でこの守りを外します。',
      '<b>plan を読む。</b> dev で init、fmt、validate、plan を実行します。要約の行を書き留め、想定どおりか確認します。',
      '<b>安全にリファクタリング。</b> モジュール内のバケットリソースの名前を変えて <code>moved</code> ブロックを追加し、plan が 0 to add、0 to destroy になることを確認します。',
      '<b>パイプライン。</b> プルリクエストでは読み取り専用ロールで fmt、validate、plan を実行し、承認の後に main で apply する CI ワークフローを書きます。'
    ],
    starter: [
      '# modules/site/main.tf',
      'variable "env" {',
      '  type = string',
      '  validation {',
      '    condition     = contains(["dev", "prod"], var.env)',
      '    error_message = "env must be dev or prod."',
      '  }',
      '}',
      'variable "region" { type = string }',
      '',
      'locals {',
      '  tags = { Env = var.env, Owner = "web-team" }',
      '}',
      '',
      'resource "aws_s3_bucket" "site" {',
      '  bucket = "hoshi-campaign-${var.env}-${var.region}"',
      '  tags   = local.tags',
      '}',
      '',
      '# TODO: public access block, versioning, output "bucket_name"',
      '',
      '# envs/dev/main.tf',
      '# module "site" {',
      '#   source = "../../modules/site"',
      '#   env    = "dev"',
      '#   region = "ap-northeast-1"',
      '# }'
    ].join('\n'),
    lang: 'hcl',
    done: [
      '両方の環境で terraform fmt -check と terraform validate が通る',
      'dev と prod が別々のバックエンドキーを使っている（state が別）',
      'dev の最初の plan が作成だけで、件数も想定どおり',
      'env = "test" が validation で拒否される',
      '名前変更の後、plan に移動が表示され、0 to add、0 to destroy になる',
      'CI ワークフローがプルリクエストで plan し、承認の後に main でだけ apply する'
    ],
    stretch: [
      'バケットの前に CloudFront ディストリビューションを置き、そのドメイン名の output を追加する。',
      'バケットがパブリックアクセスを許すと失敗するポリシーチェック（Conftest か Checkov）を追加する。',
      '同じスタックを AWS CDK（TypeScript）で作り直し、cdk diff と terraform plan を比べる。',
      'ドリフトを報告する plan -detailed-exitcode の夜間ジョブをスケジュールする。'
    ]
  }
};

/* Infrastructure as Code track: Advanced lessons (level 'adv'). Uses the stage kit window.IAK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by text with K.finder.
 * Every frame paints its full end state (K.lesson), so a jump lands on the same picture as playback.
 * Every class and id starts with iak- (CSS: core.css, advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IAK, box = K.box, chip = K.chip, note = K.note, pl = K.pl, F = K.field;
  var S = [];

  /* ======================= 1. Drift and import ======================= */
  var NIGHT = { stacks: 12, drifted: 2 };
  NIGHT.clean = NIGHT.stacks - NIGHT.drifted;
  if (NIGHT.clean !== 10) throw new Error('drift-import: data drifted');
  var C1 = { code: { src: [
    '# 1) someone opened port 22 in the console: drift',
    '$ terraform plan -refresh-only',
    '  ~ aws_security_group.web  (changed outside of Terraform)',
    '      + ingress 22 from 0.0.0.0/0',
    '# decide: revert (code wins) or adopt (update the code)',
    '$ terraform apply      # code wins: port 22 closed again',
    '',
    '# 2) a bucket made by hand, never in Terraform',
    'import {',
    '  to = aws_s3_bucket.reports',
    '  id = "hoshi-reports-2024"',
    '}',
    '$ terraform plan -generate-config-out=generated.tf',
    '  Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.',
    '# review generated.tf, tidy it, then apply',
    '',
    '# 3) nightly drift check on every stack',
    '$ terraform plan -detailed-exitcode',
    '#   exit 0 = no changes  1 = error  2 = changes present'
  ].join('\n'), sg: 'aws_security_group.web', bk: 'aws_s3_bucket.reports', bid: 'hoshi-reports-2024',
    imp: 'Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.', ref: '~ ingress 22 from 0.0.0.0/0  (outside Terraform)',
    gen: 'generated.tf: resource "aws_s3_bucket" "reports"' } };
  var L1 = K.finder(C1.code.src);
  S.push(K.lesson({
    level: 'adv', id: 'drift-import', title: 'ドリフトとインポート', pillar: '運用', file: 'drift.tf', lang: 'hcl',
    tag: '<b>ドリフト</b>とは、実際のクラウドがコードと一致しなくなった状態です。見つけたら<b>元に戻す</b>か<b>取り込む</b>かを決め、手作業で作ったリソースは<b>インポート</b>で管理下に入れます。',
    code: C1.code.src,
    ids: 'iak-d-l0 iak-d-l1 iak-d-code iak-d-real iak-d-rv iak-d-ad iak-d-t iak-d-bk iak-d-imp iak-d-st iak-d-ng iak-d-moral',
    html:
      K.lab('iak-d-l0', 20, 20, 'コード') + K.lab('iak-d-l1', 420, 20, '実際のクラウド') +
      box('iak-d-code', 20, 44, 360, '<div class="iak-hd">' + C1.code.sg + '</div>' + F('iak-d-c0', 'ingress', '443 · 0.0.0.0/0'), 'purple') +
      box('iak-d-real', 420, 44, 360, '<div class="iak-hd">sg-0d41（実物）</div>' + F('iak-d-r0', 'ingress', '443 · 0.0.0.0/0') + F('iak-d-r1', 'ingress', '22 · 0.0.0.0/0'), 'blue') +
      chip('iak-d-rv', 20, 160, '元に戻す：コードが正', 'green') + chip('iak-d-ad', 220, 160, '取り込む：コードを更新', 'amber') +
      K.term('iak-d-t', 20, 204, 760, 2) +
      box('iak-d-bk', 420, 160, 360, '<div class="iak-hd">s3://' + C1.code.bid + '</div><div class="iak-sub" id="iak-d-bks">手作業で作成 · state にない</div>', 'gray') +
      box('iak-d-imp', 20, 160, 380, '<div class="hd">import { }</div>' + F('iak-d-i0', 'to', C1.code.bk) + F('iak-d-i1', 'id', C1.code.bid), 'purple') +
      box('iak-d-st', 20, 290, 380, '<div class="hd">state</div>' + F('iak-d-s0', C1.code.bk, '?'), 'amber') +
      box('iak-d-ng', 420, 290, 360, '<div class="hd">夜間のドリフト検査</div>' + F('iak-d-n0', '検査したスタック', String(NIGHT.stacks)) +
        F('iak-d-n1', 'exit 0 · 差分なし', String(NIGHT.clean)) + F('iak-d-n2', 'exit 2 · ドリフト', String(NIGHT.drifted)), 'blue') +
      K.moral('iak-d-moral', 'ドリフトは早く見つけ、意図して判断し、コードを唯一の正とする'),
    frames: [
      { line: L1('# 1)'), say: 'コードでは、このセキュリティグループは HTTPS だけを許可しています。障害対応中に誰かがコンソールで<b>SSH 22</b> を「5 分だけ」開け、そのまま忘れました。',
        on: 'iak-d-l0 iak-d-l1 iak-d-code iak-d-real', cls: { 'iak-d-r1': 'iak-bad' }, flash: 'iak-d-r1', wait: 4200 },
      { line: L1('plan -refresh-only', '+ ingress 22'), say: '<code>plan -refresh-only</code> は実際のクラウドを読み、<b>Terraform の外</b>で何が変わったかを報告します。クラウドを変える提案はしません。',
        plus: 'iak-d-t', text: { 'iak-d-th': '$ terraform plan -refresh-only', 'iak-d-t0': pl('~', C1.code.ref, 'chg') }, flash: 'iak-d-t' },
      { line: L1('# decide'), say: 'ここで<b>判断</b>が必要です。ミスだったのか（元に戻す）、残したい変更なのか（コードに取り込む）？',
        plus: 'iak-d-rv iak-d-ad' },
      { line: L1('terraform apply      #'), say: '今回はミスです。通常の apply で実物がコードどおりに戻り、<b>ポート 22 は閉じます</b>。',
        tone: { 'iak-d-ad': 'gray' }, cls: { 'iak-d-rv': 'glow', 'iak-d-r1': 'iak-strike' },
        text: { 'iak-d-th': '$ terraform apply', 'iak-d-t0': pl('~', C1.code.sg + '  - ingress 22', 'chg'), 'iak-d-t1': '<span class="iak-okc">Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</span>' } },
      { line: L1('# 2)'), say: '2 つ目の問題：レポート用のバケットが何年も前に手作業で作られていました。Terraform はこれを知らないので、<b>管理外</b>です。',
        on: 'iak-d-bk', flash: 'iak-d-bk' },
      { line: L1('import {', '}'), say: '<b>import ブロック</b>（Terraform 1.5 以降）は「この実物の ID はこのアドレスに属する」と宣言します。コードなので、他の変更と同じくレビューされます。',
        plus: 'iak-d-imp', flash: 'iak-d-imp' },
      { line: L1('generate-config-out', 'Plan: 1 to import'), say: '<code>-generate-config-out</code> はリソースブロックの下書きを書き出します。plan には <b>1 to import</b> だけが表示され、他の変更はありません。',
        plus: 'iak-d-t', move: { 'iak-d-t': [20, 290] }, text: { 'iak-d-th': '$ terraform plan -generate-config-out=generated.tf', 'iak-d-t0': '<span class="iak-mute">' + C1.code.gen + '</span>', 'iak-d-t1': C1.code.imp } },
      { line: L1('# review generated.tf'), say: 'apply の後、バケットは <b>state</b> とコードの両方に入ります。これ以降の変更は、他のすべてと同じくレビューを通ります。',
        minus: 'iak-d-t', plus: 'iak-d-st', tone: { 'iak-d-bk': 'blue' }, text: { 'iak-d-s0v': C1.code.bid, 'iak-d-bks': 'Terraform で管理中' }, cls: { 'iak-d-s0': 'iak-ok' }, flash: 'iak-d-st' },
      { line: L1('# 3)', 'exit 0'), say: '夜間ジョブが <code>plan -detailed-exitcode</code> を全 ' + NIGHT.stacks + ' スタックで実行します。終了コード <b>2</b> は変更ありの意味で、 ' + NIGHT.drifted + ' スタックでドリフトが見つかり、朝にチームへ通知されます。',
        plus: 'iak-d-ng', cls: { 'iak-d-n2': 'iak-hot', 'iak-d-s0': 'iak-ok' }, flash: 'iak-d-ng', wait: 4400 },
      { line: L1('# decide'), say: 'コンソールの書き込み権限が少ないほど、追いかけるドリフトも減ります。', plus: 'iak-d-moral', wait: 3400 }
    ]
  }));

  /* ======================= 2. Refactoring safely: moved and lifecycle ======================= */
  var C2 = { code: { src: [
    '# rename aws_s3_bucket.logs -> aws_s3_bucket.audit_logs',
    'resource "aws_s3_bucket" "audit_logs" {',
    '  bucket = "hoshi-audit-logs"',
    '}',
    '# plan WITHOUT moved:  - logs (destroy)   + audit_logs (create)',
    '',
    'moved {',
    '  from = aws_s3_bucket.logs',
    '  to   = aws_s3_bucket.audit_logs',
    '}',
    '# plan WITH moved: 0 to add, 0 to change, 0 to destroy (1 moved)',
    '',
    'resource "aws_db_instance" "main" {',
    '  # ... engine, size, credentials ...',
    '  storage_encrypted   = true    # was false: forces replacement',
    '  deletion_protection = true',
    '  lifecycle {',
    '    prevent_destroy = true',
    '    ignore_changes  = [tags["LastBackup"]]   # set by a backup tool',
    '  }',
    '}',
    '# Error: Instance cannot be destroyed  (prevent_destroy)',
    '',
    '# create_before_destroy = true: new copy first, then delete old',
    '#   (certificates, launch templates; needs unique names)'
  ].join('\n'), old: 'aws_s3_bucket.logs', nw: 'aws_s3_bucket.audit_logs', db: 'aws_db_instance.main',
    p0: 'Plan: 1 to add, 0 to change, 1 to destroy.', p1: 'Plan: 0 to add, 0 to change, 0 to destroy.',
    rp: 'aws_db_instance.main must be replaced', enc: 'storage_encrypted: false → true (forces replacement)',
    err: 'Error: Instance cannot be destroyed' } };
  var L2 = K.finder(C2.code.src);
  S.push(K.lesson({
    level: 'adv', id: 'refactor-lifecycle', title: '安全なリファクタリング：moved と lifecycle', pillar: '安全', file: 'refactor.tf', lang: 'hcl',
    tag: 'アドレスの名前変更は無害に見えますが、plan では<b>削除と作成</b>になります。<code>moved</code> ブロックと <code>lifecycle</code> ルールが実際のリソースを守ります。',
    code: C2.code.src,
    ids: 'iak-f-st iak-f-cd iak-f-w iak-f-mv iak-f-t iak-f-db iak-f-sh iak-f-lc iak-f-moral',
    html:
      K.svg(K.wire('iak-f-w', 'M 300 82 L 476 82')) +
      box('iak-f-st', 20, 40, 280, '<div class="hd">state の中</div>' + F('iak-f-s0', 'address', C2.code.old), 'amber') +
      box('iak-f-cd', 480, 40, 300, '<div class="hd">コードの中</div>' + F('iak-f-c0', 'address', C2.code.nw), 'purple') +
      chip('iak-f-mv', 300, 112, 'moved { from → to }', 'green') +
      K.term('iak-f-t', 20, 160, 760, 2) +
      box('iak-f-db', 20, 40, 380, '<div class="iak-hd">' + C2.code.db + '</div><div class="iak-sub">本番の注文データベース · 380 GB</div>' +
        F('iak-f-d0', 'storage_encrypted', 'false'), 'blue') +
      box('iak-f-sh', 420, 40, 360, '<div class="hd">守り</div>' + F('iak-f-g0', 'prevent_destroy', 'on') + F('iak-f-g1', 'deletion_protection', 'on'), 'green') +
      box('iak-f-lc', 20, 252, 760, '<div class="hd">lifecycle のオプション</div>' +
        F('iak-f-o0', 'prevent_destroy', '削除になる plan は失敗') +
        F('iak-f-o1', 'create_before_destroy', '先に新しいものを作り、古いものを削除') +
        F('iak-f-o2', 'ignore_changes', '別のツールが設定する属性を無視'), 'gray') +
      K.moral('iak-f-moral', 'アドレスは moved でリファクタリングし、データは lifecycle で守る'),
    frames: [
      { line: L2('# rename', '}'), say: 'メイさんはコードを分かりやすくするため、バケットのブロック名を <b>logs</b> から <b>audit_logs</b> に変えます。実際のバケットは何も変わらないはずです。',
        on: 'iak-f-st iak-f-cd', flash: 'iak-f-cd' },
      { line: L2('# plan WITHOUT moved'), say: 'しかし Terraform はリソースを<b>アドレス</b>で追跡します。古いアドレスは消え、新しいアドレスは未知なので、plan はバケットを<b>削除</b>して空のバケットを作ろうとします。',
        plus: 'iak-f-t', text: { 'iak-f-th': '$ terraform plan', 'iak-f-t0': pl('-', C2.code.old, 'del') + '   ' + pl('+', C2.code.nw, 'add'), 'iak-f-t1': '<span class="iak-badc">' + C2.code.p0 + '</span>' },
        cls: { 'iak-f-s0': 'iak-bad' }, flash: 'iak-f-t', wait: 4200 },
      { line: L2('moved {', '}'), say: '<b>moved</b> ブロックは「このオブジェクトはアドレスが変わっただけ」と Terraform に伝えます。コードなので、どの環境にも同じリファクタリングが適用されます。',
        plus: 'iak-f-mv iak-f-w', cls: { 'iak-f-s0': '', 'iak-f-w': 'iak-wok' }, flash: 'iak-f-mv' },
      { line: L2('# plan WITH moved'), say: 'これで plan は <b>0 to add, 0 to destroy</b>、移動が 1 件です。state は新しい名前に追従し、バケットには触れません。',
        text: { 'iak-f-t0': '<span class="iak-mute">' + C2.code.old + ' has moved to ' + C2.code.nw + '</span>', 'iak-f-t1': '<span class="iak-okc">' + C2.code.p1 + '</span>', 'iak-f-s0v': C2.code.nw },
        cls: { 'iak-f-s0': 'iak-ok', 'iak-f-w': 'iak-wok' } },
      { line: L2('resource "aws_db_instance"', 'storage_encrypted'), say: 'もっと難しい例：監査担当者が<b>暗号化</b>されたデータベースを求めます。既存のインスタンスで <code>storage_encrypted = true</code> にすることは、その場ではできません。',
        on: 'iak-f-db', text: { 'iak-f-d0v': 'true' }, cls: { 'iak-f-d0': 'iak-hot' }, flash: 'iak-f-db' },
      { line: L2('storage_encrypted'), say: 'plan には <b>-/+ must be replaced</b> と表示されます。本番データベースを削除して、空の新しいものを作るという意味です。',
        plus: 'iak-f-t', move: { 'iak-f-t': [20, 160] }, cls: { 'iak-f-d0': 'iak-bad' },
        text: { 'iak-f-t0': pl('-/+', C2.code.rp, 'rep'), 'iak-f-t1': '<span class="iak-mute">' + C2.code.enc + '</span>' }, wait: 4200 },
      { line: L2('lifecycle {', 'prevent_destroy'), say: 'だからこのブロックには <code>prevent_destroy</code> があります。データを消す代わりに plan が<b>失敗</b>し、さらにクラウド側の <code>deletion_protection</code> が第 2 の守りになります。',
        plus: 'iak-f-sh', text: { 'iak-f-t0': '<span class="iak-badc">' + C2.code.err + '</span>', 'iak-f-t1': '<span class="iak-mute">lifecycle.prevent_destroy is set on ' + C2.code.db + '</span>' },
        cls: { 'iak-f-g0': 'iak-ok', 'iak-f-g1': 'iak-ok' }, wait: 4200 },
      { line: L2('ignore_changes'), say: '安全な道は計画的な移行です。スナップショットを取り、暗号化したコピーに復元し、メンテナンス時間に切り替えます。<code>ignore_changes</code> は別のツールが付けるタグによるノイズを止めます。',
        minus: 'iak-f-t', plus: 'iak-f-lc', cls: { 'iak-f-o2': 'iak-hot' } },
      { line: L2('# create_before_destroy', '#   (certificates'), say: '<code>create_before_destroy</code> は、TLS 証明書のように一瞬も欠けてはいけないものの順序を逆にします。先に新しいものを作り、その後で古いものを削除します。',
        cls: { 'iak-f-o1': 'iak-hot' } },
      { line: L2('lifecycle {'), say: 'リファクタリングの前には、plan の中の 1 つの単語を探しましょう：<b>destroy</b>。', plus: 'iak-f-moral', wait: 3400 }
    ]
  }));

  /* ======================= 3. AWS CDK: infrastructure in TypeScript ======================= */
  var CFN = ['AWS::S3::Bucket', 'AWS::IAM::Role', 'AWS::IAM::Policy', 'AWS::Lambda::Function'];
  var STACKS = ['ShopStack-dev', 'ShopStack-prod'];
  if (CFN.length !== 4 || STACKS.length !== 2 || STACKS[0] !== 'ShopStack-dev') throw new Error('aws-cdk: data drifted');
  var C3 = { code: { src: [
    '// lib/shop-stack.ts (AWS CDK v2)',
    "import { App, Stack, StackProps, RemovalPolicy } from 'aws-cdk-lib';",
    "import * as s3 from 'aws-cdk-lib/aws-s3';",
    "import * as lambda from 'aws-cdk-lib/aws-lambda';",
    "import { Construct } from 'constructs';",
    '',
    'export class ShopStack extends Stack {',
    '  constructor(scope: Construct, id: string, props?: StackProps) {',
    '    super(scope, id, props);',
    "    const bucket = new s3.Bucket(this, 'Receipts', {",
    '      encryption: s3.BucketEncryption.S3_MANAGED,',
    '      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,',
    '      removalPolicy: RemovalPolicy.RETAIN,',
    '    });',
    "    const fn = new lambda.Function(this, 'MakeReceipt', {",
    '      runtime: lambda.Runtime.NODEJS_20_X,',
    "      handler: 'index.handler',",
    "      code: lambda.Code.fromAsset('lambda'),",
    '    });',
    '    bucket.grantWrite(fn);   // writes the IAM policy for you',
    '  }',
    '}',
    'const app = new App();',
    "new ShopStack(app, 'ShopStack-dev', { env: { region: 'ap-northeast-1' } });",
    "new ShopStack(app, 'ShopStack-prod', { env: { region: 'ap-northeast-1' } });",
    '// $ cdk bootstrap   (once per account and region)',
    '// $ cdk synth       -> cdk.out/ShopStack-dev.template.json',
    '// $ cdk diff        -> like terraform plan',
    '// $ cdk deploy ShopStack-dev'
  ].join('\n'), ts: 'new s3.Bucket(...)\nnew lambda.Function(...)\nbucket.grantWrite(fn)', tpl: 'ShopStack-dev.template.json',
    diff: '[+] AWS::S3::Bucket Receipts\n[+] AWS::Lambda::Function MakeReceipt', ok: 'CREATE_COMPLETE', rb: 'UPDATE_ROLLBACK_COMPLETE' } };
  var L3 = K.finder(C3.code.src);
  S.push(K.lesson({
    level: 'adv', id: 'aws-cdk', title: 'AWS CDK：TypeScript で書くインフラ', pillar: 'CDK', file: 'shop-stack.ts', lang: 'typescript',
    tag: '<b>AWS CDK</b> では、本物のプログラミング言語でクラスを書きます。<code>cdk synth</code> がそれを <b>CloudFormation テンプレート</b>に変換し、CloudFormation がデプロイします。',
    code: C3.code.src,
    ids: 'iak-k-ts iak-k-w0 iak-k-tpl iak-k-w1 iak-k-cf iak-k-lv iak-k-n iak-k-cmp iak-k-moral',
    html:
      K.svg(K.wire('iak-k-w0', 'M 220 110 L 246 110') + K.wire('iak-k-w1', 'M 480 110 L 516 110')) +
      box('iak-k-ts', 20, 40, 200, '<div class="hd">shop-stack.ts</div>' + K.code(C3.code.ts), 'blue') +
      box('iak-k-tpl', 250, 40, 230, '<div class="hd">CloudFormation</div>' + CFN.map(function (r, i) { return F('iak-k-r' + i, '', r); }).join(''), 'amber') +
      box('iak-k-cf', 520, 40, 260, '<div class="hd">ShopStack-*</div>' + F('iak-k-s0', 'dev', '…') + F('iak-k-s1', 'prod', '…'), 'green') +
      box('iak-k-lv', 20, 250, 500, '<div class="hd">コンストラクトのレベル</div>' + F('iak-k-l1', 'L1 · CfnBucket', 'CloudFormation と 1:1') +
        F('iak-k-l2', 'L2 · s3.Bucket', '安全な既定値、grant メソッド') + F('iak-k-l3', 'L3 · パターン', 'アーキテクチャ全体'), 'purple') +
      note('iak-k-n', 540, 250, 240, '', 'blue') +
      box('iak-k-cmp', 20, 250, 760, '<div class="hd">Terraform vs CDK</div>' + F('iak-k-m0', '言語', 'HCL · TypeScript, Python, Java, C#, Go') +
        F('iak-k-m1', 'クラウド', '任意のプロバイダー · AWS（CloudFormation）') + F('iak-k-m2', 'state', '自分で保管する state ファイル · CloudFormation が保持'), 'gray') +
      K.moral('iak-k-moral', 'CDK はテンプレートを書くコード。コードだけでなく差分をレビューする'),
    frames: [
      { line: L3('export class ShopStack', 'super('), say: 'CDK では <b>Stack</b> はクラスです。その中のすべてが 1 つの CloudFormation スタックになります。',
        on: 'iak-k-ts', flash: 'iak-k-ts' },
      { line: L3("new s3.Bucket", '});'), say: '<code>new s3.Bucket</code> は <b>L2 コンストラクト</b>です。数行で、暗号化、パブリックアクセス、削除時の扱いについて妥当な設定が入ります。',
        plus: 'iak-k-lv', cls: { 'iak-k-l2': 'iak-hot' } },
      { line: L3('new lambda.Function', 'grantWrite'), say: 'Lambda 関数を作り、<code>bucket.grantWrite(fn)</code> を呼びます。CDK が IAM ロールと<b>最小権限のポリシー</b>を書いてくれます。',
        cls: { 'iak-k-l2': 'iak-hot' }, flash: 'iak-k-ts' },
      { line: L3('cdk synth'), say: '<code>cdk synth</code> はプログラムを実行して <b>CloudFormation テンプレート</b>を書き出します。主なリソースは ' + CFN.length + ' 個で、自分では書いていないロールとポリシーも含まれます。',
        minus: 'iak-k-lv', plus: 'iak-k-w0 iak-k-tpl', cls: { 'iak-k-r1': 'iak-hot', 'iak-k-r2': 'iak-hot' }, flash: 'iak-k-tpl', wait: 4200 },
      { line: L3('cdk diff'), say: '<code>cdk diff</code> はそのテンプレートとデプロイ済みスタックを比べます。CDK 版の plan です。毎回のレビューで読みましょう。',
        plus: 'iak-k-n', text: { 'iak-k-n': K.code(C3.code.diff) }, cls: { 'iak-k-r1': '', 'iak-k-r2': '' } },
      { line: L3('cdk bootstrap', 'cdk deploy'), say: '<code>cdk deploy</code> はテンプレートを <b>CloudFormation</b> に渡します（<code>cdk bootstrap</code> はアカウントとリージョンごとに一度だけ準備をします）。',
        plus: 'iak-k-w1 iak-k-cf', minus: 'iak-k-n', text: { 'iak-k-s0v': C3.code.ok }, cls: { 'iak-k-s0': 'iak-ok' }, flash: 'iak-k-cf' },
      { line: L3("new ShopStack(app, 'ShopStack-dev'", "new ShopStack(app, 'ShopStack-prod'"), say: 'クラスなので、dev と prod は設定の違う ShopStack の<b>2 つのインスタンス</b>にすぎません。',
        text: { 'iak-k-s1v': C3.code.ok }, cls: { 'iak-k-s0': 'iak-ok', 'iak-k-s1': 'iak-ok' } },
      { line: L3('removalPolicy'), say: '更新が途中で失敗すると、CloudFormation は最後の正常な状態へ自動で<b>ロールバック</b>します。<code>RETAIN</code> により、スタックを削除してもバケットは残ります。',
        plus: 'iak-k-n', tone: { 'iak-k-n': 'amber' }, text: { 'iak-k-s0v': C3.code.rb, 'iak-k-n': '更新失敗 → 自動ロールバック' }, cls: { 'iak-k-s0': 'iak-hot', 'iak-k-s1': '' } },
      { line: L3('// lib/shop-stack.ts'), say: 'Terraform か CDK か？Terraform は 1 つの言語で多くのプロバイダーを扱えます。CDK は、ループやクラスやテストを自分の言語で書きたい AWS のチームに向いています。',
        minus: 'iak-k-n', plus: 'iak-k-cmp', text: { 'iak-k-s0v': C3.code.ok }, cls: { 'iak-k-s0': 'iak-ok', 'iak-k-s1': 'iak-ok' }, wait: 4200 },
      { line: L3('cdk diff'), say: 'ルールは Terraform と同じです。小さな変更、毎回のレビューで差分を確認、パイプラインからデプロイ。', plus: 'iak-k-moral', wait: 3400 }
    ]
  }));

  /* ======================= 4. Blast radius: layers and policy as code ======================= */
  var LAYERS = [['network', 80, 'rarely'], ['data', 120, 'careful'], ['platform', 300, 'weekly'], ['apps', 700, 'daily']];
  var SEC_PER_RES = 0.45;
  var MONO = LAYERS.reduce(function (t, l) { return t + l[1]; }, 0);
  var secs = function (n) { return Math.round(n * SEC_PER_RES); };
  if (MONO !== 1200 || secs(MONO) !== 540 || secs(700) !== 315) throw new Error('blast-radius: data drifted');
  var C4 = { code: { src: [
    '# before: one state, ' + MONO + ' resources, every plan reads everything',
    '# after: layers, each with its own state, role and owners',
    '#   network/    80 resources   (changes rarely)',
    '#   data/      120 resources   (databases: careful)',
    '#   platform/  300 resources   (clusters, IAM)',
    '#   apps/      700 resources   (changes daily)',
    '',
    '# apps reads values that network publishes as outputs',
    'data "terraform_remote_state" "network" {',
    '  backend = "s3"',
    '  config = {',
    '    bucket = "hoshi-tfstate-prod"',
    '    key    = "network/terraform.tfstate"',
    '    region = "ap-northeast-1"',
    '  }',
    '}',
    '# subnet_id = data.terraform_remote_state.network.outputs.app_subnet_id',
    '',
    '# policy as code: check the plan JSON before apply',
    '$ terraform show -json tfplan > plan.json',
    '$ conftest test plan.json',
    '#   deny: aws_db_instance deleted or replaced',
    '#   deny: security group opens 22 to 0.0.0.0/0'
  ].join('\n'), rs: 'data.terraform_remote_state.network', out: 'outputs.app_subnet_id',
    deny: 'FAIL - plan.json - main - aws_db_instance.orders would be replaced' } };
  var L4 = K.finder(C4.code.src);
  var mins = function (s) { var m = Math.floor(s / 60), r = s % 60; return (m ? m + ' 分' : '') + (m && r ? ' ' : '') + (r ? r + ' 秒' : ''); };
  var layerBox = function (k) {
    var l = LAYERS[k], y = 300 - k * 76;
    return box('iak-b-y' + k, 400, y, 380, '<div class="iak-lrow"><b>' + l[0] + '/</b><span>' + l[1] + ' リソース</span><span id="iak-b-y' + k + 't">plan ' + mins(secs(l[1])) + '</span></div>', k === 1 ? 'amber' : 'blue');
  };
  S.push(K.lesson({
    level: 'adv', id: 'blast-radius', title: '影響範囲：レイヤーとポリシー・アズ・コード', pillar: '規模', file: 'layers.tf', lang: 'hcl',
    tag: '巨大な 1 つの state は、あらゆる変更を遅く危険にします。state を持つ<b>レイヤー</b>に分け、危険な plan は<b>ポリシーチェック</b>で自動的に止めましょう。',
    code: C4.code.src,
    ids: 'iak-b-mono iak-b-q iak-b-y0 iak-b-y1 iak-b-y2 iak-b-y3 iak-b-w iak-b-pol iak-b-n iak-b-moral',
    html:
      K.svg(K.wire('iak-b-w', 'M 396 82 C 330 120, 330 300, 396 330')) +
      box('iak-b-mono', 20, 40, 340, '<div class="hd">1 つの state · 全部入り</div>' + F('iak-b-m0', 'リソース数', String(MONO)) +
        F('iak-b-m1', '毎回の plan', mins(secs(MONO))) + F('iak-b-m2', 'ロック', '全社が待つ'), 'red') +
      note('iak-b-q', 20, 200, 340, '', 'red') +
      layerBox(0) + layerBox(1) + layerBox(2) + layerBox(3) +
      box('iak-b-pol', 20, 200, 340, '<div class="hd">ポリシーゲート（conftest）</div>' + F('iak-b-p0', 'DB の削除 / 置き換え', 'deny') + F('iak-b-p1', 'どこからでも SSH 22', 'deny'), 'purple') +
      note('iak-b-n', 20, 330, 360, '', 'blue') +
      K.moral('iak-b-moral', '小さな state、明確なオーナー、すべての plan を機械がチェック'),
    frames: [
      { line: L4('# before'), say: 'ほしマートの Terraform は<b>1 つの state</b> に育ち、リソースは ' + MONO + ' 個です。毎回の plan で全部を更新するので、約 ' + mins(secs(MONO)) + ' かかります（例の数字です）。',
        on: 'iak-b-mono', flash: 'iak-b-mono' },
      { line: L4('# before'), say: 'さらに悪いことに、アプリの小さな変更とコアネットワークが同じ plan に入ります。どんなミスでも<b>影響範囲</b>は全体です。',
        plus: 'iak-b-q', text: { 'iak-b-q': 'アプリの調整とコアネットワークが 1 つの plan に。1 つのミスが両方に及びます。' }, cls: { 'iak-b-m2': 'iak-bad' } },
      { line: L4('# after', '#   network/'), say: '<b>変更の頻度</b>とオーナーで分けます。ネットワークレイヤーはめったに変わらず、自分の state を持ちます。',
        minus: 'iak-b-q', plus: 'iak-b-y0', cls: { 'iak-b-mono': 'iak-dim' }, flash: 'iak-b-y0' },
      { line: L4('#   data/', '#   apps/'), say: 'data、platform、apps もそれぞれの state を持ちます。毎日変わる apps レイヤーの plan は、約 ' + mins(secs(700)) + ' で済みます。以前は ' + mins(secs(MONO)) + '.',
        plus: 'iak-b-y1 iak-b-y2 iak-b-y3', cls: { 'iak-b-mono': 'iak-dim', 'iak-b-y3': 'iak-hot' }, wait: 4200 },
      { line: L4('data "terraform_remote_state"', '}'), say: 'レイヤー間でも値は共有します。ネットワークレイヤーが <b>output</b> を公開し、apps は remote state データソースで読み取ります（読み取り専用）。',
        minus: 'iak-b-mono', plus: 'iak-b-w', cls: { 'iak-b-mono': '', 'iak-b-w': 'iak-wblue', 'iak-b-y3': '' } },
      { line: L4('# subnet_id'), say: 'この契約は小さく保ちます。名前付きの output を少しだけ。apps はネットワークの内部構造を知ってはいけません。',
        plus: 'iak-b-n', text: { 'iak-b-n': 'apps が使うのは <code>' + C4.code.out + '</code> だけ' } },
      { line: L4('# policy as code', 'conftest test'), say: '次は<b>ポリシー・アズ・コード</b>です。plan を JSON に書き出し、apply の前にルールでチェックします。',
        plus: 'iak-b-pol', minus: 'iak-b-n', flash: 'iak-b-pol' },
      { line: L4('#   deny: aws_db_instance'), say: '注文データベースを置き換える plan は、疲れたレビュアーが承認を押しても<b>ゲートで失敗</b>します。',
        plus: 'iak-b-n', tone: { 'iak-b-n': 'red' }, text: { 'iak-b-n': K.code(C4.code.deny) }, cls: { 'iak-b-p0': 'iak-bad', 'iak-b-y1': 'iak-bad' }, wait: 4200 },
      { line: L4('#   deny: security group'), say: '同じゲートで開いた SSH も止めます。人は意図をレビューし、<b>絶対に</b>破ってはいけないルールは機械がチェックします。',
        minus: 'iak-b-n', cls: { 'iak-b-p1': 'iak-hot' } },
      { line: L4('# after'), say: '小さな state、明確なオーナー、自動のガードレール。', plus: 'iak-b-moral', wait: 3400 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'drift-import': {
      facts: [['ドリフト', '実際のリソースがコードや state と異なる状態'], ['plan -refresh-only', '外部での変更を表示し、クラウドは変えずに state をそれに合わせることもできる'], ['import block', '既存のリソースがあるアドレスに属すると宣言する（Terraform 1.5 以降）'], ['-generate-config-out', 'インポートしたリソースの設定の下書きを書き出す'], ['-detailed-exitcode', 'exit 0 は変更なし、1 はエラー、2 は変更あり']],
      pitfalls: ['理由を確かめずに apply でドリフトを「直す」こと。緊急対応の修正を元に戻してしまうかもしれません。', '生成された設定をそのまま受け入れること。既定値やハードコードされた値だらけになります。', '全員に広いコンソール書き込み権限があり、ドリフトが止まらないこと。'],
      uses: ['チケットを起票する夜間のドリフト検知。', '手作業で作られた古いリソースを Terraform に取り込む。', '緊急用のコンソールアクセスに、アラートとフォローアップの PR を組み合わせる。'],
      interview: [{ q: 'ドリフトにはどう対処しますか？', a: '定期的な plan で検知し、原因を調べ、コードを apply して元に戻すか、PR で変更をコードに取り込みます。予防のためにコンソールの書き込み権限を減らします。' }, { q: '既存のリソースをどう Terraform に取り込みますか？', a: 'import ブロックを書き（または terraform import を使い）、設定を生成するか書き、plan がインポートだけで変更なしであることを確認してから apply します。' }]
    },
    'refactor-lifecycle': {
      facts: [['moved block', 'アドレスの変更を記録し、削除と作成なしで state を追従させる（Terraform 1.1 以降）'], ['removed block', 'リソースを削除せずに管理から外す（Terraform 1.7 以降）'], ['prevent_destroy', 'リソースが削除される plan は失敗する'], ['create_before_destroy', '古いオブジェクトを消す前に置き換え先を作る'], ['ignore_changes', '指定した属性の差分を無視する']],
      pitfalls: ['moved ブロックなしでリソースやモジュール呼び出しの名前を変えること。', 'ignore_changes = all にして、本当のドリフトを隠すこと。', 'prevent_destroy だけに頼ること。ブロックをコードから消すと、その守りも消えます。'],
      uses: ['実際のリソースに触れずに、大きなファイルをモジュールに分ける。', 'データベース、state バケット、DNS ゾーンを守る。', 'ダウンタイムなしの証明書の入れ替え。'],
      interview: [{ q: 'Terraform のリソース名を安全に変えるには？', a: '名前を変え、古いアドレスから新しいアドレスへの moved ブロックを追加します。plan には移動だけが表示され、追加も削除もないはずです。' }, { q: '本番データベースを誤った置き換えから守るものは？', a: '何層もの守りです。lifecycle の prevent_destroy、プロバイダーの deletion_protection、置き換えを拒否するポリシーチェック、そしてすべての -/+ を読むレビュアーです。' }]
    },
    'aws-cdk': {
      facts: [['コンストラクト', 'CDK の部品。L1（素の CloudFormation）、L2（整えられたもの）、L3（パターン）'], ['cdk synth', 'cdk.out に CloudFormation テンプレートを生成する'], ['cdk diff', '合成したテンプレートとデプロイ済みスタックを比べる'], ['cdk bootstrap', 'アカウントとリージョンに CDK が必要とするリソースを作る'], ['CDK for Terraform', 'コードから Terraform を生成する関連プロジェクト。採用前に現在の状況を確認すること']],
      pitfalls: ['コンストラクト ID を変えること。論理 ID が変わり、リソースが置き換わることがあります。', '他の人が読めない凝りすぎた抽象化。', '「ただの TypeScript だから」と cdk diff を省くこと。'],
      uses: ['インフラにもテスト、ループ、型を使いたい AWS 中心のチーム。', '社内で再利用するコンストラクトライブラリ。', 'コードとインフラを一緒に置くサーバーレスアプリ。'],
      interview: [{ q: 'CDK はどうやってリソースをデプロイしますか？', a: 'プログラムを実行して CloudFormation テンプレートを合成し、CloudFormation がスタックを作成または更新します。失敗したらロールバックします。' }, { q: 'CDK と Terraform、どちらを選びますか？', a: 'マルチクラウドや SaaS のプロバイダー、豊富なモジュールが必要なら Terraform。AWS だけで汎用言語を使いたいチームなら CDK。どちらにも差分、レビュー、パイプラインが必要です。' }]
    },
    'blast-radius': {
      facts: [['影響範囲（ブラスト半径）', '1 つの変更でどれだけ壊れうるか'], ['レイヤー化した state', 'network、data、platform、apps で state を分ける'], ['terraform_remote_state', '別の state の output を読む（読み取り専用）'], ['ポリシー・アズ・コード', 'plan に対して自動でチェックするルール：OPA/Conftest、Sentinel、Checkov'], ['terraform show -json', 'ツール向けの機械可読な plan']],
      pitfalls: ['分けすぎて、簡単な変更にも正しい順序で 5 回の apply が必要になること。', 'すべての output を公開し、レイヤー同士を強く結合すること。', '厳しすぎて、チームが回避方法を覚えてしまうポリシー。'],
      uses: ['ネットワークと IAM はプラットフォームチーム、apps レイヤーはプロダクトチームが持つ。', 'CI で公開バケット、開いた SSH、データベースの置き換えを拒否する。', 'レイヤーや環境ごとにクラウドアカウントを分ける。'],
      interview: [{ q: '大きな Terraform の state をどう分けますか？', a: '変更の頻度とオーナーで分けます。network、data、platform、apps を環境ごとに。少数の output でつなぎ、リソースは moved ブロックや state コマンドで移します。' }, { q: 'ポリシー・アズ・コードは何に役立ちますか？', a: '絶対に破ってはいけないルールを、レビュアーの注意に頼らず、すべての plan で機械が一貫して、分かりやすいメッセージとともにチェックします。' }]
    }
  });
})();

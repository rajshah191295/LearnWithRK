/* Infrastructure as Code track: Intermediate lessons (level 'mid'). Uses the stage kit window.IAK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by text with K.finder.
 * Every frame paints its full end state (K.lesson), so a jump lands on the same picture as playback.
 * Every class and id starts with iak- (CSS: core.css, intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IAK, box = K.box, chip = K.chip, note = K.note, pl = K.pl, F = K.field;
  var S = [];

  /* ======================= 1. Remote state and locking ======================= */
  var V = { start: 41 };
  V.aoi = V.start + 1; V.ben = V.aoi + 1;
  if (V.aoi !== 42 || V.ben !== 43) throw new Error('remote-state: data drifted');
  var C1 = { code: { src: [
    'terraform {',
    '  backend "s3" {',
    '    bucket       = "hoshi-tfstate-prod"',
    '    key          = "network/terraform.tfstate"',
    '    region       = "ap-northeast-1"',
    '    encrypt      = true',
    '    use_lockfile = true   # lock file in S3 (Terraform 1.11+)',
    '  }',
    '}',
    '# state bucket: versioning on, public access blocked',
    '',
    '$ terraform init -migrate-state',
    '',
    '# Aoi: terraform apply   -> lock acquired',
    '# Ben: terraform apply',
    '#   Error acquiring the state lock',
    '#   Lock Info: Who: aoi@laptop  Operation: OperationTypeApply',
    '# Aoi done -> lock released; Ben plans again on fresh state',
    '',
    '# stuck lock after a crash (check nobody is running first!):',
    '$ terraform force-unlock <LOCK_ID>'
  ].join('\n'), err: 'Error acquiring the state lock', who: 'Who: aoi@laptop', bucket: 'hoshi-tfstate-prod',
    key: 'network/terraform.tfstate', fu: '$ terraform force-unlock <LOCK_ID>' } };
  var L1 = K.finder(C1.code.src);
  var lap = function (id, y, who, tone) {
    return box(id, 20, y, 230, '<div class="hd">' + who + '</div>' + F(id + 'a', 'ローカルの state', 'v1') + F(id + 'b', '実行', 'idle'), tone);
  };
  S.push(K.lesson({
    level: 'mid', id: 'remote-state', title: 'リモート state とロック', pillar: 'state', file: 'backend.tf', lang: 'hcl',
    tag: 'チームは共有の、暗号化され、バージョン管理されたバケットに 1 つの<b>リモート state</b> を置きます。<b>ロック</b>は 2 つの apply が同時に走るのを防ぎます。',
    code: C1.code.src,
    ids: 'iak-r-aoi iak-r-ben iak-r-bk iak-r-w0 iak-r-w1 iak-r-lock iak-r-err iak-r-n iak-r-moral',
    html:
      K.svg(K.wire('iak-r-w0', 'M 250 110 L 470 160') + K.wire('iak-r-w1', 'M 250 290 L 470 220')) +
      lap('iak-r-aoi', 40, 'あおい · ノート PC', 'purple') + lap('iak-r-ben', 230, 'ベン · ノート PC', 'purple') +
      box('iak-r-bk', 474, 110, 300, '<div class="iak-hd">s3://' + C1.code.bucket + '</div><div class="iak-sub">' + C1.code.key + '</div>' +
        F('iak-r-bk1', 'state のバージョン', 'v' + V.start) + F('iak-r-bk2', '暗号化', 'yes') + F('iak-r-bk3', 'バージョニング', 'on'), 'blue') +
      chip('iak-r-lock', 560, 62, '', 'amber') +
      note('iak-r-err', 270, 330, 500, '', 'red') +
      note('iak-r-n', 270, 20, 270, '', 'red') +
      K.moral('iak-r-moral', '共有の state は 1 つ、変更中はロック'),
    frames: [
      { line: L1('# Aoi'), say: 'あおいさんとベンさんは、それぞれ<b>自分のノート PC</b> に state を置いています。同じクラウドについて、ファイルごとに違う話をしています。',
        on: 'iak-r-aoi iak-r-ben iak-r-n', text: { 'iak-r-bena': 'v1（古い）', 'iak-r-n': 'state ファイルが 2 つ、真実も 2 つ' }, cls: { 'iak-r-aoia': 'iak-bad', 'iak-r-bena': 'iak-bad' } },
      { line: L1('backend "s3"', '}'), say: '<b>backend</b> ブロックが state を共有の 1 か所に移します。ここでは東京の S3 バケットで、コンポーネントごとにキーを分けます。',
        minus: 'iak-r-n', plus: 'iak-r-bk iak-r-w0 iak-r-w1', cls: { 'iak-r-aoia': '', 'iak-r-bena': '' },
        text: { 'iak-r-aoia': 'remote', 'iak-r-bena': 'remote' }, flash: 'iak-r-bk' },
      { line: L1('terraform init -migrate-state'), say: '<code>terraform init -migrate-state</code> がローカルの state をバケットにコピーします。これからは全員が同じファイルを読み書きします。',
        cls: { 'iak-r-w0': 'iak-wblue', 'iak-r-w1': 'iak-wblue' }, fx: function (a) { a.send('iak-r-aoi', 'iak-r-bk', 'state'); } },
      { line: L1('encrypt', 'versioning on'), say: 'state には秘密情報が入りうる大切なものなので、バケットは<b>暗号化</b>され、<b>バージョン管理</b>され、公開はブロックされています。',
        cls: { 'iak-r-bk2': 'iak-ok', 'iak-r-bk3': 'iak-ok' } },
      { line: L1('# Aoi: terraform apply'), say: 'あおいさんが apply を実行します。Terraform はまずこの state の<b>ロック</b>を取るので、他の誰も書き込めません。',
        plus: 'iak-r-lock', text: { 'iak-r-lock': 'ロック中 · aoi@laptop', 'iak-r-aoib': 'applying' }, cls: { 'iak-r-bk2': '', 'iak-r-bk3': '', 'iak-r-w0': 'iak-wok', 'iak-r-aoib': 'iak-hot' }, flash: 'iak-r-lock' },
      { line: L1('# Ben: terraform apply', 'Lock Info'), say: '同じ瞬間にベンさんも apply を実行します。<b>Error acquiring the state lock</b> が表示され、誰がロックを持っているかも分かります。ロックがなければ、2 つの実行が state を壊すかもしれません。',
        plus: 'iak-r-err', text: { 'iak-r-benb': 'blocked', 'iak-r-err': K.code(C1.code.err + '\n' + C1.code.who) },
        cls: { 'iak-r-w1': 'iak-wbad', 'iak-r-benb': 'iak-bad' }, flash: 'iak-r-err', wait: 4200 },
      { line: L1('# Aoi done'), say: 'あおいさんの作業が終わりました。state は <b>v' + V.aoi + '</b> になり、ロックが解放されます。',
        minus: 'iak-r-lock iak-r-err', text: { 'iak-r-bk1v': 'v' + V.aoi, 'iak-r-aoib': 'done', 'iak-r-benb': 'idle' },
        cls: { 'iak-r-w1': 'iak-wblue', 'iak-r-aoib': 'iak-ok', 'iak-r-benb': '' }, flash: 'iak-r-bk1' },
      { line: L1('Ben plans again'), say: 'ベンさんは<b>最新</b>の state で plan し直すので、その plan にはあおいさんの変更も含まれます。その後 apply して、state は <b>v' + V.ben + '</b>.',
        plus: 'iak-r-lock', text: { 'iak-r-lock': 'ロック中 · ben@laptop', 'iak-r-benb': 'applying', 'iak-r-aoib': 'idle', 'iak-r-bk1v': 'v' + V.ben },
        cls: { 'iak-r-aoib': '', 'iak-r-benb': 'iak-hot', 'iak-r-w0': 'iak-wblue', 'iak-r-w1': 'iak-wok' } },
      { line: L1('stuck lock', 'force-unlock'), say: '実行がクラッシュすると、ロックが残ることがあります。<code>force-unlock</code> で外せますが、誰も実行中でないと<b>確信</b>してからにしましょう。',
        minus: 'iak-r-lock', plus: 'iak-r-err', tone: { 'iak-r-err': 'amber' }, text: { 'iak-r-benb': 'done', 'iak-r-err': K.code(C1.code.fu) + 'まず確認：まだ実行中のものはないか？' },
        cls: { 'iak-r-benb': 'iak-ok', 'iak-r-w1': 'iak-wblue' } },
      { line: L1('backend "s3"'), say: 'バージョニングがあれば、ファイルが壊れたときに古い state へ戻すこともできます。', minus: 'iak-r-err', plus: 'iak-r-moral', wait: 3600 }
    ]
  }));

  /* ======================= 2. Variables, locals and outputs ======================= */
  var ENV = [['dev', 1, 't3.micro'], ['stg', 2, 't3.small'], ['prod', 4, 't3.medium']];
  var MAX = 6, BAD = 9;
  var TOTAL = ENV.reduce(function (t, e) { return t + e[1]; }, 0);
  if (TOTAL !== 7 || BAD <= MAX) throw new Error('variables-envs: data drifted');
  var C2 = { code: { src: [
    'variable "env" { type = string }',
    'variable "instance_type" { type = string }',
    'variable "instance_count" {',
    '  type    = number',
    '  default = 1',
    '  validation {',
    '    condition     = var.instance_count <= ' + MAX,
    '    error_message = "At most ' + MAX + ' web servers."',
    '  }',
    '}',
    '',
    'locals {',
    '  name = "hoshi-${var.env}"',
    '  tags = { Env = var.env, Owner = "platform" }',
    '}',
    '',
    'resource "aws_instance" "web" {',
    '  count         = var.instance_count',
    '  instance_type = var.instance_type',
    '  tags = merge(local.tags,',
    '    { Name = "${local.name}-web-${count.index}" })',
    '}',
    '',
    'output "web_ids" { value = aws_instance.web[*].id }',
    '',
    '# dev.tfvars:  env = "dev"  instance_count = 1  instance_type = "t3.micro"',
    '# stg.tfvars:  env = "stg"  instance_count = 2  instance_type = "t3.small"',
    '# prod.tfvars: env = "prod" instance_count = 4  instance_type = "t3.medium"',
    '$ terraform plan -var-file=prod.tfvars',
    '$ terraform plan -var-file=prod.tfvars -var instance_count=' + BAD
  ].join('\n'), err: 'Error: Invalid value for variable\n  At most ' + MAX + ' web servers.', name: 'hoshi-prod-web-0',
    out: 'web_ids = ["i-01..", "i-02..", "i-03..", "i-04.."]' } };
  var L2 = K.finder(C2.code.src);
  var envBox = function (k) {
    var e = ENV[k], sq = '';
    for (var i = 0; i < 4; i++) sq += '<span class="iak-vm' + (i < e[1] ? '' : ' iak-vm-off') + '" id="iak-v-e' + k + 's' + i + '"></span>';
    return box('iak-v-e' + k, 548, 44 + k * 104, 212, '<div class="hd">' + e[0] + '</div><div class="iak-vms">' + sq + '</div><div class="iak-sub">' + e[1] + ' × ' + e[2] + '</div>', 'green');
  };
  S.push(K.lesson({
    level: 'mid', id: 'variables-envs', title: '変数、locals、output', pillar: 'HCL', file: 'main.tf', lang: 'hcl',
    tag: '1 つのコードで多くの環境を：<b>variable</b> は入力、<b>locals</b> は繰り返す値に名前を付け、<b>output</b> は結果を渡します。',
    code: C2.code.src,
    ids: 'iak-v-code iak-v-f0 iak-v-f1 iak-v-f2 iak-v-e0 iak-v-e1 iak-v-e2 iak-v-w0 iak-v-w1 iak-v-w2 iak-v-loc iak-v-err iak-v-out iak-v-tot iak-v-moral',
    html:
      K.svg(K.wire('iak-v-w0', 'M 500 120 L 544 84') + K.wire('iak-v-w1', 'M 500 160 L 544 186') + K.wire('iak-v-w2', 'M 500 200 L 544 290')) +
      chip('iak-v-f0', 20, 60, 'dev.tfvars', 'gray') + chip('iak-v-f1', 20, 150, 'stg.tfvars', 'gray') + chip('iak-v-f2', 20, 240, 'prod.tfvars', 'gray') +
      box('iak-v-code', 200, 80, 300, '<div class="hd">main.tf · 1 つのコードベース</div>' + F('iak-v-c0', 'var.env', '?') + F('iak-v-c1', 'var.instance_count', '?') + F('iak-v-c2', 'var.instance_type', '?'), 'blue') +
      envBox(0) + envBox(1) + envBox(2) +
      note('iak-v-loc', 200, 254, 300, '', 'purple') +
      note('iak-v-err', 20, 330, 480, '', 'red') +
      note('iak-v-out', 20, 330, 480, '', 'blue') +
      chip('iak-v-tot', 548, 360, '合計： ' + TOTAL + ' 台', 'blue') +
      K.moral('iak-v-moral', '同じコードに違う入力：環境の違いは指定した部分だけ'),
    frames: [
      { line: L2('variable "env"', '}'), say: '<b>variable</b> はコードの入力です。それぞれに型があり、<code>instance_count</code> には既定値 1 もあります。',
        on: 'iak-v-code', flash: 'iak-v-code' },
      { line: L2('validation {', 'error_message'), say: '<b>validation</b> ルールは plan の前に不正な入力を拒否します。Web サーバーは最大 ' + MAX + ' 台までです。',
        plus: 'iak-v-loc', text: { 'iak-v-loc': 'ルール：instance_count ≤ ' + MAX }, flash: 'iak-v-loc' },
      { line: L2('# dev.tfvars'), say: '<b>.tfvars</b> ファイルは 1 つの環境の値を持ちます。dev.tfvars なら小さなサーバーが 1 台です。',
        minus: 'iak-v-loc', plus: 'iak-v-f0 iak-v-w0 iak-v-e0', tone: { 'iak-v-f0': 'green' },
        text: { 'iak-v-c0v': ENV[0][0], 'iak-v-c1v': String(ENV[0][1]), 'iak-v-c2v': ENV[0][2] }, flash: 'iak-v-e0' },
      { line: L2('# stg.tfvars'), say: '<b>同じコード</b>でも stg.tfvars なら、大きめのサーバーが 2 台になります。',
        plus: 'iak-v-f1 iak-v-w1 iak-v-e1', tone: { 'iak-v-f0': 'gray', 'iak-v-f1': 'green' },
        text: { 'iak-v-c0v': ENV[1][0], 'iak-v-c1v': String(ENV[1][1]), 'iak-v-c2v': ENV[1][2] }, flash: 'iak-v-e1' },
      { line: L2('# prod.tfvars', 'plan -var-file=prod.tfvars'), say: 'prod.tfvars なら 4 台です。環境の違いは変数で指定した部分<b>だけ</b>なので、合計は ' + TOTAL + ' 台です。',
        plus: 'iak-v-f2 iak-v-w2 iak-v-e2 iak-v-tot', tone: { 'iak-v-f1': 'gray', 'iak-v-f2': 'green' },
        text: { 'iak-v-c0v': ENV[2][0], 'iak-v-c1v': String(ENV[2][1]), 'iak-v-c2v': ENV[2][2] }, flash: 'iak-v-e2' },
      { line: L2('locals {', '}'), say: '<b>locals</b> は値に一度だけ名前を付けて再利用します。名前の接頭辞と、コストレポート用の共通タグです。',
        plus: 'iak-v-loc', text: { 'iak-v-loc': 'local.name = "hoshi-prod"<br>local.tags = { Env, Owner }' } },
      { line: L2('tags = merge', 'Name = '), say: '<code>count.index</code> が各コピーに番号を付けるので、prod の最初のサーバーのタグは <b>' + C2.code.name + '</b>.',
        text: { 'iak-v-loc': 'Name タグ → <b>' + C2.code.name + '</b>' }, cls: { 'iak-v-e2s0': 'iak-hot' } },
      { line: L2('-var instance_count=' + BAD), say: '誰かがコマンドラインで <code>instance_count=' + BAD + '</code> と入力しました。validation が分かりやすいメッセージで plan を止めます。',
        plus: 'iak-v-err', text: { 'iak-v-err': K.code(C2.code.err), 'iak-v-c1v': String(BAD) }, cls: { 'iak-v-e2s0': '', 'iak-v-c1': 'iak-bad' }, flash: 'iak-v-err' },
      { line: L2('output "web_ids"'), say: '<b>output</b> は apply の後に結果を表示し、サーバー ID のように他のコードやスクリプトから読めるようにします。',
        minus: 'iak-v-err', plus: 'iak-v-out', cls: { 'iak-v-c1': '' }, text: { 'iak-v-c1v': String(ENV[2][1]), 'iak-v-out': K.code(C2.code.out) } },
      { line: L2('variable "env"'), say: '秘密情報は Git にある .tfvars に入れないこと。シークレットストアから渡し、<code>sensitive</code> を付けましょう。',
        minus: 'iak-v-out', plus: 'iak-v-moral', wait: 3600 }
    ]
  }));

  /* ======================= 3. Modules ======================= */
  var MODRES = ['セキュリティグループ', '起動テンプレート', 'Auto Scaling グループ', 'ロードバランサー'];
  var CALLS = [['shop_api', 2], ['points_api', 1]];
  var PLAN_ADD = MODRES.length * CALLS.length;
  if (PLAN_ADD !== 8) throw new Error('modules: data drifted');
  var C3 = { code: { src: [
    '# modules/web-service/  variables.tf  main.tf  outputs.tf',
    '',
    'module "shop_api" {',
    '  source         = "git::https://git.example.com/platform/tf-modules.git//web-service?ref=v1.4.0"',
    '  name           = "shop-api"',
    '  instance_count = 2',
    '}',
    '',
    'module "points_api" {',
    '  source         = "git::https://git.example.com/platform/tf-modules.git//web-service?ref=v1.4.0"',
    '  name           = "points-api"',
    '  instance_count = 1',
    '}',
    '',
    'output "shop_api_url" { value = module.shop_api.url }',
    '',
    '# registry modules: version = "~> 5.0"   (>= 5.0, < 6.0)',
    '# v2.0.0 renames an input -> breaking: upgrade one caller at a time',
    '$ terraform init -upgrade',
    '$ terraform plan',
    '  Plan: ' + PLAN_ADD + ' to add, 0 to change, 0 to destroy.'
  ].join('\n'), sum: 'Plan: ' + PLAN_ADD + ' to add, 0 to change, 0 to destroy.', url: 'module.shop_api.url' } };
  var L3 = K.finder(C3.code.src);
  var call = function (k, y) {
    var c = CALLS[k];
    return box('iak-m-c' + k, 450, y, 330, '<div class="hd">module.' + c[0] + '</div>' +
      '<div class="iak-row">' + MODRES.map(function (r, i) { return '<span class="iak-mini" id="iak-m-c' + k + 'r' + i + '">' + r + '</span>'; }).join('') + '</div>' +
      '<div class="iak-sub" id="iak-m-c' + k + 's">instance_count = ' + c[1] + ' · ref v1.4.0</div>', 'green');
  };
  S.push(K.lesson({
    level: 'mid', id: 'modules', title: 'モジュール：再利用できる部品', pillar: '再利用', file: 'services.tf', lang: 'hcl',
    tag: '<b>モジュール</b>は、入力と出力を持つ Terraform のフォルダーです。コードをコピーする代わりに何度も呼び出し、<b>バージョンを固定</b>します。',
    code: C3.code.src,
    ids: 'iak-m-cp0 iak-m-cp1 iak-m-mod iak-m-c0 iak-m-c1 iak-m-w0 iak-m-w1 iak-m-n iak-m-ver iak-m-moral',
    html:
      K.svg(K.wire('iak-m-w0', 'M 300 120 L 446 90') + K.wire('iak-m-w1', 'M 300 160 L 446 250')) +
      box('iak-m-cp0', 20, 30, 200, '<div class="hd">shop-api/</div><div class="iak-sub">コピーしたフォルダー · 修正済み</div>', 'gray') +
      box('iak-m-cp1', 240, 30, 200, '<div class="hd">points-api/</div><div class="iak-sub">コピーしたフォルダー · 修正漏れ</div>', 'red') +
      box('iak-m-mod', 20, 60, 280, '<div class="hd">modules/web-service</div>' + F('iak-m-in', '入力', 'name, instance_count') +
        MODRES.map(function (r, i) { return F('iak-m-r' + i, 'リソース', r); }).join('') + F('iak-m-out', '出力', 'url'), 'purple') +
      call(0, 30) + call(1, 196) +
      note('iak-m-n', 20, 324, 420, '', 'blue') +
      chip('iak-m-ver', 450, 344, '', 'blue') +
      K.moral('iak-m-moral', '一度書き、何度も呼び、意図してアップグレードする'),
    frames: [
      { line: L3('# modules/web-service'), say: '2 つのチームが同じ web-service フォルダーを<b>コピー</b>しました。セキュリティ修正は一方のコピーにだけ入り、もう一方では忘れられました。',
        on: 'iak-m-cp0 iak-m-cp1', flash: 'iak-m-cp1' },
      { line: L3('# modules/web-service'), say: '<b>モジュール</b>は、そのコードを一度だけ書いたものです。<b>入力</b>（変数）、リソース、<b>出力</b>。関数のようなものと考えましょう。',
        on: 'iak-m-mod', flash: 'iak-m-mod' },
      { line: L3('module "shop_api"', '}'), say: '<b>module ブロック</b>は値を渡してそれを呼び出します。shop_api はモジュールの ' + MODRES.length + ' 個のリソースを、サーバー 2 台分のサイズで受け取ります。',
        plus: 'iak-m-c0 iak-m-w0', flash: 'iak-m-c0' },
      { line: L3('module "points_api"', 'instance_count = 1'), say: 'points_api は<b>同じモジュール</b>を違う入力で呼びます。モジュールの修正は、次のアップグレードで両方に届きます。',
        plus: 'iak-m-c1 iak-m-w1', flash: 'iak-m-c1' },
      { line: L3('$ terraform plan', 'Plan:'), say: '呼び出しごとに専用のコピーができます： ' + MODRES.length + ' リソース × ' + CALLS.length + ' 回の呼び出し = <b>' + PLAN_ADD + ' to add</b>。',
        plus: 'iak-m-n', text: { 'iak-m-n': K.code(C3.code.sum) } },
      { line: L3('output "shop_api_url"'), say: '呼び出し側は <code>' + C3.code.url + '</code> のように output を通して結果を読みます。モジュールの中身は非公開のままです。',
        text: { 'iak-m-n': 'output を読む：<code>' + C3.code.url + '</code>' }, cls: { 'iak-m-out': 'iak-hot' } },
      { line: L3('?ref=v1.4.0'), say: 'source はタグ <code>ref=v1.4.0</code> に<b>固定</b>されています。固定しないと、モジュールの変更が他の人の plan で本番に届くかもしれません。',
        plus: 'iak-m-ver', text: { 'iak-m-ver': '固定：v1.4.0' }, cls: { 'iak-m-out': '' }, flash: 'iak-m-ver' },
      { line: L3('# registry modules'), say: 'レジストリのモジュールでは、<code>version = "~> 5.0"</code> は 5.x の更新を許しますが、次のメジャーバージョンの 6.0 は許しません。',
        text: { 'iak-m-n': '<code>~> 5.0</code> は 5.0 以上 &lt; 6.0 という意味' } },
      { line: L3('# v2.0.0', 'init -upgrade'), say: 'v2.0.0 では入力の名前が変わります。<b>破壊的</b>な変更です。呼び出し元を 1 つ更新して plan を読み、それから次へ進みます。',
        tone: { 'iak-m-ver': 'amber' }, text: { 'iak-m-ver': 'まず points_api → v2.0.0', 'iak-m-c1s': 'instance_count = 1 · ref v2.0.0', 'iak-m-n': '呼び出し元を 1 つずつ更新し、毎回 plan を読む。' },
        cls: { 'iak-m-c1': 'iak-hot' } },
      { line: L3('module "shop_api"'), say: '入力が明確な小さく絞ったモジュールは、50 個のスイッチを持つ巨大なモジュールより再利用しやすいです。',
        minus: 'iak-m-n', plus: 'iak-m-moral', wait: 3600 }
    ]
  }));

  /* ======================= 4. IaC in a CI/CD pipeline ======================= */
  var STG = ['PR', 'fmt', 'validate', 'lint', 'plan', 'review', 'merge', 'apply'];
  if (STG.length !== 8) throw new Error('iac-pipeline: data drifted');
  var C4 = { code: { src: [
    '# .github/workflows/terraform.yml (simplified)',
    'on:',
    '  pull_request:',
    '  push:',
    '    branches: [main]',
    'permissions:',
    '  id-token: write        # OIDC: no stored AWS keys',
    '  contents: read',
    '  pull-requests: write   # post the plan as a comment',
    'jobs:',
    '  plan:',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - uses: actions/checkout@v4',
    '      - uses: aws-actions/configure-aws-credentials@v4',
    '        with:',
    '          role-to-assume: arn:aws:iam::111122223333:role/tf-plan',
    '          aws-region: ap-northeast-1',
    '      - run: terraform init -input=false',
    '      - run: terraform fmt -check',
    '      - run: terraform validate',
    '      - run: tflint',
    '      - run: terraform plan -input=false -out=tfplan',
    '  apply:',
    '    if: github.ref == \'refs/heads/main\'',
    '    needs: plan',
    '    environment: production   # a reviewer must approve',
    '    # assumes role/tf-apply, then: terraform apply tfplan'
  ].join('\n'), fmt: 'main.tf: not formatted (fmt -check exit 3)', plan: 'Plan: 1 to add, 0 to change, 0 to destroy.',
    rp: 'role/tf-plan', ra: 'role/tf-apply' } };
  var L4 = K.finder(C4.code.src);
  var SX = [20, 116, 212, 308, 404, 500, 596, 692];
  var stHtml = STG.map(function (s, i) { return chip('iak-c-s' + i, SX[i], 56, s, 'gray'); }).join('');
  var stIds = STG.map(function (s, i) { return 'iak-c-s' + i; }).join(' ');
  var green = function (n) { var o = {}; for (var i = 0; i < STG.length; i++) o['iak-c-s' + i] = i < n ? 'green' : 'gray'; return o; };
  S.push(K.lesson({
    level: 'mid', id: 'iac-pipeline', title: 'CI/CD パイプラインの中の IaC', pillar: 'ワークフロー', file: 'terraform.yml', lang: 'yaml',
    tag: '変更はパイプラインを通ります。<b>プルリクエストごとのチェックと plan</b>、人によるレビュー、そして<b>CI からの apply</b>。ノート PC からは決して行いません。',
    code: C4.code.src,
    ids: stIds + ' iak-c-pr iak-c-err iak-c-com iak-c-oidc iak-c-rp iak-c-ra iak-c-n iak-c-moral',
    html: stHtml +
      box('iak-c-pr', 20, 112, 300, '<div class="hd">PR #87 · logs バケットを追加</div><div class="iak-sub">メイ · 1 ファイル変更</div>', 'purple') +
      note('iak-c-err', 340, 112, 440, '', 'red') +
      box('iak-c-com', 340, 112, 440, '<div class="hd">github-actions がコメント</div>' + K.code(C4.code.plan) + '<div class="iak-sub" id="iak-c-coms">+ aws_s3_bucket.logs</div>', 'blue') +
      box('iak-c-oidc', 20, 222, 300, '<div class="hd">OIDC トークン</div><div class="iak-sub">短命、実行ごと · 保存された鍵なし</div>', 'amber') +
      box('iak-c-rp', 340, 232, 210, '<div class="iak-hd">' + C4.code.rp + '</div><div class="iak-sub">読み取り専用：PR の plan 用</div>', 'blue') +
      box('iak-c-ra', 570, 232, 210, '<div class="iak-hd">' + C4.code.ra + '</div><div class="iak-sub">変更可能：main のみ</div>', 'red') +
      note('iak-c-n', 20, 330, 760, '', 'blue') +
      K.moral('iak-c-moral', 'すべての変更を、パイプラインがチェックし、plan し、レビューを経て apply する'),
    frames: [
      { line: L4('on:', 'branches: [main]'), say: 'パイプラインは<b>プルリクエスト</b>のたびに走り、変更が<b>main</b> にマージされたときにもう一度走ります。',
        on: stIds + ' iak-c-pr', tone: green(1), flash: 'iak-c-pr' },
      { line: L4('run: terraform fmt -check'), say: '最初のチェックが失敗します。ファイルが整形されていません。安いチェックを先に走らせるので、問題は数秒で分かります。',
        plus: 'iak-c-err', tone: { 'iak-c-s1': 'red' }, text: { 'iak-c-err': K.code(C4.code.fmt) }, flash: 'iak-c-err' },
      { line: L4('run: terraform validate', 'run: tflint'), say: 'メイさんが <code>terraform fmt</code> を実行して push します。これで fmt、<b>validate</b>、<b>リンター</b>が通ります。',
        minus: 'iak-c-err', tone: green(4) },
      { line: L4('permissions:', 'aws-region'), say: 'AWS と話すため、ジョブは短命の<b>OIDC トークン</b>を受け取り、ロールを引き受けます。長期のアクセスキーはリポジトリに保存されません。',
        plus: 'iak-c-oidc iak-c-rp', flash: 'iak-c-oidc', wait: 4000 },
      { line: L4('run: terraform plan'), say: 'plan 用のロールは<b>読み取り専用</b>です。plan には十分ですが、悪意のある PR でも何も変更できません。',
        tone: green(5), cls: { 'iak-c-rp': 'iak-ok' } },
      { line: L4('pull-requests: write'), say: 'plan は PR に<b>コメント</b>として投稿されます。レビュアーはコードの差分だけでなく、クラウドの本当の差分を読めます。',
        plus: 'iak-c-com', cls: { 'iak-c-rp': '' }, flash: 'iak-c-com' },
      { line: L4('environment: production'), say: 'チームメイトがコードと plan をレビューして承認します。<b>production</b> 環境では apply の前にその承認が必須です。',
        tone: green(6), plus: 'iak-c-n', text: { 'iak-c-n': 'レビューのチェックリスト：<b>-/+</b> や <b>-</b> はある？件数は想定どおり？差分に秘密情報は？' } },
      { line: L4('apply:', 'terraform apply tfplan'), say: 'マージ後、CI は<b>apply 用のロール</b>を引き受け、保存した plan を apply します。ノート PC が本番の書き込み権限を持つことはありません。',
        tone: green(8), plus: 'iak-c-ra', text: { 'iak-c-n': 'apply は main からだけ、CI からだけ、レビューの後だけ。' }, cls: { 'iak-c-ra': 'iak-hot' } },
      { line: L4('# .github/workflows'), say: '同じ考え方は GitLab CI、Jenkins、HCP Terraform でも使えます。チェック、plan、レビュー、apply です。',
        minus: 'iak-c-n', plus: 'iak-c-moral', cls: { 'iak-c-ra': '' }, wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'remote-state': {
      facts: [['バックエンド', 'state の保存場所：ローカル、S3、Azure Storage、GCS、HCP Terraform など'], ['state のロック', 'state に書き込める操作は一度に 1 つだけ'], ['use_lockfile', 'バケット内のロックファイルでロックする S3 バックエンドのオプション（Terraform 1.11 以降）。以前は DynamoDB テーブルを使っていた'], ['terraform force-unlock', '残ったロックを ID で外す。実行がまだ続いていると危険'], ['terraform init -migrate-state', '既存の state を新しく設定したバックエンドにコピーする']],
      pitfalls: ['すべてを 1 つの巨大な state に入れること。plan は毎回遅く、ロックのたびにチーム全体が止まります。', '同僚の apply がまだ走っているのに force-unlock すること。', 'バージョニングのない state バケット。壊れた state を復元できません。'],
      uses: ['コンポーネントと環境ごとの state キー（network/prod、app/prod）。', 'プラットフォームチームが持つ、アカウントをまたぐ state バケット。', '監査のための state への読み取り専用アクセス。'],
      interview: [{ q: 'なぜチームにはロック付きのリモート state が必要なのですか？', a: '全員が同じ最新の state から作業し、2 つの apply が同時に書き込んで state を壊すことがないようにするためです。' }, { q: 'ロックが残ってしまったらどうしますか？', a: 'ロック情報（誰が、いつ、何の操作か）を確認し、その実行が本当に終わっていることを確かめてから、ID を指定して force-unlock し、plan をやり直します。' }]
    },
    'variables-envs': {
      facts: [['variable', '型、任意の既定値、validation、sensitive フラグを持つ入力'], ['.tfvars', '変数の値をまとめたファイル。環境ごとに 1 つが多い'], ['locals', 'モジュール内の名前付きの式'], ['output', 'apply の後に表示され、呼び出し側から読める値'], ['優先順位', 'コマンドラインの -var / -var-file の値は、tfvars ファイル、環境変数、既定値より優先される']],
      pitfalls: ['Git にコミットした .tfvars にパスワードを入れること。', '変数が多すぎて、環境ごとに設計が別物になること。', 'prod と dev の分離を workspace だけに頼り、1 つのバックエンドと 1 組の認証情報を共有すること。'],
      uses: ['dev/stg/prod でサイズと台数だけが違う。', '危険な値を早めにブロックする validation ルール。', '他のスタックやデプロイスクリプトに渡す output。'],
      interview: [{ q: 'Terraform で複数の環境をどう管理しますか？', a: 'モジュールは 1 組にし、環境ごとに小さなルート（または環境ごとの tfvars）を置いて、それぞれ専用のバックエンドキーと認証情報を持たせます。dev のミスが prod に触れられないようにします。' }, { q: 'sensitive = true は何をしますか？', a: 'plan と output で値を隠します。値は state には保存されたままなので、state の保護は引き続き必要です。' }]
    },
    'modules': {
      facts: [['ルートモジュール', 'terraform を実行するフォルダー'], ['子モジュール', 'module ブロックで呼び出されるモジュール'], ['source', 'モジュールの取得元：ローカルパス、Git、レジストリ'], ['version / ref', 'レジストリのバージョンや Git のタグを固定する'], ['~> 5.0', '5.x は許し、6.0 は止める']],
      pitfalls: ['知らないうちに変わる、固定されていないモジュールの取得元。', '何十個ものフラグを持つ「何でもやる」巨大モジュール。', 'プロバイダーの設定を隠してしまい、リージョンをまたいで再利用しにくいモジュール。'],
      uses: ['承認済みのネットワーク、データベース、サービスのモジュールを公開するプラットフォームチーム。', 'よくあるパターン（VPC、EKS）のための公開レジストリのモジュール。', '変更履歴付きの社内モジュールのバージョン。'],
      interview: [{ q: 'モジュールはいつ書くべきですか？', a: '同じリソースのまとまりが少しの違いで何度も出てくるとき、またはチームが安全で承認済みのパターンを求めるときです。ロジックのない単一のリソースには不要です。' }, { q: '破壊的なモジュールのバージョンをどう展開しますか？', a: '新しいメジャーバージョンとしてリリースし、呼び出し元を 1 つずつ更新して毎回 plan を読み、すべての呼び出し元が移るまで古いバージョンを残します。' }]
    },
    'iac-pipeline': {
      facts: [['fmt / validate', 'スタイルと構文のチェック。クラウドへのアクセスなし'], ['tflint', 'Terraform のリンター（プロバイダー固有のルール）'], ['Checkov / Trivy', 'IaC の危険な設定を見つけるスキャナー'], ['OIDC フェデレーション', 'CI が鍵を保存せずに短命のクラウド認証情報を得る'], ['環境の保護', 'ジョブがデプロイする前に必要な承認']],
      pitfalls: ['CI のシークレットとして保存された長期の管理者キー。', '「今回だけ」ノート PC から apply すること。', 'plan の出力を開かずに PR を承認すること。'],
      uses: ['PR で plan を走らせる GitHub Actions、GitLab CI、Jenkins。', 'プルリクエストから plan と apply を管理する HCP Terraform や Atlantis。', 'パイプラインのゲートとしてのポリシーチェック（OPA/Conftest、Sentinel）。'],
      interview: [{ q: '安全な Terraform のパイプラインを説明してください。', a: 'PR では fmt、validate、lint、セキュリティスキャン、読み取り専用ロールでの plan、plan の投稿。レビューとマージの後は、承認ゲートの先で、別の書き込み用ロールで保存した plan を apply します。' }, { q: 'なぜ plan と apply でロールを分けるのですか？', a: 'plan は信頼できないブランチでも走ります。読み取り専用ロールなら、悪い PR でもインフラを変えられません。書き込み用ロールを使えるのは、main にあるレビュー済みのコードだけです。' }]
    }
  });
})();

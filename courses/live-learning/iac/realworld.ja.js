/* Infrastructure as Code track: Real-world lessons (level 'pro'). Uses the stage kit window.IAK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by text with K.finder.
 * Every frame paints its full end state (K.lesson), so a jump lands on the same picture as playback.
 * Every class and id starts with iak- (CSS: core.css, realworld.css).
 * People, companies and figures are fictional examples. Laws, programmes and prices change: check official sources. */
(function () {
  'use strict';
  var K = window.IAK, box = K.box, chip = K.chip, note = K.note, F = K.field;
  var S = [];

  /* ======================= 1. DR drill: rebuild Tokyo in Osaka ======================= */
  var DR = [['network', 12], ['platform', 35], ['data restore', 95], ['apps', 20], ['DNS switch', 5]];
  var RTO = 240;
  var DR_TOTAL = DR.reduce(function (t, d) { return t + d[1]; }, 0);
  if (DR_TOTAL !== 167 || DR_TOTAL >= RTO) throw new Error('dr-osaka: data drifted');
  var C1 = { code: { src: [
    '# Hoshi Mart DR drill: Tokyo (ap-northeast-1) -> Osaka (ap-northeast-3)',
    '# target: back online within ' + RTO + ' min (RTO)',
    '',
    'variable "region" { default = "ap-northeast-1" }',
    'provider "aws" { region = var.region }',
    '',
    '# found in the drill:',
    '# 1) hard-coded AMI id only exists in Tokyo',
    'data "aws_ami" "web" {',
    '  most_recent = true',
    '  owners      = ["self"]',
    '  filter {',
    '    name   = "name"',
    '    values = ["hoshi-web-*"]',
    '  }',
    '}',
    '# 2) S3 bucket names are global: add the region to the name',
    '# 3) service quotas in Osaka were lower: request in advance',
    '# 4) IaC rebuilds infrastructure, not data: restore backups',
    '',
    '$ terraform apply -var region=ap-northeast-3 -var-file=dr.tfvars'
  ].join('\n') } };
  var L1 = K.finder(C1.code.src);
  var SCALE = 3, BX = [], bx = 20;
  DR.forEach(function (d) { BX.push(bx); bx += d[1] * SCALE; });
  if (bx - 20 !== 501) throw new Error('dr-osaka: scale drifted');
  var barHtml = DR.map(function (d, i) {
    var tone = i === 2 ? 'amber' : 'blue', w = d[1] * SCALE - 2;
    return LL.item('iak-o-t' + i, BX[i], 300, w >= 24 ? String(d[1]) : '', { w: w, cls: 'iak-tlbar ' + tone + ' hidden' });
  }).join('');
  var LEGEND = DR.map(function (d) { return d[0] + ' ' + d[1]; }).join(' · ');
  S.push(K.lesson({
    level: 'pro', id: 'dr-osaka', title: 'DR 訓練：東京を大阪に作り直す', pillar: '回復力', file: 'dr.tf', lang: 'hcl',
    tag: 'コードがしっかりしていれば、リージョンは<b>作り直せます</b>。訓練は、リージョン固有の ID、グローバルな名前、クォータ、データといった隠れた前提を、本物の障害より先に見つけます。',
    code: C1.code.src,
    ids: 'iak-o-tk iak-o-os iak-o-w iak-o-i0 iak-o-i1 iak-o-i2 iak-o-i3 iak-o-t0 iak-o-t1 iak-o-t2 iak-o-t3 iak-o-t4 iak-o-lg iak-o-sum iak-o-moral',
    html:
      K.svg(K.wire('iak-o-w', 'M 300 80 L 476 80')) +
      box('iak-o-tk', 20, 30, 280, '<div class="hd">東京 · ap-northeast-1</div><div class="iak-sub" id="iak-o-tks">プライマリ · 顧客にサービス中</div>', 'blue') +
      box('iak-o-os', 480, 30, 300, '<div class="hd">大阪 · ap-northeast-3</div><div class="iak-sub" id="iak-o-oss">空 · DR リージョン</div>', 'gray') +
      note('iak-o-i0', 20, 130, 370, '<b>1</b> AMI ID は東京にしかない → データソースで探す', 'red') +
      note('iak-o-i1', 410, 130, 370, '<b>2</b> バケット名はグローバル → 名前にリージョンを入れる', 'red') +
      note('iak-o-i2', 20, 196, 370, '<b>3</b> 大阪はクォータが低い → 事前に引き上げを申請', 'amber') +
      note('iak-o-i3', 410, 196, 370, '<b>4</b> Terraform が作り直すのはインフラでデータではない → バックアップから復元', 'amber') +
      barHtml +
      chip('iak-o-sum', 20, 340, '', 'green') +
      K.lab('iak-o-lg', 20, 272, LEGEND + ' （分）') +
      K.moral('iak-o-moral', '作り直しを練習しよう。訓練は障害より安い'),
    frames: [
      { line: L1('# Hoshi Mart DR', '# target'), say: 'ほしマートは<b>東京</b>で動いています。経営陣の質問：東京が止まったら、<b>大阪</b>から ' + RTO + ' 分以内にサービスを再開できるか？',
        on: 'iak-o-tk iak-o-os', flash: 'iak-o-os' },
      { line: L1('variable "region"', 'provider "aws"'), say: 'すべてがコードなので、リージョンはただの<b>変数</b>です。理屈の上では、リージョンを変えて 1 回 apply すればコピーができます。',
        plus: 'iak-o-w', cls: { 'iak-o-w': 'iak-wblue' } },
      { line: L1('# 1)', '}'), say: '最初の訓練の apply は失敗します。<b>AMI ID</b> がハードコードされていて、AMI ID はリージョンごとに違うからです。直し方は、名前でイメージを探すデータソースです。',
        plus: 'iak-o-i0', cls: { 'iak-o-w': 'iak-wbad' }, tone: { 'iak-o-os': 'red' }, text: { 'iak-o-oss': 'apply 失敗' }, flash: 'iak-o-i0', wait: 4200 },
      { line: L1('# 2)'), say: '次は S3 バケット名の衝突です。バケット名はすべてのリージョンで<b>グローバル</b>なので、名前にリージョンを入れる必要があります。',
        plus: 'iak-o-i1', flash: 'iak-o-i1' },
      { line: L1('# 3)'), say: '次は<b>クォータ</b>です。大阪のアカウントでは東京より少ないインスタンスしか許されていません。引き上げには時間がかかるので、必要になる前に申請しておきます。',
        plus: 'iak-o-i2', flash: 'iak-o-i2' },
      { line: L1('# 4)'), say: '最も大切なこと：Terraform が作り直すのは<b>インフラで、データではありません</b>。データベースはリージョン間のバックアップから戻し、そこが遅い部分です。',
        plus: 'iak-o-i3', flash: 'iak-o-i3', wait: 4200 },
      { line: L1('$ terraform apply -var region'), say: '4 つすべてに対処し、2 回目の訓練は成功しました。レイヤーごとの時間：ネットワーク、プラットフォーム、そして <b>' + DR[2][1] + '分</b>かかるデータの復元、アプリ、DNS です。',
        tone: { 'iak-o-i0': 'green', 'iak-o-i1': 'green', 'iak-o-i2': 'green', 'iak-o-i3': 'green', 'iak-o-os': 'amber' }, plus: 'iak-o-t0 iak-o-t1 iak-o-t2 iak-o-t3 iak-o-t4 iak-o-lg', text: { 'iak-o-oss': '作り直し中…' }, cls: { 'iak-o-w': 'iak-wblue', 'iak-o-t2': 'iak-hot' } },
      { line: L1('# target'), say: '合計 <b>' + DR_TOTAL + ' 分</b>で、目標の ' + RTO + '分以内です。データの復元はその ' + Math.round(DR[2][1] / DR_TOTAL * 100) + '% を占めるので、次に改善すべきはそこです。',
        plus: 'iak-o-sum', tone: { 'iak-o-os': 'green' }, text: { 'iak-o-oss': 'サービス中 · 訓練に合格', 'iak-o-sum': DR.map(function (d) { return d[1]; }).join(' + ') + ' = ' + DR_TOTAL + ' min ≤ ' + RTO + ' min' },
        cls: { 'iak-o-w': 'iak-wok', 'iak-o-t2': 'iak-hot' }, flash: 'iak-o-sum', wait: 4400 },
      { line: L1('# found in the drill'), say: '見つかったことをコードと手順書に書き込み、半年ごとに訓練をやり直します。', plus: 'iak-o-moral', cls: { 'iak-o-t2': '' }, wait: 3600 }
    ]
  }));

  /* ======================= 2. A client project in Japan ======================= */
  var CORE_ACC = ['management', 'log-archive', 'audit', 'network'];
  var SYSTEMS = ['pos', 'ec', 'member'], STAGES = ['stg', 'prod'];
  var ACCOUNTS = CORE_ACC.length + SYSTEMS.length * STAGES.length;
  if (ACCOUNTS !== 10) throw new Error('jp-client: data drifted');
  var C2 = { code: { src: [
    '# Kaede Retail (fictional): AWS landing zone, built by an SI partner',
    '# accounts: ' + CORE_ACC.join(', '),
    '#           + ' + SYSTEMS.join(', ') + ' x ' + STAGES.join(', ') + ' = ' + ACCOUNTS + ' accounts',
    '',
    'module "account_ec_prod" {',
    '  source = "./modules/account"',
    '  name   = "kaede-ec-prod"',
    '  ou     = "workloads/prod"',
    '  region = "ap-northeast-1"',
    '}',
    '',
    '# change request (henko shinsei): PR link + plan output attached',
    '# approval: team lead -> client IT dept -> apply in the window',
    '# freeze: year-end and New Year period, no prod changes',
    '',
    '# parameter sheet generated from code, not typed by hand',
    '$ terraform show -json > state.json',
    '$ python make_param_sheet.py state.json   # -> Excel for the client',
    '',
    '# handover: README, module docs, runbook, who owns which state'
  ].join('\n') } };
  var L2 = K.finder(C2.code.src);
  var acc = function (id, x, y, name, tone) { return chip(id, x, y, name, tone); };
  var accHtml = CORE_ACC.map(function (a, i) { return acc('iak-j-a' + i, 20 + i * 130, 30, a, 'purple'); }).join('') +
    SYSTEMS.map(function (s, i) {
      return STAGES.map(function (st, j) { return acc('iak-j-s' + i + j, 20 + (i * 2 + j) * 126, 78, s + '-' + st, j ? 'blue' : 'gray'); }).join('');
    }).join('');
  var accIds = CORE_ACC.map(function (a, i) { return 'iak-j-a' + i; }).concat([].concat.apply([], SYSTEMS.map(function (s, i) { return STAGES.map(function (st, j) { return 'iak-j-s' + i + j; }); }))).join(' ');
  var FLOW = ['PR + plan', 'リーダー', '顧客 IT', '適用枠'];
  var flowHtml = FLOW.map(function (f, i) { return chip('iak-j-f' + i, 20 + i * 150, 176, (i + 1) + '. ' + f, 'gray'); }).join('');
  var flowIds = FLOW.map(function (f, i) { return 'iak-j-f' + i; }).join(' ');
  var flowTone = function (n) { var o = {}; FLOW.forEach(function (f, i) { o['iak-j-f' + i] = i < n ? 'green' : 'gray'; }); return o; };
  S.push(K.lesson({
    level: 'pro', id: 'jp-client', title: '日本でのクライアントプロジェクト', pillar: 'クライアントワーク', file: 'landing-zone.tf', lang: 'hcl',
    tag: '日本の SI プロジェクトでは、IaC をクライアントの仕事の進め方に合わせる必要があります。<b>正式な承認</b>、<b>変更凍結</b>、<b>パラメータシート</b>、そしてきれいな<b>引き継ぎ</b>です。',
    code: C2.code.src,
    ids: accIds + ' ' + flowIds + ' iak-j-cnt iak-j-fz iak-j-ps iak-j-ho iak-j-moral',
    html: accHtml + flowHtml +
      chip('iak-j-cnt', 20, 126, ACCOUNTS + ' アカウント', 'blue') +
      box('iak-j-fz', 620, 124, 160, '<div class="hd">凍結</div><div class="iak-sub">年末年始：本番の変更なし</div>', 'red') +
      box('iak-j-ps', 20, 226, 370, '<div class="hd">パラメータシート</div>' + F('iak-j-p0', '元データ', 'terraform show -json') + F('iak-j-p1', '出力', 'Excel、設定 1 つにつき 1 行') + F('iak-j-p2', '手入力', 'しない'), 'amber') +
      box('iak-j-ho', 410, 226, 370, '<div class="hd">引き継ぎパック</div>' + F('iak-j-h0', 'コード + モジュールのドキュメント', 'Git') + F('iak-j-h1', '手順書（ランブック）', 'plan、apply、復元の方法') + F('iak-j-h2', 'オーナー', 'state ごとに 1 チーム'), 'green') +
      K.moral('iak-j-moral', 'IaC をクライアントのプロセスに合わせる：承認、凍結、ドキュメント'),
    frames: [
      { line: L2('# Kaede Retail', '# accounts'), say: '架空の小売企業かえでリテールは、AWS の基盤づくりを SI パートナーに依頼します。まずは共有アカウント：管理、ログアーカイブ、監査、ネットワークです。',
        on: CORE_ACC.map(function (a, i) { return 'iak-j-a' + i; }).join(' ') },
      { line: L2('#           +'), say: '次に、システムとステージごとに 1 アカウント：POS、EC、会員の各システムに stg と prod です。 ' + CORE_ACC.length + ' + ' + (SYSTEMS.length * STAGES.length) + ' = <b>' + ACCOUNTS + ' アカウント</b>です。',
        on: accIds + ' iak-j-cnt', flash: 'iak-j-cnt' },
      { line: L2('module "account_ec_prod"', '}'), say: 'どのアカウントも同じ<b>アカウントモジュール</b>の呼び出しで、ガードレール、ログ、予算が組み込まれています。新しいシステムは module ブロックを 1 つ足すだけです。',
        cls: { 'iak-j-s11': 'iak-hot' } },
      { line: L2('# change request'), say: '変更はクライアントの<b>変更申請</b>のプロセスに従います。PR のリンクと plan の出力を証跡として添付します。',
        plus: flowIds, tone: flowTone(1), cls: { 'iak-j-s11': '' } },
      { line: L2('# approval'), say: '承認は順に上がっていきます。チームリーダー、次にクライアントの IT 部門です。その後で初めて、合意した<b>時間枠</b>の中で apply が許されます。',
        tone: flowTone(4), flash: 'iak-j-f3', wait: 4200 },
      { line: L2('# freeze'), say: '小売のクライアントは、一番忙しい年末年始に本番を<b>凍結</b>することがよくあります。ロードマップはそれを避けて組み、パイプラインで守らせることもできます。',
        plus: 'iak-j-fz', flash: 'iak-j-fz' },
      { line: L2('# parameter sheet', 'make_param_sheet'), say: '日本のクライアントは<b>パラメータシート</b>、つまりすべての設定を表計算にまとめたものを求めることがよくあります。コードから生成すれば、古くなることはありません。',
        plus: 'iak-j-ps', cls: { 'iak-j-p2': 'iak-ok' }, flash: 'iak-j-ps', wait: 4200 },
      { line: L2('# handover'), say: '最後は<b>引き継ぎ</b>です。コード、モジュールのドキュメント、手順書、そして state ごとの明確なオーナー。クライアントのチームだけで運用できるようにします。',
        plus: 'iak-j-ho', flash: 'iak-j-ho' },
      { line: L2('# change request'), say: 'コードはどこでも同じですが、その周りのプロセスはその土地のものです。プロセスを尊重し、IaC でそれを軽くしましょう。', plus: 'iak-j-moral', wait: 3800 }
    ]
  }));

  /* ======================= 3. From ClickOps to IaC: a migration plan ======================= */
  var INV = [['network', 40, 'high'], ['IAM', 70, 'high'], ['databases', 30, 'high'], ['compute', 120, 'mid'], ['storage', 80, 'low']];
  var FOUND = INV.reduce(function (t, r) { return t + r[1]; }, 0);
  var PER_WEEK = 60, WEEKS = Math.ceil(FOUND / PER_WEEK);
  var cum = []; INV.reduce(function (t, r) { cum.push(t + r[1]); return t + r[1]; }, 0);
  if (FOUND !== 340 || WEEKS !== 6 || cum[2] !== 140) throw new Error('clickops-migration: data drifted');
  var pct = function (n) { return Math.round(n / FOUND * 100); };
  var C3 = { code: { src: [
    '# Sakura Logistics (fictional): ' + FOUND + ' resources made by hand',
    '# week 0: inventory with tags, the billing report and an API scan',
    '#   network 40 · IAM 70 · databases 30 · compute 120 · storage 80',
    '# order: highest risk first (network, IAM, databases)',
    '',
    'import {',
    '  for_each = var.legacy_subnets          # Terraform 1.7+',
    '  to = aws_subnet.legacy[each.key]',
    '  id = each.value',
    '}',
    '',
    '# goal per batch: plan shows only imports, 0 to change',
    '# pace: about ' + PER_WEEK + ' resources a week -> ' + WEEKS + ' weeks',
    '',
    '# after the last batch: lock the console',
    '#   people: read-only; changes only through the pipeline',
    '#   break-glass role for emergencies, with an alert'
  ].join('\n'), pl: 'Plan: 40 to import, 0 to add, 0 to change, 0 to destroy.' } };
  var L3 = K.finder(C3.code.src);
  var invRow = function (k) { var r = INV[k]; return F('iak-g-r' + k, r[0] + ' · ' + r[2] + ' risk', String(r[1])); };
  S.push(K.lesson({
    level: 'pro', id: 'clickops-migration', title: 'ClickOps から IaC へ：移行計画', pillar: '導入', file: 'migration.tf', lang: 'hcl',
    tag: '既存の環境は一晩では書き直せません。<b>棚卸し</b>をし、変更なしの plan を確かめながらリスク順に<b>インポート</b>し、最後に<b>コンソールをロック</b>します。',
    code: C3.code.src,
    ids: 'iak-g-inv iak-g-imp iak-g-cov iak-g-n iak-g-lock iak-g-moral',
    html:
      box('iak-g-inv', 20, 30, 360, '<div class="hd">棚卸し · ' + FOUND + ' リソース</div>' + INV.map(function (r, k) { return invRow(k); }).join(''), 'gray') +
      box('iak-g-imp', 400, 30, 380, '<div class="hd">import { for_each }</div>' + K.code(C3.code.pl), 'purple') +
      K.bar('iak-g-cov', 400, 150, 380, 'Terraform で管理：0%', 'green') +
      note('iak-g-n', 400, 210, 380, '', 'blue') +
      box('iak-g-lock', 20, 290, 760, '<div class="hd">最後のバッチの後</div>' + F('iak-g-l0', '人', 'コンソールは読み取り専用') +
        F('iak-g-l1', '変更', 'パイプライン経由だけ') + F('iak-g-l2', '緊急時', '緊急用ロール + アラート'), 'blue') +
      K.moral('iak-g-moral', '棚卸し、リスク順にインポート、そして抜け道をふさぐ'),
    frames: [
      { line: L3('# Sakura Logistics'), say: '架空の会社さくらロジスティクスは、すべてを手作業で作ってきました。新しいプラットフォームチームは、何も壊さずにすべてを Terraform に入れたいと考えています。',
        on: 'iak-g-inv', flash: 'iak-g-inv' },
      { line: L3('# week 0', '#   network'), say: '第 0 週は<b>棚卸し</b>です。タグ、請求レポート、API スキャンで、5 つのグループに ' + FOUND + ' 個のリソースが見つかりました。',
        cls: { 'iak-g-r0': 'iak-hot', 'iak-g-r1': 'iak-hot', 'iak-g-r2': 'iak-hot', 'iak-g-r3': 'iak-hot', 'iak-g-r4': 'iak-hot' } },
      { line: L3('# order'), say: '<b>リスク順</b>にインポートします。想定外のことが起きると一番痛いネットワーク、IAM、データベースが先です。',
        cls: { 'iak-g-r0': 'iak-bad', 'iak-g-r1': 'iak-bad', 'iak-g-r2': 'iak-bad' } },
      { line: L3('import {', '}'), say: '<code>for_each</code> を使った import ブロックは、似たリソースをまとめて、レビューされたコードとして取り込みます。',
        plus: 'iak-g-imp', flash: 'iak-g-imp' },
      { line: L3('# goal per batch'), say: 'どのバッチにもルールがあります。plan には<b>インポートだけ</b>が表示され、変更は 0 であること。変更が出るなら、コードがまだ実物と一致していません。',
        plus: 'iak-g-n', text: { 'iak-g-n': 'バッチのルール：<b>0 to change</b>。そうでなければ、クラウドではなくコードを直す。' } },
      { line: L3('# pace'), say: '高リスクのグループが完了： ' + cum[2] + ' / ' + FOUND + ' リソース、<b>' + pct(cum[2]) + '%</b> を管理中です。',
        plus: 'iak-g-cov', css: { 'iak-g-covi': ['--w', pct(cum[2]) + '%'] }, text: { 'iak-g-covl': 'Terraform で管理： ' + pct(cum[2]) + '%' },
        cls: { 'iak-g-r0': 'iak-ok', 'iak-g-r1': 'iak-ok', 'iak-g-r2': 'iak-ok' } },
      { line: L3('# pace'), say: '週に約 ' + PER_WEEK + ' 個のペースで、 ' + FOUND + ' 個のリソースには <b>' + WEEKS + ' 週間</b>かかります。続いてコンピュートとストレージを入れ、カバー率は 100% になります。',
        css: { 'iak-g-covi': ['--w', '100%'] }, text: { 'iak-g-covl': 'Terraform で管理：100% · ' + WEEKS + ' 週間' },
        cls: { 'iak-g-r0': 'iak-ok', 'iak-g-r1': 'iak-ok', 'iak-g-r2': 'iak-ok', 'iak-g-r3': 'iak-ok', 'iak-g-r4': 'iak-ok' } },
      { line: L3('# after the last batch', 'break-glass'), say: '最後に<b>抜け道をふさぎます</b>。コンソールのアクセスは読み取り専用になり、本当の緊急時には緊急用ロールがアラート付きで対応します。',
        minus: 'iak-g-n', plus: 'iak-g-lock', flash: 'iak-g-lock', wait: 4200 },
      { line: L3('# Sakura Logistics'), say: 'この最後の手順がなければ、翌日からまたドリフトが始まります。', plus: 'iak-g-moral', wait: 3400 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dr-osaka': {
      facts: [['RTO', '目標復旧時間：どれだけ早くサービスを戻す必要があるか'], ['RPO', '目標復旧時点：どれだけのデータ損失を許容できるか'], ['ap-northeast-3', 'AWS の大阪リージョン。ap-northeast-1 は東京'], ['リージョン固有の ID', 'AMI、KMS キー、スナップショットの ID はリージョンごとに異なる'], ['サービスクォータ', 'アカウントごと、リージョンごとの上限。引き上げは事前に申請する']],
      pitfalls: ['「全部コードにある」から DR は大丈夫だと思い込み、一度も訓練しないこと。', 'データはリージョンをまたいでレプリケーションかバックアップが必要なことを忘れること。', 'モジュールの中でリージョン名、ARN、ID をハードコードすること。'],
      uses: ['規制のあるシステムやトラフィックの多いシステムでの、年 1 回または半年ごとの DR 訓練。', 'パイロットライト構成：DR リージョンにネットワークとデータを用意し、コンピュートは必要なときに作る。', '訓練で、監査人や経営陣に復旧時間を証明する。'],
      interview: [{ q: 'IaC は災害復旧にどう役立ちますか？', a: '同じコードから別のリージョンに、速く同一のインフラを作り直せます。データにはレプリケーションかバックアップが必要で、計画は訓練で試す必要があります。' }, { q: '新しいリージョンで apply すると、よく壊れるのは何ですか？', a: 'ハードコードした AMI やキーの ID、S3 バケットのようなグローバルに一意な名前、低いサービスクォータ、そしてそのリージョンで提供されていないサービスやインスタンスタイプです。' }]
    },
    'jp-client': {
      facts: [['ランディングゾーン', 'ログ、セキュリティ、ネットワークを共有するマルチアカウントの基盤'], ['SIer', 'システムインテグレーター：クライアントのためにシステムを作る会社。日本ではとても一般的'], ['変更申請（change request）', '本番の変更の前に、証跡と承認をそろえて出す正式な申請'], ['パラメータシート（parameter sheet）', 'すべての設定値を一覧にした表。納品物になることが多い'], ['変更凍結', '本番の変更を行わない期間。例：小売の年末']],
      pitfalls: ['パラメータシートを手で書き、最初の変更で実物とずれてしまうこと。', '承認プロセスを障害物として扱い、その証跡を生むパイプラインを設計しないこと。', '手順書もオーナーもなしにコードだけを引き渡すこと。'],
      uses: ['変更申請に plan の出力と PR のリンクを添付する。', 'state やコードから設計書やパラメータシートを生成する。', '合意した凍結期間中は apply をブロックするパイプラインのルール。'],
      interview: [{ q: '承認プロセスが厳しいクライアントに Terraform をどう導入しますか？', a: 'プロセスは守りつつ、より良い証跡を渡します。変更申請ごとに PR とその plan をリンクし、apply は記録された承認の後、合意した時間枠の中でパイプラインからだけ実行します。' }, { q: 'なぜコードからドキュメントを生成するのですか？', a: '手書きのドキュメントは古くなります。生成したものは常にデプロイ済みの内容と一致し、変更のたびに手間なく更新できます。' }]
    },
    'clickops-migration': {
      facts: [['棚卸し', 'タグ、請求、API スキャンから作る、既存リソースの完全な一覧'], ['for_each を使った import ブロック', 'マップから多くのリソースをインポートする（Terraform 1.7 以降）'], ['変更ゼロの plan', 'インポートの後、コードが実物と一致していることの証明'], ['緊急用アクセス（break-glass）', '記録とアラートが付いた緊急時の書き込みアクセス'], ['サービスコントロールポリシー（SCP）', 'アカウントにできることを制限する AWS Organizations のポリシー']],
      pitfalls: ['すべてを一度に一気にインポートすること。', 'インポート中に「ついでに」リソースを変更すること。', 'コンソールの書き込みアクセスをいつまでも外さず、ドリフトが戻ってくること。'],
      uses: ['合併の後に古いアカウントを取り込む。', 'チームを ClickOps からプルリクエストによる変更に移す。', 'カバー率（管理数 / 総数）を毎週経営陣に示す。'],
      interview: [{ q: '既存のクラウド環境をどう Terraform に移しますか？', a: '棚卸しをし、リスク順のバッチでインポートし、各バッチで変更ゼロの plan を条件にし、カバー率を追い、最後にコンソールの書き込みを制限して緊急用の経路を残します。' }, { q: 'なぜインポート中は変更ゼロの plan にこだわるのですか？', a: 'インポートは実物を記録するもので、変えるものではありません。変更が提案されるのはコードが間違っているからで、apply すると本番を壊すかもしれません。' }]
    }
  });
})();

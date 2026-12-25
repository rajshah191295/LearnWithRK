/* Serverless on AWS track: Intermediate lessons (level 'mid'): the three ways events reach Lambda,
 * SQS batches with partial failures, and infrastructure as code with AWS SAM.
 * Stage is 800 x 450 px. Lessons are built with SVL.lesson (kit.js): every step paints its full end state.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.SVL, svg = LL.svg;
  var N = K.node, F = K.field, W = K.wire, I = LL.item;
  var S = [];

  /* ======================= 4. Three ways events reach Lambda ======================= */
  var ES = { asyncRetries: 2, maxAgeH: 6, batch: 10 };
  ES.asyncTries = 1 + ES.asyncRetries;
  if (ES.asyncTries !== 3) throw new Error('event-sources: data');
  var esLanes = 'svl-es-s1 svl-es-s2 svl-es-s3 svl-es-fn svl-es-w1 svl-es-w2 svl-es-w3 svl-es-w4 svl-es-w5 svl-es-w6';

  S.push(K.lesson({
    level: 'mid', id: 'event-sources', title: '同期、非同期、ポーリング', pillar: 'イベント', file: 'invoke.py',
    tag: '同じ関数を 3 通りの方法で呼べます：<b>同期</b>（呼び出し元が待つ）、<b>非同期</b>（Lambda がキューに入れてリトライ）、<b>ポーリング</b>（Lambda がキューやストリームをバッチで読む）。失敗の仕方はそれぞれ違います。',
    code: [
      '# How each source calls the same function',
      'MODE = {',
      '    "API Gateway": "sync",   # caller waits',
      '    "S3 upload": "async",    # queued by Lambda',
      '    "EventBridge": "async",',
      '    "SQS queue": "poll",     # batches',
      '    "DynamoDB Streams": "poll",',
      '}',
      'ASYNC_RETRIES = 2      # default: 2 more tries',
      'MAX_EVENT_AGE_H = 6    # default upper limit',
      'BATCH_SIZE = 10        # SQS: up to 10 per call',
      '',
      'def who_retries(mode):',
      '    if mode == "sync":',
      '        return "the caller"',
      '    if mode == "async":',
      '        return "Lambda, then a destination or DLQ"',
      '    return "the queue or stream (poller)"'
    ].join('\n'),
    html: svg(
      W('svl-es-w1', 'M 170 75 L 250 75') + W('svl-es-w2', 'M 420 75 L 560 160') +
      W('svl-es-w3', 'M 170 195 L 250 195') + W('svl-es-w4', 'M 420 195 L 560 195') +
      W('svl-es-w5', 'M 170 315 L 250 315') + W('svl-es-w6', 'M 420 315 L 560 230')) +
      N('svl-es-s1', 20, 46, 150, 'API Gateway', 'HTTP リクエスト', 'blue') +
      N('svl-es-s2', 20, 166, 150, 'S3 アップロード', 'receipt.pdf', 'amber') +
      N('svl-es-s3', 20, 286, 150, 'SQS キュー', '10 件のメッセージ', 'green') +
      N('svl-es-m1', 250, 46, 170, '呼び出し元が待つ', '–', 'blue') +
      N('svl-es-m2', 250, 166, 170, 'イベントキュー', '–', 'amber') +
      N('svl-es-m3', 250, 286, 170, 'ポーラー', '–', 'green') +
      N('svl-es-fn', 560, 160, 210, 'Lambda 関数', '待機中', 'purple') +
      N('svl-es-dlq', 560, 290, 210, '失敗時の送信先', '失敗したイベント用の SQS キュー', 'red') +
      K.label('svl-es-note', 560, 46, '', 220) +
      K.moral('svl-es-moral', '誰がリトライするかを知る：呼び出し元、Lambda、それともキュー'),
    init: { set: { 'svl-es-m1b': '–', 'svl-es-m2b': '–', 'svl-es-m3b': '–', 'svl-es-fnb': '待機中', 'svl-es-note': '' } },
    steps: [
      { line: ['MODE = {', '"SQS queue"'], show: esLanes,
        say: '3 つのソース、1 つの関数。違うのはイベントが<b>どう</b>届けられるかで、それによって何かが失敗したとき誰が待ち、誰がリトライするかが決まります。' },
      { line: '"API Gateway": "sync"', show: '+ svl-es-m1 svl-es-note', tone: { 'svl-es-m1': 'blue' },
        set: { 'svl-es-m1b': '応答まで接続を開いたまま', 'svl-es-fnb': '実行中（同期）', 'svl-es-note': '<b>同期</b>：結果はそのまま返ります。' },
        send: [['svl-es-s1', 'svl-es-m1', 'request'], ['svl-es-m1', 'svl-es-fn', 'event']],
        say: '<b>同期</b>：API Gateway は関数を呼び出し、結果が戻るまで接続を開いたままにします。' },
      { line: ['def who_retries', 'return "the caller"'], show: '+', tone: { 'svl-es-m1': 'red' },
        set: { 'svl-es-m1b': '<b>502</b> を受信：リトライは呼び出し元の仕事', 'svl-es-fnb': 'エラー', 'svl-es-note': 'Lambda は同期呼び出しをリトライ<b>しません</b>。' },
        send: [['svl-es-fn', 'svl-es-m1', 'error', 'bad']],
        say: '同期呼び出しが失敗すると、エラーは呼び出し元に返ります。Lambda はリトライしません。もう一度試すかどうかは<b>クライアント</b>が決めます。' },
      { line: '"S3 upload": "async"', show: '+ svl-es-m2', tone: { 'svl-es-m1': 'blue', 'svl-es-m2': 'amber' },
        set: { 'svl-es-m1b': '応答まで接続を開いたまま', 'svl-es-m2b': 'すぐに受け付け（202）、キューへ', 'svl-es-fnb': '実行中（非同期）', 'svl-es-note': '<b>非同期</b>：S3 はあなたのコードを待ちません。' },
        send: [['svl-es-s2', 'svl-es-m2', 'event'], ['svl-es-m2', 'svl-es-fn', 'event']],
        say: '<b>非同期</b>：S3 はイベントを Lambda に渡し、Lambda はそれを内部キューに保存してすぐに応答します。関数は少し後に実行されます。' },
      { line: ['ASYNC_RETRIES', 'return "Lambda, then'], show: '+ svl-es-dlq', tone: { 'svl-es-m2': 'red' },
        set: { 'svl-es-m2b': '1 回目 ✗ · 2 回目 ✗ · 3 回目 ✗', 'svl-es-fnb': '3 回失敗', 'svl-es-note': '1 回 + <b>リトライ 2 回</b>（デフォルト）、最大 6 時間まで。' },
        send: [['svl-es-m2', 'svl-es-dlq', 'failed', 'bad']],
        say: '失敗すると <b>Lambda がリトライ</b>します。デフォルトでは間隔を空けてさらに 2 回です。その後イベントは、設定していれば<b>失敗時の送信先</b>またはデッドレターキューへ送られます。' },
      { line: ['"SQS queue": "poll"', 'BATCH_SIZE'], show: '+ svl-es-m3', tone: { 'svl-es-m2': 'amber', 'svl-es-m3': 'green' },
        set: { 'svl-es-m2b': 'リトライ後、送信先へ送られた', 'svl-es-m3b': 'イベントソースマッピングが <b>10 件のバッチ</b>を取得', 'svl-es-fnb': '実行中：10 レコード', 'svl-es-note': '<b>ポーリング</b>：Lambda があなたの代わりにキューを読みます。' },
        send: [['svl-es-s3', 'svl-es-m3', '10 件'], ['svl-es-m3', 'svl-es-fn', 'batch']],
        say: '<b>ポーリング</b>：SQS、Kinesis、DynamoDB Streams では、<b>イベントソースマッピング</b>がレコードを読み、関数をバッチで呼び出します。' },
      { line: 'return "the queue or stream', show: '+', tone: { 'svl-es-m3': 'red' },
        set: { 'svl-es-m3b': 'バッチ失敗 → メッセージがキューに再表示される', 'svl-es-fnb': '1 レコードでエラー', 'svl-es-note': 'メッセージを保持してリトライするのは<b>キュー</b>です。' },
        say: '関数が失敗してもメッセージは削除されません。キューの中で<b>再び見えるように</b>なり、リトライされます。1 件の不正なメッセージがバッチ全体を繰り返させることもあります（次のレッスン）。' },
      { line: ['def who_retries', 'MAX_EVENT_AGE_H'], show: esLanes + ' svl-es-m1 svl-es-m2 svl-es-m3 svl-es-dlq svl-es-note',
        tone: { 'svl-es-m1': 'blue', 'svl-es-m2': 'amber', 'svl-es-m3': 'green' },
        set: { 'svl-es-m1b': 'リトライ：<b>呼び出し元</b>', 'svl-es-m2b': 'リトライ：<b>Lambda</b>（2 回）、その後送信先へ', 'svl-es-m3b': 'リトライ：期限切れか上限に達するまで<b>キュー</b>が', 'svl-es-fnb': '同じコード、3 通りの動き', 'svl-es-note': 'どのハンドラーも 2 回実行されて安全なように。' },
        say: '非同期とポーリングでは、どちらもイベントが<b>複数回</b>実行されることがあります。繰り返されても安全な、<b>冪等</b>なハンドラーを設計しましょう（上級レベル）。' },
      { line: 'def who_retries', show: esLanes + ' svl-es-m1 svl-es-m2 svl-es-m3 svl-es-moral',
        say: 'ソースをつなぐ前に、ひとつだけ質問しましょう：<b>誰がリトライし、失敗はどこに行き着くのか？</b>' }
    ]
  }));

  /* ======================= 5. SQS batches and partial failures ======================= */
  var SB = { n: 10, bad: 6, timeout: 30, maxRecv: 3 };
  SB.visibility = 6 * SB.timeout;
  SB.good = SB.n - 1;
  if (SB.visibility !== 180 || SB.good !== 9) throw new Error('sqs-batch: data');
  var sbMsgs = K.range(SB.n).map(function (i) { return 'svl-sb-m' + i; });
  var sbAt = function (x, y, gap) {
    var c = {};
    sbMsgs.forEach(function (id, i) { c[id + '|left'] = (x + i * gap) + 'px'; c[id + '|top'] = y + 'px'; });
    return c;
  };
  var sbTone = function (def, map) { var t = {}; sbMsgs.forEach(function (id, i) { t[id] = (map && map[i]) || def; }); return t; };
  var SB_Q = sbAt(34, 100, 32), SB_FN = sbAt(402, 100, 37);

  S.push(K.lesson({
    level: 'mid', id: 'sqs-batch', title: 'SQS のバッチと部分的な失敗', pillar: 'キュー', file: 'worker.py',
    tag: 'Lambda は SQS を<b>バッチ</b>で読みます。1 件が失敗して例外を投げると、<b>バッチ全体</b>が戻ってきます。失敗した ID だけを報告し、リトライ回数を制限し、毒メッセージは <b>DLQ</b> に退避します。',
    code: [
      'import json',
      '',
      'def charge(order):          # stand-in for real work',
      '    if order["card"] == "expired":',
      '        raise ValueError("card declined")',
      '',
      'def handler(event, context):',
      '    failures = []',
      '    for record in event["Records"]:',
      '        try:',
      '            charge(json.loads(record["body"]))',
      '        except Exception:',
      '            failures.append(',
      '                {"itemIdentifier": record["messageId"]})',
      '    return {"batchItemFailures": failures}',
      '',
      '# Settings (example)',
      'FUNCTION_TIMEOUT_S = 30',
      'VISIBILITY_TIMEOUT_S = 6 * FUNCTION_TIMEOUT_S  # 180',
      'MAX_RECEIVE_COUNT = 3     # then move to the DLQ'
    ].join('\n'),
    html:
      N('svl-sb-q', 20, 40, 350, 'orders-queue', '待機中のメッセージ', 'blue') +
      N('svl-sb-fn', 390, 40, 390, 'Lambda: charge-worker', '待機中', 'purple') +
      sbMsgs.map(function (id, i) { return I(id, 34 + i * 32, 100, 'm' + (i + 1), { cls: 'svl-msg blue hidden' }); }).join('') +
      N('svl-sb-dlq', 20, 250, 300, 'orders-dlq（デッドレターキュー）', '空', 'red') +
      N('svl-sb-set', 350, 250, 430, 'キューの設定', F('可視性タイムアウト', '180 s') + F('maxReceiveCount', '3') + F('m7 の受信回数', '0', 'svl-sb-rc'), 'gray') +
      K.label('svl-sb-note', 20, 160, '', 740) +
      K.moral('svl-sb-moral', '失敗だけを報告し、リトライを制限し、DLQ を監視する'),
    init: { set: { 'svl-sb-qb': '待機中のメッセージ', 'svl-sb-fnb': '待機中', 'svl-sb-dlqb': '空', 'svl-sb-rc': '0', 'svl-sb-note': '' }, css: SB_Q },
    steps: [
      { line: 'for record in event["Records"]', show: 'svl-sb-q ' + sbMsgs.join(' ') + ' svl-sb-note', css: SB_Q, tone: sbTone('blue'),
        set: { 'svl-sb-note': '10 件の注文が標準 SQS キューで待っています。' },
        say: '10 件の決済注文が <b>SQS キュー</b>で待っています。ポーラーはそれらを最大 10 レコードの 1 バッチとして関数に渡します。' },
      { line: ['for record in event["Records"]', 'VISIBILITY_TIMEOUT_S'], show: 'svl-sb-q svl-sb-fn svl-sb-set svl-sb-note ' + sbMsgs.join(' '), css: SB_FN, tone: sbTone('gray'),
        set: { 'svl-sb-qb': '処理中：180 秒間非表示', 'svl-sb-fnb': '10 レコードを受信', 'svl-sb-rc': '1', 'svl-sb-note': '受信したメッセージは可視性タイムアウトの間、<b>削除されずに非表示</b>になります。' },
        say: '受信しても削除はされません。関数が処理している間、10 件のメッセージは可視性タイムアウト（ここでは 180 秒）のあいだ<b>見えなく</b>なります。' },
      { line: ['charge(json.loads', 'raise ValueError'], show: '+', tone: sbTone('green', { 6: 'red' }),
        set: { 'svl-sb-fnb': '9 件請求 ✓ · m7 カード拒否 ✗', 'svl-sb-note': 'メッセージ m7 のカードは有効期限切れ。残りの 9 件は成功します。' },
        say: '9 件の請求は成功します。メッセージ <b>m7</b> は失敗します。顧客のカードの有効期限が切れていました。' },
      { line: 'def handler', show: '+', css: SB_Q, tone: sbTone('amber', { 6: 'red' }),
        set: { 'svl-sb-qb': '180 秒後に 10 件すべてが戻る', 'svl-sb-fnb': 'ハンドラーが例外 → バッチ失敗', 'svl-sb-note': '部分的な応答が<b>ない</b>と、1 件のエラーで<b>10 件すべて</b>が戻り、9 件の注文が再請求されます。' },
        say: 'ハンドラーが単に例外を投げると、Lambda は<b>バッチ全体</b>を失敗とみなします。10 件すべてが戻り、正常だった 9 件も<b>再処理</b>されます。二重請求です。' },
      { line: ['failures.append(', 'return {"batchItemFailures"'], show: 'svl-sb-q svl-sb-fn svl-sb-set svl-sb-note svl-sb-m6', css: SB_Q, tone: sbTone('green', { 6: 'red' }),
        set: { 'svl-sb-qb': 'm7 だけが戻る', 'svl-sb-fnb': '<code>batchItemFailures: [m7]</code> を返した', 'svl-sb-note': '<b>ReportBatchItemFailures</b> をオンにすると、正常な 9 件は削除されます。' },
        say: '<b>ReportBatchItemFailures</b> をオンにし、失敗した <code>messageId</code> だけを返します。Lambda は成功した 9 件を削除し、m7 だけがキューに戻ります。' },
      { line: 'VISIBILITY_TIMEOUT_S', show: '+', set: { 'svl-sb-rc': '2', 'svl-sb-qb': 'メッセージ m7 が 180 秒後に再び見える', 'svl-sb-note': '可視性 ≥ 関数タイムアウトの 6 倍。遅い実行が二重に配信されないように。' },
        css: SB_FN, tone: sbTone('green', { 6: 'amber' }),
        say: '180 秒後に m7 が再び見えるようになり、2 回目の受信が行われます。AWS は可視性タイムアウトを<b>関数タイムアウトの 6 倍</b>以上にするよう勧めています。遅い実行とポーラーのリトライが重ならないためです。' },
      { line: 'MAX_RECEIVE_COUNT', show: 'svl-sb-q svl-sb-fn svl-sb-set svl-sb-note svl-sb-dlq svl-sb-m6', tone: sbTone('green', { 6: 'red' }),
        css: { 'svl-sb-m6|left': '34px', 'svl-sb-m6|top': '304px' },
        set: { 'svl-sb-rc': '3', 'svl-sb-qb': 'キューは空', 'svl-sb-fnb': 'メッセージ m7 は 3 回目の受信でも失敗', 'svl-sb-dlqb': 'メッセージ 1 件：m7', 'svl-sb-note': '<b>3</b> 回受信されると、SQS は m7 を DLQ へ移します。' },
        say: 'メッセージ m7 はまた失敗します。<b>maxReceiveCount = 3</b> に達すると、SQS はそれを<b>デッドレターキュー</b>へ移すので、毒メッセージが永遠にループすることはありません。' },
      { line: 'MAX_RECEIVE_COUNT', show: '+', tone: { 'svl-sb-dlq': 'amber' },
        set: { 'svl-sb-dlqb': 'アラーム：深さ &gt; 0 → カードを修正 → <b>再ドライブ</b>', 'svl-sb-note': '誰も見ていない DLQ は、静かなデータ消失です。' },
        say: 'DLQ の深さに<b>アラーム</b>を設定します。誰かが原因（新しいカード）を直し、m7 をメインのキューへ<b>再ドライブ</b>して処理させます。' },
      { line: 'def handler', show: 'svl-sb-q svl-sb-fn svl-sb-dlq svl-sb-set svl-sb-moral', tone: { 'svl-sb-dlq': 'red' },
        set: { 'svl-sb-qb': '9 件完了、1 件退避', 'svl-sb-fnb': '部分的なバッチ応答：オン' },
        say: 'キューワーカーを安全にする 3 つの設定：<b>部分的なバッチ応答</b>、適切な<b>可視性タイムアウト</b>、そしてアラーム付きの <b>DLQ</b>。' }
    ]
  }));

  /* ======================= 6. Infrastructure as code with AWS SAM ======================= */
  var SAM_OUT = ['AWS::Lambda::Function', 'AWS::IAM::Role', 'AWS::ApiGatewayV2::Api', 'AWS::ApiGatewayV2::Stage', 'AWS::Lambda::Permission', 'AWS::DynamoDB::Table'];
  if (SAM_OUT.length !== 6) throw new Error('sam-template: data');
  var samOut = K.ids('svl-sm-o', SAM_OUT.length);

  S.push(K.lesson({
    level: 'mid', id: 'sam-template', title: 'AWS SAM で始める Infrastructure as Code', pillar: 'デプロイ', file: 'template.yaml', lang: 'yaml',
    tag: '<b>AWS SAM</b> テンプレートはアプリ全体を 1 つのファイルで記述します。短い <code>AWS::Serverless::Function</code> ブロックが、関数、その <b>IAM ロール</b>、API、そしてそれらをつなぐ権限に展開されます。',
    code: [
      'AWSTemplateFormatVersion: "2010-09-09"',
      'Transform: AWS::Serverless-2016-10-31',
      'Globals:',
      '  Function:',
      '    Runtime: python3.13',
      '    Timeout: 10',
      '    MemorySize: 512',
      '    Architectures: [arm64]',
      'Resources:',
      '  OrdersTable:',
      '    Type: AWS::Serverless::SimpleTable',
      '    Properties:',
      '      PrimaryKey: {Name: id, Type: String}',
      '  GetOrderFunction:',
      '    Type: AWS::Serverless::Function',
      '    Properties:',
      '      Handler: app.handler',
      '      CodeUri: src/',
      '      Environment:',
      '        Variables:',
      '          TABLE: !Ref OrdersTable',
      '      Policies:',
      '        - DynamoDBReadPolicy:',
      '            TableName: !Ref OrdersTable',
      '      Events:',
      '        GetOrder:',
      '          Type: HttpApi',
      '          Properties:',
      '            Path: /orders/{id}',
      '            Method: get'
    ].join('\n'),
    html: svg(W('svl-sm-w1', 'M 330 200 L 410 200')) +
      N('svl-sm-t', 20, 30, 310, 'template.yaml', 'Transform: SAM', 'blue') +
      N('svl-sm-g', 20, 96, 310, 'Globals', '–', 'gray') +
      N('svl-sm-tab', 20, 172, 310, 'OrdersTable', 'SimpleTable · キー <code>id</code>', 'green') +
      N('svl-sm-fn', 20, 248, 310, 'GetOrderFunction', '–', 'purple') +
      K.label('svl-sm-ol', 420, 30, 'CloudFormation が作成するもの：', 360) +
      SAM_OUT.map(function (r, i) { return K.chip('svl-sm-o' + i, 420, 56 + i * 44, '<b>' + r + '</b>', i === 5 ? 'green' : i === 1 ? 'amber' : i === 4 ? 'red' : i < 1 ? 'purple' : 'blue'); }).join('') +
      N('svl-sm-dp', 420, 56, 360, 'デプロイ', '–', 'blue') +
      K.label('svl-sm-note', 420, 330, '', 360) +
      K.moral('svl-sm-moral', 'アプリは一度だけ記述し、すべてのリソースをツールに同じ方法で作らせる'),
    init: { set: { 'svl-sm-gb': '–', 'svl-sm-fnb': '–', 'svl-sm-dpb': '–', 'svl-sm-note': '' } },
    steps: [
      { line: ['AWSTemplateFormatVersion', 'Transform:'], show: 'svl-sm-t svl-sm-note',
        set: { 'svl-sm-note': 'SAM は <b>CloudFormation</b> の拡張です。' },
        say: 'SAM テンプレートは、1 行が追加された CloudFormation テンプレートです：<code>Transform</code>。これにより短い <code>AWS::Serverless::*</code> 型が使え、デプロイ時に展開されます。' },
      { line: ['Globals:', 'Runtime: python3.13', 'Architectures: [arm64]'], show: '+ svl-sm-g',
        set: { 'svl-sm-gb': 'python3.13 · 10 s · 512 MB · arm64', 'svl-sm-note': 'すべての関数で共有する既定値。' },
        say: '<b>Globals</b> はすべての関数で共有する設定を持ちます：ランタイム、タイムアウト、メモリ、CPU アーキテクチャ（arm64 は安価な Graviton の選択肢）。' },
      { line: ['OrdersTable:', 'SimpleTable', 'PrimaryKey'], show: '+ svl-sm-tab svl-sm-ol svl-sm-o5',
        set: { 'svl-sm-note': 'キーを 1 行書けば、本物の DynamoDB テーブルが 1 つ。' },
        say: '<code>SimpleTable</code> は、キーが 1 つの DynamoDB テーブルの短縮形です。通常の <b>AWS::DynamoDB::Table</b> になります。' },
      { line: ['GetOrderFunction:', 'Handler: app.handler', 'CodeUri: src/', 'TABLE: !Ref OrdersTable'], show: '+ svl-sm-fn svl-sm-o0', send: [['svl-sm-fn', 'svl-sm-o0', 'code']],
        set: { 'svl-sm-fnb': 'コードは <code>src/</code> · 環境変数 <code>TABLE</code> = 実際のテーブル名', 'svl-sm-note': '<code>!Ref</code> が生成されたテーブル名を埋め込みます。' },
        say: '関数はコードのフォルダーとハンドラーを指定します。<code>!Ref OrdersTable</code> は実際のテーブル名を<b>環境変数</b>で渡すので、何もハードコードされません。' },
      { line: ['Policies:', 'DynamoDBReadPolicy', 'TableName: !Ref'], show: '+ svl-sm-o1',
        set: { 'svl-sm-fnb': '+ OrdersTable への読み取り専用アクセス', 'svl-sm-note': '<b>最小権限</b>：1 つのテーブルを読むだけ、ほかは何もできない。' },
        say: '<code>DynamoDBReadPolicy</code> のような<b>ポリシーテンプレート</b>は、この 1 つのテーブルだけを読める IAM ロールを追加します。IAM の JSON を書かずに最小権限を実現できます。' },
      { line: ['Events:', 'Type: HttpApi', 'Path: /orders/{id}'], show: '+ svl-sm-o2 svl-sm-o3 svl-sm-o4 svl-sm-w1',
        set: { 'svl-sm-fnb': '+ ルート GET /orders/{id}', 'svl-sm-note': 'これで API が関数を<b>呼び出せる</b>ようになりました。' },
        say: '<code>HttpApi</code> イベントは、ステージ付きの HTTP API、ルート、そして API Gateway が関数を呼び出すことを許可する <b>Lambda の権限</b>を作成します。' },
      { line: 'Resources:', show: 'svl-sm-t svl-sm-g svl-sm-tab svl-sm-fn svl-sm-w1 svl-sm-ol ' + samOut + ' svl-sm-note',
        set: { 'svl-sm-note': '約 30 行を入れて、本物のリソースが 6 つ出てくる。' },
        say: '約 30 行の SAM が <b>6 つ</b>の CloudFormation リソースになりました。手で書くと何倍もの行数になり、権限を忘れやすくなります。' },
      { line: 'Transform:', show: 'svl-sm-t svl-sm-g svl-sm-tab svl-sm-fn svl-sm-dp svl-sm-note',
        set: { 'svl-sm-dpb': '<code>sam build</code> → コードをパッケージ<br><code>sam deploy --guided</code> → 変更セット → スタック', 'svl-sm-note': '適用する前に変更セットを確認しましょう。' },
        say: '<code>sam build</code> がコードをパッケージし、<code>sam deploy</code> がそれをアップロードして CloudFormation の<b>変更セット</b>を作ります。何が変わるのかを、実行前に確認できます。' },
      { line: 'Resources:', show: 'svl-sm-t svl-sm-g svl-sm-tab svl-sm-fn svl-sm-w1 svl-sm-ol ' + samOut + ' svl-sm-moral',
        say: 'テンプレートはアプリの唯一の正しい情報源です。プルリクエストでレビューし、開発・ステージング・本番に<b>同じ方法で</b>デプロイします。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'event-sources': {
      facts: [['同期呼び出し', '呼び出し元が結果を待つ：API Gateway、関数 URL、SDK の RequestResponse 呼び出し'],
        ['非同期呼び出し', 'Lambda がイベントをキューに入れてすぐに返す：S3、SNS、EventBridge。デフォルトで 2 回リトライ'],
        ['イベントソースマッピング', 'SQS、Kinesis、DynamoDB Streams、Amazon MQ、Kafka 用に Lambda が管理するポーラー'],
        ['送信先（Destinations）', '非同期の結果の送り先：成功時・失敗時のターゲット（SQS、SNS、EventBridge、別の関数など）']],
      pitfalls: ['S3 トリガーの関数はちょうど 1 回実行されると思い込む。非同期イベントは複数回届くことがある。',
        '失敗時の送信先がなく、リトライがすべて失敗したイベントが失われる。',
        'Kinesis や DynamoDB のストリームの毒レコードが、期限切れまでそのシャードを止めてしまう。'],
      uses: ['アップロード後の画像・文書処理（非同期）。', 'キューからの一定ペースでの注文処理（ポーリング）。'],
      interview: [{ q: '非同期呼び出しが失敗すると何が起きますか？', a: 'Lambda がリトライし（デフォルトで 2 回、イベントの最大経過時間内）、設定されていれば失敗時の送信先か DLQ へ送ります。なければ破棄されます。' },
        { q: 'S3 と Lambda の間に SQS を置く理由は？', a: 'バッチサイズと同時実行数でペースを制御し、失敗したメッセージを DLQ に保持して、後で再ドライブできるようにするためです。' }]
    },
    'sqs-batch': {
      facts: [['可視性タイムアウト', '受信したメッセージが非表示でいる時間。それまでに削除されなければ再び現れる'],
        ['ReportBatchItemFailures', 'ハンドラーが失敗したメッセージ ID だけを返せるようにする、イベントソースマッピングの設定'],
        ['maxReceiveCount', '再ドライブポリシー：この回数受信されると、メッセージはデッドレターキューへ移る'],
        ['FIFO キュー', 'メッセージグループごとに順序を保ち、5 分以内の重複を除く。スループットは標準より低い']],
      pitfalls: ['1 件の不正なメッセージで例外を投げ、バッチ全体を再処理させる。',
        '可視性タイムアウトが関数のタイムアウトより短く、同じメッセージが同時に 2 回処理される。',
        '実際は途中でクラッシュしたのに、空の失敗リストを返す。'],
      uses: ['ジョブを失ってはならない決済・メール・Webhook のワーカー。', 'データベースの手前でトラフィックのスパイクをならす。'],
      interview: [{ q: 'バッチ内の正常なメッセージの再処理をどう避けますか？', a: 'ReportBatchItemFailures を有効にし、失敗した messageId だけを batchItemFailures で返します。処理自体も冪等にします。' },
        { q: 'DLQ は何のためにありますか？', a: 'maxReceiveCount を超えて失敗し続けるメッセージを退避させ、処理を止めないようにし、調査・修正・再ドライブできるようにします。' }]
    },
    'sam-template': {
      facts: [['AWS SAM', 'CloudFormation のオープンソース拡張と CLI（sam build、sam deploy、sam local、sam logs）'],
        ['Transform', 'AWS::Serverless-2016-10-31 の型を標準リソースに展開するよう CloudFormation に指示する'],
        ['ポリシーテンプレート', 'DynamoDBReadPolicy や SQSSendMessagePolicy など、既製の最小権限 IAM ポリシー'],
        ['変更セット', 'デプロイで何が追加・変更・削除されるかのプレビュー']],
      pitfalls: ['コンソールでリソースを手作業で変更し、スタックがテンプレートからずれる（ドリフト）。',
        '「とりあえず動かすため」に DynamoDB のフルアクセスなど広いポリシーを関数に与える。',
        '!Ref と環境変数を使わず、テーブル名やキュー名をハードコードする。'],
      uses: ['サービスごとに 1 テンプレート。CI/CD パイプラインで開発・ステージング・本番にデプロイ。', 'デプロイ前に sam local invoke でサンプルイベントを使ってハンドラーをテストする。'],
      interview: [{ q: 'SAM、CDK、Terraform のどれを選びますか？', a: 'どれもインフラをコードとして記述します。SAM は CloudFormation 上のサーバーレス向けの簡潔な YAML、CDK はプログラミング言語で CloudFormation を書くもの、Terraform は独自の状態を持つマルチクラウドのツールです。チームが保守できるものを選びましょう。' },
        { q: 'テーブル名に !Ref を使うのはなぜですか？', a: '名前はデプロイ時に作られ、スタックごとに異なります。!Ref ならコードとテンプレートが同期し、同じテンプレートを多くの環境にデプロイできます。' }]
    }
  });
})();

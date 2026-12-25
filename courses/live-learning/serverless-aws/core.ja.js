/* Serverless on AWS track: Foundations lessons (level 'core'): how a Lambda function runs and is billed,
 * API Gateway in front of Lambda, and DynamoDB keys.
 * Stage is 800 x 450 px. Lessons are built with SVL.lesson (kit.js): every step paints its full end state.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Prices are example list prices (US East, x86) used for teaching; check the official AWS pricing page.
 * People, companies and figures are fictional examples (Hoshi Books is not a real company). */
(function () {
  'use strict';
  var K = window.SVL, I = LL.item, svg = LL.svg;
  var N = K.node, F = K.field, W = K.wire;
  var S = [];

  /* ======================= 1. What happens when Lambda runs ======================= */
  var LR = { memGb: 0.5, ms: 120, calls: 1000000, gbSecPrice: 0.0000166667, reqPrice: 0.20, initMs: 310 };
  LR.gbs = LR.memGb * LR.ms / 1000 * LR.calls;
  LR.compute = LR.gbs * LR.gbSecPrice;
  LR.requests = LR.calls / 1e6 * LR.reqPrice;
  LR.total = LR.compute + LR.requests;
  if (Math.round(LR.gbs) !== 60000 || LR.compute.toFixed(2) !== '1.00' || LR.total.toFixed(2) !== '1.20') throw new Error('lambda-run: data');

  S.push(K.lesson({
    level: 'core', id: 'lambda-run', title: 'Lambda が動くとき何が起きるか', pillar: 'Lambda', file: 'handler.py',
    tag: 'Lambda は<b>イベント</b>が届いたときだけ関数を実行します。<b>実行環境</b>を一度用意し（コールドスタート）、温かい間は再利用し、<b>ミリ秒 × メモリ</b>で課金します。',
    code: [
      '# Hoshi Books · order lookup function (example)',
      'import json, os',
      '',
      'TABLE = os.environ.get("TABLE", "orders")  # init: once per environment',
      'COUNT = {"calls": 0}                        # lives as long as the environment',
      '',
      'def handler(event, context):               # runs for every request',
      '    COUNT["calls"] += 1',
      '    order_id = event["pathParameters"]["id"]',
      '    body = {"id": order_id, "table": TABLE,',
      '            "calls_here": COUNT["calls"]}',
      '    return {"statusCode": 200, "body": json.dumps(body)}',
      '',
      '# Billing, example list prices (x86, free tier ignored)',
      'MEM_GB, MS, CALLS = 0.5, 120, 1_000_000',
      'gb_s = MEM_GB * MS / 1000 * CALLS            # 60,000 GB-seconds',
      'cost = gb_s * 0.0000166667 + CALLS / 1e6 * 0.20',
      'print(round(gb_s), round(cost, 2))           # 60000 1.2'
    ].join('\n'),
    html: svg(
      W('svl-lr-w1', 'M 190 84 L 246 84') + W('svl-lr-w2', 'M 190 164 L 246 100') + W('svl-lr-w3', 'M 190 244 L 246 244') +
      W('svl-lr-w4', 'M 556 100 L 606 100')) +
      K.chip('svl-lr-e1', 20, 70, 'GET /orders/A-1027', 'blue') +
      K.chip('svl-lr-e2', 20, 150, 'GET /orders/A-1031', 'blue') +
      K.chip('svl-lr-e3', 20, 230, 'GET /orders/B-2210', 'blue') +
      K.region('svl-lr-rg', 226, 30, 350, 330, 'Lambda サービス') +
      N('svl-lr-env1', 246, 62, 310, '実行環境 1', '待機中', 'gray') +
      N('svl-lr-env2', 246, 210, 310, '実行環境 2', '待機中', 'gray') +
      N('svl-lr-res', 606, 70, 176, 'レスポンス', '–', 'green') +
      N('svl-lr-bill', 226, 40, 350, '月額料金（例）',
        F('メモリ', '0.5 GB') + F('平均処理時間', '120 ms') + F('リクエスト数', '1,000,000') +
        F('GB 秒', K.comma(LR.gbs)) + F('コンピュート', K.usd(LR.compute, 2)) + F('リクエスト（100 万件あたり $0.20）', K.usd(LR.requests, 2)) +
        F('合計', K.usd(LR.total, 2)), 'purple') +
      K.label('svl-lr-note', 600, 220, '', 180) +
      K.moral('svl-lr-moral', '準備はハンドラーの外で一度だけ。ローカルの状態が残ると信じない'),
    init: { set: { 'svl-lr-env1b': '待機中', 'svl-lr-env2b': '待機中', 'svl-lr-resb': '–', 'svl-lr-note': '' } },
    steps: [
      { line: 'def handler', show: 'svl-lr-e1 svl-lr-w1 svl-lr-rg', send: [['svl-lr-e1', 'svl-lr-rg', 'event']],
        say: 'Lambda 関数は待っているコードです。<b>イベント</b>が届くまでは何も動かず、課金もされません。ここでは注文 A-1027 への HTTP リクエストが届きます。' },
      { line: ['TABLE =', 'COUNT ='], show: '+ svl-lr-env1 svl-lr-note', tone: { 'svl-lr-env1': 'amber' },
        set: { 'svl-lr-env1b': '<b>コールドスタート</b>：コードを取得し、Python を起動し、トップレベルのコードを実行（例では 310 ms）', 'svl-lr-note': '準備済みの環境がないので、Lambda が<b>新しく作ります</b>。' },
        flash: 'svl-lr-env1', say: '準備済みの環境がないので、Lambda が作ります。これが<b>コールドスタート</b>です。<code>handler</code> の外のコードはここで<b>一度だけ</b>実行されるので、準備処理（設定、クライアント）はそこに置きます。' },
      { line: ['COUNT["calls"] += 1', 'return {"statusCode"'], show: '+ svl-lr-w4 svl-lr-res', tone: { 'svl-lr-env1': 'blue' },
        set: { 'svl-lr-env1b': 'ハンドラー実行済み · <code>calls_here = 1</code>', 'svl-lr-resb': '200 · <code>"calls_here": 1</code>', 'svl-lr-note': 'リクエストごとに実行されるのはハンドラーだけです。' },
        send: [['svl-lr-env1', 'svl-lr-res', '200']],
        say: '続いて<b>ハンドラー</b>がイベントを受け取って実行され、レスポンスを返します。リクエストが終わっても、環境はしばらく生き続けます。' },
      { line: 'COUNT["calls"] += 1', show: '+ svl-lr-e2 svl-lr-w2', tone: { 'svl-lr-env1': 'green' },
        set: { 'svl-lr-env1b': '<b>ウォーム</b>：初期化をスキップ · <code>calls_here = 2</code>', 'svl-lr-resb': '200 · <code>"calls_here": 2</code>', 'svl-lr-note': '同じ環境なので、<code>COUNT</code> の値が残っています。' },
        send: [['svl-lr-e2', 'svl-lr-env1', 'event'], ['svl-lr-env1', 'svl-lr-res', '200']], flash: 'svl-lr-env1',
        say: '次のリクエストは<b>ウォーム</b>な環境を再利用します。初期化がないので速くなります。グローバル変数 <code>COUNT</code> は前回の 1 を保持しているので、2 になります。' },
      { line: 'def handler', show: '+ svl-lr-e3 svl-lr-w3 svl-lr-env2', tone: { 'svl-lr-env1': 'blue', 'svl-lr-env2': 'amber' },
        set: { 'svl-lr-env1b': 'A-1031 を処理中', 'svl-lr-env2b': '<b>コールドスタート</b> · <code>calls_here = 1</code>', 'svl-lr-note': '同時に 2 リクエスト来ると<b>環境が 2 つ</b>必要です。' },
        send: [['svl-lr-e3', 'svl-lr-env2', 'event']],
        say: '1 つの環境は<b>一度に 1 リクエスト</b>を処理します。環境 1 が処理中に B-2210 が届くと、Lambda は 2 つ目を起動します。この処理中の環境の数を<b>同時実行数</b>と呼びます。' },
      { line: 'COUNT = {"calls": 0}', show: '+', tone: { 'svl-lr-env1': 'gray', 'svl-lr-env2': 'gray' },
        set: { 'svl-lr-env1b': 'アイドル中… いつ停止されてもおかしくない', 'svl-lr-env2b': 'アイドル中… いつ停止されてもおかしくない', 'svl-lr-resb': '–', 'svl-lr-note': '環境が 2 つ、<code>COUNT</code> の値も 2 通り。' },
        say: 'つまり <code>calls_here</code> は<b>どの</b>環境に当たったかで変わり、アイドル状態の環境は予告なく削除されます。本当の状態はメモリではなくデータベースに置きましょう。' },
      { line: ['MEM_GB, MS', 'gb_s ='], show: 'svl-lr-bill', flash: 'svl-lr-bill',
        say: '課金はリクエスト数に加えて<b>処理時間 × メモリ</b>で、GB 秒で測ります：0.5 GB × 0.12 秒 × 1,000,000 回 = <b>60,000 GB 秒</b>。' },
      { line: ['cost =', 'print(round(gb_s)'], show: 'svl-lr-bill', flash: 'svl-lr-bill',
        say: '例の定価では、コンピュート ' + K.usd(LR.compute, 2) + ' 、100 万リクエスト分 ' + K.usd(LR.requests, 2) + ' で、月額 <b>' + K.usd(LR.total, 2) + ' </b>です。アイドル時間は課金されません。' },
      { line: 'def handler', show: 'svl-lr-e1 svl-lr-e2 svl-lr-e3 svl-lr-rg svl-lr-env1 svl-lr-env2 svl-lr-moral',
        set: { 'svl-lr-env1b': '初期化は一度、その後ハンドラーを何度も実行', 'svl-lr-env2b': '初期化は一度、その後ハンドラーを何度も実行' },
        say: '形を覚えましょう：<b>初期化は一度、処理は何度も</b>。環境を増やしてスケールし、コードが動いている間だけ支払います。' }
    ]
  }));

  /* ======================= 2. API Gateway in front of Lambda ======================= */
  var AG = { burst: 100, arrive: 130 };
  AG.throttled = AG.arrive - AG.burst;
  if (AG.throttled !== 30) throw new Error('api-gateway: data');

  S.push(K.lesson({
    level: 'core', id: 'api-gateway', title: 'Lambda の前に置く API Gateway', pillar: 'API', file: 'orders_api.py',
    tag: 'API Gateway は HTTP リクエストを<b>イベント</b>に変換し、まず呼び出し元とレートを確認し、関数が返す <b>statusCode / headers / body</b> を HTTP レスポンスに戻します。',
    code: [
      'import json',
      '',
      '# What an HTTP API (payload 2.0) hands to Lambda, trimmed',
      'event = {',
      '    "routeKey": "POST /orders",',
      '    "rawPath": "/orders",',
      '    "headers": {"content-type": "application/json"},',
      '    "requestContext": {"authorizer": {"jwt": {"claims": {"sub": "u-381"}}}},',
      '    "body": "{\\"book\\": \\"B-77\\", \\"qty\\": 2}",   # a string, not a dict',
      '}',
      '',
      'def handler(event, context):',
      '    data = json.loads(event["body"])',
      '    if data.get("qty", 0) < 1:',
      '        return {"statusCode": 400, "body": json.dumps({"error": "qty"})}',
      '    user = event["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]',
      '    return {"statusCode": 201,',
      '            "headers": {"content-type": "application/json"},',
      '            "body": json.dumps({"user": user, "qty": data["qty"]})}'
    ].join('\n'),
    html: svg(W('svl-ag-w1', 'M 150 110 L 228 110') + W('svl-ag-w2', 'M 498 110 L 576 110')) +
      N('svl-ag-cl', 20, 70, 130, 'クライアント', 'モバイルアプリ', 'gray') +
      N('svl-ag-gw', 228, 40, 270, 'API Gateway',
        F('POST /orders', 'order-fn') + F('GET /orders/{id}', 'lookup-fn') +
        '<div class="svl-b" id="svl-ag-gws">Routes</div>', 'blue') +
      N('svl-ag-fn', 576, 70, 204, 'Lambda: order-fn', '待機中', 'purple') +
      N('svl-ag-ev', 228, 196, 270, 'イベント（payload 2.0）',
        '<span class="svl-m">routeKey: "POST /orders"<br>claims.sub: "u-381"<br>body: "{\\"qty\\": 2}"</span>', 'amber') +
      N('svl-ag-out', 576, 196, 204, 'HTTP レスポンス', '–', 'green') +
      K.bar('svl-ag-b1', 40, 300, 720, '130 リクエストのバースト', 'blue') +
      K.bar('svl-ag-b2', 40, 330, 720, 'バケットから処理（100）', 'green') +
      K.bar('svl-ag-b3', 40, 360, 720, '拒否：429 Too Many Requests', 'red') +
      K.label('svl-ag-note', 20, 196, '', 190) +
      K.moral('svl-ag-moral', 'ゲートウェイが入口を守り、関数は statusCode、headers、body を返す'),
    init: { set: { 'svl-ag-gws': 'ルート', 'svl-ag-fnb': '待機中', 'svl-ag-outb': '–', 'svl-ag-note': '' } },
    steps: [
      { line: 'routeKey', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2',
        say: 'アプリは Lambda を直接呼びません。<b>API Gateway</b> の URL を呼び、ゲートウェイの<b>ルートテーブル</b>がメソッドとパスごとにどの関数が処理するかを決めます。' },
      { line: 'authorizer', show: '+ svl-ag-out svl-ag-note', tone: { 'svl-ag-out': 'red', 'svl-ag-gw': 'red' },
        set: { 'svl-ag-gws': 'JWT オーソライザー：<b>トークンなし</b>', 'svl-ag-outb': '<b>401</b> Unauthorized', 'svl-ag-note': '関数は実行されていません。コストもリスクもゼロです。' },
        send: [['svl-ag-cl', 'svl-ag-gw', 'POST', 'bad']],
        say: 'ログイントークンのないリクエストは、ゲートウェイの <b>JWT オーソライザー</b>で <b>401</b> として止められます。関数は呼び出されません。' },
      { line: ['"routeKey"', '"requestContext"', '"body"'], show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-note', tone: { 'svl-ag-out': 'green', 'svl-ag-gw': 'blue' },
        set: { 'svl-ag-gws': 'トークン OK · ルート <b>POST /orders</b>', 'svl-ag-outb': '–', 'svl-ag-note': 'ゲートウェイはリクエストを JSON にまとめます。' },
        send: [['svl-ag-cl', 'svl-ag-gw', 'POST', 'ok']],
        say: '有効なトークンがあればルートが一致します。ゲートウェイは<b>イベント</b>を作ります：ルート、ヘッダー、トークンのクレーム（誰が呼んだか）、そしてボディです。' },
      { line: 'json.loads', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-note',
        set: { 'svl-ag-gws': 'トークン OK · ルート <b>POST /orders</b>', 'svl-ag-fnb': '<code>json.loads(body)</code>', 'svl-ag-note': 'ボディは<b>テキスト</b>です。まずパースしましょう。' },
        send: [['svl-ag-ev', 'svl-ag-fn', 'event']],
        say: 'よくある最初のバグ：<code>body</code> は dict ではなく<b>文字列</b>で届きます。ハンドラーは <code>json.loads</code> でパースする必要があります。' },
      { line: ['if data.get', 'statusCode": 400'], show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-out svl-ag-note',
        tone: { 'svl-ag-out': 'amber' },
        set: { 'svl-ag-fnb': 'qty = 0 → 拒否', 'svl-ag-outb': '<b>400</b> · <code>{"error": "qty"}</code>', 'svl-ag-note': '入力チェックは関数の中でも行いましょう。' },
        send: [['svl-ag-fn', 'svl-ag-out', '400', 'bad']],
        say: '別のアプリが <code>qty: 0</code> を送ってきました。関数はそれを確認して <b>400</b> を返します。ゲートウェイはそのステータスをそのまま呼び出し元へ返します。' },
      { line: ['statusCode": 201', '"headers"', 'json.dumps({"user"'], show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-out svl-ag-note',
        tone: { 'svl-ag-out': 'green' },
        set: { 'svl-ag-fnb': 'qty = 2 · ユーザー u-381', 'svl-ag-outb': '<b>201</b> Created<br><code>{"user": "u-381", "qty": 2}</code>', 'svl-ag-note': 'dict を返します。body は JSON の<b>文字列</b>です。' },
        send: [['svl-ag-fn', 'svl-ag-out', '201', 'ok']],
        say: '正しい注文には <b>201</b> を返します。ヘッダーと、やはり JSON の<b>文字列</b>であるボディを付けます。ゲートウェイがこの dict を本物の HTTP レスポンスに変えます。' },
      { line: 'def handler', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-b1 svl-ag-b2 svl-ag-b3',
        set: { 'svl-ag-gws': 'スロットリング：バースト <b>100</b>', 'svl-ag-fnb': '100 リクエストを実行', 'svl-ag-b1v': '130', 'svl-ag-b2v': '100', 'svl-ag-b3v': '30' },
        css: { 'svl-ag-b1f|width': '100%', 'svl-ag-b2f|width': (100 * AG.burst / AG.arrive).toFixed(1) + '%', 'svl-ag-b3f|width': (100 * AG.throttled / AG.arrive).toFixed(1) + '%' },
        say: 'ゲートウェイは<b>スロットリング</b>もします。バースト上限が 100（例の設定）のとき、同じ瞬間に 130 リクエストが来ると、<b>30</b> 件は Lambda に届く前に <b>429</b> になります。' },
      { line: 'def handler', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-out svl-ag-note',
        tone: { 'svl-ag-out': 'blue' },
        set: { 'svl-ag-gws': '待つのは最大で約 <b>30 秒</b>', 'svl-ag-fnb': '長い処理？キューへ', 'svl-ag-outb': '<b>202</b> Accepted · ジョブ ID', 'svl-ag-note': 'すぐに返し、遅い処理はバックグラウンドで。' },
        say: '関数は最長 15 分動けますが、ゲートウェイが応答を待つのは約 <b>30 秒</b>だけです。遅い処理には <b>202</b> を返し、キューから処理を完了させます。' },
      { line: 'def handler', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-out svl-ag-moral',
        set: { 'svl-ag-gws': '認証 · ルーティング · スロットリング', 'svl-ag-fnb': 'パース · 検証 · 応答', 'svl-ag-outb': 'statusCode · headers · body' },
        tone: { 'svl-ag-out': 'green' },
        say: '役割を分けましょう：<b>ゲートウェイ</b>はログイン、ルーティング、レート制限を担い、<b>関数</b>はパース、検証、応答を担います。' }
    ]
  }));

  /* ======================= 3. DynamoDB keys ======================= */
  var DK = [
    ['CUST#u-381', 'PROFILE', 'name: Aoi', 0],
    ['CUST#u-381', 'ORDER#2026-11-02', 'total: 3200', 3200],
    ['CUST#u-381', 'ORDER#2026-12-14', 'total: 1800', 1800],
    ['CUST#u-381', 'ORDER#2026-12-20', 'total: 4600', 4600],
    ['CUST#u-502', 'PROFILE', 'name: Ren', 0],
    ['CUST#u-502', 'ORDER#2026-12-03', 'total: 2500', 2500],
    ['BOOK#B-77', 'META', 'title: Cloud Gardens', 0]
  ];
  var dkQ = function (pk, pre) { return K.range(DK.length).filter(function (i) { return DK[i][0] === pk && DK[i][1].indexOf(pre) === 0; }); };
  var DK_ALL = dkQ('CUST#u-381', 'ORDER#'), DK_DEC = dkQ('CUST#u-381', 'ORDER#2026-12');
  var DK_SUM = DK_ALL.reduce(function (s, i) { return s + DK[i][3]; }, 0);
  var DK_BIG = K.range(DK.length).filter(function (i) { return DK[i][3] > 4000; });
  if (DK_ALL.join() !== '1,2,3' || DK_DEC.join() !== '2,3' || DK_SUM !== 9600 || DK_BIG.join() !== '3') throw new Error('dynamodb-keys: data');
  var DK_TONE = { 'CUST#u-381': 'blue', 'CUST#u-502': 'green', 'BOOK#B-77': 'purple' };
  var dkRows = K.ids('svl-dk-r', DK.length);
  var dkTones = function (hit, miss) {
    var t = {};
    DK.forEach(function (r, i) { t['svl-dk-r' + i] = hit.indexOf(i) >= 0 ? 'amber' : miss.indexOf(i) >= 0 ? 'red' : DK_TONE[r[0]]; });
    return t;
  };

  S.push(K.lesson({
    level: 'core', id: 'dynamodb-keys', title: 'DynamoDB：クエリに合わせてキーを設計する', pillar: 'データ', file: 'table.py',
    tag: 'DynamoDB は<b>キー</b>で項目を探します。パーティションキーがグループを選び、ソートキーがその中を並べます。<b>アクセスパターン</b>からキーを設計すれば、読み取りは Scan ではなく Query になります。',
    code: [
      '# One table for Hoshi Books (example items)',
      'ITEMS = [',
      '  {"PK": "CUST#u-381", "SK": "PROFILE", "name": "Aoi"},',
      '  {"PK": "CUST#u-381", "SK": "ORDER#2026-11-02", "total": 3200},',
      '  {"PK": "CUST#u-381", "SK": "ORDER#2026-12-14", "total": 1800},',
      '  {"PK": "CUST#u-381", "SK": "ORDER#2026-12-20", "total": 4600},',
      '  {"PK": "CUST#u-502", "SK": "PROFILE", "name": "Ren"},',
      '  {"PK": "CUST#u-502", "SK": "ORDER#2026-12-03", "total": 2500},',
      '  {"PK": "BOOK#B-77", "SK": "META", "title": "Cloud Gardens"},',
      ']',
      'def get_item(pk, sk):          # exact key: one item',
      '    return [i for i in ITEMS if i["PK"] == pk and i["SK"] == sk]',
      'def query(pk, prefix=""):      # one partition, sorted by SK',
      '    hits = [i for i in ITEMS if i["PK"] == pk and i["SK"].startswith(prefix)]',
      '    return sorted(hits, key=lambda i: i["SK"])',
      'def scan(test):                # reads EVERY item, then filters',
      '    return [i for i in ITEMS if test(i)]',
      '',
      'orders = query("CUST#u-381", "ORDER#")',
      'print(len(orders), sum(i["total"] for i in orders))   # 3 9600',
      'print(len(query("CUST#u-381", "ORDER#2026-12")))      # 2',
      'print(len(scan(lambda i: i.get("total", 0) > 4000)))  # 1 found, 7 read'
    ].join('\n'),
    html:
      K.row('svl-dk-hd', 20, 34, 470, K.cell(130, 'PK（パーティション）') + K.cell(160, 'SK（ソート）') + K.cell(166, 'attributes'), 'gray svl-head') +
      DK.map(function (r, i) {
        return K.row('svl-dk-r' + i, 20, 64 + i * 34, 470, K.cell(130, '<b>' + r[0] + '</b>') + K.cell(160, r[1]) + K.cell(166, r[2]), DK_TONE[r[0]]);
      }).join('') +
      N('svl-dk-op', 516, 34, 264, '操作', '–', 'gray') +
      N('svl-dk-res', 516, 170, 264, '結果', '–', 'gray') +
      K.bar('svl-dk-b1', 20, 312, 470, '読み取った項目数', 'amber') +
      K.bar('svl-dk-b2', 20, 340, 470, '返した項目数', 'green') +
      K.label('svl-dk-note', 516, 300, '', 264) +
      K.moral('svl-dk-moral', 'まずアクセスパターンを書き出し、それに答えられるよう PK と SK を形づくる'),
    init: { set: { 'svl-dk-opb': '–', 'svl-dk-resb': '–', 'svl-dk-note': '', 'svl-dk-b1v': '', 'svl-dk-b2v': '' } },
    steps: [
      { line: ['ITEMS = [', '"PK": "CUST#u-381", "SK": "PROFILE"'], show: 'svl-dk-hd ' + dkRows, tone: dkTones([], []),
        say: 'DynamoDB のテーブルは<b>項目</b>を保持します。各項目には主キーがあり、ここでは<b>パーティションキー</b>（PK）と<b>ソートキー</b>（SK）です。その他の属性は項目ごとに違っても構いません。' },
      { line: ['CUST#u-381", "SK": "ORDER#2026-11-02', 'CUST#u-502", "SK": "PROFILE'], show: '+ svl-dk-op svl-dk-note',
        set: { 'svl-dk-opb': 'hash(PK) → 保存先パーティション', 'svl-dk-note': '同じ色 = 同じ PK = <b>一緒に</b>保存。' },
        say: 'DynamoDB は <b>PK</b> をハッシュして項目の保存先を決めます。同じ PK の項目は一緒に置かれ、<b>SK の順</b>に並びます。1 人の顧客のプロフィールと注文がひとつのグループになります。' },
      { line: ['def get_item', 'return [i for i in ITEMS if i["PK"] == pk and i["SK"] == sk]'], show: '+ svl-dk-res svl-dk-b1 svl-dk-b2',
        tone: dkTones([6], []),
        set: { 'svl-dk-opb': '<b>GetItem</b> PK = BOOK#B-77, SK = META', 'svl-dk-resb': '1 項目：Cloud Gardens', 'svl-dk-note': 'キーがすべて分かっている：最も安い読み取り。', 'svl-dk-b1v': '1', 'svl-dk-b2v': '1' },
        css: { 'svl-dk-b1f|width': K.pct(1 / DK.length), 'svl-dk-b2f|width': K.pct(1 / DK.length) },
        say: '<b>GetItem</b> は完全なキーが必要で、ちょうど 1 項目を返します。テーブルが 7 項目でも 70 億項目でもコストは同じです。' },
      { line: ['def query', 'orders = query', 'print(len(orders)'], show: '+', tone: dkTones(DK_ALL, []),
        set: { 'svl-dk-opb': '<b>Query</b> PK = CUST#u-381<br>SK begins_with ORDER#', 'svl-dk-resb': '注文 3 件（古い順）· 合計 ¥' + K.comma(DK_SUM), 'svl-dk-note': '1 つのパーティションを SK 順に読む。', 'svl-dk-b1v': '3', 'svl-dk-b2v': '3' },
        css: { 'svl-dk-b1f|width': K.pct(3 / DK.length), 'svl-dk-b2f|width': K.pct(3 / DK.length) },
        say: '<b>Query</b> は 1 つのパーティションを読み、ソートキーで絞り込めます。<code>begins_with ORDER#</code> で Aoi さんの注文 3 件が日付順で返ります。合計：<b>¥' + K.comma(DK_SUM) + '</b>.' },
      { line: 'ORDER#2026-12")))', show: '+', tone: dkTones(DK_DEC, []),
        set: { 'svl-dk-opb': '<b>Query</b> PK = CUST#u-381<br>SK begins_with ORDER#2026-12', 'svl-dk-resb': '12 月の注文 2 件', 'svl-dk-note': 'SK に日付を入れると、範囲指定がタダで手に入る。', 'svl-dk-b1v': '2', 'svl-dk-b2v': '2' },
        css: { 'svl-dk-b1f|width': K.pct(2 / DK.length), 'svl-dk-b2f|width': K.pct(2 / DK.length) },
        say: 'ソートキーが ISO 形式の日付で始まるので、長い接頭辞は<b>日付の範囲</b>のように働きます。12 月の 2 件だけが読まれます。' },
      { line: ['def scan', 'print(len(scan'], show: '+', tone: dkTones(DK_BIG, [0, 1, 2, 4, 5, 6]),
        set: { 'svl-dk-opb': '<b>Scan</b> + フィルター total &gt; 4000', 'svl-dk-resb': '1 項目が見つかった', 'svl-dk-note': '<b>読んだ項目すべて</b>に料金がかかります。', 'svl-dk-b1v': '7', 'svl-dk-b2v': '1' },
        css: { 'svl-dk-b1f|width': '100%', 'svl-dk-b2f|width': K.pct(1 / DK.length) },
        say: '<b>Scan</b> はすべての項目を読み、後からフィルターします。ここでは 1 件を返すために 7 件を読みます。数百万項目のテーブルでは遅く、高くつきます。' },
      { line: ['# One table for Hoshi Books', 'def query'], show: 'svl-dk-hd ' + dkRows + ' svl-dk-op svl-dk-res svl-dk-note', tone: dkTones([], []),
        set: { 'svl-dk-opb': '1. ID で本を取得 → <b>BOOK#id / META</b><br>2. 顧客の注文を日付順に → <b>CUST#id / ORDER#date</b>', 'svl-dk-resb': '3. 全顧客の高額注文 → <b>GSI</b> が必要', 'svl-dk-note': 'パターンが先、キーは後。' },
        say: 'だから設計は<b>アクセスパターン</b>から始めます。アプリが尋ねる質問を書き出し、それぞれが GetItem か Query になるよう PK と SK を形づくります。' },
      { line: '"SK": "META"', show: 'svl-dk-hd ' + dkRows + ' svl-dk-op svl-dk-res svl-dk-note',
        set: { 'svl-dk-opb': '<b>GSI</b>：同じ項目に付ける 2 つ目のキー（自動で同期）', 'svl-dk-resb': '項目サイズの上限：<b>400 KB</b>', 'svl-dk-note': '大きなファイルは S3 に置き、ここには参照を保存。' },
        say: 'メインのキーで答えられない質問には、独自のキーを持つ<b>グローバルセカンダリインデックス</b>を使います。項目は <b>400 KB</b> までなので、大きなファイルは S3 に置きます。' },
      { line: 'def query', show: 'svl-dk-hd ' + dkRows + ' svl-dk-moral',
        say: 'DynamoDB は計画に報いてくれます。<b>クエリを知っていれば</b>、キーがそのすべてを速くします。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lambda-run': {
      facts: [['実行環境', 'Lambda が作成する隔離された実行環境。多くの呼び出しに 1 件ずつ再利用され、アイドル時に削除される'],
        ['コールドスタート', '最初の呼び出し前に環境を作り初期化コードを実行すること。通常は数百 ms、大きなパッケージや Java ではさらに長い'],
        ['GB 秒', '課金単位：メモリ（GB）× 実行時間（秒）。1 ms 単位で切り上げ'],
        ['タイムアウト', '1 回の呼び出しは最長 15 分。メモリは 128 MB〜10,240 MB（CPU はメモリに比例して増える）']],
      pitfalls: ['SDK クライアントの作成や設定の読み込みをハンドラー内で行い、毎回準備のコストを払う。',
        'ユーザーデータをグローバル変数に置き、すべてのリクエストから見えると期待する。',
        '/tmp に大きなファイルを書いて片付けない。環境が生きている間は再利用される。'],
      uses: ['一日の大半はアイドル状態の小さな API や Webhook。', 'サーバーを動かさずに、アップロード、キューのメッセージ、定期ジョブに反応する。'],
      interview: [{ q: 'SDK クライアントをハンドラーの外に置くのはなぜですか？', a: '初期化コードは実行環境ごとに一度だけ動くので、ウォームな呼び出しはクライアントとその接続を再利用できます。レイテンシとコストが下がります。' },
        { q: 'Lambda は何に対して課金しますか？', a: 'リクエスト数と、処理時間 × 設定メモリの GB 秒です。アイドル時間は無料です（プロビジョニングされた同時実行を購入しない限り）。' }]
    },
    'api-gateway': {
      facts: [['HTTP API', '新しく、シンプルで安い API Gateway の種類：JWT オーソライザー、Lambda プロキシ、CORS'],
        ['REST API', '古く、機能が豊富な種類：API キーと使用量プラン、リクエスト検証、キャッシュ、AWS WAF'],
        ['プロキシ統合', 'リクエスト全体がイベントとして Lambda に渡り、関数は statusCode、headers、body を返す'],
        ['429', 'Too Many Requests：Lambda が動く前にゲートウェイのスロットリングが拒否した']],
      pitfalls: ['body に JSON 文字列ではなく dict を返し、502 エラーになる。',
        '長い処理を同期で行い、約 30 秒のゲートウェイのタイムアウトに達する。',
        'ゲートウェイだけを信頼する。関数の中でも入力を検証すること。'],
      uses: ['ログインプロバイダー（Cognito や任意の OIDC 発行者）を使うモバイル・Web のバックエンド。', 'クライアントごとのレート制限を持つパートナー向け Webhook。'],
      interview: [{ q: '認証はどこで行うのが最適ですか？', a: 'ゲートウェイでオーソライザーを使います。未認証の呼び出しは関数を起動（課金）せず、関数は検証済みのクレームを読むだけで済みます。' },
        { q: '5 分かかるジョブはどう扱いますか？', a: '202 とジョブ ID で受け付け、キューに入れるかワークフローを開始し、クライアントにはポーリングか通知で結果を伝えます。' }]
    },
    'dynamodb-keys': {
      facts: [['パーティションキー', 'ハッシュされて項目の保存先を決める。同じ値の項目すべてがひとつの項目コレクションになる'],
        ['ソートキー', 'パーティション内の項目を並べ、=、<、>、between、begins_with を使える'],
        ['GSI', 'グローバルセカンダリインデックス：同じデータに付ける別のキー。非同期で更新される'],
        ['キャパシティモード', 'オンデマンド（リクエストごとに支払い）またはプロビジョンド（読み書きのユニットを設定、オートスケール可）']],
      pitfalls: ['SQL のようにテーブルを先に設計し、後からすべての画面で Scan が必要だと気づく。',
        'トラフィックの大半を受ける「ホット」なパーティションキー（例：全書き込みが同じ日付）。',
        'コスト削減のつもりで FilterExpression を使う。除外された項目も読まれ、課金される。'],
      uses: ['キーで読まれるユーザープロフィール、カート、セッション、注文履歴。', '条件付き書き込みを使うカウンターや在庫。'],
      interview: [{ q: 'Query と Scan、どちらをなぜ使いますか？', a: 'できる限り Query です。1 つのパーティションだけを読み、ソートキーを使えます。Scan はテーブル全体を読んでから絞り込むので、すべてに料金がかかります。' },
        { q: 'キーで答えられない新しい質問にはどう対応しますか？', a: '新しいアクセスパターンに合うキーを持つグローバルセカンダリインデックスを追加するか、項目の設計を変えます。' }]
    }
  });
})();

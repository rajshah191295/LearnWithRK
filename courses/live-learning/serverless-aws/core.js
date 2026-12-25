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
    level: 'core', id: 'lambda-run', title: 'What Happens When Lambda Runs', pillar: 'Lambda', file: 'handler.py',
    tag: 'Lambda runs your function only when an <b>event</b> arrives. It prepares an <b>execution environment</b> once (a cold start), reuses it while it stays warm, and bills you for <b>milliseconds × memory</b>.',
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
      K.region('svl-lr-rg', 226, 30, 350, 330, 'Lambda service') +
      N('svl-lr-env1', 246, 62, 310, 'Environment 1', 'Waiting', 'gray') +
      N('svl-lr-env2', 246, 210, 310, 'Environment 2', 'Waiting', 'gray') +
      N('svl-lr-res', 606, 70, 176, 'Response', '–', 'green') +
      N('svl-lr-bill', 226, 40, 350, 'Monthly bill (example)',
        F('memory', '0.5 GB') + F('average duration', '120 ms') + F('requests', '1,000,000') +
        F('GB-seconds', K.comma(LR.gbs)) + F('compute', K.usd(LR.compute, 2)) + F('requests ($0.20 per million)', K.usd(LR.requests, 2)) +
        F('total', K.usd(LR.total, 2)), 'purple') +
      K.label('svl-lr-note', 600, 220, '', 180) +
      K.moral('svl-lr-moral', 'Set up once outside the handler; never trust local state to stay'),
    init: { set: { 'svl-lr-env1b': 'Waiting', 'svl-lr-env2b': 'Waiting', 'svl-lr-resb': '–', 'svl-lr-note': '' } },
    steps: [
      { line: 'def handler', show: 'svl-lr-e1 svl-lr-w1 svl-lr-rg', send: [['svl-lr-e1', 'svl-lr-rg', 'event']],
        say: 'A Lambda function is code that waits. Nothing runs, and nothing is billed, until an <b>event</b> arrives: here an HTTP request for order A-1027.' },
      { line: ['TABLE =', 'COUNT ='], show: '+ svl-lr-env1 svl-lr-note', tone: { 'svl-lr-env1': 'amber' },
        set: { 'svl-lr-env1b': '<b>Cold start</b>: download the code, start Python, run the top-level code (310 ms, example)', 'svl-lr-note': 'No environment was ready, so Lambda <b>creates one</b>.' },
        flash: 'svl-lr-env1', say: 'No environment is ready, so Lambda makes one: a <b>cold start</b>. The code outside <code>handler</code> runs <b>once</b> here, so put setup work (config, clients) there.' },
      { line: ['COUNT["calls"] += 1', 'return {"statusCode"'], show: '+ svl-lr-w4 svl-lr-res', tone: { 'svl-lr-env1': 'blue' },
        set: { 'svl-lr-env1b': 'Handler ran · <code>calls_here = 1</code>', 'svl-lr-resb': '200 · <code>"calls_here": 1</code>', 'svl-lr-note': 'Only the handler runs per request.' },
        send: [['svl-lr-env1', 'svl-lr-res', '200']],
        say: 'Then the <b>handler</b> runs with the event and returns a response. The environment stays alive for a while after the request ends.' },
      { line: 'COUNT["calls"] += 1', show: '+ svl-lr-e2 svl-lr-w2', tone: { 'svl-lr-env1': 'green' },
        set: { 'svl-lr-env1b': '<b>Warm</b>: init skipped · <code>calls_here = 2</code>', 'svl-lr-resb': '200 · <code>"calls_here": 2</code>', 'svl-lr-note': 'Same environment, so <code>COUNT</code> kept its value.' },
        send: [['svl-lr-e2', 'svl-lr-env1', 'event'], ['svl-lr-env1', 'svl-lr-res', '200']], flash: 'svl-lr-env1',
        say: 'The next request reuses the <b>warm</b> environment: no init, so it is faster. The global <code>COUNT</code> still holds 1 from before, so it becomes 2.' },
      { line: 'def handler', show: '+ svl-lr-e3 svl-lr-w3 svl-lr-env2', tone: { 'svl-lr-env1': 'blue', 'svl-lr-env2': 'amber' },
        set: { 'svl-lr-env1b': 'Busy with A-1031', 'svl-lr-env2b': '<b>Cold start</b> · <code>calls_here = 1</code>', 'svl-lr-note': 'Two requests at once need <b>two environments</b>.' },
        send: [['svl-lr-e3', 'svl-lr-env2', 'event']],
        say: 'One environment handles <b>one request at a time</b>. When B-2210 arrives while environment 1 is busy, Lambda starts a second one. This count of busy environments is called <b>concurrency</b>.' },
      { line: 'COUNT = {"calls": 0}', show: '+', tone: { 'svl-lr-env1': 'gray', 'svl-lr-env2': 'gray' },
        set: { 'svl-lr-env1b': 'Idle… may be shut down at any time', 'svl-lr-env2b': 'Idle… may be shut down at any time', 'svl-lr-resb': '–', 'svl-lr-note': 'Two environments, two different <code>COUNT</code> values.' },
        say: 'So <code>calls_here</code> depends on <b>which</b> environment you hit, and idle environments can be removed without warning. Keep real state in a database, not in memory.' },
      { line: ['MEM_GB, MS', 'gb_s ='], show: 'svl-lr-bill', flash: 'svl-lr-bill',
        say: 'Billing is per request plus <b>duration × memory</b>, measured in GB-seconds: 0.5 GB × 0.12 s × 1,000,000 calls = <b>60,000 GB-s</b>.' },
      { line: ['cost =', 'print(round(gb_s)'], show: 'svl-lr-bill', flash: 'svl-lr-bill',
        say: 'At the example list price that is ' + K.usd(LR.compute, 2) + ' of compute plus ' + K.usd(LR.requests, 2) + ' for the million requests: <b>' + K.usd(LR.total, 2) + ' a month</b>. Idle time costs nothing.' },
      { line: 'def handler', show: 'svl-lr-e1 svl-lr-e2 svl-lr-e3 svl-lr-rg svl-lr-env1 svl-lr-env2 svl-lr-moral',
        set: { 'svl-lr-env1b': 'Init once, then many handler calls', 'svl-lr-env2b': 'Init once, then many handler calls' },
        say: 'Remember the shape: <b>init once, handle many</b>, scale by adding environments, pay only while code runs.' }
    ]
  }));

  /* ======================= 2. API Gateway in front of Lambda ======================= */
  var AG = { burst: 100, arrive: 130 };
  AG.throttled = AG.arrive - AG.burst;
  if (AG.throttled !== 30) throw new Error('api-gateway: data');

  S.push(K.lesson({
    level: 'core', id: 'api-gateway', title: 'API Gateway in Front of Lambda', pillar: 'API', file: 'orders_api.py',
    tag: 'API Gateway turns an HTTP request into an <b>event</b>, checks the caller and the rate first, and turns the function’s <b>statusCode / headers / body</b> back into an HTTP response.',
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
      N('svl-ag-cl', 20, 70, 130, 'Client', 'Mobile app', 'gray') +
      N('svl-ag-gw', 228, 40, 270, 'API Gateway',
        F('POST /orders', 'order-fn') + F('GET /orders/{id}', 'lookup-fn') +
        '<div class="svl-b" id="svl-ag-gws">Routes</div>', 'blue') +
      N('svl-ag-fn', 576, 70, 204, 'Lambda: order-fn', 'Waiting', 'purple') +
      N('svl-ag-ev', 228, 196, 270, 'Event (payload 2.0)',
        '<span class="svl-m">routeKey: "POST /orders"<br>claims.sub: "u-381"<br>body: "{\\"qty\\": 2}"</span>', 'amber') +
      N('svl-ag-out', 576, 196, 204, 'HTTP response', '–', 'green') +
      K.bar('svl-ag-b1', 40, 300, 720, 'Burst of 130 requests', 'blue') +
      K.bar('svl-ag-b2', 40, 330, 720, 'Served from the bucket (100)', 'green') +
      K.bar('svl-ag-b3', 40, 360, 720, 'Rejected: 429 Too Many Requests', 'red') +
      K.label('svl-ag-note', 20, 196, '', 190) +
      K.moral('svl-ag-moral', 'The gateway guards the door; the function returns statusCode, headers, body'),
    init: { set: { 'svl-ag-gws': 'Routes', 'svl-ag-fnb': 'Waiting', 'svl-ag-outb': '–', 'svl-ag-note': '' } },
    steps: [
      { line: 'routeKey', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2',
        say: 'The app never calls Lambda directly. It calls an <b>API Gateway</b> URL, and the gateway’s <b>route table</b> decides which function handles each method and path.' },
      { line: 'authorizer', show: '+ svl-ag-out svl-ag-note', tone: { 'svl-ag-out': 'red', 'svl-ag-gw': 'red' },
        set: { 'svl-ag-gws': 'JWT authorizer: <b>no token</b>', 'svl-ag-outb': '<b>401</b> Unauthorized', 'svl-ag-note': 'The function never ran: no cost, no risk.' },
        send: [['svl-ag-cl', 'svl-ag-gw', 'POST', 'bad']],
        say: 'A request with no login token is stopped by the <b>JWT authorizer</b> at the gateway with <b>401</b>. The function is never invoked.' },
      { line: ['"routeKey"', '"requestContext"', '"body"'], show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-note', tone: { 'svl-ag-out': 'green', 'svl-ag-gw': 'blue' },
        set: { 'svl-ag-gws': 'Token OK · route <b>POST /orders</b>', 'svl-ag-outb': '–', 'svl-ag-note': 'The gateway packs the request into JSON.' },
        send: [['svl-ag-cl', 'svl-ag-gw', 'POST', 'ok']],
        say: 'With a valid token the route matches. The gateway builds an <b>event</b>: route, headers, the token’s claims (who is calling) and the body.' },
      { line: 'json.loads', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-note',
        set: { 'svl-ag-gws': 'Token OK · route <b>POST /orders</b>', 'svl-ag-fnb': '<code>json.loads(body)</code>', 'svl-ag-note': 'The body is <b>text</b>; parse it first.' },
        send: [['svl-ag-ev', 'svl-ag-fn', 'event']],
        say: 'A classic first bug: <code>body</code> arrives as a <b>string</b>, not a dict. The handler must parse it with <code>json.loads</code>.' },
      { line: ['if data.get', 'statusCode": 400'], show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-out svl-ag-note',
        tone: { 'svl-ag-out': 'amber' },
        set: { 'svl-ag-fnb': 'qty = 0 → reject', 'svl-ag-outb': '<b>400</b> · <code>{"error": "qty"}</code>', 'svl-ag-note': 'Validate input inside the function too.' },
        send: [['svl-ag-fn', 'svl-ag-out', '400', 'bad']],
        say: 'Another app sends <code>qty: 0</code>. The function checks it and returns <b>400</b>. The gateway passes that status straight to the caller.' },
      { line: ['statusCode": 201', '"headers"', 'json.dumps({"user"'], show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-out svl-ag-note',
        tone: { 'svl-ag-out': 'green' },
        set: { 'svl-ag-fnb': 'qty = 2 · user u-381', 'svl-ag-outb': '<b>201</b> Created<br><code>{"user": "u-381", "qty": 2}</code>', 'svl-ag-note': 'Return a dict; the body is a JSON <b>string</b>.' },
        send: [['svl-ag-fn', 'svl-ag-out', '201', 'ok']],
        say: 'A good order returns <b>201</b> with a header and a body that is again a JSON <b>string</b>. The gateway turns this dict into the real HTTP response.' },
      { line: 'def handler', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-b1 svl-ag-b2 svl-ag-b3',
        set: { 'svl-ag-gws': 'Throttle: burst <b>100</b>', 'svl-ag-fnb': '100 requests run', 'svl-ag-b1v': '130', 'svl-ag-b2v': '100', 'svl-ag-b3v': '30' },
        css: { 'svl-ag-b1f|width': '100%', 'svl-ag-b2f|width': (100 * AG.burst / AG.arrive).toFixed(1) + '%', 'svl-ag-b3f|width': (100 * AG.throttled / AG.arrive).toFixed(1) + '%' },
        say: 'The gateway also <b>throttles</b>. With a burst limit of 100 (example setting), 130 requests at the same instant means <b>30</b> get <b>429</b> before they reach Lambda.' },
      { line: 'def handler', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-out svl-ag-note',
        tone: { 'svl-ag-out': 'blue' },
        set: { 'svl-ag-gws': 'Waits about <b>30 s</b> at most', 'svl-ag-fnb': 'Long job? Queue it', 'svl-ag-outb': '<b>202</b> Accepted · job id', 'svl-ag-note': 'Return fast; do slow work in the background.' },
        say: 'The gateway waits only about <b>30 seconds</b> for an answer, even though a function may run up to 15 minutes. For slow work, reply <b>202</b> and finish it from a queue.' },
      { line: 'def handler', show: 'svl-ag-cl svl-ag-gw svl-ag-fn svl-ag-w1 svl-ag-w2 svl-ag-ev svl-ag-out svl-ag-moral',
        set: { 'svl-ag-gws': 'Auth · route · throttle', 'svl-ag-fnb': 'Parse · validate · respond', 'svl-ag-outb': 'statusCode · headers · body' },
        tone: { 'svl-ag-out': 'green' },
        say: 'Split the work: the <b>gateway</b> handles login, routing and rate limits; the <b>function</b> parses, validates and answers.' }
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
    level: 'core', id: 'dynamodb-keys', title: 'DynamoDB: Design Keys for Your Queries', pillar: 'Data', file: 'table.py',
    tag: 'DynamoDB finds items by their <b>key</b>: the partition key picks the group, the sort key orders it. Design keys from your <b>access patterns</b>, so reads are a Query, not a Scan.',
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
      K.row('svl-dk-hd', 20, 34, 470, K.cell(130, 'PK (partition)') + K.cell(160, 'SK (sort)') + K.cell(166, 'attributes'), 'gray svl-head') +
      DK.map(function (r, i) {
        return K.row('svl-dk-r' + i, 20, 64 + i * 34, 470, K.cell(130, '<b>' + r[0] + '</b>') + K.cell(160, r[1]) + K.cell(166, r[2]), DK_TONE[r[0]]);
      }).join('') +
      N('svl-dk-op', 516, 34, 264, 'Operation', '–', 'gray') +
      N('svl-dk-res', 516, 170, 264, 'Result', '–', 'gray') +
      K.bar('svl-dk-b1', 20, 312, 470, 'Items read', 'amber') +
      K.bar('svl-dk-b2', 20, 340, 470, 'Items returned', 'green') +
      K.label('svl-dk-note', 516, 300, '', 264) +
      K.moral('svl-dk-moral', 'List the access patterns first, then shape PK and SK to answer them'),
    init: { set: { 'svl-dk-opb': '–', 'svl-dk-resb': '–', 'svl-dk-note': '', 'svl-dk-b1v': '', 'svl-dk-b2v': '' } },
    steps: [
      { line: ['ITEMS = [', '"PK": "CUST#u-381", "SK": "PROFILE"'], show: 'svl-dk-hd ' + dkRows, tone: dkTones([], []),
        say: 'A DynamoDB table holds <b>items</b>. Every item has a primary key: here a <b>partition key</b> (PK) and a <b>sort key</b> (SK). Other attributes can differ per item.' },
      { line: ['CUST#u-381", "SK": "ORDER#2026-11-02', 'CUST#u-502", "SK": "PROFILE'], show: '+ svl-dk-op svl-dk-note',
        set: { 'svl-dk-opb': 'hash(PK) → storage partition', 'svl-dk-note': 'Same colour = same PK = stored <b>together</b>.' },
        say: 'DynamoDB hashes the <b>PK</b> to decide where an item lives. Items with the same PK sit together, kept <b>in order of SK</b>. One customer’s profile and orders form one group.' },
      { line: ['def get_item', 'return [i for i in ITEMS if i["PK"] == pk and i["SK"] == sk]'], show: '+ svl-dk-res svl-dk-b1 svl-dk-b2',
        tone: dkTones([6], []),
        set: { 'svl-dk-opb': '<b>GetItem</b> PK = BOOK#B-77, SK = META', 'svl-dk-resb': '1 item: Cloud Gardens', 'svl-dk-note': 'Full key known: the cheapest read.', 'svl-dk-b1v': '1', 'svl-dk-b2v': '1' },
        css: { 'svl-dk-b1f|width': K.pct(1 / DK.length), 'svl-dk-b2f|width': K.pct(1 / DK.length) },
        say: '<b>GetItem</b> needs the full key and returns exactly one item. It costs the same whether the table holds 7 items or 7 billion.' },
      { line: ['def query', 'orders = query', 'print(len(orders)'], show: '+', tone: dkTones(DK_ALL, []),
        set: { 'svl-dk-opb': '<b>Query</b> PK = CUST#u-381<br>SK begins_with ORDER#', 'svl-dk-resb': '3 orders, oldest first · total ¥' + K.comma(DK_SUM), 'svl-dk-note': 'One partition, read in SK order.', 'svl-dk-b1v': '3', 'svl-dk-b2v': '3' },
        css: { 'svl-dk-b1f|width': K.pct(3 / DK.length), 'svl-dk-b2f|width': K.pct(3 / DK.length) },
        say: '<b>Query</b> reads one partition and can narrow by sort key. <code>begins_with ORDER#</code> returns Aoi’s 3 orders, already sorted by date. Total: <b>¥' + K.comma(DK_SUM) + '</b>.' },
      { line: 'ORDER#2026-12")))', show: '+', tone: dkTones(DK_DEC, []),
        set: { 'svl-dk-opb': '<b>Query</b> PK = CUST#u-381<br>SK begins_with ORDER#2026-12', 'svl-dk-resb': '2 orders in December', 'svl-dk-note': 'Dates in the SK give ranges for free.', 'svl-dk-b1v': '2', 'svl-dk-b2v': '2' },
        css: { 'svl-dk-b1f|width': K.pct(2 / DK.length), 'svl-dk-b2f|width': K.pct(2 / DK.length) },
        say: 'Because the sort key starts with an ISO date, a longer prefix works like a <b>date range</b>: only the 2 December orders are read.' },
      { line: ['def scan', 'print(len(scan'], show: '+', tone: dkTones(DK_BIG, [0, 1, 2, 4, 5, 6]),
        set: { 'svl-dk-opb': '<b>Scan</b> + filter total &gt; 4000', 'svl-dk-resb': '1 item found', 'svl-dk-note': 'You pay for <b>every item read</b>.', 'svl-dk-b1v': '7', 'svl-dk-b2v': '1' },
        css: { 'svl-dk-b1f|width': '100%', 'svl-dk-b2f|width': K.pct(1 / DK.length) },
        say: 'A <b>Scan</b> reads every item and filters afterwards. Here it reads 7 to return 1. On a table with millions of items, that is slow and expensive.' },
      { line: ['# One table for Hoshi Books', 'def query'], show: 'svl-dk-hd ' + dkRows + ' svl-dk-op svl-dk-res svl-dk-note', tone: dkTones([], []),
        set: { 'svl-dk-opb': '1. Get a book by id → <b>BOOK#id / META</b><br>2. A customer’s orders by date → <b>CUST#id / ORDER#date</b>', 'svl-dk-resb': '3. Big orders for all customers → needs a <b>GSI</b>', 'svl-dk-note': 'Patterns first, keys second.' },
        say: 'So design starts with the <b>access patterns</b>: list the questions the app asks, then shape PK and SK so each one is a GetItem or a Query.' },
      { line: '"SK": "META"', show: 'svl-dk-hd ' + dkRows + ' svl-dk-op svl-dk-res svl-dk-note',
        set: { 'svl-dk-opb': '<b>GSI</b>: a second key on the same items (kept in sync)', 'svl-dk-resb': 'Item size limit: <b>400 KB</b>', 'svl-dk-note': 'Store big files in S3, keep a pointer here.' },
        say: 'A question the main key cannot answer gets a <b>global secondary index</b> with its own keys. Items are capped at <b>400 KB</b>, so large files belong in S3.' },
      { line: 'def query', show: 'svl-dk-hd ' + dkRows + ' svl-dk-moral',
        say: 'DynamoDB rewards planning: <b>know your queries</b>, and keys make every one of them fast.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lambda-run': {
      facts: [['Execution environment', 'An isolated runtime that Lambda creates, reuses for many calls one at a time, and removes when idle'],
        ['Cold start', 'Creating an environment and running init code before the first call; usually hundreds of ms, more for big packages or Java'],
        ['GB-second', 'Billing unit: memory in GB × run time in seconds, rounded up to 1 ms'],
        ['Timeout', 'Up to 15 minutes per call; memory from 128 MB to 10,240 MB (CPU grows with memory)']],
      pitfalls: ['Creating SDK clients or loading config inside the handler, so every call pays the setup again.',
        'Keeping user data in global variables and expecting every request to see it.',
        'Writing big files to /tmp without cleaning up: it is reused while the environment lives.'],
      uses: ['Small APIs and webhooks that are idle most of the day.', 'Reacting to uploads, queue messages and scheduled jobs without running servers.'],
      interview: [{ q: 'Why put an SDK client outside the handler?', a: 'Init code runs once per execution environment, so warm calls reuse the client and its connections; this cuts latency and cost.' },
        { q: 'What does Lambda charge for?', a: 'The number of requests, plus duration × configured memory in GB-seconds. Idle time is free (unless you buy provisioned concurrency).' }]
    },
    'api-gateway': {
      facts: [['HTTP API', 'Newer, simpler and cheaper API Gateway type: JWT authorizers, Lambda proxy, CORS'],
        ['REST API', 'Older, richer type: API keys and usage plans, request validation, caching, AWS WAF'],
        ['Proxy integration', 'The whole request goes to Lambda as an event; the function returns statusCode, headers and body'],
        ['429', 'Too Many Requests: the gateway’s throttle rejected the call before Lambda ran']],
      pitfalls: ['Returning a dict as body instead of a JSON string, which gives 502 errors.',
        'Doing long work synchronously and hitting the gateway timeout of about 30 seconds.',
        'Trusting the gateway alone: still validate input inside the function.'],
      uses: ['Mobile and web backends with a login provider (Cognito or any OIDC issuer).', 'Partner webhooks with per-client rate limits.'],
      interview: [{ q: 'Where does authentication best happen?', a: 'At the gateway with an authorizer, so unauthenticated calls never invoke (or bill) the function; the function then reads the verified claims.' },
        { q: 'How do you handle a job that takes five minutes?', a: 'Accept it with 202 and a job id, put it on a queue or start a workflow, and let the client poll or get notified.' }]
    },
    'dynamodb-keys': {
      facts: [['Partition key', 'Hashed to choose where an item lives; all items with that value form one item collection'],
        ['Sort key', 'Orders items inside a partition and allows =, <, >, between and begins_with'],
        ['GSI', 'Global secondary index: another key on the same data, updated asynchronously'],
        ['Capacity modes', 'On-demand (pay per request) or provisioned (set read and write units, can auto scale)']],
      pitfalls: ['Designing tables like SQL first and discovering later that every screen needs a Scan.',
        'A "hot" partition key (for example one date for all writes) that takes most of the traffic.',
        'Using FilterExpression to save cost: filtered-out items are still read and billed.'],
      uses: ['User profiles, carts, sessions and order history that are read by key.', 'Counters and inventory with conditional writes.'],
      interview: [{ q: 'Query or Scan, and why?', a: 'Query whenever possible: it reads only one partition and uses the sort key. Scan reads the whole table and filters after reading, so you pay for everything.' },
        { q: 'How do you support a new question the key cannot answer?', a: 'Add a global secondary index with a key that fits the new access pattern, or change the item design.' }]
    }
  });
})();

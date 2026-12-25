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
    level: 'mid', id: 'event-sources', title: 'Sync, Async and Polling', pillar: 'Events', file: 'invoke.py',
    tag: 'The same function can be called three ways: <b>sync</b> (the caller waits), <b>async</b> (Lambda queues and retries) or <b>polling</b> (Lambda reads a queue or stream in batches). Each way fails differently.',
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
      N('svl-es-s1', 20, 46, 150, 'API Gateway', 'HTTP request', 'blue') +
      N('svl-es-s2', 20, 166, 150, 'S3 upload', 'receipt.pdf', 'amber') +
      N('svl-es-s3', 20, 286, 150, 'SQS queue', '10 messages', 'green') +
      N('svl-es-m1', 250, 46, 170, 'Caller waits', '–', 'blue') +
      N('svl-es-m2', 250, 166, 170, 'Lambda event queue', '–', 'amber') +
      N('svl-es-m3', 250, 286, 170, 'Poller', '–', 'green') +
      N('svl-es-fn', 560, 160, 210, 'Lambda function', 'Waiting', 'purple') +
      N('svl-es-dlq', 560, 290, 210, 'On-failure destination', 'SQS queue for failed events', 'red') +
      K.label('svl-es-note', 560, 46, '', 220) +
      K.moral('svl-es-moral', 'Know who retries: the caller, Lambda, or the queue'),
    init: { set: { 'svl-es-m1b': '–', 'svl-es-m2b': '–', 'svl-es-m3b': '–', 'svl-es-fnb': 'Waiting', 'svl-es-note': '' } },
    steps: [
      { line: ['MODE = {', '"SQS queue"'], show: esLanes,
        say: 'Three sources, one function. What differs is <b>how</b> the event is delivered, and therefore who waits and who retries when something fails.' },
      { line: '"API Gateway": "sync"', show: '+ svl-es-m1 svl-es-note', tone: { 'svl-es-m1': 'blue' },
        set: { 'svl-es-m1b': 'Open connection until the answer', 'svl-es-fnb': 'Running (sync)', 'svl-es-note': '<b>Sync</b>: the result goes straight back.' },
        send: [['svl-es-s1', 'svl-es-m1', 'request'], ['svl-es-m1', 'svl-es-fn', 'event']],
        say: '<b>Synchronous</b>: API Gateway invokes the function and keeps the connection open until the result comes back.' },
      { line: ['def who_retries', 'return "the caller"'], show: '+', tone: { 'svl-es-m1': 'red' },
        set: { 'svl-es-m1b': 'Got <b>502</b>: retry is the caller’s job', 'svl-es-fnb': 'Error', 'svl-es-note': 'Lambda does <b>not</b> retry sync calls.' },
        send: [['svl-es-fn', 'svl-es-m1', 'error', 'bad']],
        say: 'If a sync call fails, the error goes back to the caller. Lambda does not retry it: the <b>client</b> decides whether to try again.' },
      { line: '"S3 upload": "async"', show: '+ svl-es-m2', tone: { 'svl-es-m1': 'blue', 'svl-es-m2': 'amber' },
        set: { 'svl-es-m1b': 'Open connection until the answer', 'svl-es-m2b': 'Accepted at once (202), queued', 'svl-es-fnb': 'Running (async)', 'svl-es-note': '<b>Async</b>: S3 does not wait for your code.' },
        send: [['svl-es-s2', 'svl-es-m2', 'event'], ['svl-es-m2', 'svl-es-fn', 'event']],
        say: '<b>Asynchronous</b>: S3 hands the event to Lambda, which stores it in its own internal queue and answers at once. Your function runs a moment later.' },
      { line: ['ASYNC_RETRIES', 'return "Lambda, then'], show: '+ svl-es-dlq', tone: { 'svl-es-m2': 'red' },
        set: { 'svl-es-m2b': 'Try 1 ✗ · try 2 ✗ · try 3 ✗', 'svl-es-fnb': 'Failed 3 times', 'svl-es-note': '1 try + <b>2 retries</b> (default), up to 6 h old.' },
        send: [['svl-es-m2', 'svl-es-dlq', 'failed', 'bad']],
        say: 'If it fails, <b>Lambda retries</b>: by default 2 more times, with waits between. After that the event goes to an <b>on-failure destination</b> or dead-letter queue, if you set one.' },
      { line: ['"SQS queue": "poll"', 'BATCH_SIZE'], show: '+ svl-es-m3', tone: { 'svl-es-m2': 'amber', 'svl-es-m3': 'green' },
        set: { 'svl-es-m2b': 'Retried, then sent to the destination', 'svl-es-m3b': 'Event source mapping takes a <b>batch of 10</b>', 'svl-es-fnb': 'Running: 10 records', 'svl-es-note': '<b>Polling</b>: Lambda reads the queue for you.' },
        send: [['svl-es-s3', 'svl-es-m3', '10 msgs'], ['svl-es-m3', 'svl-es-fn', 'batch']],
        say: '<b>Polling</b>: for SQS, Kinesis and DynamoDB Streams, an <b>event source mapping</b> reads records and invokes the function with a batch.' },
      { line: 'return "the queue or stream', show: '+', tone: { 'svl-es-m3': 'red' },
        set: { 'svl-es-m3b': 'Batch failed → messages reappear in the queue', 'svl-es-fnb': 'Error on 1 record', 'svl-es-note': 'The <b>queue</b> keeps the messages and retries.' },
        say: 'If the function fails, the messages are not deleted. They <b>become visible again</b> in the queue and are retried. One bad message can repeat a whole batch (next lesson).' },
      { line: ['def who_retries', 'MAX_EVENT_AGE_H'], show: esLanes + ' svl-es-m1 svl-es-m2 svl-es-m3 svl-es-dlq svl-es-note',
        tone: { 'svl-es-m1': 'blue', 'svl-es-m2': 'amber', 'svl-es-m3': 'green' },
        set: { 'svl-es-m1b': 'Retry: <b>the caller</b>', 'svl-es-m2b': 'Retry: <b>Lambda</b> (2×), then destination', 'svl-es-m3b': 'Retry: <b>the queue</b> until it expires or hits a limit', 'svl-es-fnb': 'Same code, three behaviours', 'svl-es-note': 'Make every handler safe to run twice.' },
        say: 'Async and polling both mean an event can run <b>more than once</b>. Design handlers to be safe when repeated: <b>idempotent</b> (advanced level).' },
      { line: 'def who_retries', show: esLanes + ' svl-es-m1 svl-es-m2 svl-es-m3 svl-es-moral',
        say: 'Before you connect a source, ask one question: <b>who retries, and where do failures end up?</b>' }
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
    level: 'mid', id: 'sqs-batch', title: 'SQS Batches and Partial Failures', pillar: 'Queues', file: 'worker.py',
    tag: 'Lambda reads SQS in <b>batches</b>. If one message fails and you raise an error, the <b>whole batch</b> comes back. Report only the failed ids, cap retries, and park poison messages in a <b>DLQ</b>.',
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
      N('svl-sb-q', 20, 40, 350, 'orders-queue', 'Messages waiting', 'blue') +
      N('svl-sb-fn', 390, 40, 390, 'Lambda: charge-worker', 'Waiting', 'purple') +
      sbMsgs.map(function (id, i) { return I(id, 34 + i * 32, 100, 'm' + (i + 1), { cls: 'svl-msg blue hidden' }); }).join('') +
      N('svl-sb-dlq', 20, 250, 300, 'orders-dlq (dead-letter queue)', 'Empty', 'red') +
      N('svl-sb-set', 350, 250, 430, 'Queue settings', F('visibility timeout', '180 s') + F('maxReceiveCount', '3') + F('Receives of m7', '0', 'svl-sb-rc'), 'gray') +
      K.label('svl-sb-note', 20, 160, '', 740) +
      K.moral('svl-sb-moral', 'Report only the failures, cap the retries, watch the DLQ'),
    init: { set: { 'svl-sb-qb': 'Messages waiting', 'svl-sb-fnb': 'Waiting', 'svl-sb-dlqb': 'Empty', 'svl-sb-rc': '0', 'svl-sb-note': '' }, css: SB_Q },
    steps: [
      { line: 'for record in event["Records"]', show: 'svl-sb-q ' + sbMsgs.join(' ') + ' svl-sb-note', css: SB_Q, tone: sbTone('blue'),
        set: { 'svl-sb-note': 'Ten orders wait in a standard SQS queue.' },
        say: 'Ten payment orders wait in an <b>SQS queue</b>. The poller will hand them to the function as one batch of up to 10 records.' },
      { line: ['for record in event["Records"]', 'VISIBILITY_TIMEOUT_S'], show: 'svl-sb-q svl-sb-fn svl-sb-set svl-sb-note ' + sbMsgs.join(' '), css: SB_FN, tone: sbTone('gray'),
        set: { 'svl-sb-qb': 'In flight: hidden for 180 s', 'svl-sb-fnb': 'Received 10 records', 'svl-sb-rc': '1', 'svl-sb-note': 'Received messages are <b>hidden, not deleted</b>, for the visibility timeout.' },
        say: 'Receiving does not delete. The 10 messages become <b>invisible</b> for the visibility timeout (180 s here) while the function works on them.' },
      { line: ['charge(json.loads', 'raise ValueError'], show: '+', tone: sbTone('green', { 6: 'red' }),
        set: { 'svl-sb-fnb': '9 charged ✓ · m7 card declined ✗', 'svl-sb-note': 'Message m7 has an expired card. The other nine succeed.' },
        say: 'Nine charges succeed. Message <b>m7</b> fails: the customer’s card has expired.' },
      { line: 'def handler', show: '+', css: SB_Q, tone: sbTone('amber', { 6: 'red' }),
        set: { 'svl-sb-qb': 'All 10 back after 180 s', 'svl-sb-fnb': 'Handler raised → batch failed', 'svl-sb-note': '<b>Without</b> partial responses, one error returns <b>all 10</b>: 9 orders would be charged again.' },
        say: 'If the handler simply raises, Lambda treats the <b>whole batch</b> as failed. All 10 come back, and the 9 good orders are <b>processed again</b>: double charges.' },
      { line: ['failures.append(', 'return {"batchItemFailures"'], show: 'svl-sb-q svl-sb-fn svl-sb-set svl-sb-note svl-sb-m6', css: SB_Q, tone: sbTone('green', { 6: 'red' }),
        set: { 'svl-sb-qb': 'Only m7 returns', 'svl-sb-fnb': 'Returned <code>batchItemFailures: [m7]</code>', 'svl-sb-note': 'With <b>ReportBatchItemFailures</b> on, the 9 good messages are deleted.' },
        say: 'Turn on <b>ReportBatchItemFailures</b> and return only the failed <code>messageId</code>s. Lambda deletes the 9 successes; only m7 goes back to the queue.' },
      { line: 'VISIBILITY_TIMEOUT_S', show: '+', set: { 'svl-sb-rc': '2', 'svl-sb-qb': 'Message m7 is visible again after 180 s', 'svl-sb-note': 'Visibility ≥ 6 × function timeout, so a slow run is not delivered twice.' },
        css: SB_FN, tone: sbTone('green', { 6: 'amber' }),
        say: 'After 180 s m7 is visible again and is received a second time. AWS advises a visibility timeout of at least <b>6 × the function timeout</b>, so slow runs and poller retries do not overlap.' },
      { line: 'MAX_RECEIVE_COUNT', show: 'svl-sb-q svl-sb-fn svl-sb-set svl-sb-note svl-sb-dlq svl-sb-m6', tone: sbTone('green', { 6: 'red' }),
        css: { 'svl-sb-m6|left': '34px', 'svl-sb-m6|top': '304px' },
        set: { 'svl-sb-rc': '3', 'svl-sb-qb': 'Queue empty', 'svl-sb-fnb': 'Message m7 failed on receive 3', 'svl-sb-dlqb': '1 message: m7', 'svl-sb-note': 'After <b>3</b> receives, SQS moves m7 to the DLQ.' },
        say: 'Message m7 fails again. After <b>maxReceiveCount = 3</b>, SQS moves it to the <b>dead-letter queue</b>, so a poison message cannot loop forever.' },
      { line: 'MAX_RECEIVE_COUNT', show: '+', tone: { 'svl-sb-dlq': 'amber' },
        set: { 'svl-sb-dlqb': 'Alarm: depth &gt; 0 → fix card → <b>redrive</b>', 'svl-sb-note': 'A DLQ nobody watches is a silent data loss.' },
        say: 'Put an <b>alarm</b> on DLQ depth. Someone fixes the cause (a new card), then <b>redrives</b> m7 back to the main queue to be processed.' },
      { line: 'def handler', show: 'svl-sb-q svl-sb-fn svl-sb-dlq svl-sb-set svl-sb-moral', tone: { 'svl-sb-dlq': 'red' },
        set: { 'svl-sb-qb': '9 done, 1 parked', 'svl-sb-fnb': 'Partial batch responses on' },
        say: 'Three settings make queue workers safe: <b>partial batch responses</b>, a sensible <b>visibility timeout</b> and a <b>DLQ</b> with an alarm.' }
    ]
  }));

  /* ======================= 6. Infrastructure as code with AWS SAM ======================= */
  var SAM_OUT = ['AWS::Lambda::Function', 'AWS::IAM::Role', 'AWS::ApiGatewayV2::Api', 'AWS::ApiGatewayV2::Stage', 'AWS::Lambda::Permission', 'AWS::DynamoDB::Table'];
  if (SAM_OUT.length !== 6) throw new Error('sam-template: data');
  var samOut = K.ids('svl-sm-o', SAM_OUT.length);

  S.push(K.lesson({
    level: 'mid', id: 'sam-template', title: 'Infrastructure as Code with AWS SAM', pillar: 'Deploy', file: 'template.yaml', lang: 'yaml',
    tag: 'An <b>AWS SAM</b> template describes the whole app in one file. A short <code>AWS::Serverless::Function</code> block expands into the function, its <b>IAM role</b>, the API and the permission that links them.',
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
      N('svl-sm-tab', 20, 172, 310, 'OrdersTable', 'SimpleTable · key <code>id</code>', 'green') +
      N('svl-sm-fn', 20, 248, 310, 'GetOrderFunction', '–', 'purple') +
      K.label('svl-sm-ol', 420, 30, 'CloudFormation creates:', 360) +
      SAM_OUT.map(function (r, i) { return K.chip('svl-sm-o' + i, 420, 56 + i * 44, '<b>' + r + '</b>', i === 5 ? 'green' : i === 1 ? 'amber' : i === 4 ? 'red' : i < 1 ? 'purple' : 'blue'); }).join('') +
      N('svl-sm-dp', 420, 56, 360, 'Deploy', '–', 'blue') +
      K.label('svl-sm-note', 420, 330, '', 360) +
      K.moral('svl-sm-moral', 'Describe the app once; let the tool create every resource the same way'),
    init: { set: { 'svl-sm-gb': '–', 'svl-sm-fnb': '–', 'svl-sm-dpb': '–', 'svl-sm-note': '' } },
    steps: [
      { line: ['AWSTemplateFormatVersion', 'Transform:'], show: 'svl-sm-t svl-sm-note',
        set: { 'svl-sm-note': 'SAM is an extension of <b>CloudFormation</b>.' },
        say: 'A SAM template is a CloudFormation template with one extra line: <code>Transform</code>. It lets you use short <code>AWS::Serverless::*</code> types that are expanded at deploy time.' },
      { line: ['Globals:', 'Runtime: python3.13', 'Architectures: [arm64]'], show: '+ svl-sm-g',
        set: { 'svl-sm-gb': 'python3.13 · 10 s · 512 MB · arm64', 'svl-sm-note': 'Defaults shared by every function.' },
        say: '<b>Globals</b> hold settings shared by every function: runtime, timeout, memory and CPU architecture (arm64 is the cheaper Graviton option).' },
      { line: ['OrdersTable:', 'SimpleTable', 'PrimaryKey'], show: '+ svl-sm-tab svl-sm-ol svl-sm-o5',
        set: { 'svl-sm-note': 'One line of key, one real DynamoDB table.' },
        say: '<code>SimpleTable</code> is a short form for a DynamoDB table with a single key. It becomes a normal <b>AWS::DynamoDB::Table</b>.' },
      { line: ['GetOrderFunction:', 'Handler: app.handler', 'CodeUri: src/', 'TABLE: !Ref OrdersTable'], show: '+ svl-sm-fn svl-sm-o0', send: [['svl-sm-fn', 'svl-sm-o0', 'code']],
        set: { 'svl-sm-fnb': 'Code in <code>src/</code> · env <code>TABLE</code> = real table name', 'svl-sm-note': '<code>!Ref</code> fills in the generated table name.' },
        say: 'The function points at its code folder and handler. <code>!Ref OrdersTable</code> passes the real table name in an <b>environment variable</b>, so nothing is hard-coded.' },
      { line: ['Policies:', 'DynamoDBReadPolicy', 'TableName: !Ref'], show: '+ svl-sm-o1',
        set: { 'svl-sm-fnb': '+ read-only access to OrdersTable', 'svl-sm-note': '<b>Least privilege</b>: read one table, nothing else.' },
        say: 'A <b>policy template</b> like <code>DynamoDBReadPolicy</code> adds an IAM role that may only read this one table: least privilege without writing IAM JSON.' },
      { line: ['Events:', 'Type: HttpApi', 'Path: /orders/{id}'], show: '+ svl-sm-o2 svl-sm-o3 svl-sm-o4 svl-sm-w1',
        set: { 'svl-sm-fnb': '+ route GET /orders/{id}', 'svl-sm-note': 'The API may now <b>invoke</b> the function.' },
        say: 'The <code>HttpApi</code> event creates an HTTP API with its stage, the route, and a <b>Lambda permission</b> that allows API Gateway to invoke the function.' },
      { line: 'Resources:', show: 'svl-sm-t svl-sm-g svl-sm-tab svl-sm-fn svl-sm-w1 svl-sm-ol ' + samOut + ' svl-sm-note',
        set: { 'svl-sm-note': 'About 30 lines in, six real resources out.' },
        say: 'About 30 lines of SAM became <b>six</b> CloudFormation resources. Writing those by hand takes several times more lines, and it is easy to forget the permission.' },
      { line: 'Transform:', show: 'svl-sm-t svl-sm-g svl-sm-tab svl-sm-fn svl-sm-dp svl-sm-note',
        set: { 'svl-sm-dpb': '<code>sam build</code> → package code<br><code>sam deploy --guided</code> → change set → stack', 'svl-sm-note': 'Review the change set before you apply it.' },
        say: '<code>sam build</code> packages the code; <code>sam deploy</code> uploads it and creates a CloudFormation <b>change set</b>, so you see what will change before it happens.' },
      { line: 'Resources:', show: 'svl-sm-t svl-sm-g svl-sm-tab svl-sm-fn svl-sm-w1 svl-sm-ol ' + samOut + ' svl-sm-moral',
        say: 'The template is the app’s single source of truth: review it in pull requests, and deploy dev, staging and production <b>the same way</b>.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'event-sources': {
      facts: [['Synchronous invoke', 'The caller waits for the result: API Gateway, function URLs, SDK RequestResponse calls'],
        ['Asynchronous invoke', 'Lambda queues the event and returns at once: S3, SNS, EventBridge; 2 retries by default'],
        ['Event source mapping', 'A Lambda-managed poller for SQS, Kinesis, DynamoDB Streams, Amazon MQ and Kafka'],
        ['Destinations', 'Where async results go: on-success and on-failure targets such as SQS, SNS, EventBridge or another function']],
      pitfalls: ['Assuming an S3-triggered function runs exactly once; async events can be delivered more than once.',
        'No on-failure destination, so events that fail all retries are lost.',
        'A poison record in a Kinesis or DynamoDB stream that blocks its shard until it expires.'],
      uses: ['Image or document processing after upload (async).', 'Order processing from a queue at a steady pace (polling).'],
      interview: [{ q: 'What happens when an async invocation fails?', a: 'Lambda retries it (twice by default, within the maximum event age), then sends it to an on-failure destination or DLQ if one is configured; otherwise it is dropped.' },
        { q: 'Why might you put SQS between S3 and Lambda?', a: 'To control the pace with batch size and concurrency, keep failed messages in a DLQ, and redrive them later.' }]
    },
    'sqs-batch': {
      facts: [['Visibility timeout', 'How long a received message stays hidden; if not deleted by then it reappears'],
        ['ReportBatchItemFailures', 'Event source mapping setting that lets the handler return only the failed message ids'],
        ['maxReceiveCount', 'Redrive policy: after this many receives the message moves to the dead-letter queue'],
        ['FIFO queue', 'Keeps order per message group and removes duplicates within 5 minutes; lower throughput than standard']],
      pitfalls: ['Raising on one bad message, which re-processes the whole batch.',
        'A visibility timeout shorter than the function timeout, so messages are handled twice at the same time.',
        'Returning an empty failure list when the handler actually crashed halfway.'],
      uses: ['Payment, email and webhook workers that must not lose a job.', 'Smoothing traffic spikes in front of a database.'],
      interview: [{ q: 'How do you avoid re-processing good messages in a batch?', a: 'Enable ReportBatchItemFailures and return batchItemFailures with only the failed messageIds; also make the work idempotent.' },
        { q: 'What is a DLQ for?', a: 'It parks messages that keep failing after maxReceiveCount, so they stop blocking work and can be inspected, fixed and redriven.' }]
    },
    'sam-template': {
      facts: [['AWS SAM', 'Open-source extension of CloudFormation plus a CLI (sam build, sam deploy, sam local, sam logs)'],
        ['Transform', 'Tells CloudFormation to expand AWS::Serverless-2016-10-31 types into standard resources'],
        ['Policy templates', 'Ready-made least-privilege IAM policies such as DynamoDBReadPolicy and SQSSendMessagePolicy'],
        ['Change set', 'A preview of what a deployment will add, change or delete']],
      pitfalls: ['Changing resources by hand in the console, so the stack drifts from the template.',
        'Giving functions broad policies such as full DynamoDB access "to make it work".',
        'Hard-coding table or queue names instead of using !Ref and environment variables.'],
      uses: ['One template per service, deployed by a CI/CD pipeline to dev, staging and production.', 'sam local invoke to test a handler with a sample event before deploying.'],
      interview: [{ q: 'SAM, CDK or Terraform?', a: 'All describe infrastructure as code. SAM is concise YAML for serverless on CloudFormation, CDK writes CloudFormation in a programming language, Terraform is multi-cloud with its own state. Pick what the team can maintain.' },
        { q: 'Why use !Ref for the table name?', a: 'The name is created at deploy time and differs per stack; !Ref keeps code and template in sync and lets the same template deploy to many environments.' }]
    }
  });
})();

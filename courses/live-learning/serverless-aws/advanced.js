/* Serverless on AWS track: Advanced lessons (level 'adv'): Step Functions with retries and a saga,
 * idempotency with DynamoDB conditional writes, and concurrency limits and cold starts.
 * Stage is 800 x 450 px. Lessons are built with SVL.lesson (kit.js): every step paints its full end state.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Quotas and prices are example values as of 2026; check the official AWS documentation.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.SVL, svg = LL.svg;
  var N = K.node, F = K.field, W = K.wire;
  var S = [];

  /* ======================= 7. Step Functions: retries and a saga ======================= */
  var SF = { interval: 2, attempts: 3, backoff: 2 };
  SF.waits = K.range(SF.attempts).map(function (k) { return SF.interval * Math.pow(SF.backoff, k); });
  SF.waitSum = SF.waits.reduce(function (s, w) { return s + w; }, 0);
  if (SF.waits.join() !== '2,4,8' || SF.waitSum !== 14) throw new Error('step-functions: data');
  var sfAll = 'svl-sf-st svl-sf-a svl-sf-b svl-sf-c svl-sf-ok svl-sf-w1 svl-sf-w2 svl-sf-w3 svl-sf-w4';

  S.push(K.lesson({
    level: 'adv', id: 'step-functions', title: 'Step Functions: Retries and Sagas', pillar: 'Workflows', file: 'order_flow.yaml', lang: 'yaml',
    tag: 'A <b>state machine</b> moves the flow out of your code: each step is a state, <b>Retry</b> handles brief errors with backoff, and <b>Catch</b> runs a compensating step when a later step fails for good.',
    code: [
      'StartAt: ReserveStock',
      'States:',
      '  ReserveStock:',
      '    Type: Task',
      '    Resource: arn:aws:states:::lambda:invoke',
      '    Next: ChargeCard',
      '  ChargeCard:',
      '    Type: Task',
      '    Resource: arn:aws:states:::lambda:invoke',
      '    Retry:',
      '      - ErrorEquals: [PaymentTimeout]',
      '        IntervalSeconds: 2',
      '        MaxAttempts: 3',
      '        BackoffRate: 2',
      '    Catch:',
      '      - ErrorEquals: [States.ALL]',
      '        Next: ReleaseStock',
      '    Next: ShipOrder',
      '  ShipOrder:',
      '    Type: Task',
      '    Resource: arn:aws:states:::sqs:sendMessage',
      '    End: true',
      '  ReleaseStock:          # compensation',
      '    Type: Task',
      '    Resource: arn:aws:states:::lambda:invoke',
      '    Next: OrderFailed',
      '  OrderFailed:',
      '    Type: Fail',
      '    Error: PaymentDeclined'
    ].join('\n'),
    html: svg(
      W('svl-sf-w1', 'M 110 86 L 110 110') + W('svl-sf-w2', 'M 110 160 L 110 184') + W('svl-sf-w3', 'M 110 234 L 110 258') +
      W('svl-sf-w4', 'M 110 308 L 110 330') + W('svl-sf-w5', 'M 200 209 L 470 209') + W('svl-sf-w6', 'M 560 234 L 560 290')) +
      N('svl-sf-st', 20, 40, 180, 'Start', 'order H-5521', 'gray') +
      N('svl-sf-a', 20, 112, 180, 'ReserveStock', 'Lambda', 'blue') +
      N('svl-sf-b', 20, 186, 180, 'ChargeCard', 'Lambda', 'blue') +
      N('svl-sf-c', 20, 260, 180, 'ShipOrder', 'SQS message', 'blue') +
      N('svl-sf-ok', 20, 332, 180, 'Succeeded', 'Order shipped', 'green') +
      N('svl-sf-rel', 470, 186, 180, 'ReleaseStock', 'Undo the reservation', 'amber') +
      N('svl-sf-fail', 470, 292, 180, 'OrderFailed', 'Error: PaymentDeclined', 'red') +
      N('svl-sf-log', 230, 40, 550, 'Execution history', '–', 'purple') +
      K.label('svl-sf-note', 230, 120, '', 220) +
      K.moral('svl-sf-moral', 'Retry what is brief, compensate what is final, and see it all in the history'),
    init: { set: { 'svl-sf-logb': '–', 'svl-sf-note': '', 'svl-sf-bb': 'Lambda' } },
    steps: [
      { line: ['StartAt', 'States:'], show: sfAll,
        say: 'An order needs three steps: reserve stock, charge the card, ship. Instead of one Lambda calling the next, a <b>Step Functions state machine</b> describes the flow.' },
      { line: ['ReserveStock:', 'Next: ChargeCard'], show: sfAll + ' svl-sf-log', tone: { 'svl-sf-st': 'green', 'svl-sf-a': 'green' },
        set: { 'svl-sf-logb': 'ReserveStock ✓ 2 copies held' }, send: [['svl-sf-st', 'svl-sf-a', 'input']],
        say: 'Each <b>Task</b> state calls a service, here a Lambda function, and passes its output to the next state. The service keeps the state between steps, not your code.' },
      { line: ['ChargeCard:', 'Retry:', 'ErrorEquals: [PaymentTimeout]'], show: '+ svl-sf-note', tone: { 'svl-sf-b': 'amber' },
        set: { 'svl-sf-bb': 'PaymentTimeout', 'svl-sf-logb': 'ReserveStock ✓ · ChargeCard ✗ PaymentTimeout', 'svl-sf-note': 'The payment provider was slow for a moment.' },
        say: 'The card charge times out: the payment provider was briefly slow. That is a <b>temporary</b> error, worth trying again.' },
      { line: ['IntervalSeconds: 2', 'MaxAttempts: 3', 'BackoffRate: 2'], show: '+', tone: { 'svl-sf-b': 'amber' },
        set: { 'svl-sf-bb': 'Retry in ' + SF.waits.join(' s, ') + ' s', 'svl-sf-note': 'Waits grow: 2 × 2<sup>n</sup>. Total ' + SF.waitSum + ' s.' },
        say: '<b>Retry</b> waits 2 s, then 4 s, then 8 s (interval × backoff rate each time): up to 3 retries and ' + SF.waitSum + ' s in total. Growing waits give the provider time to recover.' },
      { line: ['Next: ShipOrder', 'ShipOrder:', 'End: true'], show: sfAll + ' svl-sf-log svl-sf-note', tone: { 'svl-sf-st': 'green', 'svl-sf-a': 'green', 'svl-sf-b': 'green', 'svl-sf-c': 'green' },
        set: { 'svl-sf-bb': 'Charged on retry 2', 'svl-sf-logb': 'ReserveStock ✓ · ChargeCard ✓ (retry 2) · ShipOrder ✓', 'svl-sf-note': 'No retry loop in any Lambda code.' },
        send: [['svl-sf-b', 'svl-sf-c', 'paid']],
        say: 'The second retry succeeds and the flow continues to <b>ShipOrder</b>, which sends a message to the warehouse queue directly, with no Lambda in between.' },
      { line: ['Catch:', 'States.ALL', 'Next: ReleaseStock'], show: 'svl-sf-st svl-sf-a svl-sf-b svl-sf-w1 svl-sf-w2 svl-sf-w5 svl-sf-rel svl-sf-log svl-sf-note',
        tone: { 'svl-sf-st': 'green', 'svl-sf-a': 'green', 'svl-sf-b': 'red' },
        set: { 'svl-sf-bb': 'CardDeclined', 'svl-sf-logb': 'Order H-5522 · ReserveStock ✓ · ChargeCard ✗ CardDeclined', 'svl-sf-note': 'Declined is <b>final</b>: retrying will not help.' },
        send: [['svl-sf-b', 'svl-sf-rel', 'error', 'bad']],
        say: 'Another order: the card is <b>declined</b>. Retry does not match that error, so <b>Catch</b> takes over and jumps to ReleaseStock.' },
      { line: ['ReleaseStock:', '# compensation'], show: '+', tone: { 'svl-sf-rel': 'green' },
        set: { 'svl-sf-logb': 'H-5522 · ChargeCard ✗ · ReleaseStock ✓ (2 copies back)', 'svl-sf-note': 'A <b>saga</b>: each step has an undo step.' },
        say: 'Stock was already reserved, so it must be given back. This <b>compensating</b> step is the heart of the <b>saga pattern</b>: no shared transaction, but every step has an undo.' },
      { line: ['OrderFailed:', 'Type: Fail'], show: '+ svl-sf-w6 svl-sf-fail', tone: { 'svl-sf-rel': 'green' },
        set: { 'svl-sf-logb': 'H-5522 · ReleaseStock ✓ · OrderFailed (PaymentDeclined)' },
        say: 'The execution ends in a <b>Fail</b> state with a clear error name, which alarms and dashboards can count. Every step and its input and output stays in the <b>execution history</b>.' },
      { line: 'StartAt', show: sfAll + ' svl-sf-w5 svl-sf-w6 svl-sf-rel svl-sf-fail svl-sf-moral',
        tone: { 'svl-sf-st': 'gray', 'svl-sf-a': 'blue', 'svl-sf-b': 'blue', 'svl-sf-c': 'blue', 'svl-sf-rel': 'amber' }, set: { 'svl-sf-bb': 'Lambda' },
        say: '<b>Standard</b> workflows (up to a year, billed per state transition) suit orders like this; <b>Express</b> workflows (up to 5 minutes, billed per run and duration) suit high-volume short flows.' }
    ]
  }));

  /* ======================= 8. Idempotency with conditional writes ======================= */
  var ID = { amount: 4800, ttlH: 24 };
  ID.charges = { without: 2, withKey: 1 };
  if (ID.charges.without * ID.amount !== 9600 || ID.ttlH * 3600 !== 86400) throw new Error('idempotency: data');

  S.push(K.lesson({
    level: 'adv', id: 'idempotency', title: 'Idempotency with Conditional Writes', pillar: 'Reliability', file: 'pay.py',
    tag: 'Retries mean the same event can arrive <b>twice</b>. An <b>idempotency key</b> stored with a DynamoDB <b>conditional write</b> makes the second run return the first result instead of charging again.',
    code: [
      'class ConditionFailed(Exception): pass',
      'TABLE = {}   # stand-in for a DynamoDB table',
      '',
      'def put_if_absent(key, item):',
      '    # real call: put_item(..., ConditionExpression=',
      '    #     "attribute_not_exists(pk)")',
      '    if key in TABLE:',
      '        raise ConditionFailed(key)',
      '    TABLE[key] = item',
      '',
      'CHARGES = []',
      'def handler(event):',
      '    key = "PAY#" + event["idempotency_key"]',
      '    try:',
      '        put_if_absent(key, {"status": "IN_PROGRESS", "ttl_h": 24})',
      '    except ConditionFailed:',
      '        return TABLE[key].get("result", "still running")',
      '    CHARGES.append(event["amount"])          # the side effect',
      '    TABLE[key].update(status="DONE", result="charged 4800")',
      '    return TABLE[key]["result"]',
      '',
      'e = {"idempotency_key": "ord-7781", "amount": 4800}',
      'print(handler(e), handler(e), len(CHARGES))  # charged 4800 charged 4800 1'
    ].join('\n'),
    html: svg(W('svl-id-w1', 'M 190 120 L 290 120') + W('svl-id-w2', 'M 510 120 L 590 120') + W('svl-id-w3', 'M 400 170 L 400 230')) +
      N('svl-id-ev1', 20, 70, 170, 'Event (try 1)', 'ord-7781 · ¥4,800', 'blue') +
      N('svl-id-ev2', 20, 170, 170, 'Event (try 2)', 'ord-7781 · ¥4,800', 'amber') +
      N('svl-id-fn', 290, 70, 220, 'Lambda: pay', 'Waiting', 'purple') +
      N('svl-id-psp', 590, 70, 190, 'Payment provider', 'Charges: 0', 'gray') +
      N('svl-id-tb', 290, 232, 220, 'Idempotency table', 'Empty', 'green') +
      N('svl-id-cust', 590, 232, 190, 'Customer card', 'Charged ¥0', 'gray') +
      K.label('svl-id-note', 20, 290, '', 250) +
      K.moral('svl-id-moral', 'Make the side effect happen once, however often the event arrives'),
    init: { set: { 'svl-id-fnb': 'Waiting', 'svl-id-pspb': 'Charges: 0', 'svl-id-tbb': 'Empty', 'svl-id-custb': 'Charged ¥0', 'svl-id-note': '' } },
    steps: [
      { line: ['CHARGES = []', 'CHARGES.append'], show: 'svl-id-ev1 svl-id-fn svl-id-psp svl-id-cust svl-id-w1 svl-id-w2 svl-id-note',
        set: { 'svl-id-fnb': 'Charging…', 'svl-id-pspb': 'Charges: 1', 'svl-id-custb': 'Charged ¥4,800', 'svl-id-note': 'The charge worked, but the reply was lost.' },
        send: [['svl-id-ev1', 'svl-id-fn', 'event'], ['svl-id-fn', 'svl-id-psp', '¥4,800']], tone: { 'svl-id-fn': 'red' },
        say: 'Order ord-7781 is charged ¥4,800. Then the function <b>times out</b> before it can confirm: the charge happened, but the system does not know it.' },
      { line: 'CHARGES.append', show: '+ svl-id-ev2', tone: { 'svl-id-fn': 'red', 'svl-id-cust': 'red' },
        set: { 'svl-id-fnb': 'Retry runs the same code', 'svl-id-pspb': 'Charges: 2', 'svl-id-custb': 'Charged <b>¥9,600</b>', 'svl-id-note': 'At-least-once delivery + side effect = <b>double charge</b>.' },
        send: [['svl-id-ev2', 'svl-id-fn', 'retry', 'bad'], ['svl-id-fn', 'svl-id-psp', '¥4,800', 'bad']],
        say: 'The queue retries, as designed. Without protection the code charges <b>again</b>: the customer pays ¥9,600 for one order. An angry phone call follows.' },
      { line: ['key = "PAY#"', 'def handler'], show: 'svl-id-ev1 svl-id-fn svl-id-psp svl-id-cust svl-id-tb svl-id-w1 svl-id-w2 svl-id-w3 svl-id-note',
        tone: { 'svl-id-fn': 'purple', 'svl-id-cust': 'gray' },
        set: { 'svl-id-fnb': 'key = <code>PAY#ord-7781</code>', 'svl-id-pspb': 'Charges: 0', 'svl-id-custb': 'Charged ¥0', 'svl-id-note': 'The key comes from the <b>business</b> (order id), not a random id per try.' },
        say: 'Fix: give each operation an <b>idempotency key</b> that stays the same on every retry, such as the order id, and record it before doing the side effect.' },
      { line: ['put_if_absent(key, {"status"', 'ConditionExpression', 'attribute_not_exists'], show: '+', tone: { 'svl-id-tb': 'green' },
        set: { 'svl-id-tbb': '<code>PAY#ord-7781</code> · IN_PROGRESS', 'svl-id-note': 'The write succeeds only if the key is <b>new</b>.' },
        send: [['svl-id-fn', 'svl-id-tb', 'put if absent']],
        say: 'A <b>conditional write</b> with <code>attribute_not_exists(pk)</code> stores the key only if it is not there yet. DynamoDB checks and writes in one atomic step, so two runs cannot both win.' },
      { line: ['CHARGES.append', 'status="DONE"'], show: '+', tone: { 'svl-id-fn': 'green' },
        set: { 'svl-id-fnb': 'Charged once', 'svl-id-pspb': 'Charges: 1', 'svl-id-custb': 'Charged ¥4,800', 'svl-id-tbb': '<code>PAY#ord-7781</code> · DONE · result saved' },
        send: [['svl-id-fn', 'svl-id-psp', '¥4,800', 'ok']],
        say: 'Only the winner charges the card, then saves the <b>result</b> next to the key.' },
      { line: ['except ConditionFailed', 'return TABLE[key].get("result"'], show: '+ svl-id-ev2', tone: { 'svl-id-fn': 'green', 'svl-id-tb': 'amber' },
        set: { 'svl-id-fnb': 'Condition failed → return saved result', 'svl-id-note': 'The retry gets the <b>same answer</b>, with no new charge.' },
        send: [['svl-id-ev2', 'svl-id-fn', 'retry'], ['svl-id-tb', 'svl-id-fn', 'DONE']],
        say: 'The retry arrives. Its conditional write <b>fails</b> because the key exists, so it returns the saved result. Charges stay at <b>1</b>.' },
      { line: ['"still running"', '"ttl_h": 24'], show: '+', tone: { 'svl-id-tb': 'green' },
        set: { 'svl-id-tbb': 'IN_PROGRESS → "still running" · TTL 24 h', 'svl-id-note': 'Old keys expire with <b>DynamoDB TTL</b>.' },
        say: 'If a retry arrives while the first run is still working, it sees IN_PROGRESS and backs off. A <b>TTL</b> attribute lets DynamoDB delete old keys after 24 hours, at no extra cost.' },
      { line: 'print(handler(e)', show: 'svl-id-ev1 svl-id-ev2 svl-id-fn svl-id-psp svl-id-tb svl-id-cust svl-id-w1 svl-id-w2 svl-id-w3 svl-id-note',
        set: { 'svl-id-note': 'Powertools for AWS Lambda has a ready-made <b>idempotency</b> utility.' },
        say: 'Two calls, one charge, two identical answers. You need not build this by hand: the <b>Powertools for AWS Lambda</b> library offers an idempotency utility on a DynamoDB table.' },
      { line: 'def handler', show: 'svl-id-ev1 svl-id-ev2 svl-id-fn svl-id-psp svl-id-tb svl-id-cust svl-id-moral',
        say: 'In serverless, assume <b>at-least-once</b> delivery everywhere. Idempotent handlers turn retries from a risk into a safety net.' }
    ]
  }));

  /* ======================= 9. Concurrency, throttles and cold starts ======================= */
  var CC = { durS: 0.25, normalRps: 200, saleRps: 5000, account: 1000, reserved: 100, cold: 0.01 };
  CC.normal = CC.normalRps * CC.durS;
  CC.sale = CC.saleRps * CC.durS;
  CC.otherLeft = CC.account - CC.reserved;
  if (CC.normal !== 50 || CC.sale !== 1250 || CC.otherLeft !== 900) throw new Error('concurrency: data');
  var ccW = function (v) { return K.pct(v / 1400); };

  S.push(K.lesson({
    level: 'adv', id: 'concurrency', title: 'Concurrency, Throttles and Cold Starts', pillar: 'Scale', file: 'capacity.py',
    tag: '<b>Concurrency = requests per second × duration.</b> Every function in a Region shares one account limit, so plan it: reserve capacity for what matters, buffer spikes, and warm only what must be fast.',
    code: [
      'DURATION_S = 0.25',
      'ACCOUNT_LIMIT = 1000        # default per Region (raise by request)',
      '',
      'def concurrency(rps, dur=DURATION_S):',
      '    return rps * dur',
      '',
      'print(concurrency(200))     # normal day: 50',
      'print(concurrency(5000))    # flash sale: 1250 > 1000',
      '',
      'RESERVED = {"checkout": 100}  # guaranteed AND capped',
      'others = ACCOUNT_LIMIT - sum(RESERVED.values())   # 900',
      '',
      '# Options for the spike',
      '# 1. Queue writes in SQS; workers drain at a steady pace',
      '# 2. Provisioned concurrency: N environments kept warm (paid hourly)',
      '# 3. SnapStart (Java, Python, .NET): restore a saved snapshot',
      '# 4. Smaller package, init less, pick arm64 for cost'
    ].join('\n'),
    html:
      K.bar('svl-cc-b1', 20, 60, 560, 'Normal day: 200 rps', 'green') +
      K.bar('svl-cc-b2', 20, 100, 560, 'Flash sale: 5,000 rps', 'red') +
      K.bar('svl-cc-b3', 20, 140, 560, 'Account limit', 'gray') +
      K.label('svl-cc-l', 20, 28, 'Concurrent executions needed (0 to 1,400)', 560) +
      N('svl-cc-f', 600, 28, 180, 'Formula', 'rps × seconds', 'blue') +
      N('svl-cc-res', 20, 190, 360, 'Account pool: 1,000', '–', 'purple') +
      N('svl-cc-opt', 400, 190, 380, 'Options', '–', 'amber') +
      K.label('svl-cc-note', 20, 330, '', 760) +
      K.moral('svl-cc-moral', 'Do the math before launch day: rps × duration against the limit'),
    init: { set: { 'svl-cc-fb': 'rps × seconds', 'svl-cc-resb': '–', 'svl-cc-optb': '–', 'svl-cc-note': '', 'svl-cc-b1v': '', 'svl-cc-b2v': '', 'svl-cc-b3v': '' } },
    steps: [
      { line: ['def concurrency', 'return rps * dur'], show: 'svl-cc-f svl-cc-note',
        set: { 'svl-cc-fb': '<b>rps × duration</b>', 'svl-cc-note': 'Each environment serves one request at a time.' },
        say: 'Since one environment handles one request at a time, the number running at once is <b>requests per second × average duration</b>.' },
      { line: 'print(concurrency(200))', show: '+ svl-cc-l svl-cc-b1', set: { 'svl-cc-b1v': '50', 'svl-cc-fb': '200 × 0.25 s = <b>50</b>' },
        css: { 'svl-cc-b1f|width': ccW(CC.normal) },
        say: 'On a normal day the store gets 200 requests per second, each taking 0.25 s: only <b>50</b> concurrent executions.' },
      { line: ['ACCOUNT_LIMIT', 'print(concurrency(5000))'], show: '+ svl-cc-b2 svl-cc-b3',
        set: { 'svl-cc-b2v': '1,250', 'svl-cc-b3v': '1,000', 'svl-cc-fb': '5,000 × 0.25 s = <b>1,250</b>', 'svl-cc-note': '250 over the limit → <b>throttled</b> (429 via API Gateway).' },
        css: { 'svl-cc-b1f|width': ccW(CC.normal), 'svl-cc-b2f|width': ccW(CC.sale), 'svl-cc-b3f|width': ccW(CC.account) },
        say: 'A flash sale brings 5,000 rps: <b>1,250</b> needed. The default account limit is <b>1,000</b> per Region, shared by all functions. The extra calls are <b>throttled</b>.' },
      { line: ['RESERVED =', 'others ='], show: '+ svl-cc-res',
        set: { 'svl-cc-resb': F('checkout (reserved)', '100') + F('all other functions', '900'), 'svl-cc-note': 'Reserved = a floor <b>and</b> a ceiling for one function.' },
        say: '<b>Reserved concurrency</b> sets aside 100 for checkout, so a busy image resizer cannot starve it. It is also a cap: checkout can never use more than 100.' },
      { line: '# 1. Queue writes', show: '+ svl-cc-opt', tone: { 'svl-cc-opt': 'green' },
        set: { 'svl-cc-optb': '<b>1. Buffer</b>: accept the order into SQS, process at 300/s', 'svl-cc-note': 'The queue absorbs the spike; nothing is lost.' },
        say: 'Option 1: put orders into <b>SQS</b> and let workers drain them at a steady pace with a set maximum concurrency. Customers get "order received" at once.' },
      { line: '# 2. Provisioned concurrency', show: '+', tone: { 'svl-cc-opt': 'amber' },
        set: { 'svl-cc-optb': '<b>2. Provisioned concurrency</b>: 200 warm environments from 09:50 to 11:00', 'svl-cc-note': 'No cold starts for these, but you pay per hour even when idle.' },
        say: 'Option 2: <b>provisioned concurrency</b> keeps environments initialised before traffic arrives. Schedule it for the sale window only, because it is billed while it is on.' },
      { line: ['# 3. SnapStart', '# 4. Smaller package'], show: '+', tone: { 'svl-cc-opt': 'blue' },
        set: { 'svl-cc-optb': '<b>3. SnapStart</b> · <b>4. Lean init</b>: fewer libraries, lazy imports', 'svl-cc-note': 'About 1% of calls here are cold starts; make each one cheaper.' },
        say: 'Options 3 and 4 make each cold start shorter: <b>SnapStart</b> restores a saved snapshot, and a smaller package with less init work starts faster.' },
      { line: 'ACCOUNT_LIMIT', show: 'svl-cc-l svl-cc-b1 svl-cc-b2 svl-cc-b3 svl-cc-f svl-cc-res svl-cc-opt svl-cc-note', tone: { 'svl-cc-opt': 'green' },
        set: { 'svl-cc-optb': 'Also: ask for a <b>quota increase</b> weeks before the sale', 'svl-cc-note': 'Service Quotas console: check the current value, request more, load-test.' },
        say: 'The account limit is a <b>soft quota</b>: request an increase well before launch, then <b>load-test</b>. Remember downstream limits too: the database must handle the same peak.' },
      { line: 'def concurrency', show: 'svl-cc-l svl-cc-b1 svl-cc-b2 svl-cc-b3 svl-cc-f svl-cc-res svl-cc-moral',
        say: '"Serverless scales automatically" is true only up to the limits. Capacity planning still matters: it just uses <b>one simple formula</b>.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'step-functions': {
      facts: [['Amazon States Language', 'JSON (or YAML in SAM) that defines states: Task, Choice, Parallel, Map, Wait, Pass, Succeed, Fail'],
        ['Retry', 'ErrorEquals, IntervalSeconds, MaxAttempts, BackoffRate (and optional MaxDelaySeconds, JitterStrategy)'],
        ['Catch', 'Sends matching errors to a fallback state, often a compensating step'],
        ['Standard vs Express', 'Standard: up to 1 year, exactly-once steps, per-transition billing. Express: up to 5 minutes, at-least-once (async) or at-most-once (sync), per-request billing']],
      pitfalls: ['Retrying errors that will never succeed (declined card, bad input) and wasting time and money.',
        'Putting a whole flow inside one Lambda, which then hits the 15-minute limit and hides progress.',
        'Passing large payloads between states: the limit is 256 KB, so pass a pointer to S3 instead.'],
      uses: ['Order and booking flows with compensation (sagas).', 'Batch jobs with the Map state processing thousands of files in parallel.'],
      interview: [{ q: 'What is a saga?', a: 'A long business transaction split into local steps, each with a compensating action that undoes it if a later step fails, instead of one distributed lock or transaction.' },
        { q: 'Why use Step Functions instead of Lambda calling Lambda?', a: 'The state, retries, timeouts and error paths are declared and visible in the execution history; functions stay small and you avoid paying for a function that waits.' }]
    },
    'idempotency': {
      facts: [['Idempotent', 'Running an operation twice has the same effect as running it once'],
        ['Conditional write', 'put_item or update_item with a ConditionExpression; fails with ConditionalCheckFailedException if false'],
        ['At-least-once', 'Async invokes, SQS standard queues and streams can deliver an event more than once'],
        ['TTL', 'A DynamoDB attribute with an expiry time; expired items are deleted in the background for free']],
      pitfalls: ['Using a random id generated inside the handler as the key: it changes on every retry.',
        'Checking with a read and then writing: two runs can both read "absent" at the same moment.',
        'Saving the key only after the side effect, so a crash in between still repeats it.'],
      uses: ['Payments, refunds, sending emails and creating accounts.', 'Webhooks from partners who retry until they receive a 200.'],
      interview: [{ q: 'Why a conditional write and not "read then write"?', a: 'The condition is checked and the write is made atomically on the server, so two concurrent runs cannot both succeed; read-then-write has a race.' },
        { q: 'Where does the idempotency key come from?', a: 'From the business operation or the caller, such as an order id or an Idempotency-Key header, so it stays the same on every retry.' }]
    },
    'concurrency': {
      facts: [['Account concurrency', 'Default 1,000 concurrent executions per Region, shared by all functions; a soft quota'],
        ['Reserved concurrency', 'Guarantees and caps one function’s share; setting it to 0 stops the function'],
        ['Provisioned concurrency', 'Pre-initialised environments, billed while configured, for steady low latency'],
        ['Scaling rate', 'Each function can add up to 1,000 concurrent executions every 10 seconds (as of 2024)']],
      pitfalls: ['Forgetting that a test or batch job in the same account and Region uses the same pool as production.',
        'Scaling Lambda far beyond what the database or a partner API can take.',
        'Leaving provisioned concurrency on all month for a one-hour peak.'],
      uses: ['Ticket sales, campaign launches and year-end sales with sharp peaks.', 'Protecting a critical function from noisy neighbours with reserved concurrency.'],
      interview: [{ q: 'How do you estimate concurrency?', a: 'Peak requests per second times average duration in seconds; compare it with the account quota and the downstream limits.' },
        { q: 'Reserved or provisioned concurrency?', a: 'Reserved sets aside and caps capacity at no extra cost; provisioned keeps environments warm to avoid cold starts and costs money while on.' }]
    }
  });
})();

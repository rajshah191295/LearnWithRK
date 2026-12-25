/* Serverless on AWS track: Real world lessons (level 'pro'): a flash-sale incident, a cost review for a
 * client, and a serverless project for a Japanese retailer.
 * Stage is 800 x 450 px. Lessons are built with SVL.lesson (kit.js): every step paints its full end state.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Prices are example list prices (US East) for teaching; check the official AWS pricing pages.
 * People, companies and figures are fictional examples (Kumo Tickets, Minato Mart). */
(function () {
  'use strict';
  var K = window.SVL, svg = LL.svg;
  var N = K.node, F = K.field, W = K.wire;
  var S = [];

  /* ======================= 10. Incident: the 10:00 ticket sale ======================= */
  var FS = { writes: 3000, partWcu: 1000, shards: 10 };
  FS.over = FS.writes / FS.partWcu;
  FS.perShard = FS.writes / FS.shards;
  if (FS.over !== 3 || FS.perShard !== 300) throw new Error('flash-sale-incident: data');
  var fsTl = ['10:00', '10:01', '10:03', '10:09', '10:25'];
  var fsAll = 'svl-fs-api svl-fs-fn svl-fs-db svl-fs-w1 svl-fs-w2';

  S.push(K.lesson({
    level: 'pro', id: 'flash-sale-incident', title: 'Incident: The 10:00 Ticket Sale', pillar: 'Operations', file: 'postmortem.py',
    tag: 'A concert sale opens at 10:00 JST and checkout fails. The cause is not Lambda but a <b>hot partition</b> in DynamoDB, made worse by <b>retries</b>. Follow the timeline, the fix and the blameless postmortem.',
    code: [
      '# Kumo Tickets · postmortem data (fictional)',
      'WRITES_PER_S = 3000          # seat holds at 10:00',
      'PARTITION_WCU = 1000         # max writes/s on one partition key (1 KB items)',
      '',
      '# Before: every seat hold for the concert used ONE key',
      'pk_before = "EVENT#1001"',
      'print(WRITES_PER_S / PARTITION_WCU)   # 3.0 x over -> throttled',
      '',
      '# Retries without jitter made it worse',
      'retry = {"max_attempts": 5, "jitter": False}',
      '',
      '# After: spread writes across 10 shard keys',
      'SHARDS = 10',
      'def pk_after(seat_no):',
      '    return f"EVENT#1001#{seat_no % SHARDS}"',
      'print(WRITES_PER_S / SHARDS)          # 300 per key: fine',
      '',
      '# And buffer: API -> SQS -> worker (max concurrency 50)',
      'actions = ["shard keys", "SQS buffer", "retry with jitter",',
      '           "alarm on ThrottledRequests", "load test at 2x"]'
    ].join('\n'),
    html: svg(W('svl-fs-w1', 'M 170 110 L 230 110') + W('svl-fs-w2', 'M 400 110 L 460 110') +
      W('svl-fs-w3', 'M 315 160 L 315 186') + W('svl-fs-w4', 'M 400 214 L 460 160')) +
      N('svl-fs-api', 20, 70, 150, 'API Gateway', '6,000 rps', 'blue') +
      N('svl-fs-fn', 230, 70, 170, 'Lambda: hold-seat', 'OK', 'purple') +
      N('svl-fs-db', 460, 70, 320, 'DynamoDB: seats', 'OK', 'green') +
      N('svl-fs-q', 230, 186, 170, 'SQS: seat-holds', 'Buffer', 'amber') +
      fsTl.map(function (t, i) { return K.chip('svl-fs-t' + i, 20 + i * 152, 270, '<b>' + t + '</b>', 'gray'); }).join('') +
      K.label('svl-fs-tl', 20, 336, '', 760) +
      N('svl-fs-pm', 460, 186, 320, 'Postmortem actions', '–', 'gray') +
      K.moral('svl-fs-moral', 'Find the real bottleneck, fix the design, and write it down without blame'),
    init: { set: { 'svl-fs-fnb': 'OK', 'svl-fs-dbb': 'OK', 'svl-fs-apib': '6,000 rps', 'svl-fs-pmb': '–', 'svl-fs-tl': '' } },
    steps: [
      { line: ['WRITES_PER_S', '# Kumo Tickets'], show: fsAll + ' svl-fs-t0 svl-fs-tl', tone: { 'svl-fs-t0': 'blue' },
        set: { 'svl-fs-tl': '<b>10:00</b> Sale opens. 6,000 requests per second arrive, about 3,000 of them seat holds.' },
        send: [['svl-fs-api', 'svl-fs-fn', 'hold'], ['svl-fs-fn', 'svl-fs-db', 'write']],
        say: 'Kumo Tickets opens sales for a popular concert at <b>10:00 JST</b>. Traffic jumps from almost nothing to 6,000 requests per second.' },
      { line: 'print(WRITES_PER_S / PARTITION_WCU)', show: '+ svl-fs-t1', tone: { 'svl-fs-t1': 'red', 'svl-fs-db': 'red', 'svl-fs-fn': 'amber' },
        set: { 'svl-fs-dbb': '<b>ThrottlingException</b> on EVENT#1001', 'svl-fs-fnb': 'Errors 38% · duration up', 'svl-fs-tl': '<b>10:01</b> Checkout errors on social media. Lambda is fine; DynamoDB rejects writes.' },
        say: 'One minute later, errors. The on-call engineer sees Lambda running normally, but DynamoDB returns <b>throttling</b> errors for one key.' },
      { line: ['pk_before', 'PARTITION_WCU'], show: '+ svl-fs-t2', tone: { 'svl-fs-t2': 'amber', 'svl-fs-db': 'red' },
        set: { 'svl-fs-dbb': 'One key: 3,000 writes/s · limit 1,000 → <b>3× over</b>', 'svl-fs-tl': '<b>10:03</b> Cause found: every seat hold writes to the same partition key.' },
        say: 'The cause: every seat hold uses <b>one partition key</b>, EVENT#1001. A single partition takes at most about <b>1,000 writes per second</b>, even in on-demand mode. 3,000 is three times that.' },
      { line: ['retry = {', 'jitter'], show: '+', tone: { 'svl-fs-fn': 'red', 'svl-fs-api': 'red' },
        set: { 'svl-fs-fnb': 'Clients retry 5× at the same moment', 'svl-fs-apib': '6,000 → 11,000 rps', 'svl-fs-tl': '<b>10:03</b> Retries without jitter: every client retries in step, so the load almost doubles.' },
        say: 'It gets worse: the app retries up to 5 times <b>without jitter</b>, so thousands of clients retry at the same instant. The retries become a second wave of traffic.' },
      { line: ['# And buffer', 'pk_after', 'SHARDS = 10'], show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-t0 svl-fs-t1 svl-fs-t2 svl-fs-t3 svl-fs-tl',
        tone: { 'svl-fs-t3': 'green', 'svl-fs-fn': 'purple', 'svl-fs-api': 'blue', 'svl-fs-db': 'amber' },
        set: { 'svl-fs-fnb': 'Returns "queued" at once', 'svl-fs-apib': '6,000 rps', 'svl-fs-dbb': 'Worker writes at a steady pace', 'svl-fs-tl': '<b>10:09</b> Mitigation: a feature flag sends holds to SQS; a worker writes them at a steady pace.' },
        send: [['svl-fs-fn', 'svl-fs-q', 'hold'], ['svl-fs-q', 'svl-fs-db', 'batch']],
        say: 'Mitigation first: a prepared flag sends seat holds into an <b>SQS queue</b>. Customers see "your seats are being held", and a worker with capped concurrency writes them steadily.' },
      { line: ['def pk_after', 'return f"EVENT#1001#', 'print(WRITES_PER_S / SHARDS)'], show: '+ svl-fs-t4', tone: { 'svl-fs-t4': 'green', 'svl-fs-db': 'green' },
        set: { 'svl-fs-dbb': '10 keys × 300 writes/s each', 'svl-fs-tl': '<b>10:25</b> Fix deployed: seat holds use 10 shard keys, 300 writes per second each.' },
        say: 'The real fix is in the key design: <b>write sharding</b>. Adding <code>seat_no % 10</code> to the key spreads writes over 10 keys, about <b>300 per second</b> each.' },
      { line: ['actions =', '"alarm on ThrottledRequests"'], show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-pm', tone: { 'svl-fs-pm': 'blue' },
        set: { 'svl-fs-pmb': '1. Shard hot keys<br>2. SQS buffer for peaks<br>3. Exponential backoff <b>with jitter</b><br>4. Alarm on DynamoDB throttles<br>5. Load test at 2× the forecast' },
        say: 'The <b>postmortem</b> lists actions with owners and dates. It is <b>blameless</b>: it asks why the design allowed this, not who made a mistake.' },
      { line: '# Before', show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-pm svl-fs-tl',
        set: { 'svl-fs-tl': 'In Japan, a short <b>apology notice</b> (お詫び) with the impact and the next step is expected quickly. Agree the wording with the business side before the next sale.' },
        say: 'Customer communication matters too. Japanese users expect a prompt, clear <b>apology notice</b> with what happened and what changes next time; prepare a template in advance.' },
      { line: '# After', show: fsAll + ' svl-fs-q svl-fs-w3 svl-fs-w4 svl-fs-moral', tone: { 'svl-fs-db': 'green' },
        set: { 'svl-fs-dbb': 'Sharded keys · alarms on' },
        say: 'Serverless removed the servers, not the <b>limits</b>. The lesson of the day: know each service’s limits, and test the peak before customers do.' }
    ]
  }));

  /* ======================= 11. Cost review for a client ======================= */
  var CR = { memGb: 0.5, durS: 0.2, gbs: 0.0000166667, gbsArm: 0.0000133334, req: 0.20, api: 1.00, container: 300, month: 30 * 86400 };
  var crCost = function (rps, gbsPrice) {
    var n = rps * CR.month;
    return n / 1e6 * CR.req + CR.memGb * CR.durS * n * (gbsPrice || CR.gbs) + n / 1e6 * CR.api;
  };
  var CR_RPS = [2, 20, 50];
  var CR_V = CR_RPS.map(function (r) { return crCost(r); });
  var CR_ARM = crCost(50, CR.gbsArm);
  var CR_BREAK = CR.container / (crCost(1));
  if (CR_V.map(function (v) { return v.toFixed(2); }).join() !== '14.86,148.61,371.52' || CR_ARM.toFixed(2) !== '328.32' ||
    Math.round(CR_BREAK) !== 40) throw new Error('cost-review: data');
  var crW = function (v) { return K.pct(v / 400); };

  S.push(K.lesson({
    level: 'pro', id: 'cost-review', title: 'Cost Review: Serverless or Containers?', pillar: 'Cost', file: 'cost_model.py',
    tag: 'A client asks whether to stay serverless. Model the bill: pay-per-use is cheap for <b>low or spiky</b> traffic, while a busy, <b>steady</b> API can be cheaper on containers. Include the cost of people, not only AWS.',
    code: [
      '# Example list prices (US East); check the official pricing pages',
      'REQ = 0.20 / 1e6          # Lambda, per request',
      'GBS = 0.0000166667        # Lambda x86, per GB-second',
      'API = 1.00 / 1e6          # HTTP API, per request',
      'MONTH = 30 * 86400',
      '',
      'def serverless(rps, mem_gb=0.5, dur_s=0.2, gbs=GBS):',
      '    n = rps * MONTH',
      '    return n * REQ + mem_gb * dur_s * n * gbs + n * API',
      '',
      'for rps in (2, 20, 50):',
      '    print(rps, round(serverless(rps), 2))   # 14.86 148.61 371.52',
      '',
      'CONTAINERS = 300          # example: 2 tasks + load balancer, flat',
      'print(round(CONTAINERS / serverless(1)))    # break-even ~40 rps',
      'print(round(serverless(50, gbs=0.0000133334), 2))  # arm64: 328.32'
    ].join('\n'),
    html:
      K.label('svl-cr-l', 20, 28, 'Monthly AWS cost (example prices, $0 to $400)', 560) +
      CR_RPS.map(function (r, i) { return K.bar('svl-cr-b' + i, 20, 60 + i * 38, 560, 'Serverless at ' + r + ' rps', i === 2 ? 'amber' : 'green'); }).join('') +
      K.bar('svl-cr-bc', 20, 174, 560, 'Containers (flat)', 'blue') +
      K.bar('svl-cr-ba', 20, 212, 560, 'Serverless at 50 rps, arm64', 'purple') +
      N('svl-cr-f', 600, 28, 180, 'Per month', '–', 'gray') +
      N('svl-cr-ppl', 20, 254, 370, 'Hidden costs', '–', 'red') +
      N('svl-cr-rec', 410, 254, 370, 'Recommendation', '–', 'green') +
      K.moral('svl-cr-moral', 'Model it with real traffic; count people and risk, not only the bill'),
    init: { set: { 'svl-cr-fb': '–', 'svl-cr-pplb': '–', 'svl-cr-recb': '–' } },
    steps: [
      { line: ['REQ =', 'GBS =', 'API ='], show: 'svl-cr-f', set: { 'svl-cr-fb': F('requests', '$0.20 / M') + F('GB-s', '$0.0000167') + F('HTTP API', '$1.00 / M') },
        say: 'The client, a small learning-app company, asks: "Our AWS bill is growing. Should we move to containers?" Start with the price inputs (example list prices).' },
      { line: ['def serverless', 'n = rps * MONTH', 'return n * REQ'], show: '+ svl-cr-l',
        set: { 'svl-cr-fb': 'requests + GB-seconds + API calls' },
        say: 'Serverless cost grows <b>in line with traffic</b>: requests × price, plus memory × duration, plus the API Gateway charge per call.' },
      { line: 'for rps in (2, 20, 50)', show: '+ svl-cr-b0 svl-cr-b1', set: { 'svl-cr-b0v': K.usd(CR_V[0], 2), 'svl-cr-b1v': K.usd(CR_V[1], 2), 'svl-cr-fb': '2 rps → ' + K.usd(CR_V[0], 2) + '<br>20 rps → ' + K.usd(CR_V[1], 2) },
        css: { 'svl-cr-b0f|width': crW(CR_V[0]), 'svl-cr-b1f|width': crW(CR_V[1]) },
        say: 'At an average of 2 requests per second the month costs about <b>' + K.usd(CR_V[0], 2) + '</b>; at 20 rps, about <b>' + K.usd(CR_V[1], 2) + '</b>. Nights and weekends cost nothing.' },
      { line: ['CONTAINERS = 300', 'print(rps, round'], show: '+ svl-cr-b2 svl-cr-bc', set: { 'svl-cr-b2v': K.usd(CR_V[2], 2), 'svl-cr-bcv': K.usd(CR.container, 0), 'svl-cr-fb': '50 rps → ' + K.usd(CR_V[2], 2) + '<br>containers → ' + K.usd(CR.container, 0) },
        css: { 'svl-cr-b0f|width': crW(CR_V[0]), 'svl-cr-b1f|width': crW(CR_V[1]), 'svl-cr-b2f|width': crW(CR_V[2]), 'svl-cr-bcf|width': crW(CR.container) },
        say: 'Their real average is <b>50 rps</b>, steady all day: ' + K.usd(CR_V[2], 2) + '. A small always-on container setup costs about ' + K.usd(CR.container, 0) + ' flat in this example. Here containers look cheaper.' },
      { line: 'print(round(CONTAINERS / serverless(1)))', show: '+', set: { 'svl-cr-fb': 'Break-even ≈ <b>' + Math.round(CR_BREAK) + ' rps</b> average' },
        say: 'The <b>break-even</b> point is about ' + Math.round(CR_BREAK) + ' rps on average. Below it, or with sharp peaks and quiet hours, serverless wins; above it, steady load favours always-on capacity.' },
      { line: 'gbs=0.0000133334', show: '+ svl-cr-ba', set: { 'svl-cr-bav': K.usd(CR_ARM, 2), 'svl-cr-fb': 'arm64 saves ' + K.usd(CR_V[2] - CR_ARM, 2) + ' a month' },
        css: { 'svl-cr-baf|width': crW(CR_ARM) },
        say: 'Cheap fixes first: switching to <b>arm64</b> (Graviton) lowers the GB-second price by about 20%: ' + K.usd(CR_ARM, 2) + '. Tuning memory and cutting duration helps too.' },
      { line: 'CONTAINERS = 300', show: '+ svl-cr-ppl', set: { 'svl-cr-pplb': 'Containers: patching images, scaling rules, on-call for capacity, about <b>2–4 engineer-days a month</b> for this team' },
        say: 'The AWS bill is not the whole cost. Containers need image patching, scaling rules and capacity on-call. For a team of four, <b>a few engineer-days a month</b> costs far more than the ' + K.usd(CR_V[2] - CR.container, 0) + ' difference.' },
      { line: 'for rps in (2, 20, 50)', show: '+ svl-cr-rec',
        set: { 'svl-cr-recb': '1. Stay serverless now; move to arm64<br>2. Cache hot reads to cut calls<br>3. Review again above ~150 rps steady' },
        say: 'The recommendation: stay serverless, apply the cheap fixes, and set a clear <b>trigger</b> for review. A decision with numbers and a trigger is easy for the client to approve.' },
      { line: 'def serverless', show: 'svl-cr-l svl-cr-b0 svl-cr-b1 svl-cr-b2 svl-cr-bc svl-cr-ba svl-cr-f svl-cr-moral',
        say: 'Neither option is always cheaper. Model your <b>own traffic</b>, add the people cost, and write down when you will look again.' }
    ]
  }));

  /* ======================= 12. A project for a Japanese retailer ======================= */
  var JP = { weeks: [2, 3, 4, 2, 1] };
  JP.total = JP.weeks.reduce(function (s, w) { return s + w; }, 0);
  if (JP.total !== 12) throw new Error('japan-project: data');
  var jpAll = 'svl-jp-app svl-jp-api svl-jp-fn svl-jp-db svl-jp-w1 svl-jp-w2 svl-jp-w3';

  S.push(K.lesson({
    level: 'pro', id: 'japan-project', title: 'Project: A Points App for a Japanese Retailer', pillar: 'Client project', file: 'project_plan.yaml', lang: 'yaml',
    tag: 'A supermarket chain in Osaka wants a <b>points app</b> backend. Turn requirements (data in Japan, a disaster plan, a security review, an approval process) into a serverless design and a <b>12-week plan</b>.',
    code: [
      'client: Minato Mart (fictional, 120 stores in Kansai)',
      'goal: points app backend, 300k members in year 1',
      'requirements:',
      '  data_location: Japan',
      '  primary_region: ap-northeast-1   # Tokyo',
      '  dr_region: ap-northeast-3        # Osaka',
      '  personal_data: follow APPI; check the official guidance',
      '  peak: Sunday 10:00 flyer sale',
      'design:',
      '  auth: Amazon Cognito',
      '  api: API Gateway (HTTP API) + Lambda',
      '  data: DynamoDB global table (Tokyo + Osaka)',
      '  events: EventBridge -> Step Functions (monthly expiry)',
      '  observability: CloudWatch alarms, X-Ray traces',
      'plan_weeks:',
      '  discovery_and_ringi: 2',
      '  build_core_api: 3',
      '  points_rules_and_batch: 4',
      '  security_review_and_load_test: 2',
      '  pilot_10_stores: 1'
    ].join('\n'),
    html: K.region('svl-jp-rg', 10, 30, 780, 140, 'ap-northeast-1 · Tokyo') + svg(W('svl-jp-w1', 'M 130 110 L 170 110') + W('svl-jp-w2', 'M 320 110 L 360 110') + W('svl-jp-w3', 'M 500 110 L 540 110') +
      W('svl-jp-w4', 'M 620 150 L 620 186') + W('svl-jp-w5', 'M 430 150 L 430 186')) +
      N('svl-jp-app', 20, 80, 110, 'App', 'Members', 'gray') +
      N('svl-jp-api', 170, 80, 150, 'API Gateway', 'Cognito login', 'blue') +
      N('svl-jp-fn', 360, 80, 140, 'Lambda', 'Points API', 'purple') +
      N('svl-jp-db', 540, 80, 240, 'DynamoDB', 'Tokyo', 'green') +
      N('svl-jp-dr', 540, 186, 240, 'Osaka replica', 'Global table', 'green') +
      N('svl-jp-ev', 300, 186, 220, 'Scheduled workflow', 'EventBridge + Step Functions: monthly point expiry', 'amber') +
      JP.weeks.map(function (w, i) {
        var x = 20 + JP.weeks.slice(0, i).reduce(function (s, v) { return s + v; }, 0) * 63;
        return LL.item('svl-jp-p' + i, x, 290, '<b>' + w + 'w</b>', { w: w * 63 - 4, cls: 'svl-row ' + ['gray', 'blue', 'purple', 'red', 'green'][i] + ' hidden' });
      }).join('') +
      K.label('svl-jp-pl', 20, 262, 'Plan: 12 weeks', 760) +
      K.label('svl-jp-note', 20, 326, '', 760) +
      K.moral('svl-jp-moral', 'Turn each requirement into a design choice and a line in the plan'),
    init: { set: { 'svl-jp-note': '', 'svl-jp-dbb': 'Tokyo' } },
    steps: [
      { line: ['client:', 'goal:'], show: 'svl-jp-app svl-jp-note',
        set: { 'svl-jp-note': 'Minato Mart: 120 stores, paper point cards today, a goal of 300,000 app members in year 1.' },
        say: 'Your company wins a project from <b>Minato Mart</b>, a supermarket chain in Kansai. They want to replace paper point cards with an app, and need the backend.' },
      { line: ['data_location: Japan', 'primary_region', 'personal_data'], show: '+ svl-jp-rg', set: { 'svl-jp-note': 'Members’ data stays in Japan. Privacy rules: <b>APPI</b> (check the official guidance with the client’s legal team).' },
        say: 'Requirement one: member data must stay <b>in Japan</b>. Everything runs in the <b>Tokyo Region</b>. Privacy follows Japan’s personal information law (APPI); the client’s legal team confirms details.' },
      { line: ['auth: Amazon Cognito', 'api: API Gateway'], show: '+ svl-jp-api svl-jp-fn svl-jp-w1 svl-jp-w2',
        set: { 'svl-jp-note': 'Login is handled by a managed service; the team writes only business rules.' },
        say: 'Design: <b>Cognito</b> for member login, an <b>HTTP API</b> with a JWT authorizer, and small Lambda functions for the points rules.' },
      { line: ['data: DynamoDB global table', 'dr_region'], show: '+ svl-jp-db svl-jp-w3 svl-jp-dr svl-jp-w4', set: { 'svl-jp-dbb': 'Tokyo (primary)', 'svl-jp-note': 'A <b>global table</b> copies data to Osaka within seconds, for disaster recovery.' },
        say: 'Japan’s earthquake risk makes the disaster plan a real topic. A DynamoDB <b>global table</b> keeps a copy in the <b>Osaka Region</b>, so the service can move there if Tokyo has a problem.' },
      { line: ['events: EventBridge', 'peak: Sunday'], show: '+ svl-jp-ev svl-jp-w5', set: { 'svl-jp-note': 'Points expire monthly: a scheduled workflow. Sunday flyer sales: load-test the peak.' },
        say: 'Points <b>expire</b> monthly: an EventBridge schedule starts a Step Functions workflow. The Sunday 10:00 <b>flyer sale</b> is the peak to plan and test for.' },
      { line: ['discovery_and_ringi', 'build_core_api'], show: jpAll + ' svl-jp-rg svl-jp-dr svl-jp-ev svl-jp-w4 svl-jp-w5 svl-jp-pl svl-jp-p0 svl-jp-p1 svl-jp-note',
        set: { 'svl-jp-note': 'Weeks 1–2: discovery and the internal approval (<b>稟議</b>, ringi); weeks 3–5: core API.' },
        say: 'The plan starts with discovery and the client’s internal approval, <b>ringi</b>: a document passed up for stamps. Give them a clear cost estimate and risk list to attach.' },
      { line: ['points_rules_and_batch', 'security_review'], show: '+ svl-jp-p2 svl-jp-p3',
        set: { 'svl-jp-note': 'Weeks 6–9: points rules and batch; weeks 10–11: the client’s security checklist and a load test.' },
        say: 'Large Japanese clients often have a detailed <b>security checklist</b>. Plan two weeks for it and the load test, and keep evidence (settings, test results) ready.' },
      { line: ['pilot_10_stores', 'observability'], show: '+ svl-jp-p4',
        set: { 'svl-jp-note': 'Week 12: pilot in 10 stores with alarms and traces on, then roll out by area.' },
        say: 'Finish with a <b>pilot</b> in 10 stores, alarms and traces switched on, before rolling out area by area. ' + JP.total + ' weeks in total.' },
      { line: 'requirements:', show: jpAll + ' svl-jp-rg svl-jp-dr svl-jp-ev svl-jp-w4 svl-jp-w5 svl-jp-pl svl-jp-p0 svl-jp-p1 svl-jp-p2 svl-jp-p3 svl-jp-p4 svl-jp-moral',
        say: 'Every requirement became a <b>design choice</b> and a <b>line in the plan</b>. That traceability is what clients and reviewers look for.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'flash-sale-incident': {
      facts: [['Partition throughput', 'One partition supports up to 3,000 read units and 1,000 write units per second'],
        ['Write sharding', 'Add a suffix (random or calculated) to a hot key to spread writes across partitions'],
        ['Jitter', 'Random spread added to retry waits, so clients do not retry at the same moment'],
        ['Blameless postmortem', 'Timeline, impact, root cause, actions with owners; focused on systems, not people']],
      pitfalls: ['Looking only at Lambda metrics when the bottleneck is a downstream service.',
        'Retrying immediately and without limits, which turns an outage into a bigger one.',
        'Testing with even, random keys when real traffic hits one event or one product.'],
      uses: ['Ticket sales, limited product drops and campaign launches.', 'Any design review before a planned traffic peak.'],
      interview: [{ q: 'Lambda looks healthy but users see errors. Where do you look?', a: 'Downstream: database throttles, partner API errors, connection limits. Follow one request with traces and compare error metrics service by service.' },
        { q: 'How do you fix a hot partition?', a: 'Spread the key (write sharding or a better key choice), buffer writes with a queue, and use caching for hot reads.' }]
    },
    'cost-review': {
      facts: [['Pay-per-use', 'Lambda and HTTP APIs charge per request and duration; zero traffic means near-zero cost'],
        ['Break-even', 'The traffic level where a flat-cost option becomes cheaper than per-use pricing'],
        ['Graviton (arm64)', 'Lower price per GB-second than x86 for Lambda, often with similar or better speed'],
        ['Total cost of ownership', 'AWS bill + engineering and operations time + risk']],
      pitfalls: ['Comparing a peak-sized container estimate with an average-sized serverless estimate.',
        'Ignoring data transfer, logs and NAT gateway charges, which can be larger than compute.',
        'Leaving the default 128 MB or an oversized memory setting without measuring.'],
      uses: ['Architecture reviews and yearly budget planning.', 'Answering "why is our bill growing?" with numbers.'],
      interview: [{ q: 'When are containers cheaper than Lambda?', a: 'Usually for high, steady traffic where always-on capacity is well used; for low or spiky traffic, pay-per-use is usually cheaper.' },
        { q: 'What do you check first to cut a Lambda bill?', a: 'Memory and duration per function (right-size with measurements), arm64, fewer invocations through batching or caching, and log volume.' }]
    },
    'japan-project': {
      facts: [['ap-northeast-1 / ap-northeast-3', 'AWS Tokyo and Osaka Regions; together they allow a Japan-only disaster recovery design'],
        ['DynamoDB global tables', 'Multi-Region replicated tables, usually replicating within a second'],
        ['Ringi (稟議)', 'A Japanese internal approval process where a proposal circulates for sign-off'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information; check the official guidance and legal advice']],
      pitfalls: ['Underestimating approval and security review time in the plan.',
        'Writing English-only documents for a client whose reviewers work in Japanese.',
        'Treating disaster recovery as a slide instead of testing a failover.'],
      uses: ['Retail point and coupon apps, reservation systems, and member portals.', 'Proposals and estimates for Japanese enterprise clients.'],
      interview: [{ q: 'How would you meet "data must stay in Japan" with disaster recovery?', a: 'Run in Tokyo and replicate to Osaka (for example with DynamoDB global tables and S3 replication), keep backups in Japanese Regions, and test the failover.' },
        { q: 'What helps a Japanese client approve a project?', a: 'A clear scope, cost estimate, risk list and schedule in Japanese that fits their ringi process, plus evidence for their security checklist.' }]
    }
  });
})();

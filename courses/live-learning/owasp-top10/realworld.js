/* OWASP Top 10 Hands-on track: Real-world lessons (level 'pro').
 * Triage a vulnerability assessment report · respond to a live SQL-injection incident · build security into delivery.
 * Uses the helpers in core.js (window.OWT). Every class and id starts with owt- (CSS: core.css, realworld.css).
 * People, companies, findings and figures are fictional examples. Legal notes are general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, OWT = window.OWT;
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;
  var S = [];
  var SEV_TN = { critical: 'red', high: 'amber', medium: 'blue', low: 'gray' };
  var RANK = { critical: 0, high: 1, medium: 2, low: 3 };

  /* ======================= 13. Triage an assessment report ======================= */
  /* id, title, OWASP, severity, plan bucket */
  var PT = [
    ['F6', 'Error pages show stack traces', 'A05', 'medium'],
    ['F2', 'Order-history API: other users’ orders', 'A01', 'high'],
    ['F8', 'Session cookie without SameSite', 'A07', 'low'],
    ['F1', 'SQL injection in product search', 'A03', 'critical'],
    ['F5', 'No CSP or HSTS headers', 'A05', 'medium'],
    ['F3', 'Stored XSS in product reviews', 'A03', 'high'],
    ['F7', 'Old JS library, no known exploit path', 'A06', 'medium'],
    ['F4', 'Admin panel on the internet, no MFA', 'A07', 'high']
  ];
  var PLAN = { critical: 0, high: 0, medium: 1, low: 2 };
  var PT_SORT = PT.map(function (f, i) { return i; }).sort(function (x, y) { return RANK[PT[x][3]] - RANK[PT[y][3]] || (PT[x][0] < PT[y][0] ? -1 : 1); });
  var PT_POS = []; PT_SORT.forEach(function (orig, p) { PT_POS[orig] = p; });
  var PT_N = [0, 0, 0]; PT.forEach(function (f) { PT_N[PLAN[f[3]]]++; });
  if (PT.length !== 8 || PT_N.join() !== '4,3,1' || PT[PT_SORT[0]][0] !== 'F1') throw new Error('pentest-triage: data');
  var ptRows = PT.map(function (f, i) { return 'owt-pt-r' + i; });
  var PT_BUCKET = ['before go-live', 'sprint 1', 'backlog'];

  var pt = {
    level: 'pro', id: 'pentest-triage', title: 'Triage a Vulnerability Assessment', pillar: 'Real world', file: 'triage.py',
    tag: 'Ten days before go-live, the client’s assessment report lists 8 findings. Rank them by <b>severity and context</b>, plan the fixes, fix the pattern, and get a retest.',
    code: [
      'FINDINGS = [  # id, title, OWASP, severity',
      '    ("F1", "SQL injection in product search", "A03", "critical"),',
      '    ("F2", "order-history API shows others", "A01", "high"),',
      '    ("F3", "stored XSS in product reviews", "A03", "high"),',
      '    ("F4", "admin panel online, no MFA", "A07", "high"),',
      '    ("F5", "no CSP or HSTS headers", "A05", "medium"),',
      '    ("F6", "stack traces on error pages", "A05", "medium"),',
      '    ("F7", "old JS library, no exploit path", "A06", "medium"),',
      '    ("F8", "cookie without SameSite", "A07", "low"),',
      ']',
      'RANK = {"critical": 0, "high": 1, "medium": 2, "low": 3}',
      'PLAN = {"critical": "before go-live", "high": "before go-live",',
      '        "medium": "sprint 1", "low": "backlog"}',
      'for f in sorted(FINDINGS, key=lambda f: RANK[f[3]]):',
      '    print(f[0], f[3], "->", PLAN[f[3]])',
      '# 4 before go-live, 3 in sprint 1, 1 in backlog'
    ].join('\n'),
    html:
      I('owt-pt-tl', 20, 4, 'Hikari Mart EC site · assessment report · 8 findings', { cls: 'label hidden' }) +
      PT.map(function (f, i) {
        return row('owt-pt-r' + i, 20, 26 + i * 36, 480, '<span class="owt-tag">' + f[0] + '</span><span class="owt-l">' + f[1] + '</span>' +
          '<span class="owt-v" id="owt-pt-s' + i + '">' + f[2] + '</span>', 'gray', 30);
      }).join('') +
      box('owt-pt-sum', 520, 26, 260, 'fix plan',
        '<div class="field"><i>before go-live</i><b id="owt-pt-n0">–</b></div><div class="field"><i>sprint 1</i><b id="owt-pt-n1">–</b></div><div class="field"><i>backlog, with a date</i><b id="owt-pt-n2">–</b></div>', 'gray') +
      note('owt-pt-sev', 520, 26, 260, '<b>Severity</b> = impact × likelihood. Reports often use a CVSS score as a shared scale. It is a starting point, not the final order.', 'blue') +
      note('owt-pt-ctx', 520, 170, 260, '<b>Context</b> changes priority: F4 is “only” missing MFA, but the panel controls all orders and is on the internet. F7 has no path from user input.', 'amber') +
      note('owt-pt-waf', 520, 170, 260, 'Until F1 ships, a <b>WAF rule</b> on the search endpoint is a stopgap (a “virtual patch”). It buys days, not safety.', 'purple') +
      note('owt-pt-pat', 520, 170, 260, 'Fix the <b>pattern</b>, not just the finding: a code search finds <b>3 more</b> concatenated queries. A SAST rule now blocks new ones.', 'green') +
      note('owt-pt-re', 520, 170, 260, 'The assessor <b>retests</b>: 4 of 4 go-live items confirmed fixed. The client signs off with a dated plan for the rest.', 'green') +
      moral('owt-pt-moral', 'Rank by severity and context, fix the pattern, and prove it with a retest'),
    steps: []
  };
  pt.steps = OWT.steps(pt, {
    spec: [[0, 9, ['owt-pt-tl'].concat(ptRows)], [1, 4, 'owt-pt-sev'], [3, 4, 'owt-pt-ctx'], [4, 9, 'owt-pt-sum'], [5, 6, 'owt-pt-waf'], [6, 7, 'owt-pt-pat'], [7, 9, 'owt-pt-re'], [8, 9, 'owt-pt-moral']],
    lines: function (match) {
      return [match('FINDINGS = ['), match('"critical"),', '"low"),'), match('RANK = ', 'for f in sorted'), match('"admin panel online', '"old JS library'),
        match('PLAN = {', '"medium": "sprint 1"', 'print(f[0]', '# 4 before'), match('"SQL injection in product'), match('"SQL injection in product', '"stored XSS'),
        match('# 4 before'), match('for f in sorted')];
    },
    says: [
      'Tsubame Systems is building an EC site for the fictional retailer <b>Hikari Mart</b>. As is common in Japan, the client ordered a third-party <b>vulnerability assessment</b> (脆弱性診断) before go-live. The report lists 8 findings.',
      'First read each one and its <b>severity</b>: how bad if exploited, and how likely. Here: 1 critical, 3 high, 3 medium, 1 low.',
      'Sort by severity. <b>F1</b>, SQL injection in the public product search, goes to the top: anyone can read the customer database.',
      'Then apply <b>context</b>. The admin panel without MFA controls every order and faces the internet, so it stays high. The old library is not reachable from user input, so it stays medium.',
      'Agree a plan with the client: <b>4</b> fixes before go-live, <b>3</b> in the first sprint after it, <b>1</b> in the backlog with a date. Every item gets an owner.',
      'While the F1 fix is built and tested, a <b>WAF rule</b> filters attacks on the search endpoint. It is a stopgap; the code fix still ships before go-live.',
      'Fix the <b>pattern</b>: F1 and F3 are both injection. A search finds 3 more concatenated queries, and a static-analysis rule now stops new ones in pull requests.',
      'The assessor <b>retests</b> (再診断) and confirms all 4 go-live items are fixed. The client gets a short report in Japanese and English and signs off.',
      'A report is a to-do list, not a verdict. Rank by severity and context, fix root causes, and prove the result with a retest.'
    ],
    state: function (a, k) {
      PT.forEach(function (f, i) {
        var p = k >= 2 ? PT_POS[i] : i;
        a.move('owt-pt-r' + i, 20, 26 + p * 36);
        tone(a, 'owt-pt-r' + i, k >= 7 && PLAN[f[3]] === 0 ? 'green' : k >= 1 ? SEV_TN[f[3]] : 'gray');
        a.text('owt-pt-s' + i, k >= 4 ? (k >= 7 && PLAN[f[3]] === 0 ? 'fixed' : PT_BUCKET[PLAN[f[3]]]) : k >= 1 ? f[3] : f[2]);
      });
      a.text('owt-pt-n0', k >= 7 ? '4 · fixed' : String(PT_N[0]));
      a.text('owt-pt-n1', String(PT_N[1]));
      a.text('owt-pt-n2', String(PT_N[2]));
      tone(a, 'owt-pt-sum', k >= 7 ? 'green' : 'blue');
    }
  });
  S.push(pt);

  /* ======================= 14. Incident response ======================= */
  var IR_REQ = [['02:04', 1200], ['02:06', 800], ['02:07', 0], ['02:09', 450]];
  var IR_EXP = IR_REQ.reduce(function (s, r) { return s + r[1]; }, 0);
  var IR_TL = [['02:10', 'alert'], ['02:25', 'incident declared'], ['02:40', 'endpoint off'], ['05:30', 'fix deployed'], ['day 2', 'first report'], ['day 30', 'final report']];
  if (IR_EXP !== 2450 || IR_TL.length !== 6) throw new Error('incident-response: data');
  var irDots = IR_TL.map(function (t, i) { return 'owt-ir-d' + i; });
  var IR_AT = [0, 1, 2, 4, 5, 5, 6, 6, 6];      /* how many timeline points are lit at step k */

  var ir = {
    level: 'pro', id: 'incident-response', title: 'Responding to an Injection Incident', pillar: 'Real world', file: 'incident.py',
    tag: 'At 02:10 an alert fires on Kumo Travel’s booking search. Detect, contain, scope, fix, notify and learn, in that order, with <b>facts from the logs</b>.',
    code: [
      'SUSPECT = [  # time, payload seen in the log, rows returned',
      '    ("02:04", "UNION SELECT name, email, phone ...", 1200),',
      '    ("02:06", "UNION SELECT name, email, phone ...", 800),',
      '    ("02:07", "UNION SELECT card_no ...", 0),   # no such column',
      '    ("02:09", "UNION SELECT name, email, phone ...", 450),',
      ']',
      'exposed = sum(rows for _, _, rows in SUSPECT)',
      'print(exposed)        # 2450 records possibly exposed',
      '',
      'TIMELINE = ["02:10 alert", "02:25 incident declared",',
      '            "02:40 endpoint off", "05:30 fix deployed",',
      '            "day 2 first report", "day 30 final report"]',
      '# then: blameless review, actions with owners and dates'
    ].join('\n'),
    html:
      I('owt-ir-ln', 70, 76, '', { w: 660, h: 3, cls: 'owt-irline hidden' }) +
      IR_TL.map(function (t, i) {
        return I('owt-ir-d' + i, 10 + i * 132, 44, '<b>' + t[0] + '</b><i></i><span>' + t[1] + '</span>', { w: 120, cls: 'owt-irdot hidden' });
      }).join('') +
      box('owt-ir-al', 20, 120, 360, 'alert · booking search', '<span class="owt-small">Rows returned per request: usually under 20. Now <b>1,200</b> and <b>800</b>. Payloads contain <span class="owt-mono">UNION SELECT</span>.</span>', 'red') +
      box('owt-ir-ic', 400, 120, 380, 'incident declared', '<span class="owt-line">incident lead: Sato (on call)</span><span class="owt-line">one chat channel, one timeline, notes for everything</span>', 'amber') +
      box('owt-ir-ct', 400, 120, 380, 'contain first', '<span class="owt-line">search endpoint switched off (maintenance page)</span><span class="owt-line">database password rotated, logs preserved</span>', 'amber') +
      I('owt-ir-sc', 20, 120, '<span class="owt-k">scope from the logs</span>' + IR_REQ.map(function (r, i) {
        return '<div class="field"><i>' + r[0] + '</i><b>' + OWT.comma(r[1]) + ' rows</b></div>';
      }).join('') + '<div class="field"><i>possibly exposed</i><b>2,450 records</b></div>', { w: 360, cls: 'owt-box red hidden' }) +
      note('owt-ir-card', 400, 120, 380, 'Name, e-mail and phone were exposed. Card numbers were <b>not</b>: payments go through a payment provider, so the 02:07 attempt found nothing.', 'blue') +
      box('owt-ir-fix', 400, 120, 380, 'fix and verify', '<span class="owt-line">query rewritten with placeholders, same pattern searched</span><span class="owt-line">attack request replayed on staging: 0 rows</span><span class="owt-line">endpoint back on at 05:30</span>', 'green') +
      note('owt-ir-law', 20, 270, 760, 'Japan (as of 2026, general education, not legal advice): under the Act on the Protection of Personal Information, a leak caused by an attack must be reported to the <b>Personal Information Protection Commission</b>, with a quick first report and a full report within <b>60 days</b> for leaks caused by wrongful acts (30 days otherwise), and affected people must be told. Check the official PPC guidance and your lawyers.', 'purple') +
      note('owt-ir-com', 20, 120, 360, 'Tell customers plainly and soon: what happened, what data, what you did, what they should do (watch for phishing e-mails), and where to ask. Prepare the call centre with an FAQ.', 'blue') +
      I('owt-ir-pm', 400, 120, '<span class="owt-k">blameless review · actions</span><span class="owt-line">root cause: concatenated query in a 2019 module</span>' +
        '<span class="owt-line">SAST rule for string-built SQL · owner Ito · 2 weeks</span><span class="owt-line">alert on row counts kept, tuned · owner Sato</span><span class="owt-line">yearly assessment of old modules · owner Mori</span>', { w: 380, cls: 'owt-box green hidden' }) +
      moral('owt-ir-moral', 'Contain first, scope from evidence, fix the root cause, notify honestly'),
    steps: []
  };
  ir.steps = OWT.steps(ir, {
    spec: [[0, 9, ['owt-ir-ln'].concat(irDots)], [0, 3, 'owt-ir-al'], [1, 2, 'owt-ir-ic'], [2, 3, 'owt-ir-ct'], [3, 4, 'owt-ir-sc owt-ir-card'], [4, 5, 'owt-ir-sc owt-ir-fix'],
      [5, 7, 'owt-ir-law'], [6, 7, 'owt-ir-com'], [5, 6, 'owt-ir-fix'], [6, 9, 'owt-ir-pm'], [7, 9, 'owt-ir-com'], [8, 9, 'owt-ir-moral']],
    lines: function (match) {
      return [match('"02:04"', '"02:06"'), match('"02:25 incident'), match('"02:40 endpoint'), match('exposed = sum', 'print(exposed)', 'card_no'),
        match('"05:30 fix'), match('"day 2 first', '"day 30'), match('"day 2 first'), match('# then: blameless'), match('# then: blameless')];
    },
    waits: [3800, 3800, 3800, 4200, 3800, 5200, 4200, 4200, 3800],
    says: [
      '02:10, Saturday. An alert fires at fictional <b>Kumo Travel</b>: the booking search is returning <b>1,200 rows</b> per request instead of a handful, and the logs show UNION SELECT.',
      'The on-call engineer confirms it is real and <b>declares an incident</b>. One lead, one channel, one written timeline from the first minute.',
      '<b>Contain first</b>: switch the search endpoint off, rotate the database password the app uses, and copy the logs before anything rotates them away.',
      '<b>Scope from evidence</b>: four malicious requests returned 1,200 + 800 + 0 + 450 = <b>2,450</b> customer records (name, e-mail, phone). Card data was never stored here.',
      'Fix the root cause with placeholders, search for the same pattern, and replay the attack on staging: 0 rows. The endpoint returns at <b>05:30</b>.',
      'In Japan, a leak caused by an attack must be reported to the <b>PPC</b> and the people affected must be told. Follow the official timelines with legal advice.',
      'Tell customers clearly and quickly: what happened, which data, what you did, and what they should watch for, such as phishing e-mails that use their details.',
      'A <b>blameless review</b> asks why the system allowed it, not who to blame. Each action has an owner and a date.',
      'Good logging found it in minutes. Contain, scope from facts, fix the cause, notify honestly, and close every action.'
    ],
    state: function (a, k) {
      IR_TL.forEach(function (t, i) { tone(a, 'owt-ir-d' + i, i < IR_AT[k] ? (i === 0 ? 'red' : i < 3 ? 'amber' : i === 3 ? 'green' : 'purple') : 'gray'); });
      a.css('owt-ir-ln', '--p', Math.round(100 * Math.max(0, IR_AT[k] - 1) / 5) + '%');
      if (k === 0) a.flash('owt-ir-al', 'shake');
    }
  });
  S.push(ir);

  /* ======================= 15. Security in the delivery pipeline ======================= */
  var SP_ST = [
    ['commit', []], ['secrets scan', ['critical']], ['SAST', ['high', 'medium', 'medium', 'medium', 'medium', 'medium']],
    ['dependency scan', ['critical', 'low', 'low']], ['tests', []], ['DAST · staging', ['high', 'medium']], ['release', []]
  ];
  var SP_TOT = 0, SP_BLK = 0;
  SP_ST.forEach(function (s) { SP_TOT += s[1].length; s[1].forEach(function (v) { if (v === 'critical' || v === 'high') SP_BLK++; }); });
  if (SP_TOT !== 12 || SP_BLK !== 4) throw new Error('secure-pipeline: data');
  var spSt = SP_ST.map(function (s, i) { return 'owt-sp-s' + i; });
  var SP_AT = [-1, 6, 1, 2, 3, 5, 6, 6, 6];      /* the stage lit (latest) at step k */

  var sp = {
    level: 'pro', id: 'secure-pipeline', title: 'Security Built into Delivery', pillar: 'Real world', file: 'release_gate.py',
    tag: 'Finding 12 issues two weeks before go-live means delay. Finding them in each <b>pull request and build</b> means small fixes. Automate the checks; keep people for design and review.',
    code: [
      'FINDINGS = {  # stage: severities found in this release',
      '    "secrets": ["critical"],',
      '    "sast": ["high"] + ["medium"] * 5,',
      '    "deps": ["critical", "low", "low"],',
      '    "dast": ["high", "medium"],',
      '}',
      'BLOCK = {"critical", "high"}',
      'blocking = [(s, v) for s, vs in FINDINGS.items() for v in vs if v in BLOCK]',
      'total = sum(len(vs) for vs in FINDINGS.values())',
      'print(len(blocking), "block the release,", total - len(blocking), "become tickets")',
      '# 4 block the release, 8 become tickets'
    ].join('\n'),
    html:
      SP_ST.map(function (s, i) {
        return I('owt-sp-s' + i, 20 + i * 110, 40, '<b>' + s[0] + '</b><span id="owt-sp-c' + i + '">' + (s[1].length ? s[1].length + ' found' : '·') + '</span>', { w: 100, h: 58, cls: 'owt-spst hidden' });
      }).join('') +
      note('owt-sp-old', 20, 120, 760, 'Before: build, test, release candidate, then one assessment at the end. All <b>12</b> findings arrive in the last two weeks, and go-live slips.', 'red') +
      box('owt-sp-sec', 20, 120, 370, 'secrets scan · commit', '<span class="owt-small">An API key was committed. Blocked. Rotate the key: deleting it from history is not enough, it may already be copied.</span>', 'red') +
      box('owt-sp-sast', 20, 120, 370, 'SAST · pull request', '<span class="owt-small">1 high (SQL built with +), 5 medium. Shown as review comments while the developer still remembers the code.</span>', 'amber') +
      box('owt-sp-dep', 410, 120, 370, 'dependency scan · build', '<span class="owt-small">1 critical: upgrade imgtool. 2 low: no fix yet, tracked.</span>', 'amber') +
      box('owt-sp-dast', 410, 120, 370, 'DAST · staging', '<span class="owt-small">1 high: an API route with no auth check. 1 medium: missing header. Found by scanning the running app.</span>', 'amber') +
      I('owt-sp-gate', 20, 240, '<span class="owt-k">release gate</span><div class="field"><i>critical + high: block</i><b>4</b></div><div class="field"><i>medium + low: ticket with a due date</i><b>8</b></div>', { w: 370, cls: 'owt-box green hidden' }) +
      I('owt-sp-ppl', 410, 240, '<span class="owt-k">what tools cannot do</span><span class="owt-line">threat model each feature at design time</span><span class="owt-line">review checklist based on the Top 10</span><span class="owt-line">security champion in each team</span><span class="owt-line">third-party assessment before go-live (脆弱性診断)</span>', { w: 370, cls: 'owt-box blue hidden' }) +
      moral('owt-sp-moral', 'Automate checks at every stage, block only what matters, keep humans for design'),
    steps: []
  };
  sp.steps = OWT.steps(sp, {
    spec: [[0, 9, spSt], [0, 1, 'owt-sp-old'], [1, 2, 'owt-sp-sec'], [2, 3, 'owt-sp-sast'], [3, 4, 'owt-sp-sast owt-sp-dep'], [4, 5, 'owt-sp-sast owt-sp-dast'],
      [5, 9, 'owt-sp-gate'], [7, 9, 'owt-sp-ppl'], [8, 9, 'owt-sp-moral']],
    lines: function (match) {
      return [match('FINDINGS = {'), match('"secrets"'), match('"sast"'), match('"deps"'), match('"dast"'), match('BLOCK = ', 'blocking = ', 'print(len(blocking)', '# 4 block'),
        match('# 4 block'), match('FINDINGS = {'), match('BLOCK = ')];
    },
    waits: [4200, 3800, 3800, 3800, 3800, 4200, 3800, 4600, 3800],
    says: [
      'Tsubame Systems’ old way: build everything, then one security assessment at the end. <b>12</b> findings land two weeks before go-live, and the date slips.',
      'Shift left. On every commit, a <b>secrets scan</b> catches an API key in the code. The push is blocked, and the key is rotated.',
      'On every pull request, <b>static analysis</b> (SAST) reads the code: 1 high, a SQL string built with +, and 5 medium. The fix takes minutes while the code is fresh.',
      'On every build, a <b>dependency scan</b> checks components against advisories: 1 critical upgrade, 2 low items with no fix yet.',
      'On staging, <b>dynamic scanning</b> (DAST) attacks the running app: an API route with no auth check (high) and a missing header (medium).',
      'One clear <b>gate rule</b>: critical and high block the release (<b>4</b>); medium and low become tickets with due dates (<b>8</b>). Nobody argues case by case.',
      'Because issues are found early and small, the release goes out on time. The same 12 findings cost hours instead of weeks.',
      'Tools miss design flaws and access-control logic. Keep <b>people</b> for threat models, reviews and security champions. Many Japanese clients still require a third-party assessment before go-live; now it mostly confirms.',
      'Security in delivery means checks at every stage, a simple gate, and human review where tools are blind.'
    ],
    state: function (a, k) {
      SP_ST.forEach(function (s, i) {
        var done = SP_AT[k] >= i && k >= 1;
        var blk = s[1].some(function (v) { return v === 'critical' || v === 'high'; });
        tone(a, 'owt-sp-s' + i, k === 0 ? (s[1].length ? 'gray' : 'gray') : done ? (blk ? (k >= 6 ? 'green' : 'amber') : 'green') : 'gray');
        a.text('owt-sp-c' + i, k === 0 ? (i === 6 ? '12 found' : '·') : done ? (s[1].length ? s[1].length + ' found' : (i === 6 && k >= 6 ? 'on time' : 'pass')) : '·');
      });
      if (k === 0) tone(a, 'owt-sp-s6', 'red');
      if (k >= 1 && k <= 5) a.flash('owt-sp-s' + SP_AT[k]);
    }
  });
  S.push(sp);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pentest-triage': {
      facts: [['脆弱性診断', 'Vulnerability assessment: an outside team tests the system and reports findings, common before go-live in Japan'],
        ['CVSS', 'Common Vulnerability Scoring System: a 0–10 score used as a shared severity scale'],
        ['Virtual patch', 'A WAF or proxy rule that blocks a known attack until the code is fixed'],
        ['Retest (再診断)', 'The assessor checks that the fixes work and that nothing new broke']],
      pitfalls: ['Fixing findings in report order instead of risk order.',
        'Fixing only the exact URL in the report while the same pattern exists elsewhere.',
        'Treating a WAF rule as the fix and never changing the code.',
        'Arguing severity without context (data, exposure, who can reach it).'],
      uses: ['A fix plan agreed with the client: owner and date per finding, go-live criteria written down.',
        'Feeding repeated finding types into training, review checklists and SAST rules.',
        'The IPA guide “安全なウェブサイトの作り方” as a common Japanese reference in projects.'],
      interview: [{ q: 'You get 8 findings and 10 days. How do you decide what to fix first?', a: 'Rank by severity, then adjust for context: exposure, data at risk, ease of attack. Agree go-live blockers with the client, add stopgaps for anything that needs longer, fix root patterns, and book a retest.' },
        { q: 'Why fix the pattern and not only the reported instance?', a: 'Assessors sample; one injection usually means more built the same way. Searching the codebase and adding an automated rule removes the whole class.' }]
    },
    'incident-response': {
      facts: [['Containment', 'Stopping the damage quickly (switch off, block, rotate) before the full fix'],
        ['Scope', 'Which data, which people, which time window, decided from evidence such as logs'],
        ['Blameless review', 'A post-incident review that looks for system causes and actions, not culprits'],
        ['PPC', 'Personal Information Protection Commission (個人情報保護委員会), Japan’s data-protection regulator']],
      pitfalls: ['Fixing and redeploying before preserving logs, so the scope can never be proven.',
        'Guessing the number of affected people instead of counting from evidence.',
        'Waiting for perfect facts before the first report or customer notice.',
        'A review that ends with “be more careful” and no owned actions.'],
      uses: ['An incident runbook with roles (lead, communications, scribe) and contact lists, practised in drills.',
        'Log queries prepared in advance for common attacks, to scope quickly.',
        'Templates for regulator reports and customer notices in Japanese and English, reviewed by legal.'],
      interview: [{ q: 'What are the first three things you do when an injection attack is confirmed?', a: 'Declare an incident with a lead, contain (switch off or block the endpoint, rotate exposed credentials) and preserve evidence such as logs before they rotate.' },
        { q: 'How do you work out how many records were exposed?', a: 'From evidence: find the malicious requests in the logs and count what each returned, then map that to people and data types. State what is confirmed and what is possible.' }]
    },
    'secure-pipeline': {
      facts: [['SAST', 'Static analysis: reads source code for risky patterns, without running it'],
        ['DAST', 'Dynamic analysis: tests the running application from outside, like an attacker'],
        ['SCA', 'Software composition analysis: matches dependencies against known vulnerabilities'],
        ['Security champion', 'A developer in each team who leads security practices and reviews']],
      pitfalls: ['Turning on every rule at once, so builds fail on noise and teams switch the tools off.',
        'Gates that block on everything, or on nothing.',
        'Believing tools cover access control and business logic. They mostly do not.',
        'Secrets removed from the code but never rotated.'],
      uses: ['Secrets scanning in pre-commit hooks and on the server.',
        'SAST findings as pull-request comments, SCA in every build, DAST nightly on staging.',
        'Security requirements and a threat-model step in the project plan, agreed with the client at the start.'],
      interview: [{ q: 'What is the difference between SAST and DAST?', a: 'SAST reads the source code and can point to the exact line, but sees no runtime setup. DAST attacks the running app and finds config and runtime issues, but cannot see the code. Teams use both.' },
        { q: 'How do you design a release gate that teams accept?', a: 'Block only on clear, high-impact rules (critical and high, secrets), make the rest tickets with due dates, tune out noise, and give a quick way to record accepted risks.' }]
    }
  });
})();

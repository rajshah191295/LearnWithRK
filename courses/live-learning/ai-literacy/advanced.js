/* AI Literacy for Non-engineers track — Advanced (level 'adv'): privacy and copyright, AI rules in the EU and
 * Japan, checking vendors' claims, jobs and skills.
 * Laws are described at a high level, as of 2026; general education, not legal advice.
 * Stage is 800 x 450 px. Notes are [key, text] pairs; steps find their lines by key with `at` (throws if missing).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Classes and ids start with tailiteracy-v- (kit: tailiteracy-k- in core.css; CSS: advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var offs = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (offs.length) a.hide(offs.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'tailiteracy-k-off'); else a.rm(ids, 'tailiteracy-k-off'); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Privacy and copyright ======================= */
  var n1 = notes('privacy-and-copyright', [
    ['h1', '# Privacy and Copyright Basics'],
    ['p1', 'General education, not legal advice (as of 2026)'],
    ['b1', ''],
    ['h2', '# What you paste may travel'],
    ['w1', '- It is sent to the provider’s servers'],
    ['w2', '- Free accounts: may be kept and used to improve'],
    ['w3', '- Company contract: usually not used for training'],
    ['b2', ''],
    ['h3', '# Traffic-light rule'],
    ['g1', '- Green: public information'],
    ['g2', '- Amber: internal, approved tools only'],
    ['g3', '- Red: personal data and secrets'],
    ['g4', '- Remove names and numbers first'],
    ['b3', ''],
    ['h4', '# Copyright'],
    ['c1', '- Training on works: rules differ by country'],
    ['c2', '- Japan: broad exception for data analysis'],
    ['c3', '- Outputs that copy a work are still copies'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Paste only what may leave the building']
  ]);
  /* the personal details in Mina's prompt */
  var PII = ['Taro Yamada', '090-1234-5678', '#4471'];
  var MASK = ['[customer]', '[phone]', '[order]'];
  if (PII.length !== 3 || MASK.length !== PII.length) throw new Error('privacy-and-copyright: data');
  var promptHtml = function (masked) {
    var v = masked ? MASK : PII;
    return 'Summarise this complaint from <span class="tailiteracy-v-pii">' + v[0] + '</span> (tel <span class="tailiteracy-v-pii">' + v[1] +
      '</span>, order <span class="tailiteracy-v-pii">' + v[2] + '</span>): “The parcel arrived damaged and nobody answered my emails.”';
  };
  var p1 = painter('tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note tailiteracy-v-p-moral');
  var prompt = function (a, mode) { /* 0 plain, 1 highlighted, 2 masked */
    a.text('tailiteracy-v-p-tx', promptHtml(mode === 2));
    a.rm('tailiteracy-v-p-pr', 'tailiteracy-v-hot'); if (mode === 1) a.add('tailiteracy-v-p-pr', 'tailiteracy-v-hot');
    tone(a, 'tailiteracy-v-p-pr', mode === 1 ? 'red' : mode === 2 ? 'green' : 'blue');
    off(a, 'tailiteracy-v-p-ok', mode !== 2);
  };
  var crs = function (a, n) { off(a, 'tailiteracy-v-p-c0', n < 1); off(a, 'tailiteracy-v-p-c1', n < 2); };
  S.push({
    level: 'adv', id: 'privacy-and-copyright', title: 'Privacy and Copyright Basics', pillar: 'Risk', file: 'privacy.md',
    tag: 'What you paste into an AI tool <b>leaves your company</b>, and what it makes can raise <b>copyright</b> questions.',
    code: n1.code,
    html:
      I('tailiteracy-v-p-pr', 20, 14, '<div class="hd">Mina’s prompt</div><div class="tailiteracy-k-line" id="tailiteracy-v-p-tx"></div>' +
        '<div style="margin-top:6px" id="tailiteracy-v-p-ok"><span class="tailiteracy-k-tag green">names removed, summary still works ✓</span></div>',
        { w: 360, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-free', 400, 14, '<div class="hd">Free personal account</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">May be kept, and used to improve the model, depending on settings</div>',
        { w: 380, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-corp', 400, 112, '<div class="hd">Company account under contract</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Usually not used for training; storage and access set by the contract</div>',
        { w: 380, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-tl', 20, 168, '<div class="hd">Traffic-light rule</div>' +
        '<div class="tailiteracy-v-light green"><i></i><span><b>Public:</b> press releases, published prices. Fine in approved tools.</span></div>' +
        '<div class="tailiteracy-v-light amber" style="margin-top:6px"><i></i><span><b>Internal:</b> plans, meeting notes. Company-approved tools only.</span></div>' +
        '<div class="tailiteracy-v-light red" style="margin-top:6px"><i></i><span><b>Personal data, secrets:</b> remove details first, or don’t paste.</span></div>',
        { w: 360, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-cr', 400, 214, '<div class="hd">Copyright questions</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-p-c0"><b>Training on works:</b> debated, and rules differ by country. Japan’s law broadly allows use for data analysis, with limits if it unfairly harms the rights holder.</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-p-c1"><b>Outputs:</b> a result that closely copies a work is still a copy. Purely AI-made work may get little protection.</div>',
        { w: 380, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-note', 20, 352, 'General education, not legal advice · as of 2026', { w: 360, cls: 'tailiteracy-v-note hidden' }) +
      moral('tailiteracy-v-p-moral', 'Paste only what may leave the building, and check what you publish'),
    steps: [
      { line: n1.at('h1'), say: 'Mina wants a quick summary of a customer complaint. She pastes it into a <b>free chatbot</b> on her phone.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr'); prompt(a, 0);
      }, wait: 3200 },
      { line: n1.at('h2', 'w1'), say: 'Look closer: a <b>name</b>, a <b>phone number</b> and an <b>order number</b>. All of it is sent to the provider’s servers.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr'); prompt(a, 1);
      }, wait: 3600 },
      { line: n1.at('w2'), say: 'On many <b>free accounts</b>, what you type may be kept and, depending on settings, used to improve the model. It is out of the company’s control.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free'); prompt(a, 1); a.send('tailiteracy-v-p-pr', 'tailiteracy-v-p-free', 'data', 'bad');
      }, wait: 4000 },
      { line: n1.at('w3'), say: 'A <b>company account under contract</b> usually says: not used for training, kept for a set time, access controlled. Read what yours says.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp'); prompt(a, 1);
      }, wait: 4000 },
      { line: n1.at('h3', 'g1', 'g2', 'g3'), say: 'A simple <b>traffic-light rule</b>: public is fine, internal only in approved tools, personal data and secrets need care.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl'); prompt(a, 1);
      }, wait: 4000 },
      { line: n1.at('g4'), say: 'Mina replaces the details with <b>placeholders</b>. The summary works just as well, and no personal data leaves.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl'); prompt(a, 2);
      }, wait: 3800 },
      { line: n1.at('h4', 'c1', 'c2'), say: '<b>Copyright</b> is the other question. Using works to train AI is debated and rules differ; Japan’s law broadly allows data analysis, with limits.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note'); prompt(a, 2); crs(a, 1);
      }, wait: 4400 },
      { line: n1.at('c3'), say: 'For what you <b>publish</b>: an output that closely copies a work, a logo or a character is still a copy. And purely AI-made work may get little protection.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note'); prompt(a, 2); crs(a, 2);
      }, wait: 4400 },
      { line: n1.at('h5', 't1'), say: 'Two habits: paste only what <b>may leave the building</b>, and check what you publish. When unsure, ask your legal or IT team.', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note tailiteracy-v-p-moral'); prompt(a, 2); crs(a, 2);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. AI rules: the EU and Japan ======================= */
  var n2 = notes('ai-rules-eu-japan', [
    ['h1', '# AI Rules: the EU and Japan'],
    ['p1', 'High-level overview as of 2026, not legal advice'],
    ['b1', ''],
    ['h2', '# EU AI Act: rules by risk'],
    ['e1', '- Unacceptable: banned (e.g. social scoring)'],
    ['e2', '- High risk: strict duties (e.g. hiring, credit)'],
    ['e3', '- Limited: be open (say it is AI, label fakes)'],
    ['e4', '- Minimal: no new duties (e.g. spam filters)'],
    ['e5', '- In force 2024, phased in from 2025'],
    ['b2', ''],
    ['h3', '# Japan: guide and promote'],
    ['j1', '- AI Guidelines for Business (2024): voluntary'],
    ['j2', '- AI Promotion Act (2025): strategy, few penalties'],
    ['j3', '- Existing laws still apply: privacy, copyright'],
    ['b3', ''],
    ['h4', '# For a company'],
    ['c1', '- Selling into the EU: EU rules apply'],
    ['c2', '- List your AI uses and rate their risk'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Rules follow where AI is used and how risky it is']
  ]);
  /* EU tiers, top to bottom: [name, rule, example, tone, inset px] */
  var TIERS = [
    ['Unacceptable risk', 'Banned', 'Social scoring of people', 'red', 66],
    ['High risk', 'Strict duties', 'Screening job applications', 'amber', 44],
    ['Limited risk', 'Be open about AI', 'Customer service chatbot', 'blue', 22],
    ['Minimal risk', 'No new duties', 'Email spam filter', 'green', 0]
  ];
  var PHASES = [['2024', 'Law in force'], ['2025', 'Bans; rules for big general models'], ['2026–27', 'Most high-risk duties']];
  if (TIERS.length !== 4 || PHASES.length !== 3) throw new Error('ai-rules-eu-japan: data');
  var p2 = painter('tailiteracy-v-r-eu tailiteracy-v-r-t0 tailiteracy-v-r-t1 tailiteracy-v-r-t2 tailiteracy-v-r-t3 tailiteracy-v-r-du tailiteracy-v-r-tl ' +
    'tailiteracy-v-r-jp tailiteracy-v-r-co tailiteracy-v-r-moral');
  var EU = 'tailiteracy-v-r-eu tailiteracy-v-r-t0 tailiteracy-v-r-t1 tailiteracy-v-r-t2 tailiteracy-v-r-t3';
  var ex = function (a, n) { TIERS.forEach(function (t, k) { off(a, 'tailiteracy-v-r-x' + k, k >= n); }); };
  var jp = function (a, n) { [0, 1, 2].forEach(function (k) { off(a, 'tailiteracy-v-r-j' + k, k >= n); }); };
  S.push({
    level: 'adv', id: 'ai-rules-eu-japan', title: 'AI Rules: the EU and Japan', pillar: 'Regulation', file: 'ai-rules.md',
    tag: 'The EU sets <b>binding rules by risk</b>; Japan relies on <b>guidelines and a light promotion law</b>. Know which apply to you.',
    code: n2.code,
    html:
      I('tailiteracy-v-r-eu', 20, 10, '<div class="hd">EU AI Act: the higher the risk, the stricter</div>', { w: 410, cls: 'tailiteracy-k-wrap hidden' }) +
      TIERS.map(function (t, k) {
        return I('tailiteracy-v-r-t' + k, 20 + t[4], 40 + k * 56, '<div class="hd">' + t[0] + ' · ' + t[1] + '</div>' +
          '<div class="tailiteracy-k-sub" id="tailiteracy-v-r-x' + k + '">e.g. ' + t[2] + '</div>', { w: 410 - 2 * t[4], h: 50, cls: 'card ' + t[3] + ' tailiteracy-v-tier hidden' });
      }).join('') +
      I('tailiteracy-v-r-du', 20, 276, '<div class="hd">High-risk duties include</div><div class="tailiteracy-k-chips">' +
        '<span class="chip amber">Risk checks</span><span class="chip amber">Good data</span><span class="chip amber">Human oversight</span>' +
        '<span class="chip amber">Records</span><span class="chip amber">Clear information</span></div>', { w: 410, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-r-tl', 20, 276, '<div class="hd">Phased in</div><div class="tailiteracy-v-tl">' +
        PHASES.map(function (p, k) { return '<div class="' + ['blue', 'red', 'amber'][k] + '"><b>' + p[0] + '</b>' + p[1] + '</div>'; }).join('') + '</div>',
        { w: 410, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-r-jp', 450, 14, '<div class="hd">Japan: guide and promote</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-r-j0"><b>AI Guidelines for Business</b> (2024): voluntary advice for makers, providers and users</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-r-j1"><b>AI Promotion Act</b> (2025): national AI strategy, asks firms to cooperate, few penalties</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-r-j2">Existing laws still apply: personal data, copyright</div>',
        { w: 330, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-r-co', 450, 236, '<div class="hd">Sakura Systems (Tokyo)</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">Sells its hiring tool in Germany: EU high-risk rules apply</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Keeps a list of its AI uses, each with a risk level</div>',
        { w: 330, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-v-r-moral', 'Rules follow where AI is used and how risky it is'),
    steps: [
      { line: n2.at('h1', 'p1'), say: 'Countries regulate AI differently. Two useful examples: the <b>EU</b>, with one binding law, and <b>Japan</b>, with a lighter approach.', run: function (a) {
        p2(a, 'tailiteracy-v-r-eu tailiteracy-v-r-jp'); ex(a, 0); jp(a, 0);
      }, wait: 3600 },
      { line: n2.at('h2'), say: 'The <b>EU AI Act</b> sorts AI by risk to people. The higher the risk, the stricter the rules.', run: function (a) {
        p2(a, EU); ex(a, 0); jp(a, 0);
      }, wait: 3400 },
      { line: n2.at('e1'), say: 'At the top: <b>banned</b> uses, such as scoring people’s social behaviour to decide how they are treated.', run: function (a) {
        p2(a, EU); ex(a, 1); jp(a, 0); a.flash('tailiteracy-v-r-t0');
      }, wait: 3600 },
      { line: n2.at('e2'), say: '<b>High risk</b>: AI that affects jobs, loans, education or safety. Allowed, with strict duties like human oversight and good data.', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-du'); ex(a, 2); jp(a, 0); a.flash('tailiteracy-v-r-t1');
      }, wait: 4200 },
      { line: n2.at('e3', 'e4'), say: '<b>Limited risk</b>: be open, e.g. tell people they are talking to a chatbot and label AI-made fakes. <b>Minimal</b>: no new duties.', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-du'); ex(a, 4); jp(a, 0); a.flash('tailiteracy-v-r-t2 tailiteracy-v-r-t3');
      }, wait: 4200 },
      { line: n2.at('e5'), say: 'The law entered into force in 2024 and is <b>phased in</b>: bans first, most high-risk duties later. Check current dates.', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl'); ex(a, 4); jp(a, 0);
      }, wait: 3800 },
      { line: n2.at('h3', 'j1', 'j2', 'j3'), say: '<b>Japan</b> guides rather than forbids: voluntary business guidelines (2024) and an AI Promotion Act (2025) with few penalties. Privacy and copyright law still apply.', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl tailiteracy-v-r-jp'); ex(a, 4); jp(a, 3);
      }, wait: 4600 },
      { line: n2.at('h4', 'c1', 'c2'), say: 'Rules follow the <b>market</b>: Sakura Systems sells a hiring tool in Germany, so EU high-risk rules apply, even from Tokyo.', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl tailiteracy-v-r-jp tailiteracy-v-r-co'); ex(a, 4); jp(a, 3);
      }, wait: 4200 },
      { line: n2.at('h5', 't1'), say: 'Start with a list of where you use AI and how risky each use is. The rules follow <b>where</b> and <b>how risky</b>.', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl tailiteracy-v-r-jp tailiteracy-v-r-co tailiteracy-v-r-moral'); ex(a, 4); jp(a, 3);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Checking vendors' claims ======================= */
  var n3 = notes('vendor-claims', [
    ['h1', '# Checking AI Vendors’ Claims'],
    ['p1', '“99% accurate!” On what, and on whose data?'],
    ['b1', ''],
    ['h2', '# Do the maths on a real month'],
    ['m1', '- 10,000 payments, 1% are fraud'],
    ['m2', '- Catches 99 of 100 frauds'],
    ['m3', '- Also flags 99 good payments by mistake'],
    ['m4', '- Only half of all alerts are real'],
    ['b2', ''],
    ['h3', '# “Accuracy” can hide everything'],
    ['l1', '- Always saying “fine” is 99% accurate too'],
    ['b3', ''],
    ['h4', '# Better questions'],
    ['q1', '- Of real cases, how many are caught?'],
    ['q2', '- Of alerts, how many are real?'],
    ['q3', '- Test it on our own past cases'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Accurate at what, on whose data? Pilot first']
  ]);
  var N = 10000, FRAUD_PCT = 1, CATCH_PCT = 99, FALSE_PCT = 1;
  var FRAUD = N * FRAUD_PCT / 100, GOOD = N - FRAUD;
  var CAUGHT = FRAUD * CATCH_PCT / 100, MISSED = FRAUD - CAUGHT;
  var FALSE = GOOD * FALSE_PCT / 100, CLEARED = GOOD - FALSE;
  var ALERTS = CAUGHT + FALSE, REAL_PCT = Math.round(CAUGHT / ALERTS * 100);
  var LAZY_PCT = Math.round(GOOD / N * 100);
  /* pilot on PaperKite's own 500 past cases, 50 known frauds (fictional) */
  var PILOT = { cases: 500, frauds: 50, caught: 41, alerts: 74 };
  var P_CATCH = Math.round(PILOT.caught / PILOT.frauds * 100), P_REAL = Math.round(PILOT.caught / PILOT.alerts * 100);
  if (FRAUD !== 100 || GOOD !== 9900 || CAUGHT !== 99 || MISSED !== 1 || FALSE !== 99 || CLEARED !== 9801 || ALERTS !== 198 || REAL_PCT !== 50 ||
      LAZY_PCT !== 99 || P_CATCH !== 82 || P_REAL !== 55) throw new Error('vendor-claims: data');
  var NODES = [
    ['tailiteracy-v-v-n0', 420, 14, 180, 'blue', num(N), 'payments a month'],
    ['tailiteracy-v-v-n1', 300, 96, 180, 'red', num(FRAUD), 'fraud (1%)'],
    ['tailiteracy-v-v-n2', 560, 96, 200, 'green', num(GOOD), 'fine'],
    ['tailiteracy-v-v-n3', 282, 180, 104, 'green', num(CAUGHT), 'caught'],
    ['tailiteracy-v-v-n4', 394, 180, 104, 'red', num(MISSED), 'missed'],
    ['tailiteracy-v-v-n5', 540, 180, 118, 'amber', num(FALSE), 'false alarms'],
    ['tailiteracy-v-v-n6', 666, 180, 114, 'gray', num(CLEARED), 'cleared']
  ];
  var WIRES = [['n0', 'n1', 'M 470 76 L 400 96'], ['n0', 'n2', 'M 550 76 L 640 96'], ['n1', 'n3', 'M 360 158 L 334 180'], ['n1', 'n4', 'M 420 158 L 446 180'],
    ['n2', 'n5', 'M 620 158 L 600 180'], ['n2', 'n6', 'M 700 158 L 722 180']];
  var p3 = painter('tailiteracy-v-v-ad ' + NODES.map(function (n) { return n[0]; }).join(' ') + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q tailiteracy-v-v-pl tailiteracy-v-v-moral');
  var tree = function (n) {
    var ids = ['tailiteracy-v-v-ad'];
    for (var k = 0; k < n; k++) ids.push(NODES[k][0]);
    return ids.join(' ');
  };
  var wires = function (a, n) {
    WIRES.forEach(function (w, k) {
      var on = NODES.map(function (x) { return x[0]; }).indexOf('tailiteracy-v-v-' + w[1]) < n;
      if (on) a.draw('tailiteracy-v-v-w' + k); else a.rm('tailiteracy-v-v-w' + k, 'drawn');
    });
  };
  S.push({
    level: 'adv', id: 'vendor-claims', title: 'Checking AI Vendors’ Claims', pillar: 'Buying', file: 'vendor-claims.md',
    tag: '“99% accurate” can still mean <b>half the alerts are false</b>. Ask better questions and test on your own data.',
    code: n3.code,
    html:
      svg(WIRES.map(function (w, k) { return wire('tailiteracy-v-v-w' + k, w[2]); }).join('')) +
      I('tailiteracy-v-v-ad', 20, 14, '<div class="hd">FraudGuard AI</div><div class="tailiteracy-v-big">99% accurate!</div><div class="tailiteracy-k-sub">from the sales slide</div>',
        { w: 240, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      NODES.map(function (n) { return I(n[0], n[1], n[2], '<b>' + n[5] + '</b>' + n[6], { w: n[3], cls: 'card ' + n[4] + ' tailiteracy-v-node hidden' }); }).join('') +
      I('tailiteracy-v-v-al', 282, 264, '<div class="hd">' + ALERTS + ' alerts to check</div><div class="tailiteracy-k-line tailiteracy-k-warn">' + CAUGHT + ' real + ' + FALSE +
        ' false: only ' + REAL_PCT + '% of alerts are real fraud</div>', { w: 498, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-v-lz', 20, 124, '<div class="hd">A lazy “tool”</div><div class="tailiteracy-k-sub">Always answers “fine”</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-bad">' + num(GOOD) + ' of ' + num(N) + ' right = ' + LAZY_PCT + '% accurate, catches 0 fraud</div>',
        { w: 240, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-v-q', 20, 262, '<div class="hd">Ask instead</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Of real cases, how many caught?</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Of alerts, how many real?</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Tested on whose data?</div>', { w: 240, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-v-pl', 282, 336, '<b>Pilot on 500 of our past cases:</b> caught ' + PILOT.caught + ' of ' + PILOT.frauds + ' frauds (' + P_CATCH + '%) · ' +
        PILOT.caught + ' of ' + PILOT.alerts + ' alerts real (' + P_REAL + '%)', { w: 498, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-v-v-moral', 'Ask “accurate at what, on whose data?”, then pilot on your own cases'),
    steps: [
      { line: n3.at('h1', 'p1'), say: 'PaperKite’s finance team meets a vendor. The slide says: <b>FraudGuard AI, 99% accurate!</b> Sounds perfect.', run: function (a) {
        p3(a, tree(0)); wires(a, 0);
      }, wait: 3200 },
      { line: n3.at('h2', 'm1'), say: 'Do the maths on a real month: <b>10,000 payments</b>, of which 1% are fraud. That is 100 fraud and 9,900 fine.', run: function (a) {
        p3(a, tree(3)); wires(a, 3);
      }, wait: 3800 },
      { line: n3.at('m2'), say: 'The tool catches 99% of fraud: <b>99 caught</b>, 1 missed. So far, so good.', run: function (a) {
        p3(a, tree(5)); wires(a, 5);
      }, wait: 3400 },
      { line: n3.at('m3'), say: 'But it also wrongly flags 1% of the good payments: <b>99 false alarms</b> among the 9,900.', run: function (a) {
        p3(a, tree(7)); wires(a, 7);
      }, wait: 3600 },
      { line: n3.at('m4'), say: 'Staff now check <b>198 alerts</b>, and only half are real. Customers with good payments get blocked too.', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al'); wires(a, 7);
      }, wait: 3800 },
      { line: n3.at('h3', 'l1'), say: 'Worse: a lazy “tool” that always says <b>fine</b> is right 9,900 times out of 10,000. That is also 99% accurate, and it catches nothing.', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz'); wires(a, 7);
      }, wait: 4400 },
      { line: n3.at('h4', 'q1', 'q2'), say: 'So ask two clearer questions: of the <b>real cases</b>, how many are caught? Of the <b>alerts</b>, how many are real?', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q'); wires(a, 7);
      }, wait: 4000 },
      { line: n3.at('q3'), say: 'Then <b>pilot</b> on your own past cases. On 500 of PaperKite’s, it caught 82% of fraud, and 55% of alerts were real: not the 99% on the slide.', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q tailiteracy-v-v-pl'); wires(a, 7);
      }, wait: 4400 },
      { line: n3.at('h5', 't1'), say: 'Also ask how your data is handled, what a mistake costs, who checks alerts, and how you can leave. <b>Pilot first</b>, then decide.', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q tailiteracy-v-v-pl tailiteracy-v-v-moral'); wires(a, 7);
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. AI, jobs and skills ======================= */
  var n4 = notes('jobs-and-skills', [
    ['h1', '# AI, Jobs and Skills'],
    ['p1', 'AI changes tasks more than whole jobs'],
    ['b1', ''],
    ['h2', '# Split a job into tasks'],
    ['s1', '- AI does much of it: routine answers'],
    ['s2', '- AI assists: drafts, reports'],
    ['s3', '- Stays human: upset customers, coaching'],
    ['b2', ''],
    ['h3', '# The freed time'],
    ['f1', '- Checking AI work and fixing the gaps'],
    ['f2', '- More time for people and hard cases'],
    ['b3', ''],
    ['h4', '# Skills that grow'],
    ['k1', '- Judgement and domain knowledge'],
    ['k2', '- Asking clear questions, checking answers'],
    ['k3', '- Explaining and caring for people'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Learn to direct and check AI, a little every week']
  ]);
  /* Mina's week as support lead (hours): [task, before, after, kind 0 = AI does much, 1 = AI assists, 2 = human] */
  var TASKS = [
    ['Routine customer questions', 12, 6, 0],
    ['Replies to complex cases', 8, 5, 1],
    ['Weekly reports', 4, 1, 1],
    ['Improving help pages', 4, 3, 1],
    ['Calls with upset customers', 6, 6, 2],
    ['Coaching the team', 6, 6, 2]
  ];
  var KIND = [['AI does much of it', 'red'], ['AI assists', 'amber'], ['Stays human', 'green']];
  var BEFORE = sum(TASKS.map(function (t) { return t[1]; })), AFTER = sum(TASKS.map(function (t) { return t[2]; })), FREED = BEFORE - AFTER;
  var REUSE = [['Checking AI answers', 3], ['Fixing gaps found in chat logs', 4], ['Time with key customers', 4], ['Teaching the team to use AI well', 2]];
  if (BEFORE !== 40 || AFTER !== 27 || FREED !== 13 || sum(REUSE.map(function (r) { return r[1]; })) !== FREED) throw new Error('jobs-and-skills: data');
  var MAXH = 12;
  var p4 = painter('tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re tailiteracy-v-j-sk tailiteracy-v-j-moral');
  /* stage: 0 before only, 1 kinds shown, 2 routine changed, 3 assisted changed, 4 all */
  var rows = function (a, st) {
    TASKS.forEach(function (t, k) {
      var kind = t[3], changed = st >= 4 || (st >= 2 && kind === 0) || (st >= 3 && kind === 1);
      var h = changed ? t[2] : t[1];
      a.css('tailiteracy-v-j-was' + k, 'width', (t[1] / MAXH * 100) + '%');
      a.css('tailiteracy-v-j-now' + k, 'width', (h / MAXH * 100) + '%');
      tone(a, 'tailiteracy-v-j-now' + k, st >= 1 ? KIND[kind][1] : 'blue');
      a.text('tailiteracy-v-j-h' + k, changed && t[2] !== t[1] ? t[1] + ' → ' + t[2] + ' h' : t[1] + ' h');
    });
    off(a, 'tailiteracy-v-j-leg', st < 1);
  };
  S.push({
    level: 'adv', id: 'jobs-and-skills', title: 'AI, Jobs and Skills', pillar: 'Work', file: 'jobs-and-skills.md',
    tag: 'Split a job into <b>tasks</b>: AI takes some, helps with others, and leaves the human ones. Then grow the skills that matter more.',
    code: n4.code,
    html:
      I('tailiteracy-v-j-tk', 20, 14, '<div class="hd">Mina’s week as support lead</div>' +
        TASKS.map(function (t, k) {
          return '<div class="tailiteracy-v-row"><span>' + t[0] + '</span><div class="tailiteracy-v-trk"><i class="tailiteracy-v-was" id="tailiteracy-v-j-was' + k +
            '"></i><i class="tailiteracy-v-now" id="tailiteracy-v-j-now' + k + '"></i></div><em id="tailiteracy-v-j-h' + k + '"></em></div>';
        }).join('') +
        '<div class="tailiteracy-v-leg" id="tailiteracy-v-j-leg">' + KIND.map(function (k) { return '<span class="tailiteracy-k-tag ' + k[1] + '">' + k[0] + '</span>'; }).join('') + '</div>',
        { w: 490, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-j-mina', 540, 14, '<i>M</i><b>Mina</b><small>PaperKite</small>', { w: 90, cls: 'tailiteracy-k-av blue hidden' }) +
      I('tailiteracy-v-j-tot', 640, 14, '<div class="hd">Hours a week</div><div class="tailiteracy-v-big" style="font-size:24px" id="tailiteracy-v-j-tv"></div>',
        { w: 140, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-j-re', 540, 124, '<div class="hd">Where the ' + FREED + ' hours go</div>' +
        REUSE.map(function (r) { return '<div class="tailiteracy-k-line tailiteracy-k-ok tailiteracy-c-tk"><span>' + r[0] + '</span><b>' + r[1] + ' h</b></div>'; }).join(''),
        { w: 240, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-j-sk', 20, 236, '<div class="hd">Skills that grow in value</div><div class="tailiteracy-v-grid3">' +
        ['Judgement', 'Knowing the business', 'Asking clear questions', 'Checking AI answers', 'Explaining to people', 'Care and trust'].map(function (k) {
          return '<div class="tailiteracy-k-line">' + k + '</div>';
        }).join('') + '</div>',
        { w: 490, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-v-j-moral', 'AI changes tasks more than jobs: learn to direct and check it'),
    steps: [
      { line: n4.at('h1', 'p1'), say: '“Will AI take my job?” A better question: <b>which tasks</b> will change? Here is Mina’s 40-hour week as a support lead.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 0); a.text('tailiteracy-v-j-tv', String(BEFORE));
      }, wait: 3800 },
      { line: n4.at('h2', 's1', 's2', 's3'), say: 'Sort each task: AI can <b>do much</b> of it, AI can <b>assist</b>, or it <b>stays human</b>.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 1); a.text('tailiteracy-v-j-tv', String(BEFORE));
      }, wait: 3800 },
      { line: n4.at('s1'), say: 'A chatbot now answers about half the <b>routine questions</b> from the help pages: 12 hours become 6.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 2); a.text('tailiteracy-v-j-tv', String(BEFORE - 6));
      }, wait: 3800 },
      { line: n4.at('s2'), say: 'For drafts and reports, AI writes the first version and Mina edits it. <b>Faster, not automatic</b>: 8 → 5, 4 → 1, 4 → 3.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 3); a.text('tailiteracy-v-j-tv', String(AFTER));
      }, wait: 4200 },
      { line: n4.at('s3'), say: 'Calls with <b>upset customers</b> and <b>coaching</b> stay human. They need trust, care and judgement.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 4); a.text('tailiteracy-v-j-tv', String(AFTER)); a.flash('tailiteracy-v-j-tk');
      }, wait: 3600 },
      { line: n4.at('h3'), say: 'The same tasks now take <b>27 hours</b> instead of 40: 13 hours freed. The job did not vanish; it changed shape.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER); a.flash('tailiteracy-v-j-tot');
      }, wait: 3800 },
      { line: n4.at('f1', 'f2'), say: 'The freed time goes to <b>checking AI answers</b>, fixing gaps found in chat logs, key customers and teaching the team.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER);
      }, wait: 4000 },
      { line: n4.at('h4', 'k1', 'k2', 'k3'), say: 'The skills that grow in value: <b>judgement</b>, knowing the business, asking clear questions, checking answers, caring for people.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re tailiteracy-v-j-sk'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER);
      }, wait: 4200 },
      { line: n4.at('h5', 't1'), say: 'Look at your own week the same way. Practise <b>directing and checking</b> AI a little every week.', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re tailiteracy-v-j-sk tailiteracy-v-j-moral'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'privacy-and-copyright': {
      facts: [
        ['Personal data', 'anything that identifies a person: name, phone, email, ID numbers, often order or account numbers too'],
        ['Japan’s privacy law', 'the Act on the Protection of Personal Information (APPI) applies when you handle personal data, AI or not'],
        ['Training use', 'some services use what you type to improve their models unless settings or a contract say otherwise'],
        ['Japan’s Copyright Act, Article 30-4', 'broadly allows using works for data analysis such as AI training, except where it unreasonably harms the rights holder'],
        ['As of 2026', 'copyright and AI is still being debated in courts and governments; check current guidance']
      ],
      pitfalls: [
        'Pasting customer lists, contracts or source code into a free personal account.',
        'Assuming “I deleted the chat” means the provider deleted it too.',
        'Publishing AI images that copy a famous character, logo or an artist’s recognisable work.'
      ],
      uses: [
        'A company list of approved AI tools, with what data each may receive.',
        'Replacing names and numbers with placeholders before asking for a summary.',
        'A quick check before publishing AI-made images or text: does it closely resemble an existing work?'
      ],
      interview: [
        { q: 'A colleague wants to paste a client contract into a chatbot. What do you advise?', a: 'Only in a company-approved tool whose contract covers confidential data. Otherwise remove names and figures first or ask legal. Contracts are usually confidential.' },
        { q: 'Who owns an image made with AI?', a: 'It depends on the country and the tool’s terms; purely AI-made images may get little protection, and an image that copies an existing work can infringe. General education, not legal advice: ask legal for real cases.' }
      ]
    },
    'ai-rules-eu-japan': {
      facts: [
        ['EU AI Act', 'an EU law that regulates AI by risk level; entered into force in August 2024, applied in phases'],
        ['Banned practices', 'e.g. social scoring and manipulative techniques that cause harm; applied from February 2025'],
        ['High-risk AI', 'e.g. hiring, credit scoring, education, safety parts of products: duties on risk management, data, oversight, records'],
        ['Transparency duties', 'tell people they are talking to AI; label AI-generated or manipulated content such as deepfakes'],
        ['Fines (EU)', 'the highest tier is up to €35 million or 7% of worldwide yearly turnover, whichever is higher'],
        ['Japan', 'AI Guidelines for Business (METI and MIC, 2024) are voluntary; the AI Promotion Act (2025) sets up a national AI strategy with few penalties']
      ],
      pitfalls: [
        'Assuming EU rules do not apply because your company is in Japan: they follow where the AI is offered or used.',
        'Treating “no AI law” as “no rules”: privacy, copyright, consumer and labour laws still apply.',
        'Quoting exact deadlines from memory: phase-in dates can change, so check the official source.'
      ],
      uses: [
        'An AI inventory: every tool, what it decides, who it affects, risk level.',
        'Extra checks and human review for hiring, lending and other high-risk uses.',
        'Telling customers when they chat with AI, which is good practice everywhere.'
      ],
      interview: [
        { q: 'How would you explain the EU AI Act in one sentence?', a: 'It sorts AI by risk: a few uses are banned, high-risk uses like hiring must meet strict duties, chatbots must be open about being AI, and most everyday AI has no new duties.' },
        { q: 'How does Japan’s approach differ?', a: 'Japan mainly uses voluntary guidelines and a promotion law with few penalties, relying on existing laws like privacy and copyright, to encourage use while managing risk.' }
      ]
    },
    'vendor-claims': {
      facts: [
        ['Accuracy', 'share of all cases the tool gets right; misleading when the thing you look for is rare'],
        ['Catch rate (recall)', 'of the real cases, how many the tool finds'],
        ['Alert precision', 'of the alerts, how many are real; low precision means wasted checks'],
        ['Base rate', 'how common the thing is; 1% fraud means most alerts can still be false'],
        ['Pilot', 'a small trial on your own data and workflow before signing a big contract']
      ],
      pitfalls: [
        'Accepting one headline number (“99% accurate”) without asking what it measures.',
        'Judging from a polished demo on the vendor’s data instead of your messy real data.',
        'Forgetting the cost of false alarms: staff time and blocked good customers.'
      ],
      uses: [
        'Ask for catch rate and alert precision on data like yours.',
        'Run a pilot on a few hundred of your past cases with known answers.',
        'Check data handling, who reviews outputs, support, price changes and how to leave.'
      ],
      interview: [
        { q: 'A vendor claims 99% accuracy. What do you ask?', a: 'Accuracy on what data? Of real cases, how many are caught, and of alerts, how many are real? Then I ask to pilot it on our own past cases.' },
        { q: 'Why can a 99% accurate tool still be a bad buy?', a: 'If what you look for is rare, a tool can be 99% accurate by mostly saying “no”, or produce as many false alarms as real ones.' }
      ]
    },
    'jobs-and-skills': {
      facts: [
        ['Task view of work', 'jobs are bundles of tasks; AI usually changes some tasks, not the whole bundle'],
        ['Automate', 'AI does much of the task, a person checks samples and handles exceptions'],
        ['Augment (assist)', 'AI drafts or suggests, a person decides and finishes'],
        ['Human-centred tasks', 'care, trust, persuasion, judgement in new situations'],
        ['Reskilling', 'learning new skills for the changed job; small, regular practice works best']
      ],
      pitfalls: [
        'Counting freed hours as pure savings and forgetting time to check AI work.',
        'Rolling out tools without training, so people avoid them or trust them too much.',
        'Assuming only junior tasks change; managers’ reporting and planning change too.'
      ],
      uses: [
        'Map your team’s week into tasks and mark AI does much / assists / human.',
        'Agree who checks AI output and how much time that takes.',
        'Plan what freed time is for: better service, harder cases, learning.'
      ],
      interview: [
        { q: 'Will AI replace your job?', a: 'It will change parts of it. I look at my tasks: AI can take routine ones and speed up drafts, which leaves more time for judgement, people and harder problems, where I want to grow.' },
        { q: 'How would you introduce AI into a team without fear?', a: 'Start from tasks people dislike, be clear about what will not change, train everyone, measure time and quality, and decide together how freed time is used.' }
      ]
    }
  });
})();

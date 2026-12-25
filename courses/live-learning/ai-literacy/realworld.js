/* AI Literacy for Non-engineers track — Real world (level 'pro'): deciding to adopt an AI tool at work,
 * explaining AI to customers, a misinformation case.
 * Stage is 800 x 450 px. Notes are [key, text] pairs; steps find their lines by key with `at` (throws if missing).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Classes and ids start with tailiteracy-r- (kit: tailiteracy-k- in core.css; CSS: realworld.css).
 * People, companies, prices and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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
  var bar = function (id, label) {
    return '<div class="tailiteracy-k-brow"><span>' + label + '</span><div class="tailiteracy-k-track"><i class="tailiteracy-k-fill" id="' + id +
      '"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, pct, t, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt || pct + '%'); tone(a, id, t || 'blue'); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'tailiteracy-k-off'); else a.rm(ids, 'tailiteracy-k-off'); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Deciding to adopt an AI tool ======================= */
  var n1 = notes('adopt-ai-tool', [
    ['h1', '# Deciding to Adopt an AI Tool'],
    ['p1', 'Case: PaperKite support and DraftPal'],
    ['b1', ''],
    ['h2', '# 1. Start from the problem'],
    ['q1', '- Replies are slow; goal: faster, same quality'],
    ['b2', ''],
    ['h3', '# 2. Pilot on real work'],
    ['l1', '- 6 agents, 4 weeks, with and without the tool'],
    ['b3', ''],
    ['h4', '# 3. Measure'],
    ['m1', '- Time per email, mistakes, customer rating'],
    ['m2', '- Note where it fails'],
    ['b4', ''],
    ['h5', '# 4. Check the risks'],
    ['r1', '- Data: contract, storage, training use'],
    ['r2', '- Cost against time saved'],
    ['b5', ''],
    ['h6', '# 5. Decide, with limits'],
    ['d1', '- A person reviews every email'],
    ['d2', '- Not for complaints or legal issues'],
    ['d3', '- Review again in 3 months'],
    ['b6', ''],
    ['h7', '# Takeaway'],
    ['t1', '- Problem first, pilot, evidence, human check']
  ]);
  /* pilot numbers (fictional): minutes per email, mistakes that reached customers per 600 emails, rating out of 5 */
  var MIN_OLD = 9.0, MIN_NEW = 6.0, PILOT_EMAILS = 600, ERR_OLD = 4, ERR_NEW = 3, RATE_OLD = 4.3, RATE_NEW = 4.2;
  var COMPLAINTS = 40, COMPLAINT_REWRITES = 9;
  /* roll-out maths: 30 agents, AI used on 20 routine emails a day each, 20 work days a month, example price per agent */
  var AGENTS = 30, AI_EMAILS_DAY = 20, DAYS = 20, PRICE = 3000;
  var SAVED_H = AGENTS * AI_EMAILS_DAY * DAYS * (MIN_OLD - MIN_NEW) / 60, COST = AGENTS * PRICE;
  var FASTER = Math.round((MIN_OLD - MIN_NEW) / MIN_OLD * 100);
  if (FASTER !== 33 || SAVED_H !== 600 || COST !== 90000 || ERR_NEW > ERR_OLD || Math.round(COMPLAINT_REWRITES / COMPLAINTS * 100) !== 23) throw new Error('adopt-ai-tool: data');
  var STAGES = ['Problem', 'Pilot', 'Measure', 'Risks', 'Decide'];
  var p1 = painter('tailiteracy-r-a-st0 tailiteracy-r-a-st1 tailiteracy-r-a-st2 tailiteracy-r-a-st3 tailiteracy-r-a-st4 tailiteracy-r-a-pb tailiteracy-r-a-pl ' +
    'tailiteracy-r-a-rs tailiteracy-r-a-fl tailiteracy-r-a-rk tailiteracy-r-a-dc tailiteracy-r-a-moral');
  var PIPE = 'tailiteracy-r-a-st0 tailiteracy-r-a-st1 tailiteracy-r-a-st2 tailiteracy-r-a-st3 tailiteracy-r-a-st4';
  var stage = function (a, n) {
    STAGES.forEach(function (s, k) {
      var id = 'tailiteracy-r-a-st' + k;
      a.rm(id, 'tailiteracy-r-done'); if (k < n) a.add(id, 'tailiteracy-r-done');
      tone(a, id, k === n ? 'blue' : k < n ? 'green' : 'gray');
    });
  };
  var res = function (a, n) {
    setBar(a, 'tailiteracy-r-a-b0', 100, 'gray', MIN_OLD.toFixed(1) + ' min');
    setBar(a, 'tailiteracy-r-a-b1', n >= 1 ? Math.round(MIN_NEW / MIN_OLD * 100) : 0, 'green', n >= 1 ? MIN_NEW.toFixed(1) + ' min' : '');
    off(a, 'tailiteracy-r-a-q', n < 2);
  };
  S.push({
    level: 'pro', id: 'adopt-ai-tool', title: 'Deciding to Adopt an AI Tool', pillar: 'Decision', file: 'adopt.md',
    tag: 'Start from a <b>problem</b>, pilot on real work, measure, check the risks, then decide <b>with limits</b>.',
    code: n1.code,
    html:
      STAGES.map(function (s, k) {
        return I('tailiteracy-r-a-st' + k, 20 + k * 154, 14, '<small>' + (k + 1) + '</small>' + s, { w: 144, cls: 'card gray tailiteracy-r-stage hidden' });
      }).join('') +
      I('tailiteracy-r-a-pb', 20, 76, '<div class="hd">The problem</div>' +
        '<div class="tailiteracy-k-line">Replies take 2 days; the backlog grows every week.</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Goal: reply faster, with no drop in quality.</div>', { w: 370, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-pl', 20, 196, '<div class="hd">The pilot</div>' +
        '<div class="tailiteracy-k-line">6 agents · 4 weeks · ' + PILOT_EMAILS + ' emails with the tool, ' + PILOT_EMAILS + ' without</div>', { w: 370, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-rs', 410, 76, '<div class="hd">Results: minutes per email</div>' + bar('tailiteracy-r-a-b0', 'Without') + bar('tailiteracy-r-a-b1', 'With DraftPal') +
        '<div id="tailiteracy-r-a-q"><div class="tailiteracy-k-line tailiteracy-k-ok">Mistakes reaching customers: ' + ERR_OLD + ' vs ' + ERR_NEW + ' per ' + PILOT_EMAILS + '</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Customer rating: ' + RATE_OLD + ' vs ' + RATE_NEW + ' of 5</div></div>',
        { w: 370, cls: 'card green tailiteracy-k-wrap hidden', style: '--tailiteracy-lw:100px;' }) +
      I('tailiteracy-r-a-fl', 410, 250, '<div class="hd">Where it failed</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-bad">Complaints: ' + COMPLAINT_REWRITES + ' of ' + COMPLAINTS + ' drafts sounded cold and had to be rewritten</div>',
        { w: 370, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-rk', 20, 196, '<div class="hd">Risk check</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Contract: no training on our data ✓</div><div class="tailiteracy-k-line tailiteracy-k-ok">IT security and legal review ✓</div>' +
        '<div class="tailiteracy-k-line">Example cost ¥' + num(COST) + ' a month vs about ' + SAVED_H + ' hours saved</div>', { w: 370, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-a-dc', 410, 250, '<div class="hd">Decision: go, with limits</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">A person reviews every email</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Not for complaints or legal issues</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Review the numbers in 3 months</div>', { w: 370, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-r-a-moral', 'Problem first, pilot on real work, decide on evidence, keep a person in the loop'),
    steps: [
      { line: n1.at('h1', 'p1'), say: 'PaperKite’s support manager Leo is offered <b>DraftPal</b>, an AI that drafts email replies. Should the team adopt it?', run: function (a) {
        p1(a, PIPE); stage(a, -1);
      }, wait: 3400 },
      { line: n1.at('h2', 'q1'), say: 'Start from the <b>problem</b>, not the tool: replies take 2 days and the backlog grows. Goal: faster, with no drop in quality.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb'); stage(a, 0);
      }, wait: 4000 },
      { line: n1.at('h3', 'l1'), say: 'Run a <b>pilot</b> on real work: 6 agents for 4 weeks, 600 emails with DraftPal and 600 without, to compare fairly.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl'); stage(a, 1);
      }, wait: 4000 },
      { line: n1.at('h4', 'm1'), say: 'Time per email drops from <b>9.0 to 6.0 minutes</b>: 33% faster, because agents edit a draft instead of starting from zero.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl tailiteracy-r-a-rs'); stage(a, 2); res(a, 1);
      }, wait: 4000 },
      { line: n1.at('m1'), say: 'Quality holds: mistakes reaching customers <b>4 vs 3</b> per 600, and the customer rating stays about the same.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl tailiteracy-r-a-rs'); stage(a, 2); res(a, 2);
      }, wait: 3800 },
      { line: n1.at('m2'), say: 'But note where it <b>fails</b>: 9 of 40 complaint drafts sounded cold and had to be rewritten. That shapes the rules.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-pl tailiteracy-r-a-rs tailiteracy-r-a-fl'); stage(a, 2); res(a, 2);
      }, wait: 4000 },
      { line: n1.at('h5', 'r1', 'r2'), say: '<b>Risk check</b> with IT and legal: the contract says no training on PaperKite’s data. Example cost ¥90,000 a month against about 600 hours saved.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-rs tailiteracy-r-a-fl tailiteracy-r-a-rk'); stage(a, 3); res(a, 2);
      }, wait: 4400 },
      { line: n1.at('h6', 'd1', 'd2', 'd3'), say: 'Decision: <b>go, with limits</b>. A person reviews every email, no AI for complaints or legal issues, and a review in 3 months.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-rs tailiteracy-r-a-rk tailiteracy-r-a-dc'); stage(a, 4); res(a, 2);
      }, wait: 4400 },
      { line: n1.at('h7', 't1'), say: 'The pattern for any AI tool: <b>problem first</b>, pilot on real work, decide on evidence, keep a person in the loop.', run: function (a) {
        p1(a, PIPE + ' tailiteracy-r-a-pb tailiteracy-r-a-rs tailiteracy-r-a-rk tailiteracy-r-a-dc tailiteracy-r-a-moral'); stage(a, 5); res(a, 2);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Explaining AI to customers ======================= */
  var n2 = notes('explain-ai-customers', [
    ['h1', '# Explaining AI to Customers'],
    ['p1', 'Case: Hoshi Insurance and a worried customer'],
    ['b1', ''],
    ['h2', '# What goes wrong'],
    ['w1', '- Hype and jargon: “AI-powered engine”'],
    ['w2', '- No word on where a person decides'],
    ['b2', ''],
    ['h3', '# A good explanation covers'],
    ['c1', '- What the AI does, and what it does not'],
    ['c2', '- Where a person decides'],
    ['c3', '- How to reach a person'],
    ['c4', '- What data it uses'],
    ['b3', ''],
    ['h4', '# Never promise'],
    ['n1', '- “Never wrong”, “instant”, “totally unbiased”'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Plain, honest, with a way to reach a person']
  ]);
  var COVER = ['What it does', 'What it does not do', 'Where a person decides', 'How to reach a person', 'What data it uses'];
  var GOOD = [
    'A computer program checks that your documents are complete and sorts claims by type. It does not decide whether to pay.',
    'A person on our claims team makes every decision to refuse or reduce a claim. Reply “person” at any time to talk to them.',
    'It only reads the documents you sent for this claim. You can ask us how your claim was handled.'
  ];
  var NEVER = ['Never wrong', 'Instant decisions', 'Totally unbiased'];
  if (COVER.length !== 5 || GOOD.length !== 3 || NEVER.length !== 3) throw new Error('explain-ai-customers: data');
  var p2 = painter('tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov tailiteracy-r-e-good tailiteracy-r-e-nev tailiteracy-r-e-moral');
  var yuki = function (a, m) { /* 0 asking, 1 worried, 2 reassured */
    a.text('tailiteracy-r-e-bub', ['“Is a robot deciding my claim?”', '“So a machine decides? Can I talk to someone?”', '“Thanks, that’s clear. I feel better.”'][m]);
    tone(a, 'tailiteracy-r-e-bub', ['blue', 'red', 'green'][m]); tone(a, 'tailiteracy-r-e-yuki', ['blue', 'red', 'green'][m]);
    a.text('tailiteracy-r-e-md', ['asking', 'worried', 'reassured'][m]);
  };
  var good = function (a, n) { GOOD.forEach(function (g, k) { off(a, 'tailiteracy-r-e-g' + k, k >= n); }); };
  var cov = function (a, n) { COVER.forEach(function (c, k) { a.rm('tailiteracy-r-e-c' + k, 'tailiteracy-k-ok'); if (k < n) a.add('tailiteracy-r-e-c' + k, 'tailiteracy-k-ok'); }); };
  S.push({
    level: 'pro', id: 'explain-ai-customers', title: 'Explaining AI to Customers', pillar: 'Trust', file: 'explain-ai.md',
    tag: 'Tell customers in <b>plain words</b> what the AI does, where a <b>person decides</b>, and how to reach one.',
    code: n2.code,
    html:
      I('tailiteracy-r-e-yuki', 20, 22, '<i>Y</i><b>Yuki</b><small>customer</small><div class="tailiteracy-r-mood"><span class="tailiteracy-k-tag" id="tailiteracy-r-e-md"></span></div>',
        { w: 80, cls: 'tailiteracy-k-av blue hidden' }) +
      I('tailiteracy-r-e-bub', 112, 22, '', { w: 268, cls: 'tailiteracy-k-bub blue hidden' }) +
      I('tailiteracy-r-e-bad', 20, 126, '<div class="hd">First draft reply</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-bad">“Our cutting-edge AI-powered engine uses deep learning to optimise claim outcomes instantly.”</div>',
        { w: 360, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-e-cov', 20, 246, '<div class="hd">A good explanation covers</div>' +
        COVER.map(function (c, k) { return '<span class="tailiteracy-k-line" style="display:inline-block;margin-right:4px" id="tailiteracy-r-e-c' + k + '">' + c + '</span>'; }).join(''),
        { w: 360, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-e-good', 400, 14, '<div class="hd">Rewritten reply</div>' +
        GOOD.map(function (g, k) { return '<div class="tailiteracy-k-line tailiteracy-k-ok" id="tailiteracy-r-e-g' + k + '">' + g + '</div>'; }).join(''),
        { w: 380, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-e-nev', 400, 290, '<div class="hd">Never promise</div><div class="tailiteracy-k-chips">' +
        NEVER.map(function (n) { return '<span class="chip red tailiteracy-r-x">' + n + '</span>'; }).join('') + '</div>',
        { w: 380, cls: 'card red tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-r-e-moral', 'Plain, honest, with a way to reach a person: that is how trust is built'),
    steps: [
      { line: n2.at('h1', 'p1'), say: 'Hoshi Insurance uses AI to check claim documents. A customer, Yuki, writes in: <b>“Is a robot deciding my claim?”</b>', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub'); yuki(a, 0);
      }, wait: 3600 },
      { line: n2.at('h2', 'w1'), say: 'The first draft reply comes from a marketing slide: <b>“cutting-edge AI-powered engine… deep learning… instantly.”</b>', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad'); yuki(a, 0);
      }, wait: 3800 },
      { line: n2.at('w2'), say: 'Yuki is now <b>more worried</b>: it sounds like a machine decides, and there is no word about a person.', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad'); yuki(a, 1);
      }, wait: 3600 },
      { line: n2.at('h3', 'c1', 'c2', 'c3', 'c4'), say: 'A good explanation covers five things: what it <b>does</b> and <b>does not</b> do, where a <b>person decides</b>, how to <b>reach</b> one, and what <b>data</b> it uses.', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov'); yuki(a, 1); cov(a, 0);
      }, wait: 4400 },
      { line: n2.at('c1'), say: 'Rewrite, part 1: the program <b>checks documents</b> and sorts claims. It does not decide whether to pay.', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov tailiteracy-r-e-good'); yuki(a, 1); cov(a, 2); good(a, 1);
      }, wait: 3800 },
      { line: n2.at('c2', 'c3'), say: 'Part 2: a <b>person</b> makes every decision to refuse or reduce a claim, and Yuki can reach one at any time.', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-bad tailiteracy-r-e-cov tailiteracy-r-e-good'); yuki(a, 1); cov(a, 4); good(a, 2);
      }, wait: 3800 },
      { line: n2.at('c4'), say: 'Part 3: which <b>data</b> it reads, and how to ask about the handling. Yuki replies: “Thanks, that’s clear.”', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-cov tailiteracy-r-e-good'); yuki(a, 2); cov(a, 5); good(a, 3);
      }, wait: 4000 },
      { line: n2.at('h4', 'n1'), say: 'And never over-promise: no AI is <b>never wrong</b>, always instant or totally unbiased. Promises like that break trust later.', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-cov tailiteracy-r-e-good tailiteracy-r-e-nev'); yuki(a, 2); cov(a, 5); good(a, 3);
      }, wait: 4000 },
      { line: n2.at('h5', 't1'), say: 'Plain, honest, and with a <b>way to reach a person</b>. In many places telling people they deal with AI is also a legal duty.', run: function (a) {
        p2(a, 'tailiteracy-r-e-yuki tailiteracy-r-e-bub tailiteracy-r-e-cov tailiteracy-r-e-good tailiteracy-r-e-nev tailiteracy-r-e-moral'); yuki(a, 2); cov(a, 5); good(a, 3);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. A misinformation case ======================= */
  var n3 = notes('misinformation-case', [
    ['h1', '# A Misinformation Case'],
    ['p1', 'A fake “warehouse fire” post about PaperKite'],
    ['b1', ''],
    ['h2', '# Verify before you react'],
    ['v1', '- Source: who posted it, and since when?'],
    ['v2', '- Image: odd details; search for earlier copies'],
    ['v3', '- Second channel: call the site on a known number'],
    ['b2', ''],
    ['h3', '# Respond fast, on official channels'],
    ['r1', '- Short statement: facts, what to do'],
    ['r2', '- Warn about the fake refund link'],
    ['r3', '- Report the post; don’t repost the fake'],
    ['b3', ''],
    ['h4', '# After'],
    ['a1', '- Watch for mentions every day'],
    ['a2', '- Keep a ready holding statement'],
    ['a3', '- Agree who can approve it in 30 minutes'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Verify, respond on official channels, don’t spread it']
  ]);
  /* timeline (fictional): [time, total shares of the fake, total views of PaperKite's statement] */
  var TL = [['09:00', 0, 0], ['09:30', 300, 0], ['10:00', 1800, 0], ['10:30', 6500, 0], ['11:00', 8200, 4000], ['12:00', 9000, 15000]];
  var MAXV = 15000, STATEMENT_AT = 4; /* the statement went out at 10:40, before the 11:00 count */
  var before = TL[3][1] - TL[2][1], after = TL[4][1] - TL[3][1];
  if (before !== 4700 || after !== 1700 || TL[5][2] !== MAXV || TL[5][1] !== 9000) throw new Error('misinformation-case: data');
  var CHECKS = ['Source: new account, no other posts', 'Image: garbled sign, not our building, no earlier copies',
    'Warehouse manager (known number): “All normal.”'];
  var p3 = painter('tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf tailiteracy-r-m-rs tailiteracy-r-m-af tailiteracy-r-m-moral');
  var chart = function (a, n, st) {
    TL.forEach(function (t, k) {
      a.css('tailiteracy-r-m-sh' + k, 'height', (k < n ? Math.round(t[1] / MAXV * 100) : 0) + '%');
      a.css('tailiteracy-r-m-st' + k, 'height', (k < n && st ? Math.round(t[2] / MAXV * 100) : 0) + '%');
    });
    a.text('tailiteracy-r-m-tot', n ? num(TL[n - 1][1]) + ' shares by ' + TL[n - 1][0] : '');
    a.rm('tailiteracy-r-m-c' + STATEMENT_AT, 'tailiteracy-r-mark'); if (st) a.add('tailiteracy-r-m-c' + STATEMENT_AT, 'tailiteracy-r-mark');
  };
  var checks = function (a, n) { CHECKS.forEach(function (c, k) { off(a, 'tailiteracy-r-m-v' + k, k >= n); }); };
  var stamp = function (a, on) { a.css('tailiteracy-r-m-stamp', 'opacity', on ? '1' : '0'); };
  S.push({
    level: 'pro', id: 'misinformation-case', title: 'A Misinformation Case', pillar: 'Response', file: 'misinformation.md',
    tag: 'A fake AI-made image about your company spreads fast. <b>Verify</b>, then answer quickly on <b>official channels</b>.',
    code: n3.code,
    html:
      I('tailiteracy-r-m-post', 20, 14, '<div class="hd">@kite_news_now · 09:00</div>' +
        '<div class="tailiteracy-k-sub" style="color:var(--text)">BREAKING: PaperKite warehouse on fire! Orders cancelled. Refund here: paperkite-refund.example</div>' +
        '<div class="tailiteracy-r-img"><svg viewBox="0 0 280 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="280" height="112" fill="#3a3f4d"/><rect x="40" y="46" width="170" height="56" fill="#7a808e"/><path d="M34 48 L125 18 L216 48 Z" fill="#5d6270"/>' +
        '<rect x="70" y="58" width="60" height="10" fill="#c9ccd3"/><rect x="0" y="100" width="280" height="12" fill="#22252d"/>' +
        '<path d="M120 46 C110 20 140 22 132 2 C160 20 150 34 168 30 C170 44 184 30 180 52 Z" fill="#f08a24"/>' +
        '<path d="M136 46 C132 30 150 30 146 16 C162 30 158 38 168 40 C168 48 160 50 156 52 Z" fill="#ffd24a"/></svg>' +
        '<div class="tailiteracy-r-stamp" id="tailiteracy-r-m-stamp">FAKE</div></div>', { w: 300, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-ch', 340, 14, '<div class="hd">How it spread (total)</div><div class="tailiteracy-r-chart">' +
        TL.map(function (t, k) { return '<div class="tailiteracy-r-col" id="tailiteracy-r-m-c' + k + '"><i class="tailiteracy-r-sh" id="tailiteracy-r-m-sh' + k + '"></i><i class="tailiteracy-r-st" id="tailiteracy-r-m-st' + k + '"></i></div>'; }).join('') +
        '</div><div class="tailiteracy-r-xl">' + TL.map(function (t) { return '<span>' + t[0] + '</span>'; }).join('') + '</div>' +
        '<div class="tailiteracy-r-key"><span><i style="background:var(--red)"></i>shares of the fake</span><span><i style="background:var(--green)"></i>views of our statement</span>' +
        '<b id="tailiteracy-r-m-tot"></b></div>', { w: 440, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-vf', 20, 206, '<div class="hd">Verify</div>' +
        CHECKS.map(function (c, k) { return '<div class="tailiteracy-k-line tailiteracy-k-ok" id="tailiteracy-r-m-v' + k + '">' + c + '</div>'; }).join(''),
        { w: 300, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-rs', 340, 236, '<div class="hd">10:40 · Official statement</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">“There is no fire. Orders are normal. We never ask for card details by link.”</div>' +
        '<div class="tailiteracy-k-line">On our website and official accounts · fake post reported · not reposted</div>',
        { w: 440, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-r-m-af', 20, 206, '<div class="hd">Lessons learned</div>' +
        '<div class="tailiteracy-k-line">Watch for mentions every day</div><div class="tailiteracy-k-line">Keep a ready holding statement</div>' +
        '<div class="tailiteracy-k-line">Approval within 30 minutes</div>', { w: 300, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-r-m-moral', 'Verify before you react, answer on official channels, and don’t spread the fake'),
    steps: [
      { line: n3.at('h1', 'p1'), say: '09:00: a post shows PaperKite’s warehouse <b>on fire</b>, says all orders are cancelled, and links to a “refund” page.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post'); stamp(a, false);
      }, wait: 3800 },
      { line: n3.at('p1'), say: 'It spreads fast: <b>1,800 shares</b> by 10:00. Customers start calling support, worried about their orders.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch'); stamp(a, false); chart(a, 3, false);
      }, wait: 3800 },
      { line: n3.at('h2', 'v1'), say: 'Verify before reacting. <b>Source</b>: the account was created yesterday and has no other posts.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf'); stamp(a, false); chart(a, 3, false); checks(a, 1);
      }, wait: 3800 },
      { line: n3.at('v2'), say: '<b>Image</b>: the sign text is garbled and the building is not PaperKite’s. An image search finds no earlier copies: likely <b>AI-made</b> this morning.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf'); stamp(a, false); chart(a, 3, false); checks(a, 2);
      }, wait: 4200 },
      { line: n3.at('v3'), say: '<b>Second channel</b>: the warehouse manager, on the number the team already knows: all normal. The post is <b>fake</b>.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf'); stamp(a, true); chart(a, 4, false); checks(a, 3);
      }, wait: 4000 },
      { line: n3.at('h3', 'r1', 'r2', 'r3'), say: '10:40: a short <b>statement</b> on official channels, a warning about the fake refund link, and a report to the platform. They don’t repost the fake image.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf tailiteracy-r-m-rs'); stamp(a, true); chart(a, 4, true); checks(a, 3);
      }, wait: 4400 },
      { line: n3.at('r1'), say: 'The spread slows: +4,700 shares in the half hour before the statement, +1,700 after. By 12:00 the statement has <b>15,000 views</b>.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-vf tailiteracy-r-m-rs'); stamp(a, true); chart(a, 6, true); checks(a, 3);
      }, wait: 4400 },
      { line: n3.at('h4', 'a1', 'a2', 'a3'), say: 'Afterwards the team agrees: watch mentions daily, keep a <b>ready statement</b>, and know who can approve it within 30 minutes.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-rs tailiteracy-r-m-af'); stamp(a, true); chart(a, 6, true); checks(a, 3);
      }, wait: 4200 },
      { line: n3.at('h5', 't1'), say: 'With AI fakes, speed matters on both sides: <b>verify</b>, answer on <b>official channels</b>, and never spread the fake yourself.', run: function (a) {
        p3(a, 'tailiteracy-r-m-post tailiteracy-r-m-ch tailiteracy-r-m-rs tailiteracy-r-m-af tailiteracy-r-m-moral'); stamp(a, true); chart(a, 6, true); checks(a, 3);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'adopt-ai-tool': {
      facts: [
        ['Problem statement', 'what is slow, costly or error-prone today, and how you will measure “better”'],
        ['Pilot', 'a small, time-boxed trial on real work, ideally compared with a group not using the tool'],
        ['Success measures', 'time, quality (mistakes, ratings) and cost, agreed before the pilot starts'],
        ['Go with limits', 'approve the tool for some uses, with human review and a date to look again'],
        ['Total cost', 'licences plus training, review time, IT set-up and the effort to switch away later']
      ],
      pitfalls: [
        'Buying a tool because a competitor did, without a clear problem.',
        'Piloting only with enthusiasts and easy cases, then rolling out to everyone.',
        'Counting time saved but not the time spent checking AI output.'
      ],
      uses: [
        'Email drafting, meeting notes, document search, translation of routine messages.',
        'A one-page decision record: problem, pilot results, risks, limits, review date.',
        'In Japan, ringi-style approval goes faster when the pilot evidence and risk checks are attached.'
      ],
      interview: [
        { q: 'Your boss wants to buy an AI tool next week. What do you suggest?', a: 'Agree the problem and how we will measure success, run a short pilot on real work against a comparison group, check data and contract terms with IT and legal, then decide, possibly with limits.' },
        { q: 'The pilot shows time saved but some bad outputs. Do you stop?', a: 'Not necessarily. Find where it fails, exclude those cases or add review, and approve it with limits and a review date.' }
      ]
    },
    'explain-ai-customers': {
      facts: [
        ['Transparency', 'telling people when AI is involved and what it does; legally required in some places, such as for chatbots under the EU AI Act'],
        ['Human in the loop', 'a person makes or reviews the important decisions'],
        ['Way to a person', 'a clear route to a human: phone, a reply keyword, a form'],
        ['Plain language', 'short sentences, everyday words, no hype or jargon'],
        ['Japanese context', 'customers often value 安心 (peace of mind): say clearly who is responsible']
      ],
      pitfalls: [
        'Copying marketing words (“AI-powered”, “cutting-edge”) into customer service replies.',
        'Hiding that a chatbot is a bot.',
        'Promising perfection: “never wrong”, “instant”, “completely unbiased”.'
      ],
      uses: [
        'A short standard paragraph on AI use for chat, email and the website FAQ.',
        'Training front-line staff to explain the AI in 3 sentences.',
        'Telling customers how to ask for a person or question a decision.'
      ],
      interview: [
        { q: 'A customer asks if AI decided their application. How do you answer?', a: 'Honestly and simply: what the AI did (for example, checked documents), that a person made the decision, and how they can talk to someone or ask for a review.' },
        { q: 'Why avoid words like “AI-powered” with customers?', a: 'They sound impressive but say nothing about what happens to the customer, and can make people more worried. Say what it does instead.' }
      ]
    },
    'misinformation-case': {
      facts: [
        ['Misinformation', 'false information spread without bad intent; disinformation is spread on purpose'],
        ['Reverse image search', 'searching with a picture to find where else, and since when, it appears online'],
        ['Holding statement', 'a short pre-approved message: “we are aware, here is what we know, here is where updates will be”'],
        ['Official channels', 'your own website, verified accounts and customer emails, the places people can trust'],
        ['Phishing link', 'a fake page that tries to collect card or login details, often attached to fake news']
      ],
      pitfalls: [
        'Reposting the fake image to debunk it, which spreads it further.',
        'Waiting hours for a perfect statement while the fake spreads.',
        'Reacting before checking, and confirming something that is not true.'
      ],
      uses: [
        'Social media monitoring for the company name and products.',
        'A crisis contact list and a 30-minute approval path.',
        'A support script so phone staff give the same facts as the statement.'
      ],
      interview: [
        { q: 'A fake video of our product failing is going viral. What do you do first?', a: 'Verify quickly (source, original footage, our own teams), then put a short factual statement on official channels, report the post, brief support staff, and keep monitoring.' },
        { q: 'Why not share the fake with a big “FAKE” label?', a: 'Every share spreads the image further. Describe it and link to the facts instead.' }
      ]
    }
  });
})();

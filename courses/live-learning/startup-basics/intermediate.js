/* Startup Basics track: Intermediate lessons (level 'mid'): customer interviews, validation experiments,
 * unit economics, pricing. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes are [key, line] pairs and steps point at keys, so the Japanese copy stays aligned. Every step paints
 * its full end state (`when` + draw(a, k)), so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: intermediate.css; shared styles in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fld = function (id, label, value) { return '<div class="field stb-fld" id="' + id + '"><i>' + label + '</i><b>' + value + '</b></div>'; };
  var S = [];
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'mid', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
      code: o.notes.map(function (r) { return r[1]; }).join('\n'),
      html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: s.l ? at(s.l) : undefined, say: s.say, wait: s.w || 3400,
          run: function (a) {
            var on = [], off = [];
            ids.forEach(function (id) {
              var w = o.when[id], f = Array.isArray(w) ? w[0] : w, t = Array.isArray(w) ? w[1] : n;
              (k >= f && k < t ? on : off).push(o.p + id);
            });
            if (off.length) a.hide(off);
            if (on.length) a.show(on);
            if (o.draw) o.draw(a, k);
          }
        };
      })
    });
  };

  /* ======================= 1. Customer Interviews ======================= */
  (function () {
    var P = 'stb-ci-';
    var DECK = [152, 18];
    /* question -> [step it is sorted, bin (w = weak, s = strong), slot] */
    var Q = [[1, 'w', 0], [2, 'w', 1], [3, 's', 0], [4, 's', 1], [5, 'w', 2]];
    var slot = function (q) { return [Q[q][1] === 'w' ? 30 : 295, 132 + Q[q][2] * 80]; };
    var weak = Q.filter(function (q) { return q[1] === 'w'; }).length;
    if (weak !== 3 || Q.length - weak !== 2) throw new Error('sb-customer-interviews: data drifted');
    var qc = function (k, text) { return I(P + 'q' + k, DECK[0], DECK[1], text, { w: 235, cls: 'card gray stb-qc hidden' }); };
    var rung = function (k, head, text) { return '<div class="stb-rung" id="' + P + 'g' + k + '"><b>' + head + '</b><span>' + text + '</span></div>'; };
    lesson({
      p: P, id: 'sb-customer-interviews', title: 'Customer Interviews', pillar: 'Discovery',
      tag: 'People are polite, so ask about <b>what they did</b>, not what they think, and look for <b>commitment</b>.',
      notes: [
        ['h1', '# Customer Interviews'],
        ['p1', 'People are polite: praise is cheap'],
        ['', ''],
        ['h2', '# Weak questions'],
        ['w1', '- “Would you use…?” (hypothetical)'],
        ['w2', '- “Is this a good idea?” (compliments)'],
        ['w3', '- “How much would you pay?” (a guess)'],
        ['', ''],
        ['h3', '# Strong questions'],
        ['g1', '- “Tell me about the last time…”'],
        ['g2', '- “What have you tried? What did it cost?”'],
        ['', ''],
        ['h4', '# Commitment ladder'],
        ['c1', '- Compliment → time → reputation → money'],
        ['c2', '- Real interest costs them something'],
        ['', ''],
        ['h5', '# During the talk'],
        ['t1', '- Listen more than you talk'],
        ['t2', '- Write down their exact words']
      ],
      html:
        I(P + 'weak', 20, 100, '<div class="stb-binh">Weak signal</div>', { w: 255, h: 292, cls: 'stb-bin red hidden' }) +
        I(P + 'strong', 285, 100, '<div class="stb-binh">Strong signal</div>', { w: 255, h: 292, cls: 'stb-bin green hidden' }) +
        qc(0, '“Would you use an app that types your forms for you?”') +
        qc(1, '“Do you think this is a good idea?”') +
        qc(2, '“Tell me about the last time you entered intake forms.”') +
        qc(3, '“What have you tried to fix it? What did that cost?”') +
        qc(4, '“How much would you pay for this?”') +
        I(P + 'lad', 555, 100, '<div class="stb-h">Commitment ladder</div>' + rung(3, 'Money', 'pre-order or paid pilot') +
          rung(2, 'Reputation', 'introduces you to the boss') + rung(1, 'Time', 'agrees to a second meeting') +
          rung(0, 'Compliment', '“Great idea!” (worth nothing)'), { w: 225, cls: 'card purple hidden' }) +
        I(P + 'tips', 555, 18, '<div class="stb-h">During the talk</div><div class="stb-txt">Listen more than you talk. Write down their <b>exact words</b>.</div>',
          { w: 225, cls: 'card blue hidden' }) +
        moral(P + 'moral', 'Facts about the past beat opinions about the future'),
      when: { weak: 0, strong: 0, q0: 1, q1: 2, q2: 3, q3: 4, q4: 5, lad: 6, tips: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Aya meets clinic staff. Everyone is kind, so <b>opinions</b> sound positive. She sorts her questions into weak and strong.' },
        { l: ['h2', 'w1'], say: '“Would you use…?” is <b>hypothetical</b>. People say yes to be nice, then never use it. Weak.' },
        { l: ['w2'], say: '“Is this a good idea?” fishes for <b>compliments</b>. Praise costs nothing and proves nothing. Weak.' },
        { l: ['h3', 'g1'], say: '“Tell me about the <b>last time</b>…” asks for a real event: how long it took, who did it, what went wrong. Strong.', w: 3800 },
        { l: ['g2'], say: '“What have you <b>tried</b>, and what did it cost?” shows how big the pain is and whether there is a budget. Strong.', w: 3800 },
        { l: ['w3'], say: '“How much would you pay?” is a guess about the future. Ask what they <b>pay today</b> for workarounds instead.', w: 3800 },
        { l: ['h4', 'c1', 'c2'], say: 'After the talk, look for <b>commitment</b>: their time, their reputation, their money. Each rung is a stronger signal.', w: 3800 },
        { l: ['h5', 't1', 't2'], say: 'Listen far more than you talk, and write down their <b>exact words</b>. You need facts, not your own summary.' },
        { say: 'Facts about the <b>past</b> beat opinions about the future.' }
      ],
      draw: function (a, k) {
        Q.forEach(function (q, j) {
          var id = P + 'q' + j, sl = slot(j), t = q[1] === 'w' ? 'red' : 'green';
          if (k > q[0]) { a.move(id, sl[0], sl[1]); tone(a, id, t); }
          else if (k === q[0]) {
            a.move(id, DECK[0], DECK[1]); tone(a, id, 'gray');
            a.later(1100, function () { a.move(id, sl[0], sl[1]); tone(a, id, t); });
          } else { a.move(id, DECK[0], DECK[1]); tone(a, id, 'gray'); }
        });
        [0, 1, 2, 3].forEach(function (g) { cls(a, P + 'g' + g, 'stb-on', k >= 6); });
        if (k === 6 && !a.instant) [0, 1, 2, 3].forEach(function (g) { a.later(350 * g, function () { a.flash(P + 'g' + g); }); });
        if (k === 7) a.flash(P + 'tips');
      }
    });
  })();

  /* ======================= 2. Validation Experiments ======================= */
  (function () {
    var P = 'stb-ve-';
    var VISITORS = 2400, SIGNUPS = 192, DEMOS = 30, PRE = 6;
    var LINE_RATE = 0.05, LINE_DEMOS = 20, LINE_PRE = 5;
    var LINE_SIGN = VISITORS * LINE_RATE;
    var rate = (SIGNUPS / VISITORS * 100).toFixed(1);
    if (LINE_SIGN !== 120 || rate !== '8.0' || !(SIGNUPS >= LINE_SIGN && DEMOS >= LINE_DEMOS && PRE >= LINE_PRE) || PRE / DEMOS !== 0.2) throw new Error('sb-validation: data drifted');
    /* each bar: the pass line sits at the middle; fill = value / (2 x line) */
    var FILL = { r0: 100, r1: Math.round(SIGNUPS / (2 * LINE_SIGN) * 100), r2: Math.round(DEMOS / (2 * LINE_DEMOS) * 100), r3: Math.round(PRE / (2 * LINE_PRE) * 100) };
    var row = function (id, label, val, line) {
      return '<div class="stb-vrow" id="' + P + id + '"><span>' + label + '</span><div class="stb-track"><i class="stb-fill" id="' + P + id + 'f"></i>' +
        (line ? '<em class="stb-pass"></em>' : '') + '</div><b>' + val + '</b></div>';
    };
    lesson({
      p: P, id: 'sb-validation', title: 'Validation Experiments', pillar: 'Validation',
      tag: 'Turn an assumption into a hypothesis with a <b>pass line</b>, run a cheap test, and let the numbers decide.',
      notes: [
        ['h1', '# Validation Experiments'],
        ['p1', 'We believe [who] will [do what]'],
        ['p2', 'We are right if [metric] ≥ [line] by [date]'],
        ['', ''],
        ['h2', '# Before the test'],
        ['d1', '- Pick one metric that shows behaviour'],
        ['d2', '- Write the pass line and the deadline'],
        ['', ''],
        ['h3', '# Smoke test funnel'],
        ['f1', '- Visitors from an ad or a list'],
        ['f2', '- Sign-ups: rate vs the pass line'],
        ['f3', '- Demos booked: time is commitment'],
        ['f4', '- Pre-orders: money is the strongest'],
        ['', ''],
        ['h4', '# Avoid vanity metrics'],
        ['v1', '- Page views, likes, “sounds great!”'],
        ['v2', '- Easy to grow, decide nothing'],
        ['', ''],
        ['h5', '# After the test'],
        ['l1', '- Log result → decide → next test']
      ],
      html:
        I(P + 'hyp', 20, 18, '<div class="stb-h">Hypothesis</div><div class="stb-txt">We believe <b>clinic staff</b> will <b>ask for a demo</b> of a form-typing service. ' +
          'We are right if <b>5% or more</b> of visitors sign up and <b>20 or more</b> book a demo within 14 days.</div>', { w: 470, cls: 'card blue hidden' }) +
        I(P + 'fun', 20, 136, '<div class="stb-h">Smoke test · 14 days · the line in each bar = pass line</div>' + row('r0', 'Visitors', '2,400', false) +
          row('r1', 'Sign-ups (pass: 120)', '192', true) + row('r2', 'Demos booked (pass: 20)', '30', true) + row('r3', 'Pre-orders (pass: 5)', '6', true),
          { w: 470, cls: 'card gray hidden' }) +
        I(P + 'rate', 20, 330, 'Sign-up rate: 192 ÷ 2,400 = <b>8.0%</b>, above the 5% line ✓', { w: 470, cls: 'stb-note hidden' }) +
        I(P + 'set', 510, 18, '<div class="stb-h">Set before the test</div>' + '<div class="field stb-fld"><i>Metric</i><b>sign-up rate</b></div>' +
          '<div class="field stb-fld"><i>Pass line</i><b>≥ 5%</b></div><div class="field stb-fld"><i>Deadline</i><b>14 days</b></div>', { w: 270, cls: 'card purple hidden' }) +
        I(P + 'van', 510, 166, '<div class="stb-h">Vanity metrics ✗</div><div class="stb-flow"><span class="stb-chip stb-strike">Page views 9,800</span>' +
          '<span class="stb-chip stb-strike">Likes 340</span><span class="stb-chip stb-strike">“Sounds great!”</span></div>', { w: 270, cls: 'card red hidden' }) +
        I(P + 'log', 510, 282, '<div class="stb-h">Decision log</div><div class="stb-txt">All three lines passed.<br>Next: build the <b>photo upload</b> (2 weeks), then test the price.</div>',
          { w: 270, cls: 'card green hidden' }) +
        moral(P + 'moral', 'Set the pass line before you look at the data'),
      when: { hyp: 0, set: 1, fun: 2, r0: 2, r1: 3, r2: 4, r3: 5, rate: 3, van: 6, log: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1', 'p2'], say: 'Aya turns her riskiest assumption into a <b>hypothesis</b>: who will do what, and how much counts as a yes.' },
        { l: ['h2', 'd1', 'd2'], say: 'She sets the <b>metric, pass line and deadline</b> before the test starts. Then nobody can argue the result away.' },
        { l: ['h3', 'f1'], say: 'An ad aimed at clinic staff brings <b>2,400 visitors</b> to the landing page in 14 days.' },
        { l: ['f2'], say: '<b>192 sign up</b>: 192 ÷ 2,400 = 8.0%. The pass line was 5%, which is 120 people, so this passes.', w: 3800 },
        { l: ['f3'], say: '<b>30 book a demo</b>, above the line of 20. Interest has turned into their time, a real commitment.' },
        { l: ['f4'], say: 'At each demo she asks for a <b>pre-order</b> of the first month at ¥10,000. 6 of 30 pay, above the line of 5.', w: 3800 },
        { l: ['h4', 'v1', 'v2'], say: '<b>Vanity metrics</b> like page views and likes grow easily and decide nothing. Count actions that cost the customer something.', w: 3800 },
        { l: ['h5', 'l1'], say: 'She logs the result and the next step: <b>build the photo upload</b>. Every test ends with a decision.' },
        { say: 'Set the <b>pass line</b> before you look at the data.' }
      ],
      draw: function (a, k) {
        ['r0', 'r1', 'r2', 'r3'].forEach(function (r, j) {
          var shown = k >= 2 + j;
          a.css(P + r + 'f', 'width', shown ? FILL[r] + '%' : '0%');
          tone(a, P + r + 'f', j === 0 ? 'gray' : 'green');
        });
        if (k === 1) a.flash(P + 'set'); if (k === 3) a.flash(P + 'rate'); if (k === 6) a.flash(P + 'van'); if (k === 7) a.flash(P + 'log');
      }
    });
  })();

  /* ======================= 3. Unit Economics ======================= */
  (function () {
    var P = 'stb-ue-';
    var ARPU = 10000, COST = 2000, CHURN = 0.04, SPEND = 3600000, NEW = 60;
    var GP = ARPU - COST, GM = GP / ARPU, LIFE = Math.round(1 / CHURN), LTV = GP * LIFE, CAC = SPEND / NEW;
    var PAYBACK = CAC / GP, RATIO = Math.round(LTV / CAC * 10) / 10;
    var LIFE2 = Math.round(1 / (CHURN / 2)), LTV2 = GP * LIFE2, RATIO2 = Math.round(LTV2 / CAC * 10) / 10;
    if (GM !== 0.8 || LIFE !== 25 || LTV !== 200000 || CAC !== 60000 || PAYBACK !== 7.5 || RATIO !== 3.3 || LIFE2 !== 50 || LTV2 !== 400000 || RATIO2 !== 6.7) {
      throw new Error('sb-unit-economics: data drifted');
    }
    var PB_PCT = Math.round(PAYBACK / LIFE * 100); /* 30% of the bar */
    lesson({
      p: P, id: 'sb-unit-economics', title: 'Unit Economics: LTV and CAC', pillar: 'Economics',
      tag: 'Does <b>one customer</b> earn back more than it cost to win them? LTV, CAC and payback answer it.',
      notes: [
        ['h1', '# Unit Economics'],
        ['p1', 'Look at one customer, not the whole company'],
        ['', ''],
        ['h2', '# Value of one customer'],
        ['a1', '- ARPU: revenue per customer per month'],
        ['a2', '- Gross margin: what is left after serving it'],
        ['a3', '- Churn: share who cancel each month'],
        ['l1', '- LTV = ARPU × margin ÷ churn'],
        ['', ''],
        ['h3', '# Cost of one customer'],
        ['c1', '- CAC = sales + marketing ÷ new customers'],
        ['c2', '- Payback = CAC ÷ monthly gross profit'],
        ['', ''],
        ['h4', '# Health checks'],
        ['r1', '- LTV : CAC of 3 or more (rule of thumb)'],
        ['r2', '- Lower churn is the strongest lever']
      ],
      html:
        I(P + 'one', 20, 18, '<div class="stb-h">One clinic</div>' + fld(P + 'f1', 'ARPU', '¥10,000 / mo') + fld(P + 'f2', 'Gross margin', '80%') +
          fld(P + 'f3', 'Gross profit', '¥8,000 / mo') + fld(P + 'f4', 'Churn', '4% / mo') + fld(P + 'f5', 'Average life', '25 months') +
          fld(P + 'f6', 'LTV', '¥200,000'), { w: 240, cls: 'card blue hidden' }) +
        I(P + 'cac', 20, 268, '<div class="stb-h">CAC</div><div class="stb-eq">¥3,600,000 ÷ 60 new clinics = <b>¥60,000</b></div>', { w: 240, cls: 'card red hidden' }) +
        I(P + 'life', 280, 18, '<div class="stb-h">One clinic over its 25-month life</div><div class="stb-life"><i class="stb-lg" id="' + P + 'lg"></i>' +
          '<i class="stb-lr" id="' + P + 'lr"></i></div><div class="stb-lt3"><span>month 0</span><span id="' + P + 'pb">7.5: paid back</span><span>25</span></div>' +
          '<div class="stb-txt" id="' + P + 'lx">Total gross profit (LTV): <b>¥200,000</b></div>', { w: 500, cls: 'card green hidden' }) +
        I(P + 'ratio', 280, 178, '<div class="stb-h">LTV : CAC</div><div class="stb-big">200,000 : 60,000 = 3.3</div><div class="stb-track stb-gauge">' +
          '<i class="stb-fill green" id="' + P + 'rf"></i><em class="stb-pass" style="left:60%"></em></div><div class="stb-sm">line at 3 = common rule of thumb</div>',
          { w: 245, cls: 'card purple hidden' }) +
        I(P + 'lever', 535, 178, '<div class="stb-h">Lever: churn 4% → 2%</div>' + fld(P + 'v1', 'Average life', '50 months') +
          fld(P + 'v2', 'LTV', '¥400,000') + fld(P + 'v3', 'LTV : CAC', '6.7'), { w: 245, cls: 'card amber hidden' }) +
        moral(P + 'moral', 'Each customer must earn back more than they cost to win'),
      when: { one: 0, f1: 1, f2: 2, f3: 2, f4: 3, f5: 3, f6: 4, life: 4, pb: 6, cac: 5, ratio: 7, lever: 8, moral: 9 },
      steps: [
        { l: ['h1', 'p1'], say: 'Unit economics asks one question: does <b>one customer</b> earn more than it cost to win them? Aya looks at one clinic.' },
        { l: ['h2', 'a1'], say: 'The clinic pays <b>¥10,000 a month</b>. This is ARPU: average revenue per user, here per clinic.' },
        { l: ['a2'], say: 'Serving it costs ¥2,000 (servers, support), so the gross margin is <b>80%</b> and each month leaves ¥8,000.' },
        { l: ['a3'], say: 'Each month <b>4%</b> of clinics cancel. On average a clinic stays 1 ÷ 0.04 = <b>25 months</b>.' },
        { l: ['l1'], say: 'Lifetime value: <b>LTV = ¥8,000 × 25 = ¥200,000</b> of gross profit from one clinic.' },
        { l: ['h3', 'c1'], say: 'Acquisition cost: ¥3.6M of sales and marketing won 60 clinics, so <b>CAC = ¥60,000</b>.' },
        { l: ['c2'], say: 'Payback: ¥60,000 ÷ ¥8,000 = <b>7.5 months</b> until the clinic has paid back its CAC. After that it is profit.', w: 3800 },
        { l: ['h4', 'r1'], say: '<b>LTV : CAC = 3.3</b>. A common rule of thumb is 3 or more. Far below that, you lose money as you grow.' },
        { l: ['r2'], say: 'The biggest lever: halve churn to 2% and a clinic stays 50 months. <b>LTV doubles</b> to ¥400,000, and the ratio is 6.7.', w: 3800 },
        { say: 'Each customer must <b>earn back</b> more than they cost to win.' }
      ],
      draw: function (a, k) {
        a.css(P + 'lg', 'width', k >= 4 ? '100%' : '0%');
        a.css(P + 'lr', 'width', k >= 6 ? PB_PCT + '%' : '0%');
        a.css(P + 'rf', 'width', k >= 7 ? Math.round(RATIO / 5 * 100) + '%' : '0%');
        cls(a, P + 'f6', 'stb-key', k >= 4);
        if (k >= 1 && k <= 4) a.flash(P + ['', 'f1', 'f3', 'f5', 'f6'][k]);
        if (k === 5) a.flash(P + 'cac'); if (k === 7) a.flash(P + 'ratio'); if (k === 8) a.flash(P + 'lever');
      }
    });
  })();

  /* ======================= 4. Pricing and Business Models ======================= */
  (function () {
    var P = 'stb-pr-';
    var COST = 2000, PLUS = COST * 3, HOURS = 40, WAGE = 1500, VALUE = HOURS * WAGE, LOW = VALUE * 0.1, HIGH = VALUE * 0.3, PRICE = 10000;
    var SHARE = Math.round(PRICE / VALUE * 100), KEEP = VALUE - PRICE;
    if (PLUS !== 6000 || VALUE !== 60000 || LOW !== 6000 || HIGH !== 18000 || SHARE !== 17 || KEEP !== 50000 || !(PRICE >= LOW && PRICE <= HIGH)) {
      throw new Error('sb-pricing: data drifted');
    }
    var y = function (p) { return Math.round(370 - p / VALUE * 340); };
    /* [key, price, label y, tone, label] */
    var M = [
      ['top', VALUE, 18, 'blue', 'Value ceiling: <b>¥60,000</b>'],
      ['val', PRICE, 236, 'green', 'Chosen price: <b>¥10,000</b>'],
      ['plus', PLUS, 296, 'amber', 'Cost-plus: <b>¥6,000</b>'],
      ['cost', COST, 352, 'red', 'Cost to serve: <b>¥2,000</b>']
    ];
    var wires = '', marks = '';
    M.forEach(function (m) {
      wires += wire(P + 'w' + m[0], 'M 62 ' + y(m[1]) + ' L 126 ' + (m[2] + 15), { marker: 'none', cls: 'stb-lead' });
      marks += I(P + 'k' + m[0], 30, y(m[1]) - 2, '', { w: 30, h: 4, cls: 'stb-tick ' + m[3] + ' hidden' }) +
        I(P + 'l' + m[0], 130, m[2], m[4], { w: 230, cls: 'stb-lab ' + m[3] + ' hidden' });
    });
    wires += wire(P + 'wband', 'M 62 ' + y((LOW + HIGH) / 2) + ' L 126 ' + 190, { marker: 'none', cls: 'stb-lead' });
    lesson({
      p: P, id: 'sb-pricing', title: 'Pricing and Business Models', pillar: 'Revenue',
      tag: 'Cost sets the <b>floor</b>, customer value sets the <b>ceiling</b>; a good price sits well inside, and the customer keeps most of the value.',
      notes: [
        ['h1', '# Pricing and Business Models'],
        ['p1', 'Price is a decision, not a guess'],
        ['', ''],
        ['h2', '# The floor: cost'],
        ['f1', '- Cost to serve one customer'],
        ['f2', '- Cost-plus ignores the value'],
        ['', ''],
        ['h3', '# The ceiling: value'],
        ['v1', '- What the customer saves or earns'],
        ['v2', '- Capture a share: often 10–30%'],
        ['v3', '- The customer must keep most of it'],
        ['', ''],
        ['h4', '# Packaging'],
        ['t1', '- Tiers by size or usage'],
        ['t2', '- A clear middle option'],
        ['', ''],
        ['h5', '# Business models'],
        ['m1', '- Subscription, one-time, usage-based'],
        ['m2', '- Marketplace: a fee on each deal']
      ],
      html:
        svg(wires) +
        I(P + 'axis', 42, 28, '', { w: 6, h: 344, cls: 'stb-vaxis hidden' }) +
        I(P + 'zero', 4, 362, '¥0', { w: 34, cls: 'stb-sm hidden' }) +
        I(P + 'band', 28, y(HIGH), '', { w: 34, h: y(LOW) - y(HIGH), cls: 'stb-band hidden' }) +
        I(P + 'lband', 130, 176, 'Value-based range: <b>¥6,000–¥18,000</b>', { w: 230, cls: 'stb-lab green hidden' }) +
        marks +
        I(P + 'value', 400, 18, '<div class="stb-h">Value to one clinic</div><div class="stb-eq">40 h saved × ¥1,500 an hour = <b>¥60,000</b> a month</div>' +
          '<div class="stb-txt stb-keep" id="' + P + 'keep">At ¥10,000 (17% of the value), the clinic keeps <b>¥50,000</b> a month.</div>', { w: 380, cls: 'card blue hidden' }) +
        I(P + 'tiers', 400, 150, '<div class="stb-h">Tiers</div><div class="stb-tiers"><div><b>Lite</b><em>¥5,000</em><span>one doctor</span></div>' +
          '<div class="stb-mid"><b>Standard</b><em>¥10,000</em><span>up to 3 doctors</span></div><div><b>Plus</b><em>¥20,000</em><span>up to 10 doctors</span></div></div>',
          { w: 380, cls: 'card purple hidden' }) +
        I(P + 'models', 400, 280, '<div class="stb-h">Business models</div><div class="stb-models"><span><b>Subscription</b> monthly fee</span>' +
          '<span><b>One-time licence</b> pay once</span><span><b>Usage-based</b> pay per form</span><span><b>Marketplace</b> a fee on each deal</span></div>',
          { w: 380, cls: 'card gray hidden' }) +
        moral(P + 'moral', 'Price from the customer’s value; cost is only the floor'),
      when: { axis: 0, zero: 0, kcost: 1, lcost: 1, wcost: 1, kplus: 2, lplus: 2, wplus: 2, ktop: 3, ltop: 3, wtop: 3, value: 3, band: 4, lband: 4, wband: 4,
        kval: 5, lval: 5, wval: 5, keep: 5, tiers: 6, models: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'How much should Aya charge? Founders often guess too low. Start by drawing the <b>range</b> where a price can live.' },
        { l: ['h2', 'f1'], say: 'The floor is the <b>cost to serve</b>: ¥2,000 a month per clinic. Below that, every sale loses money.' },
        { l: ['f2'], say: '<b>Cost-plus</b> pricing (cost × 3 = ¥6,000) feels safe, but it ignores what the clinic gains. It leaves money on the table.', w: 3800 },
        { l: ['h3', 'v1'], say: 'The ceiling is <b>value</b>: the clinic saves 40 h a month × ¥1,500 an hour = ¥60,000. Nobody pays more than that.', w: 3800 },
        { l: ['v2'], say: 'A common starting range is to capture <b>10–30% of the value</b>: ¥6,000 to ¥18,000 a month.' },
        { l: ['v3'], say: 'She picks <b>¥10,000</b>, about 17% of the value. The clinic keeps ¥50,000 a month: an easy yes.' },
        { l: ['h4', 't1', 't2'], say: '<b>Tiers</b> fit clinics of different sizes: Lite, Standard and Plus. Standard is the one she wants most clinics to choose.', w: 3800 },
        { l: ['h5', 'm1', 'm2'], say: 'The <b>business model</b> is how money flows: subscription, one-time licence, usage-based, or a marketplace fee.', w: 3800 },
        { say: 'Price from the customer’s <b>value</b>; cost is only the floor.' }
      ],
      draw: function (a, k) {
        var w = [['cost', 1], ['plus', 2], ['top', 3], ['band', 4], ['val', 5]];
        w.forEach(function (x) { cls(a, P + 'w' + x[0], 'drawn', k >= x[1]); });
        cls(a, P + 'lplus', 'stb-strike', k >= 5);
        if (k === 3) a.flash(P + 'value'); if (k === 5) a.flash(P + 'lval ' + P + 'keep'); if (k === 6) a.flash(P + 'tiers'); if (k === 7) a.flash(P + 'models');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-customer-interviews': {
      facts: [
        ['Past behaviour', 'What people did last time is far more reliable than what they say they will do'],
        ['Commitment', 'Something the customer gives up: time, reputation (an introduction) or money'],
        ['Leading question', 'A question that hints at the answer you want (“Wouldn’t it be great if…?”)'],
        ['The Mom Test', 'Rob Fitzpatrick’s book on asking questions even your mother cannot lie to you about']
      ],
      pitfalls: [
        'Pitching your idea in the first five minutes, so the rest of the talk is politeness.',
        'Counting compliments and “I would buy that” as validation.',
        'Only talking to friends, or to people who are not in the target segment.'
      ],
      uses: [
        'Discovery calls before building a feature, in startups and in product teams of big companies.',
        'Sales calls: the same past-focused questions reveal real budget and urgency.'
      ],
      interview: [
        { q: 'How do you avoid false positives in customer interviews?', a: 'Ask about specific past events and current spending, not opinions or future intent, and end by asking for a commitment such as a next meeting or a pre-order.' }
      ]
    },
    'sb-validation': {
      facts: [
        ['Hypothesis', 'We believe [who] will [do what]; we are right if [metric] reaches [line] by [date]'],
        ['Smoke test', 'A landing page or ad that measures interest before the product exists'],
        ['Pass line', 'The result, fixed in advance, that counts as “yes”'],
        ['Vanity metric', 'A number that grows easily but does not change any decision (views, likes)'],
        ['Actionable metric', 'A number tied to a behaviour and a decision (sign-up rate, paid pre-orders)']
      ],
      pitfalls: [
        'Choosing the pass line after seeing the data.',
        'Running too many changes at once, so you cannot tell what caused the result.',
        'Taking pre-orders without a clear refund promise; be honest that the product is not ready yet.'
      ],
      uses: [
        'Testing demand for a new feature with a “coming soon” button.',
        'Comparing two value messages with the same ad budget.'
      ],
      interview: [
        { q: 'Why fix the success threshold before an experiment?', a: 'So the result decides, not our hopes. Without a line set in advance, almost any number can be explained as success.' }
      ]
    },
    'sb-unit-economics': {
      facts: [
        ['ARPU', 'Average revenue per user (or account) per month'],
        ['Gross margin', '(Revenue − cost to serve) ÷ revenue'],
        ['Churn', 'The share of customers who cancel in a period; average life ≈ 1 ÷ churn'],
        ['LTV', 'Gross profit from one customer over their life: ARPU × margin ÷ churn (a simple model)'],
        ['CAC', 'Sales and marketing spend ÷ new customers in the same period'],
        ['Payback', 'Months of gross profit needed to earn back CAC']
      ],
      pitfalls: [
        'Calculating LTV from revenue instead of gross profit, which makes it look far better.',
        'Leaving salaries of sales staff out of CAC.',
        'Trusting LTV from only a few months of data; early churn numbers move a lot.'
      ],
      uses: [
        'Deciding how much to spend on ads per new customer.',
        'Investor due diligence on subscription businesses (SaaS).'
      ],
      interview: [
        { q: 'LTV is ¥200,000 and CAC is ¥60,000. Is that healthy?', a: 'The ratio is about 3.3, above the common rule of thumb of 3. I would also check payback (7.5 months here) because cash comes back slowly.' }
      ]
    },
    'sb-pricing': {
      facts: [
        ['Cost-plus pricing', 'Cost × a markup; simple, but ignores what the customer gains'],
        ['Value-based pricing', 'Price set from the value the customer gets, keeping most of it for them'],
        ['Tiers', 'Several packages by size or usage, so each customer finds a fit'],
        ['Take rate', 'In a marketplace, the share of each deal the platform keeps']
      ],
      pitfalls: [
        'Pricing low to “get customers first”; it is hard to raise prices later.',
        'Calculating value from your view, not from numbers the customer agrees with.',
        'Too many tiers and options, so buyers cannot choose.'
      ],
      uses: [
        'Setting the first price of a SaaS product from interview data on time saved.',
        'Moving a one-time licence product to a subscription.'
      ],
      interview: [
        { q: 'How would you price a B2B tool that saves 40 hours a month?', a: 'Estimate the value (hours × wage), set the floor at cost to serve, and start around 10–30% of the value, then test with real buyers and tiers.' }
      ]
    }
  });
})();

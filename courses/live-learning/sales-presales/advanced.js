/* Sales & Pre-sales for Engineers track: Advanced lessons (level 'adv').
 * Handling objections, commercial models and risk, answering an RFP.
 * Uses the shared helpers from core.js (window.SPX). Step `line` numbers are 0-indexed lines of `code`.
 * Every step repaints its full end state through draw(a, k). Every class and id starts with spx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, SP = window.SPX;
  var S = [];

  /* ======================= 9. Handling Objections ======================= */
  var ENG = 2, MONTHS = 3, ENG_COST = 900000, BUILD = ENG * MONTHS * ENG_COST, BUY = 2640000;
  var MANUAL_H = 240, H_COST = 3000, NOTHING = MANUAL_H * H_COST, PAYBACK = Math.round(BUY / NOTHING * 10) / 10;
  if (BUILD !== 5400000 || NOTHING !== 720000 || PAYBACK !== 3.7) throw new Error('objections: data drifted');
  var OB_STEPS = ['Listen', 'Acknowledge', 'Clarify', 'Respond', 'Confirm'];
  var OB_SE = [
    '',
    'But our product is the best on the market!',
    'OK… we could give you 20% off.',
    'That’s a fair concern. Thank you for saying it.',
    'Can I ask: expensive compared with what?',
    'Here is that comparison, with your numbers.',
    'Does that answer your concern?',
    'Does that answer your concern?',
    'Does that answer your concern?',
    'Does that answer your concern?'
  ];
  var OB_BUY = [
    'It’s too expensive.',
    'It’s too expensive.',
    'Hm. Then maybe 30% off?',
    'It’s too expensive.',
    'Compared with building it ourselves: two engineers, three months.',
    'Compared with building it ourselves: two engineers, three months.',
    'OK, that helps. Send me the numbers.',
    'OK, that helps. Send me the numbers.',
    'OK, that helps. Send me the numbers.',
    'OK, that helps. Send me the numbers.'
  ];
  S.push(SP.lesson({
    level: 'adv', id: 'objections', title: 'Handling Objections', pillar: 'Objections', file: 'objections.md',
    tag: 'Treat an objection as a <b>question</b>: listen, acknowledge, clarify, respond, confirm.',
    code: [
      '# Handling Objections',
      'An objection is a question in disguise',
      '',
      '# Don’t fight it',
      '- Arguing makes the buyer defend the point',
      '- Rushing to a discount teaches them to push',
      '',
      '# Five steps',
      '- 1. Listen to the end',
      '- 2. Acknowledge: “That’s a fair concern”',
      '- 3. Clarify: “Expensive compared with what?”',
      '- 4. Respond to the real concern',
      '- 5. Confirm: “Does that answer it?”',
      '',
      '# Common types',
      '- Price, timing, risk, “we can build it”, status quo',
      '',
      '# Use the cost of doing nothing',
      '- Today’s problem has a price too',
      '- Compare the cost of change with the cost of no change'
    ],
    html:
      SP.av('spx-ob-buy', 26, 30, 'TO', 'Mr. Ono', 'CFO, Kitora', 'amber') +
      SP.av('spx-ob-se', 26, 190, 'SE', 'You', 'pre-sales', 'blue') +
      SP.bub('spx-ob-bb', 146, 34, 300, 'amber') +
      SP.bub('spx-ob-sb', 146, 194, 300, 'blue') +
      I('spx-ob-disc', 146, 262, '−20% → next time they push for more', { w: 300, cls: 'spx-tip red hidden' }) +
      I('spx-ob-st', 470, 24, '<div class="hd">Five steps</div>' + OB_STEPS.map(function (s, i) {
        return '<div class="spx-step" id="spx-ob-k' + i + '"><b>' + (i + 1) + '</b>' + s + '</div>';
      }).join(''), { w: 300, cls: 'card purple spx-c hidden' }) +
      I('spx-ob-cmp', 470, 248, '<div class="hd">Build or buy</div>' +
        '<div class="spx-trow"><span>build: 2 × 3 months × ¥900,000</span><div class="spx-bar"><i class="red" style="width:100%"></i></div><b>¥5.4M</b></div>' +
        '<div class="spx-trow"><span>buy: the proposal</span><div class="spx-bar"><i class="green" style="width:' + (BUY / BUILD * 100).toFixed(1) + '%"></i></div><b>¥2.64M</b></div>', { w: 300, cls: 'card gray spx-c spx-wide hidden' }) +
      I('spx-ob-nth', 470, 248, '<div class="hd">Cost of doing nothing</div>' +
        '<div class="field"><i>240 h × ¥3,000</i><b>¥720,000 / month</b></div>' +
        '<div class="field"><i>payback: 2.64M ÷ 0.72M</i><b>≈ 3.7 months</b></div>', { w: 300, cls: 'card green spx-c hidden' }) +
      I('spx-ob-ty', 26, 322, '<span class="chip">price</span><span class="chip">timing</span><span class="chip">risk</span><span class="chip">“we can build it”</span><span class="chip">status quo</span>', { w: 420, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-ob-moral', 'Find the real concern, then answer that'),
    steps: [
      { line: [0, 1], say: 'Mr. Ono, Kitora’s CFO, reads the proposal and says: “<b>It’s too expensive.</b>” Every SE hears this.' },
      { line: [3, 4], say: 'The weak reply <b>argues</b>. Now Mr. Ono must defend his point, and he digs in.' },
      { line: [5], say: 'The other weak reply is a quick <b>discount</b>. It tells him the first price was not real, so he pushes for more.' },
      { line: [7, 8, 9], say: 'Start again. <b>Listen</b> to the end, then <b>acknowledge</b> it: the concern is fair, and he feels heard.' },
      { line: [10], say: '<b>Clarify</b>: expensive compared with what? The real comparison is building it in-house.' },
      { line: [11], say: '<b>Respond</b> to that: 2 engineers × 3 months × ¥900,000 = ¥5.4M to build, against ¥2.64M to buy.', wait: 4000 },
      { line: [12], say: '<b>Confirm</b>: does that answer it? He asks for the numbers in writing: a good sign.' },
      { line: [14, 15], say: 'Most objections are one of a few <b>types</b>: price, timing, risk, “we can build it” or staying as they are.' },
      { line: [17, 18, 19], say: 'Doing nothing has a price too: 240 h × ¥3,000 = ¥720,000 a month. The project <b>pays back</b> in about 3.7 months.', wait: 4200 },
      { say: 'Find the <b>real concern</b>, then answer that.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ob-buy': [0], 'spx-ob-se': [0], 'spx-ob-bb': [0], 'spx-ob-sb': [1], 'spx-ob-disc': [2, 3],
        'spx-ob-st': [3], 'spx-ob-cmp': [5, 8], 'spx-ob-nth': [8], 'spx-ob-ty': [7], 'spx-ob-moral': [9]
      }, k);
      a.text('spx-ob-bb', OB_BUY[k]); a.text('spx-ob-sb', OB_SE[k]);
      SP.mood(a, 'spx-ob-buy', k === 1 || k === 2 ? 'sad' : k >= 6 ? 'hap' : null);
      SP.tone(a, 'spx-ob-sb', k === 1 || k === 2 ? 'red' : 'blue');
      var lit = k >= 6 ? 5 : k >= 5 ? 4 : k >= 4 ? 3 : k >= 3 ? 2 : 0;
      OB_STEPS.forEach(function (s, i) {
        if (i < lit) a.rm('spx-ob-k' + i, 'spx-dim'); else a.add('spx-ob-k' + i, 'spx-dim');
        SP.tone(a, 'spx-ob-k' + i, i === lit - 1 && k <= 6 ? 'green' : null);
      });
    }
  }));

  /* ======================= 10. Commercial Models ======================= */
  var EST_D = 33, ACT_D = 40, RATE = 80000, MARGIN = 0.15;
  var TM = ACT_D * RATE, FIXED = Math.round(EST_D * RATE * (1 + MARGIN)), COST = ACT_D * RATE, LOSS = COST - FIXED;
  var LIC = 2000000, MAINT = 400000, SETUP = 500000, MONTH = 90000;
  var YEARS = [1, 2, 3];
  var LIC_Y = YEARS.map(function (y) { return LIC + MAINT * y; });
  var SUB_Y = YEARS.map(function (y) { return SETUP + MONTH * 12 * y; });
  if (TM !== 3200000 || FIXED !== 3036000 || LOSS !== 164000 || LIC_Y.join() !== '2400000,2800000,3200000' ||
      SUB_Y.join() !== '1580000,2660000,3740000' || !(SUB_Y[1] < LIC_Y[1] && SUB_Y[2] > LIC_Y[2])) throw new Error('commercial-models: data drifted');
  var MAXY = SUB_Y[2], YEAR_L = ['Year 1', 'Year 2', 'Year 3'];
  var colPair = function (i) {
    var h1 = Math.round(LIC_Y[i] / MAXY * 96), h2 = Math.round(SUB_Y[i] / MAXY * 96);
    return '<div class="spx-yr" id="spx-pr-y' + i + '"><div class="spx-cols"><i class="blue" style="height:' + h1 + 'px"><em>' + (LIC_Y[i] / 1e6).toFixed(2) + '</em></i>' +
      '<i class="purple" style="height:' + h2 + 'px"><em>' + (SUB_Y[i] / 1e6).toFixed(2) + '</em></i></div><span>' + YEAR_L[i] + '</span></div>';
  };
  S.push(SP.lesson({
    level: 'adv', id: 'commercial-models', title: 'Commercial Models and Risk', pillar: 'Pricing', file: 'commercial-models.md',
    tag: 'Time and materials, fixed price or subscription: each one decides <b>who carries the risk</b>.',
    code: [
      '# Commercial Models',
      'Who carries the risk if the work grows?',
      '',
      '# Time and materials (T&M)',
      '- Pay for the hours actually worked',
      '- The customer carries the scope risk',
      '',
      '# Fixed price',
      '- One price for a defined scope',
      '- The vendor carries the risk: add a risk margin',
      '- Needs a tight scope and a change process',
      '',
      '# Subscription (SaaS)',
      '- Monthly or yearly fee per user or usage',
      '- Lower start cost; compare over 3 years',
      '',
      '# Choose with the customer',
      '- Clear scope → fixed price can work',
      '- Unclear scope → T&M or a paid discovery phase'
    ],
    html:
      I('spx-pr-sc', 30, 24, '<div class="hd">The project</div><div class="spx-body">Estimate <b>33 days</b> × ¥80,000<br><span id="spx-pr-act">Actual: not known yet</span></div>', { w: 300, cls: 'card gray spx-c hidden' }) +
      I('spx-pr-saw', 360, 24, '<div class="spx-beam" id="spx-pr-beam"><span>customer</span><span>vendor</span></div><i class="spx-pivot"></i>' +
        '<div class="spx-lr"><span id="spx-pr-wl"></span><span id="spx-pr-wr"></span></div>', { w: 410, h: 120, cls: 'spx-saw hidden' }) +
      I('spx-pr-tm', 30, 122, '<div class="hd">Time and materials</div><div class="spx-body">40 days × ¥80,000 = <b>¥3,200,000</b>. The customer pays for the overrun.</div>', { w: 300, cls: 'card amber spx-c hidden' }) +
      I('spx-pr-fx', 30, 122, '<div class="hd">Fixed price</div><div class="spx-body">33 × ¥80,000 × 1.15 = <b>¥3,036,000</b>. 40 days cost the vendor ¥3,200,000: a loss of <b>¥164,000</b>.</div>', { w: 300, cls: 'card red spx-c hidden' }) +
      I('spx-pr-cr', 30, 244, 'New report screen asked for? <b>Change request</b>: +4 days, priced separately.', { w: 300, cls: 'spx-tip blue hidden' }) +
      I('spx-pr-ch', 360, 160, '<div class="hd">Total cost so far, ¥M</div><div class="spx-yrs">' + YEARS.map(function (y, i) { return colPair(i); }).join('') + '</div>' +
        '<div class="spx-lr"><span class="spx-key blue">licence + maintenance</span><span class="spx-key purple">subscription</span></div>', { w: 410, cls: 'card gray spx-c hidden' }) +
      I('spx-pr-dc', 30, 326, '<span class="chip green">clear scope → fixed price</span><span class="chip amber">unclear scope → T&amp;M or paid discovery</span>', { w: 320, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-pr-moral', 'Price the risk, and agree who carries it'),
    steps: [
      { line: [0, 1], say: 'The estimate says 33 days at ¥80,000. The real question for the contract: <b>who carries the risk</b> if it takes longer?' },
      { line: [3, 4], say: 'It takes 40 days. Under <b>time and materials</b>, the customer pays for the hours worked: ¥3,200,000.' },
      { line: [5], say: 'So with T&M the risk sits on the <b>customer’s</b> side: their bill grows with the work.' },
      { line: [7, 8, 9], say: 'Under a <b>fixed price</b> with a 15% risk margin, the price is ¥3,036,000. 40 days cost ¥3,200,000: the vendor loses ¥164,000.', wait: 4200 },
      { line: [10], say: 'Fixed price only works with a tight scope and a <b>change process</b>: new wishes are priced as change requests.' },
      { line: [12, 13], say: '<b>Subscription</b> pricing starts cheaper: ¥0.5M setup + ¥90,000 a month is ¥1.58M in year 1, against ¥2.4M for a licence.', wait: 4200 },
      { line: [14], say: 'But compare over <b>3 years</b>: by year 3 the subscription costs ¥3.74M, the licence ¥3.2M. The cheaper start is not always cheaper.', wait: 4200 },
      { line: [16, 17, 18], say: 'Choose with the customer: a clear scope can be fixed; an unclear one suits T&M or a <b>paid discovery</b> phase first.', wait: 3800 },
      { say: 'Price the <b>risk</b>, and agree who carries it.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-pr-sc': [0], 'spx-pr-saw': [0], 'spx-pr-tm': [1, 3], 'spx-pr-fx': [3], 'spx-pr-cr': [4], 'spx-pr-ch': [5], 'spx-pr-dc': [7], 'spx-pr-moral': [8]
      }, k);
      a.text('spx-pr-act', k >= 1 ? 'Actual: <b>40 days</b>' : 'Actual: not known yet');
      var tilt = k >= 3 ? 9 : k >= 2 ? -9 : 0;
      a.css('spx-pr-beam', '--tilt', tilt + 'deg');
      a.text('spx-pr-wl', k === 2 ? 'risk ▼' : ''); a.text('spx-pr-wr', k >= 3 ? 'risk ▼' : '');
      YEARS.forEach(function (y, i) {
        var on = k >= 6 || (k >= 5 && i === 0);
        if (on) a.rm('spx-pr-y' + i, 'spx-dim'); else a.add('spx-pr-y' + i, 'spx-dim');
      });
    }
  }));

  /* ======================= 11. Answering an RFP ======================= */
  var CRITS = [['Fit with requirements', 3, 4], ['Relationship with buyer', 2, 2], ['Can win at a fair price', 3, 3], ['Value vs effort', 2, 4]];
  var SCORE = SP.sum(CRITS.map(function (c) { return c[1] * c[2]; })), MAXS = SP.sum(CRITS.map(function (c) { return c[1] * 5; }));
  var PCT = Math.round(SCORE / MAXS * 100), BID_BAR = 60;
  var REQ = 40, COMPLY = 31, PARTIAL = 7, NOTC = 2;
  if (SCORE !== 33 || MAXS !== 50 || PCT !== 66 || !(PCT >= BID_BAR) || COMPLY + PARTIAL + NOTC !== REQ) throw new Error('rfp: data drifted');
  var cell = function (i) {
    var t = i < COMPLY ? 'green' : i < COMPLY + PARTIAL ? 'amber' : 'red';
    return '<i id="spx-rf-q' + i + '" data-t="' + t + '"></i>';
  };
  S.push(SP.lesson({
    level: 'adv', id: 'rfp', title: 'Answering an RFP', pillar: 'Bids', file: 'rfp.md',
    tag: 'Decide <b>bid or no bid</b> first, then answer every requirement honestly in a compliance matrix.',
    code: [
      '# Answering an RFP',
      'A request for proposal is a formal, written contest',
      '',
      '# First: bid or no bid?',
      '- Do we fit the requirements?',
      '- Do we know the buyer, or does a rival?',
      '- Can we win at a price we can deliver?',
      '- Is it worth the effort?',
      '',
      '# Compliance matrix',
      '- Every requirement gets one row',
      '- Comply, partial, or not comply',
      '- Partial: say how and when',
      '',
      '# Win themes',
      '- 2–3 messages repeated through the answer',
      '- Each one tied to the buyer’s goals',
      '',
      '# Stay honest',
      '- A false “comply” becomes a broken promise later'
    ],
    html:
      I('spx-rf-doc', 30, 24, '<div class="hd">RFP · Hanabi Insurance</div><div class="spx-body">Claims document reading<br><b>40</b> requirements<br>Answer due in 3 weeks</div>', { w: 220, cls: 'card gray spx-c hidden' }) +
      I('spx-rf-sc', 270, 24, '<div class="hd">Bid / no bid</div>' +
        '<div class="spx-br spx-bh"><span>Question</span><em>weight</em><em>score</em><b>pts</b></div>' +
        CRITS.map(function (c, i) {
          return '<div class="spx-br" id="spx-rf-c' + i + '"><span>' + c[0] + '</span><em>' + c[1] + '</em><em class="spx-sv">' + c[2] + '</em><b class="spx-sv">' + (c[1] * c[2]) + '</b></div>';
        }).join('') +
        '<div class="spx-br spx-bt" id="spx-rf-tot"><span>Total (scores 0–5)</span><em></em><em></em><b>33 / 50</b></div>', { w: 500, cls: 'card gray spx-c spx-rf-sc hidden' }) +
      I('spx-rf-v', 30, 150, 'BID · 66% ≥ 60%', { w: 220, cls: 'spx-verdict green hidden' }) +
      I('spx-rf-grid', 30, 218, '<div class="hd">Compliance matrix · 40 rows</div><div class="spx-grid" id="spx-rf-g">' +
        Array.apply(null, Array(REQ)).map(function (x, i) { return cell(i); }).join('') + '</div>' +
        '<div class="spx-lr" id="spx-rf-leg"><span class="spx-key green">comply 31</span><span class="spx-key amber">partial 7</span><span class="spx-key red">not 2</span></div>', { w: 360, cls: 'card gray spx-c hidden' }) +
      I('spx-rf-pt', 410, 232, '<div class="hd">R-18 · partial</div>Admin screens are English only today; Japanese is planned for the June release. We say so, with the date.', { w: 360, cls: 'card amber spx-c hidden' }) +
      I('spx-rf-wt', 410, 232, '<div class="hd">Win themes</div><div class="row spx-chips"><span class="chip purple">live in 3 months</span><span class="chip purple">claims read in Japanese</span><span class="chip purple">your data stays in Japan</span></div>', { w: 360, cls: 'card purple spx-c hidden' }) +
      I('spx-rf-br', 410, 232, '<div class="hd">R-39 marked “comply” to look better?</div>It becomes a promise in the contract that delivery cannot keep.', { w: 360, cls: 'card red spx-c hidden' }) +
      SP.moral('spx-rf-moral', 'Bid where you can win, and answer honestly'),
    steps: [
      { line: [0, 1], say: 'Hanabi Insurance sends a <b>request for proposal</b>: 40 written requirements, answers due in three weeks.' },
      { line: [3, 4, 5, 6, 7], say: 'Answering takes days of work, so first decide <b>bid or no bid</b> with a few weighted questions.', wait: 3600 },
      { line: [3], say: 'Score each from 0 to 5 and multiply by its weight: <b>33 of 50</b> points, 66%. Above the 60% bar, so we bid.', wait: 4000 },
      { line: [9, 10], say: 'Build a <b>compliance matrix</b>: every requirement gets its own row and its own answer.' },
      { line: [11], say: 'We comply with 31, comply in part with 7, and cannot meet 2. Evaluators check <b>every row</b>.' },
      { line: [12], say: 'For a <b>partial</b>, say how and when: Japanese admin screens are planned for the June release.' },
      { line: [14, 15, 16], say: 'Pick two or three <b>win themes</b> tied to Hanabi’s goals, and repeat them through the whole answer.' },
      { line: [18, 19], say: 'Stay honest. Marking a “not comply” as “comply” wins points now and becomes a <b>broken promise</b> later.', wait: 3800 },
      { say: 'Bid where you can <b>win</b>, and answer honestly.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-rf-doc': [0], 'spx-rf-sc': [1], 'spx-rf-v': [2], 'spx-rf-grid': [3], 'spx-rf-pt': [5, 6], 'spx-rf-wt': [6, 7], 'spx-rf-br': [7], 'spx-rf-moral': [8]
      }, k);
      if (k >= 2) a.add('spx-rf-sc', 'spx-rf-on'); else a.rm('spx-rf-sc', 'spx-rf-on');
      SP.tone(a, 'spx-rf-sc', k >= 2 ? 'green' : 'gray');
      for (var i = 0; i < REQ; i++) {
        var t = i < COMPLY ? 'green' : i < COMPLY + PARTIAL ? 'amber' : 'red';
        SP.tone(a, 'spx-rf-q' + i, k >= 4 ? t : null);
        a.rm('spx-rf-q' + i, 'spx-pick');
      }
      if (k >= 4) a.rm('spx-rf-leg', 'spx-hide'); else a.add('spx-rf-leg', 'spx-hide');
      if (k === 5) a.add('spx-rf-q' + (COMPLY + 1), 'spx-pick');
      if (k === 7) a.add('spx-rf-q' + (REQ - 2), 'spx-pick');
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'objections': {
      facts: [
        ['Objection', 'A concern that blocks the decision; often a request for more information or reassurance'],
        ['Acknowledge', 'Show you heard and respect the concern, without agreeing that it is true'],
        ['Clarify', 'Ask a question that finds the real concern behind the words'],
        ['Cost of doing nothing', 'What the current problem keeps costing if nothing changes'],
        ['Payback period', 'Cost ÷ monthly value: the months until the purchase pays for itself']
      ],
      pitfalls: [
        'Interrupting before the buyer finishes, so you answer the wrong concern.',
        'Offering a discount before you know whether price is the real issue.',
        'Winning the argument and losing the deal.'
      ],
      uses: [
        'Price objections at the proposal stage, often from finance.',
        '“We can build it ourselves” from strong in-house engineering teams.',
        'Risk and security objections from IT, answered with evidence rather than promises.'
      ],
      interview: [
        { q: 'A buyer says your product is too expensive. What do you do?', a: 'Listen, acknowledge, and ask what they compare it with. Then respond to that comparison with their numbers, such as build cost or the cost of doing nothing, and check whether it answered the concern.' },
        { q: 'When is a discount the right answer?', a: 'When price really is the last blocker and you get something back, such as a longer contract, a faster decision or a reference. Never as the first reply.' }
      ]
    },
    'commercial-models': {
      facts: [
        ['Time and materials (T&M)', 'The customer pays for the time actually spent, at agreed rates'],
        ['Fixed price', 'One price for a defined scope; the vendor carries the overrun risk'],
        ['Risk margin', 'An amount added to a fixed price to cover the chance of overruns'],
        ['Subscription', 'A recurring fee, often per user, per month or by usage'],
        ['Total cost of ownership (TCO)', 'All costs over several years: licences, setup, running, support and staff time']
      ],
      pitfalls: [
        'Agreeing a fixed price on a vague scope, with no change process.',
        'Comparing a subscription and a licence on year-one cost only.',
        'Hiding the risk margin instead of explaining the risk it covers.'
      ],
      uses: [
        'Fixed price for well-defined projects; T&M for discovery and changing requirements.',
        'Many SaaS deals are subscriptions with a one-time setup or onboarding fee.',
        'Mixed models: a fixed-price first phase, then T&M or a monthly support fee.'
      ],
      interview: [
        { q: 'When would you recommend fixed price over T&M?', a: 'When the scope is clear and stable, the technology is known, and both sides accept a change-request process. If the scope is unclear, start with T&M or a paid discovery phase.' },
        { q: 'How do you compare a subscription with a one-time licence?', a: 'Compare the total cost over the same period, often 3 to 5 years, including setup, maintenance, upgrades and the staff time each option needs.' }
      ]
    },
    'rfp': {
      facts: [
        ['RFP', 'Request for proposal: a formal, written request for solutions and prices'],
        ['RFI', 'Request for information: an earlier, lighter step to learn about the market'],
        ['Bid / no bid', 'A deliberate decision whether to answer, based on fit, relationship, price and effort'],
        ['Compliance matrix', 'A table with every requirement and your answer: comply, partial or not comply'],
        ['Win theme', 'A short message, tied to the buyer’s goals, repeated through the answer']
      ],
      pitfalls: [
        'Answering every RFP, even ones written around a rival’s product.',
        'Pasting generic marketing text instead of answering the question asked.',
        'Marking “comply” when the honest answer is “partial”.'
      ],
      uses: [
        'Public sector and large enterprises often must buy through formal tenders.',
        'Teams keep a library of reviewed answers to reuse and update.',
        'After a loss, many buyers offer a debrief; ask for one and learn from it.'
      ],
      interview: [
        { q: 'How do you decide whether to answer an RFP?', a: 'Score fit with the requirements, the relationship with the buyer, whether we can win at a price we can deliver, and whether the value is worth the effort. Below the bar, decline politely.' },
        { q: 'What do you write for a requirement you only partly meet?', a: 'Say “partial”, explain what works today, how the gap can be covered, and when it will be closed, with a date only if it is confirmed.' }
      ]
    }
  });
})();

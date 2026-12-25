/* AI Use Cases by Industry track — Foundations (level 'core'): the five kinds of AI use case, sorting a
 * business problem into a type, and where each type pays off across industries.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights note lines
 * found by their exact full text (at('...')), so the Japanese copy still lines up.
 * Every step calls render(a, n), which paints the complete picture for step n, so a deep link or a jump
 * lands on the same picture as playback. Every class and id starts with taibyindust- (CSS: core.css).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-c-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var scene = function (key) {
    var all = [];
    var id = function (k) { return P + key + '-' + k; };
    var ids = function (ks) { return ks.split(' ').filter(Boolean).map(id).join(' '); };
    var item = function (k, x, y, html, o) { o = o || {}; all.push(id(k)); o.cls = (o.cls || '') + ' hidden'; return I(id(k), x, y, html, o); };
    var paint = function (a, ks) {
      var on = ks.split(' ').filter(Boolean).map(id);
      var off = all.filter(function (i) { return on.indexOf(i) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    return { id: id, ids: ids, item: item, paint: paint };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* the five types: tone + short label, shared by all three lessons */
  var TYPES = ['Predict', 'Detect', 'Recommend', 'Generate', 'Automate'];
  var TT = ['blue', 'red', 'purple', 'green', 'amber'];

  var S = [];

  /* ======================= 1. Five Kinds of AI Use Case ======================= */
  (function () {
    var s = scene('ft');
    var code = [
      '# Five Kinds of AI Use Case',
      '“Use AI” is too vague to plan with',
      'Ask what job the AI does',
      '',
      '# Predict',
      '- Estimate a future number or outcome',
      '- Example: next week’s demand',
      '# Detect',
      '- Spot the unusual or the faulty',
      '- Example: a strange card payment',
      '# Recommend',
      '- Rank options for one person',
      '- Example: products a shopper may like',
      '# Generate',
      '- Create new text, images or code',
      '- Example: a first-draft reply',
      '# Automate',
      '- Carry out a task from start to end',
      '- Example: read an invoice and pay it',
      '',
      '# Who acts on the output?',
      '- The first four: a person decides',
      '- Automate: the system acts, so add guardrails'
    ];
    var at = finder(code, 'five-types');
    /* Predict: umbrella sales (units) for three weeks, then the forecast */
    var HIST = [42, 48, 45], FC = 50, BMAX = 60;
    /* Detect: eight card payments in ¥1,000; the odd one is more than 5x the median */
    var PAY = [3, 2, 4, 3, 96, 3, 2, 4];
    var sorted = PAY.slice().sort(function (x, y) { return x - y; });
    var MED = (sorted[3] + sorted[4]) / 2;
    var ODD = PAY.map(function (v, k) { return v > 5 * MED ? k : -1; }).filter(function (k) { return k >= 0; });
    /* Recommend: three products and the model's scores, shown in rank order */
    var REC = [['Umbrella', 0.82], ['Rain boots', 0.64], ['Raincoat', 0.41]];
    if (MED !== 3 || ODD.length !== 1 || ODD[0] !== 4 || FC <= Math.max.apply(null, HIST) || FC > BMAX) throw new Error('five-types: data');
    REC.forEach(function (r, k) { if (k && r[1] > REC[k - 1][1]) throw new Error('five-types: ranking'); });

    var QS = ['What will happen?', 'What looks wrong?', 'What suits this person?', 'Can you draft it?', 'Can you just do it?'];
    var OUT = ['a number', 'a flag', 'a ranked list', 'a draft', 'an action'];
    var X0 = 14, W = 148, GAP = 7;
    var vis = [
      '<div class="taibyindust-c-chart">' + HIST.map(function (v, k) {
        return '<i class="taibyindust-c-bar" id="' + s.id('b' + k) + '"></i>';
      }).join('') + '<i class="taibyindust-c-bar taibyindust-c-fc" id="' + s.id('b3') + '"></i></div>' +
        '<div class="taibyindust-c-cap" id="' + s.id('fcv') + '">next week: <b>' + FC + '</b></div>',
      '<div class="taibyindust-c-dots">' + PAY.map(function (v, k) { return '<i id="' + s.id('d' + k) + '"></i>'; }).join('') + '</div>' +
        '<div class="taibyindust-c-cap" id="' + s.id('oddv') + '">¥' + PAY[ODD[0]] + 'k vs usual ¥' + MED + 'k</div>',
      '<ol class="taibyindust-c-rank">' + REC.map(function (r, k) {
        return '<li id="' + s.id('r' + k) + '"><span>' + r[0] + '</span><b>' + r[1].toFixed(2) + '</b></li>';
      }).join('') + '</ol>',
      '<div class="taibyindust-c-doc">' + range(4).map(function (k) { return '<i id="' + s.id('l' + k) + '"></i>'; }).join('') + '</div>' +
        '<div class="taibyindust-c-cap">first draft</div>',
      '<div class="taibyindust-c-flow">' + ['read', 'check', 'pay'].map(function (t, k) {
        return '<span class="chip" id="' + s.id('f' + k) + '">' + t + '</span>';
      }).join('') + '</div>'
    ];
    var html = s.item('q', 220, 10, '<b>“Where could we use AI?”</b>', { w: 360, cls: 'taibyindust-c-ask' });
    TYPES.forEach(function (t, k) {
      html += s.item('k' + k, X0 + k * (W + GAP), 64,
        '<div class="hd">' + t + '</div><div class="taibyindust-c-vis">' + vis[k] + '</div>' +
        '<div class="taibyindust-c-q" id="' + s.id('qq' + k) + '">' + QS[k] + '</div>' +
        '<div class="taibyindust-c-out" id="' + s.id('o' + k) + '">→ ' + OUT[k] + '</div>',
        { w: W, cls: 'card taibyindust-card ' + TT[k] });
    });
    html += s.item('sc', 14, 318,
      '<div class="taibyindust-c-scale"><span>a person decides</span><i></i><span>the system acts</span></div>', { w: 772 }) +
      s.item('gd', 610, 346, '<span class="chip amber">+ guardrails</span>', { w: 176, cls: 'taibyindust-c-right' }) +
      s.item('m', 0, 398, '<span>Name the job the AI does, then plan around it</span>', { w: 800, cls: 'moral' });

    var render = function (a, n) {
      var on = 'q';
      for (var k = 0; k < 5; k++) if (n >= k + 1) on += ' k' + k;
      if (n >= 7) on += ' sc gd';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      HIST.concat([FC]).forEach(function (v, k) { a.css(s.id('b' + k), 'height', (n >= 1 ? Math.round(v / BMAX * 100) : 0) + '%'); });
      a[n >= 1 ? 'add' : 'rm'](s.id('fcv'), 'taibyindust-on');
      PAY.forEach(function (v, k) { a[n >= 2 && ODD.indexOf(k) >= 0 ? 'add' : 'rm'](s.id('d' + k), 'taibyindust-c-odd'); });
      a[n >= 2 ? 'add' : 'rm'](s.id('oddv'), 'taibyindust-on');
      REC.forEach(function (r, k) { a[n >= 3 ? 'add' : 'rm'](s.id('r' + k), 'taibyindust-on'); });
      range(4).forEach(function (k) { a[n >= 4 ? 'add' : 'rm'](s.id('l' + k), 'taibyindust-on'); });
      range(3).forEach(function (k) { a[n >= 5 ? 'add' : 'rm'](s.id('f' + k), 'taibyindust-on'); });
      range(5).forEach(function (k) {
        a[n >= 6 ? 'add' : 'rm'](s.id('qq' + k), 'taibyindust-on');
        a[n >= 7 ? 'add' : 'rm'](s.id('o' + k), 'taibyindust-on');
      });
      a[n === 7 ? 'add' : 'rm'](s.id('k4'), 'glow');
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'core', id: 'five-types', title: 'Five Kinds of AI Use Case', pillar: 'Map', file: 'five-types.md',
      tag: 'Almost every AI use case does one of <b>five jobs</b>: predict, detect, recommend, generate or automate.',
      code: code.join('\n'),
      html: html,
      steps: [
        { line: at('# Five Kinds of AI Use Case', '“Use AI” is too vague to plan with', 'Ask what job the AI does'),
          say: 'A board asks: “Where could we use AI?” That is too vague to plan. A better question is: <b>what job</b> would the AI do?', run: go(0, 'q'), wait: 3400 },
        { line: at('# Predict', '- Estimate a future number or outcome', '- Example: next week’s demand'),
          say: '<b>Predict</b> learns from history to estimate the future. Three weeks of umbrella sales give a forecast of <b>' + FC + '</b> for next week.', run: go(1, 'k0'), wait: 3600 },
        { line: at('# Detect', '- Spot the unusual or the faulty', '- Example: a strange card payment'),
          say: '<b>Detect</b> spots what does not fit. One payment of <b>¥' + PAY[ODD[0]] + 'k</b> stands out from a usual ¥' + MED + 'k: a possible fraud.', run: go(2, 'k1'), wait: 3600 },
        { line: at('# Recommend', '- Rank options for one person', '- Example: products a shopper may like'),
          say: '<b>Recommend</b> ranks options for one person. This shopper bought rain boots, so the umbrella scores highest.', run: go(3, 'k2'), wait: 3400 },
        { line: at('# Generate', '- Create new text, images or code', '- Example: a first-draft reply'),
          say: '<b>Generate</b> creates new content: a reply, a product text, an image, some code. It gives a <b>first draft</b>, not a final answer.', run: go(4, 'k3'), wait: 3600 },
        { line: at('# Automate', '- Carry out a task from start to end', '- Example: read an invoice and pay it'),
          say: '<b>Automate</b> carries out a whole task: read the invoice, check it against the order, pay it. Often it combines the other four.', run: go(5, 'k4'), wait: 3600 },
        { line: at('“Use AI” is too vague to plan with', 'Ask what job the AI does'),
          say: 'Each type answers a <b>different question</b>. Find the question in the business problem and you have found the type.', run: go(6), wait: 3600 },
        { line: at('# Who acts on the output?', '- The first four: a person decides', '- Automate: the system acts, so add guardrails'),
          say: 'The outputs differ too: a number, a flag, a list, a draft, an <b>action</b>. When the system acts on its own, it needs <b>guardrails</b>.', run: go(7, 'gd'), wait: 3800 },
        { line: at('Ask what job the AI does'),
          say: 'So name the job first. The type tells you what data you need, how to measure it and how much a person must check.', run: go(8, 'm'), wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. From Problem to Use-Case Type ======================= */
  (function () {
    var s = scene('pt');
    var code = [
      '# From Problem to Use-Case Type',
      'Start from a business problem, not a tool',
      'Ask: what output would solve it?',
      '',
      '# Output → type',
      '- A number about the future → Predict',
      '- A flag on one case → Detect',
      '- A ranked list for one person → Recommend',
      '- New text or images → Generate',
      '- A finished task → Automate',
      '',
      '# Not every problem needs AI',
      '- If you can write the rule, write the rule',
      '- AI is for patterns too fuzzy for rules',
      '',
      '# Real cases chain types',
      '- Detect fraud, then automate the block'
    ];
    var at = finder(code, 'problem-to-type');
    /* six requests at Midori Retail (fictional); type 5 = a plain rule, no AI */
    var PROB = [
      ['How many umbrellas should each store order next week?', 0, 'umbrella orders'],
      ['Which card payments look like fraud?', 1, 'odd payments'],
      ['Which products should we show this shopper?', 2, 'shopper picks'],
      ['Write 400 new product descriptions', 3, '400 texts'],
      ['Send each invoice to the right approver and pay it', 4, 'invoice flow'],
      ['Give 10% off orders over ¥5,000', 5, 'a simple rule']
    ];
    var BIN = TYPES.concat(['No AI: a rule']);
    var BT = TT.concat(['gray']);
    var AI_N = PROB.filter(function (p) { return p[1] < 5; }).length;
    if (PROB.length !== 6 || AI_N !== 5) throw new Error('problem-to-type: data');
    var BX = [356, 503, 650], BY = [40, 190], BW = 138;
    var html = s.item('h', 16, 8, '<div class="taibyindust-c-kick">Midori Retail · six requests</div>', { w: 320 });
    PROB.forEach(function (p, k) {
      html += s.item('p' + k, 16, 40 + k * 56,
        '<span class="taibyindust-c-tag" id="' + s.id('t' + k) + '"></span>' + p[0], { w: 316, cls: 'card gray taibyindust-c-prob' });
    });
    BIN.forEach(function (b, k) {
      html += s.item('b' + k, BX[k % 3], BY[Math.floor(k / 3)],
        '<div class="hd">' + b + '</div><div class="taibyindust-c-slot" id="' + s.id('s' + k) + '">' + PROB.filter(function (p) { return p[1] === k; })[0][2] + '</div>',
        { w: BW, h: 104, cls: 'card taibyindust-card taibyindust-c-bin ' + BT[k] });
    });
    html += svg(wire(s.id('w'), 'M 572 146 L 572 186', { cls: 'taibyindust-c-wire' })) +
      s.item('wl', 584, 151, '<span class="chip red">then block it</span>', { w: 150 }) +
      s.item('tal', 356, 316, '<b>' + AI_N + '</b> of ' + PROB.length + ' need AI · <b>' + (PROB.length - AI_N) + '</b> is a rule', { w: 432, cls: 'taibyindust-c-tally' }) +
      s.item('m', 0, 398, '<span>Name the output first; the type follows (and sometimes no AI)</span>', { w: 800, cls: 'moral' });
    /* end state after sorting the first n problems */
    var render = function (a, n, extra) {
      var on = 'h b0 b1 b2 b3 b4 b5';
      PROB.forEach(function (p, k) { on += ' p' + k; });
      if (extra >= 1) on += ' wl tal';
      if (extra >= 2) on += ' m';
      s.paint(a, on);
      PROB.forEach(function (p, k) {
        var done = k < n;
        tone(a, s.id('p' + k), done ? BT[p[1]] : 'gray');
        a.text(s.id('t' + k), done ? BIN[p[1]] : '');
        a[done ? 'add' : 'rm'](s.id('t' + k), 'taibyindust-on');
        a[done ? 'add' : 'rm'](s.id('s' + p[1]), 'taibyindust-on');
        a[k === n - 1 && !extra ? 'add' : 'rm'](s.id('p' + k), 'glow');
      });
      a[extra >= 1 ? 'add' : 'rm'](s.id('w'), 'drawn');
    };
    var go = function (n, extra) {
      return function (a) {
        render(a, n, extra || 0);
        if (n >= 1 && !extra) { var p = PROB[n - 1]; a.send(s.id('p' + (n - 1)), s.id('b' + p[1]), BIN[p[1]]); }
      };
    };
    S.push({
      level: 'core', id: 'problem-to-type', title: 'From Problem to Use-Case Type', pillar: 'Framing', file: 'problem-to-type.md',
      tag: 'Sort a business request by the <b>output</b> that would solve it, and you know its use-case type.',
      code: code.join('\n'),
      html: html,
      steps: [
        { line: at('# From Problem to Use-Case Type', 'Start from a business problem, not a tool', 'Ask: what output would solve it?'),
          say: 'Midori Retail’s managers bring <b>six requests</b>. Do not start from a tool. Ask what <b>output</b> would solve each one.', run: go(0), wait: 3600 },
        { line: at('- A number about the future → Predict'),
          say: '“How many umbrellas next week?” The answer is a <b>number about the future</b>, so it is a Predict use case.', run: go(1), wait: 3400 },
        { line: at('- A flag on one case → Detect'),
          say: '“Which payments look like fraud?” The answer is a <b>flag</b> on each payment: Detect.', run: go(2), wait: 3200 },
        { line: at('- A ranked list for one person → Recommend'),
          say: '“Which products for this shopper?” A <b>ranked list</b> for one person: Recommend.', run: go(3), wait: 3200 },
        { line: at('- New text or images → Generate'),
          say: '“Write 400 product descriptions.” The output is <b>new text</b>: Generate, with a person checking the drafts.', run: go(4), wait: 3400 },
        { line: at('- A finished task → Automate'),
          say: '“Route each invoice and pay it.” The output is a <b>finished task</b>, not advice: Automate.', run: go(5), wait: 3400 },
        { line: at('# Not every problem needs AI', '- If you can write the rule, write the rule', '- AI is for patterns too fuzzy for rules'),
          say: '“10% off orders over ¥5,000” is a <b>rule</b> you can write in one line. Adding AI would only add cost and doubt.', run: go(6), wait: 3600 },
        { line: at('# Real cases chain types', '- Detect fraud, then automate the block'),
          say: 'Real systems <b>chain</b> types: detect a fraud, then automatically hold the payment. ' + AI_N + ' of the ' + PROB.length + ' requests need AI.', run: go(6, 1), wait: 3800 },
        { line: at('Ask: what output would solve it?'),
          say: 'Name the output first and the type follows. Sometimes the honest answer is: <b>no AI needed</b>.', run: go(6, 2), wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Where Each Type Pays Off ======================= */
  (function () {
    var s = scene('wf');
    var code = [
      '# Where Each Type Pays Off',
      'Every industry uses all five types',
      'But some fit its work much better',
      '',
      '# Typical fit (1 = some, 3 = core)',
      '- Predict: demand, risk, failures, load',
      '- Detect: fraud, defects, findings in scans',
      '- Recommend: where people choose from many',
      '- Generate: documents, messages, service',
      '- Automate: high-volume back-office work',
      '',
      '# Three value levers',
      '- Grow revenue',
      '- Cut cost',
      '- Lower risk',
      '',
      '# Data each type needs',
      '- Predict: history with known outcomes',
      '- Detect: normal cases plus known bad ones',
      '- Recommend: behaviour logs and a catalogue',
      '- Generate: your documents and reviewers',
      '- Automate: a clear process and its exceptions'
    ];
    var at = finder(code, 'where-it-fits');
    var IND = ['Retail', 'Finance', 'Healthcare', 'Manufacturing', 'Logistics'];
    /* illustrative fit ratings, rows = industries, columns = the five types */
    var FIT = [
      [3, 2, 3, 2, 2],
      [3, 3, 2, 2, 3],
      [2, 3, 1, 2, 2],
      [3, 3, 1, 1, 2],
      [3, 2, 1, 1, 3]
    ];
    var COL = range(5).map(function (c) { return FIT.reduce(function (t, r) { return t + r[c]; }, 0); });
    if (COL.join() !== '14,13,8,8,12') throw new Error('where-it-fits: data');
    var TOP = COL.indexOf(Math.max.apply(null, COL));
    var LX = 20, CX = 132, CW = 64, RY = 82, RH = 42;
    var html = s.item('gh', LX, 50,
      '<div class="taibyindust-c-ghead">' + TYPES.map(function (t, c) {
        return '<span class="taibyindust-c-th ' + TT[c] + '" style="left:' + (CX - LX + c * CW) + 'px;width:' + (CW - 4) + 'px">' + t + '</span>';
      }).join('') + '</div>', { w: 450 });
    IND.forEach(function (name, r) {
      html += s.item('r' + r, LX, RY + r * RH,
        '<span class="taibyindust-c-rl">' + name + '</span>' + range(5).map(function (c) {
          return '<i class="taibyindust-c-cell ' + TT[c] + '" id="' + s.id('c' + r + c) + '" style="left:' + (CX - LX + c * CW) + 'px;width:' + (CW - 4) + 'px"><b>' + FIT[r][c] + '</b></i>';
        }).join(''), { w: 450, h: RH - 4 });
    });
    html += s.item('tot', LX, RY + 5 * RH + 2,
      '<span class="taibyindust-c-rl">Total</span>' + COL.map(function (v, c) {
        return '<b class="taibyindust-c-tv" id="' + s.id('t' + c) + '" style="left:' + (CX - LX + c * CW) + 'px;width:' + (CW - 4) + 'px">' + v + '</b>';
      }).join(''), { w: 450, h: 30 });
    var LEV = [['Grow revenue', 'Recommend, Generate', 'green'], ['Cut cost', 'Automate, Predict', 'blue'], ['Lower risk', 'Detect, Predict', 'red']];
    html += s.item('lv', 500, 34, '<div class="hd">Three value levers</div>' + LEV.map(function (l) {
      return '<div class="field ' + l[2] + '"><i>' + l[0] + '</i><b>' + l[1] + '</b></div>';
    }).join(''), { w: 286, cls: 'card taibyindust-card purple' });
    var DATA = ['history + outcomes', 'normal + known bad', 'logs + catalogue', 'your documents', 'process + exceptions'];
    html += s.item('dt', 500, 214, '<div class="hd">Data each type needs</div>' + DATA.map(function (d, c) {
      return '<div class="taibyindust-c-dr"><span class="chip ' + TT[c] + '">' + TYPES[c] + '</span><span>' + d + '</span></div>';
    }).join(''), { w: 286, cls: 'card taibyindust-card gray' });
    html += s.item('m', 0, 398, '<span>Start where the industry’s money and data already are</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'gh r0 r1 r2 r3 r4';
      if (n >= 6) on += ' tot';
      if (n >= 7) on += ' lv';
      if (n >= 8) on += ' dt';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        var id = s.id('c' + r + c);
        a.rm(id, 'taibyindust-l1 taibyindust-l2 taibyindust-l3');
        if (n >= c + 1) a.add(id, 'taibyindust-l' + FIT[r][c]);
      }
      range(5).forEach(function (c) { a[n >= 6 && c === TOP ? 'add' : 'rm'](s.id('t' + c), 'taibyindust-c-top'); });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    var colSay = function (c) { return COL[c] + ' of 15'; };
    S.push({
      level: 'core', id: 'where-it-fits', title: 'Where Each Type Pays Off', pillar: 'Value', file: 'where-it-fits.md',
      tag: 'Every industry uses all five types, but each fits some work <b>far better</b> than others.',
      code: code.join('\n'),
      html: html,
      steps: [
        { line: at('# Where Each Type Pays Off', 'Every industry uses all five types', 'But some fit its work much better'),
          say: 'Five industries, five types. We rate how central each type is to each industry: <b>1</b> = some use, <b>3</b> = core to the business.', run: go(0), wait: 3600 },
        { line: at('# Typical fit (1 = some, 3 = core)', '- Predict: demand, risk, failures, load'),
          say: '<b>Predict</b> is everywhere: demand in retail, credit risk in finance, machine failures, power load, delivery times. Score: ' + colSay(0) + '.', run: go(1), wait: 3800 },
        { line: at('- Detect: fraud, defects, findings in scans'),
          say: '<b>Detect</b> is core where one bad case is costly: fraud in finance, defects in factories, findings in medical scans.', run: go(2), wait: 3600 },
        { line: at('- Recommend: where people choose from many'),
          say: '<b>Recommend</b> pays off where people choose from many options: shops and financial products. It matters less on a factory floor.', run: go(3), wait: 3600 },
        { line: at('- Generate: documents, messages, service'),
          say: '<b>Generate</b> grew fast after 2022 with large language models. It helps wherever work is documents, messages and customer service.', run: go(4), wait: 3800 },
        { line: at('- Automate: high-volume back-office work'),
          say: '<b>Automate</b> fits high-volume, repeatable work: insurance claims, invoices, dispatch planning.', run: go(5), wait: 3400 },
        { line: at('# Typical fit (1 = some, 3 = core)'),
          say: 'Add up the columns: <b>' + TYPES[TOP] + '</b> leads with ' + colSay(TOP) + '. It is often the safest first use case, because most firms already keep history.', run: go(6, 't' + TOP), wait: 3800 },
        { line: at('# Three value levers', '- Grow revenue', '- Cut cost', '- Lower risk'),
          say: 'Every use case must move one of <b>three levers</b>: more revenue, lower cost or lower risk. If it moves none, it is a demo, not a use case.', run: go(7, 'lv'), wait: 3800 },
        { line: at('# Data each type needs', '- Predict: history with known outcomes', '- Detect: normal cases plus known bad ones', '- Recommend: behaviour logs and a catalogue', '- Generate: your documents and reviewers', '- Automate: a clear process and its exceptions'),
          say: 'Each type also needs <b>its own data</b>. No history with outcomes, no prediction; no examples of fraud, weak detection.', run: go(8, 'dt'), wait: 3800 },
        { line: at('But some fit its work much better'),
          say: 'So start where the industry’s <b>money</b> and <b>data</b> already are. The next level visits five industries one by one.', run: go(9, 'm'), wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'five-types': {
      facts: [
        ['Predict', 'estimates a future number or outcome from history: demand, churn, failure, credit risk'],
        ['Detect', 'flags cases that do not fit the normal pattern, or that match known bad ones: fraud, defects, intrusions'],
        ['Recommend', 'ranks options for one person or one situation: products, articles, next best action'],
        ['Generate', 'creates new content (text, images, code, audio), usually with large language or image models'],
        ['Automate', 'carries out a whole task, often by chaining the other types with rules and system actions'],
        ['Human in the loop', 'a person reviews or approves the AI output before it takes effect']
      ],
      pitfalls: [
        'Starting from “we need AI” or a tool, instead of from a job the business needs done.',
        'Treating a generated draft as a final answer, with no one checking it.',
        'Letting an automation act on its own with no limits, logs or way to stop it.',
        'Mixing two jobs in one project (for example forecast and auto-order) and failing at both.'
      ],
      uses: [
        'Sorting a long list of AI ideas in a planning workshop so each gets the right data and metric.',
        'Explaining AI to business leaders in plain words, without model names.',
        'Deciding how much human review each use case needs before it goes live.'
      ],
      interview: [
        { q: 'A client says “we want to use AI in customer service.” How do you make that concrete?',
          a: 'Ask which job: predict call volume for staffing, detect angry customers, recommend answers to agents, generate reply drafts, or automate simple requests end to end. Each has different data, value and risk.' },
        { q: 'Why does an Automate use case need more care than a Predict one?',
          a: 'With a forecast, a person still decides. An automation acts by itself, so errors reach customers directly. It needs limits, logs, monitoring and a way to roll back.' }
      ]
    },
    'problem-to-type': {
      facts: [
        ['Business problem first', 'start from a pain or goal with an owner and a number, not from a technology'],
        ['Output test', 'ask what output would solve the problem: a number, a flag, a list, a draft or a finished task'],
        ['Rule-based system', 'fixed if-then logic; cheaper, clearer and testable when the rule is known'],
        ['Chained use case', 'one type feeds another, e.g. detect fraud → automatically hold the payment'],
        ['Fuzzy pattern', 'a pattern too complex or changing to write by hand, which is where machine learning helps']
      ],
      pitfalls: [
        'Using AI for a rule you could write in one line, which adds cost and makes results harder to explain.',
        'Calling a request “a chatbot” before knowing whether the real need is a forecast or an automation.',
        'Forgetting the second step: a fraud flag nobody acts on saves no money.'
      ],
      uses: [
        'Triage of an innovation backlog: tag each idea with its type or “no AI”.',
        'Writing a one-line problem statement for a pilot charter.',
        'Spotting quick wins where a simple rule or report is enough.'
      ],
      interview: [
        { q: 'When would you advise a client not to use AI?',
          a: 'When the logic is known and stable, so a rule does the job; when there is no data; or when an error is too costly and cannot be checked.' },
        { q: 'Give an example of a use case that chains types.',
          a: 'Claims: detect possible fraud, generate a summary for the handler, and automatically pay simple low-risk claims.' }
      ]
    },
    'where-it-fits': {
      facts: [
        ['Value levers', 'a use case should grow revenue, cut cost or lower risk, and say by how much'],
        ['Labelled data', 'past cases with the right answer attached (fraud or not, defect or not) for training and testing'],
        ['Behaviour logs', 'clicks, views and purchases that recommenders learn from'],
        ['Large language model (LLM)', 'a model trained on large amounts of text that can read and write language; the engine of most Generate use cases'],
        ['Fit ratings', 'the 1–3 scores in this lesson are an illustration for teaching, not survey results']
      ],
      pitfalls: [
        'Copying a use case from another industry without its data or its economics.',
        'Picking a use case with no lever: “nice to have” insights that change no decision.',
        'Assuming Generate is the answer to everything because it is the newest type.'
      ],
      uses: [
        'Building a first-pass use-case map for a client in a new industry.',
        'Checking which data sources a company must fix before a given type can work.'
      ],
      interview: [
        { q: 'Why is forecasting often a good first AI use case?',
          a: 'Most firms already have the history it needs, the result is easy to measure against what really happened, and a person still makes the decision, so risk is low.' },
        { q: 'Which value lever does fraud detection move?',
          a: 'Mainly risk (fewer losses), and also cost if it cuts manual reviews. Good detection also protects revenue by not blocking honest customers.' }
      ]
    }
  });
})();

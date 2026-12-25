/* AI Use Cases by Industry track — Advanced (level 'adv'): scoring use cases (value × feasibility × risk),
 * data readiness, build vs buy, and measuring ROI with a control group.
 * Stage is 800 x 450 px; notes panel lines are found by their exact full text (at('...')).
 * Every step calls render(a, n), which paints the complete picture for step n. Prefix: taibyindust-a-.
 * All companies, people and figures are fictional examples; every figure is computed and checked. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-a-';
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
  var onoff = function (a, ids, cls, on) { a[on ? 'add' : 'rm'](ids, cls); };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };

  var S = [];

  /* ======================= 1. Scoring: Value × Feasibility × Risk ======================= */
  (function () {
    var s = scene('vf');
    var code = [
      '# Scoring: Value × Feasibility × Risk',
      'Too many ideas, too few people',
      'Score each one the same way',
      '',
      '# Value (1–5)',
      '- How much revenue, cost or risk it moves',
      '# Feasibility (1–5)',
      '- Data ready? Tech proven? Process owner?',
      '',
      '# The 2 × 2',
      '- High value, high feasibility: quick wins',
      '- High value, low feasibility: big bets',
      '- Low value: fill-ins or drop',
      '',
      '# Risk is a gate, not a score',
      '- Harm to customers, legal or reputation',
      '- High risk: redesign or add human review',
      '',
      '# Pick',
      '- Rank by value × feasibility',
      '- Start with one or two quick wins'
    ];
    var at = finder(code, 'value-feasibility-risk');
    /* Kaze Insurance (fictional): name, value, feasibility, risk (0 low, 1 medium, 2 high) */
    var C = [
      ['Call summaries for agents', 3, 5, 0],
      ['Claim fraud scoring', 5, 3, 1],
      ['Renewal churn prediction', 3, 4, 0],
      ['Car damage from photos', 4, 2, 1],
      ['Automatic underwriting', 4, 2, 2],
      ['Policy-advice chatbot', 2, 2, 2]
    ];
    var L = ['A', 'B', 'C', 'D', 'E', 'F'];
    var RT = ['green', 'amber', 'red'], RL = ['low', 'medium', 'high'];
    var SCORE = C.map(function (c) { return c[1] * c[2]; });
    /* rank: high risk drops to the end (gate), then by score, then by value */
    var ORDER = range(C.length).sort(function (x, y) {
      var gx = C[x][3] === 2 ? 1 : 0, gy = C[y][3] === 2 ? 1 : 0;
      return gx - gy || SCORE[y] - SCORE[x] || C[y][1] - C[x][1];
    });
    if (SCORE.join() !== '15,15,12,8,8,4' || ORDER.slice(0, 2).join() !== '1,0') throw new Error('value-feasibility-risk: data');
    var PX = 430, PY = 330, PW = 340, PH = 280;   /* plot box: x feasibility 1..5, y value 1..5 */
    var px = function (f) { return PX + (f - 0.5) / 5 * PW; }, py = function (v) { return PY - (v - 0.5) / 5 * PH; };
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Kaze Insurance · six AI ideas</div>', { w: 380 });
    html += s.item('tb', 14, 30, '<div class="taibyindust-a-trow taibyindust-a-thead"><span></span><span>idea</span><b>V</b><b>F</b><b>risk</b><b>V×F</b></div>' +
      C.map(function (c, k) {
        return '<div class="taibyindust-a-trow" id="' + s.id('row' + k) + '"><span class="taibyindust-a-let">' + L[k] + '</span><span>' + c[0] + '</span>' +
          '<b class="taibyindust-a-c" id="' + s.id('v' + k) + '">' + c[1] + '</b><b class="taibyindust-a-c" id="' + s.id('f' + k) + '">' + c[2] + '</b>' +
          '<b class="taibyindust-a-c taibyindust-a-risk ' + RT[c[3]] + '" id="' + s.id('r' + k) + '">' + RL[c[3]] + '</b>' +
          '<b class="taibyindust-a-c" id="' + s.id('x' + k) + '">' + SCORE[k] + '</b></div>';
      }).join(''), { w: 392, cls: 'card taibyindust-card gray' });
    html += s.item('pl', PX, PY - PH, '<i class="taibyindust-a-mid taibyindust-a-mv"></i><i class="taibyindust-a-mid taibyindust-a-mh"></i>' +
      '<span class="taibyindust-a-ax taibyindust-a-axx">feasibility →</span><span class="taibyindust-a-ax taibyindust-a-axy">value →</span>', { w: PW, h: PH, cls: 'taibyindust-a-plot' });
    html += s.item('q', PX, PY - PH, '<span class="taibyindust-a-ql" style="right:6px;top:6px">quick wins</span><span class="taibyindust-a-ql" style="left:6px;top:6px">big bets</span>' +
      '<span class="taibyindust-a-ql" style="right:6px;bottom:6px">fill-ins</span><span class="taibyindust-a-ql" style="left:6px;bottom:6px">drop</span>', { w: PW, h: PH });
    C.forEach(function (c, k) {
      /* nudge bubbles that share a spot */
      var dx = (k === 4 ? 16 : k === 3 ? -16 : 0);
      html += s.item('b' + k, px(c[2]) - 17 + dx, py(c[1]) - 17, L[k], { w: 34, h: 34, cls: 'taibyindust-a-bub gray' });
    });
    html += s.item('rd', 14, 356, '<b>E redesigned:</b> AI suggests, underwriter decides', { w: 392, cls: 'taibyindust-a-pick taibyindust-a-amb' }) +
      s.item('pk', 14, 318, '<b>Start with:</b> ' + ORDER.slice(0, 2).map(function (k) { return L[k] + ' ' + C[k][0]; }).join(' · '), { w: 392, cls: 'taibyindust-a-pick' }) +
      s.item('m', 0, 402, '<span>Rank by value × feasibility; let risk decide how, not just if</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h tb';
      if (n >= 3) on += ' pl';
      if (n >= 4) on += ' q';
      if (n >= 3) on += ' b0 b1 b2 b3 b4 b5';
      if (n >= 6) on += ' pk';
      if (n >= 7) on += ' rd';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      C.forEach(function (c, k) {
        onoff(a, s.id('v' + k), 'taibyindust-on', n >= 1);
        onoff(a, s.id('f' + k), 'taibyindust-on', n >= 2);
        onoff(a, s.id('r' + k), 'taibyindust-on', n >= 5);
        onoff(a, s.id('x' + k), 'taibyindust-on', n >= 6);
        var risk = (k === 4 && n >= 7) ? 1 : c[3];
        if (k === 4) { a.text(s.id('r4'), RL[risk]); tone(a, s.id('r4'), RT[risk]); }
        tone(a, s.id('b' + k), n >= 5 ? RT[risk] : 'gray');
        onoff(a, s.id('b' + k), 'taibyindust-a-gate', n >= 5 && risk === 2);
        var top = n >= 6 && ORDER.slice(0, 2).indexOf(k) >= 0;
        onoff(a, s.id('b' + k), 'glow', top);
        onoff(a, s.id('row' + k), 'taibyindust-a-top', top);
      });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'value-feasibility-risk', title: 'Scoring: Value × Feasibility × Risk', pillar: 'Prioritise', file: 'value-feasibility-risk.md',
      tag: 'Score every idea on <b>value</b> and <b>feasibility</b>, then let <b>risk</b> decide how it may be built.',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# Scoring: Value × Feasibility × Risk', 'Too many ideas, too few people', 'Score each one the same way'),
          say: 'Kaze Insurance has six AI ideas and one small team. Arguing about favourites wastes months, so score <b>every idea the same way</b>.', run: go(0), wait: 3600 },
        { line: at('# Value (1–5)', '- How much revenue, cost or risk it moves'),
          say: '<b>Value</b>, 1 to 5: how much revenue, cost or risk it moves. Claim fraud scoring gets a 5; a policy-advice chatbot only a 2.', run: go(1), wait: 3600 },
        { line: at('# Feasibility (1–5)', '- Data ready? Tech proven? Process owner?'),
          say: '<b>Feasibility</b>, 1 to 5: is the data ready, is the technique proven, is there an owner who will change the process? Call summaries score 5.', run: go(2), wait: 3800 },
        { line: at('# The 2 × 2'),
          say: 'Plot each idea: feasibility across, value up. Now the six ideas can be compared at a glance.', run: go(3), wait: 3200 },
        { line: at('- High value, high feasibility: quick wins', '- High value, low feasibility: big bets', '- Low value: fill-ins or drop'),
          say: 'The four corners: <b>quick wins</b> (top right), <b>big bets</b> (top left), fill-ins, and ideas to drop. F sits in the drop corner.', run: go(4, 'q'), wait: 3800 },
        { line: at('# Risk is a gate, not a score', '- Harm to customers, legal or reputation'),
          say: 'Now colour by <b>risk</b>: harm to customers, legal exposure, reputation. Two ideas are red: automatic underwriting and the advice chatbot.', run: go(5), wait: 3800 },
        { line: at('# Pick', '- Rank by value × feasibility', '- Start with one or two quick wins'),
          say: 'Rank by <b>value × feasibility</b>, with red ideas held back. B and A both score ' + SCORE[1] + '; B wins on value. Start with <b>B and A</b>.', run: go(6, 'pk'), wait: 4000 },
        { line: at('- High risk: redesign or add human review'),
          say: 'Risk is a gate, not a verdict. Redesign E so the AI only <b>suggests</b> and an underwriter decides: its risk drops to medium and it can enter the roadmap later.', run: go(7, 'b4 rd'), wait: 4200 },
        { line: at('Score each one the same way'),
          say: 'Rank by value × feasibility, and let risk decide <b>how</b> you build an idea, not only <b>whether</b>.', run: go(8), wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Data Readiness ======================= */
  (function () {
    var s = scene('dr');
    var code = [
      '# Data Readiness',
      'A model is only as good as its data',
      'Check before you promise a date',
      '',
      '# Six checks (0–100%)',
      '- Exists: is the data recorded at all?',
      '- Accessible: can the team get it, often?',
      '- Labelled: are the right answers known?',
      '- Quality: complete, correct, consistent?',
      '- History: enough time and cases?',
      '- Right to use: purpose, consent, contracts',
      '',
      '# Weakest link',
      '- Readiness = the lowest check',
      '',
      '# Fix plan',
      '- Fix the weakest check first',
      '- Then re-check, before building'
    ];
    var at = finder(code, 'data-readiness');
    var CHK = ['Exists', 'Accessible', 'Labelled', 'Quality', 'History', 'Right to use'];
    var NOTE = ['5 years of claims', 'monthly export, 3 systems', '380 confirmed frauds', '7% fields missing', '5 years, 410k claims', 'fraud prevention in policy'];
    var V0 = [100, 60, 40, 70, 90, 80];
    var V1 = [100, 85, 75, 70, 90, 80];
    var NOTE1 = ['', 'daily feed', '+1,200 labelled', '', '', ''];
    var min = function (v) { return Math.min.apply(null, v); };
    var R0 = min(V0), R1 = min(V1), W0 = V0.indexOf(R0), W1 = V1.indexOf(R1);
    if (R0 !== 40 || W0 !== 2 || R1 !== 70 || W1 !== 3) throw new Error('data-readiness: data');
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Kaze Insurance · claim fraud scoring</div>', { w: 500 });
    html += s.item('ch', 14, 30, CHK.map(function (c, k) {
      return '<div class="taibyindust-a-chk" id="' + s.id('c' + k) + '"><span class="taibyindust-a-cn">' + c + '</span>' +
        '<div class="taibyindust-bar"><i id="' + s.id('bar' + k) + '"></i></div><b id="' + s.id('pv' + k) + '"></b>' +
        '<small id="' + s.id('nt' + k) + '"></small></div>';
    }).join(''), { w: 520, cls: 'card taibyindust-card gray' });
    html += s.item('rd', 552, 30, '<div class="hd">Readiness</div><div class="taibyindust-a-gauge"><i id="' + s.id('gf') + '"></i></div>' +
      '<b class="taibyindust-a-rv" id="' + s.id('rv') + '"></b><div class="taibyindust-s" id="' + s.id('rn') + '"></div>', { w: 234, cls: 'card taibyindust-card purple' });
    html += s.item('lk', 552, 210, '<div class="taibyindust-a-chain">' + range(6).map(function (k) { return '<i id="' + s.id('lk' + k) + '"></i>'; }).join('') + '</div>' +
      '<div class="taibyindust-s">a chain breaks at its weakest link</div>', { w: 234 });
    html += s.item('fx', 552, 278, '<div class="hd">Fix plan · 6 weeks</div><div class="taibyindust-t">• investigators label 1,200 past claims<br>• daily data feed instead of monthly</div>', { w: 234, cls: 'card taibyindust-card green' });
    html += s.item('m', 0, 402, '<span>Readiness is your weakest check: fix that before you build</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var shown = Math.min(n, 6);              /* checks revealed */
      var fixed = n >= 8;
      var V = fixed ? V1 : V0, R = fixed ? R1 : R0, W = fixed ? W1 : W0;
      var on = 'h ch';
      if (n >= 7) on += ' rd lk';
      if (n >= 8) on += ' fx';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      CHK.forEach(function (c, k) {
        var vis = k < shown;
        a.css(s.id('bar' + k), 'width', (vis ? V[k] : 0) + '%');
        a.text(s.id('pv' + k), vis ? V[k] + '%' : '');
        a.text(s.id('nt' + k), vis ? (fixed && NOTE1[k] ? NOTE1[k] : NOTE[k]) : '');
        var t = !vis ? '' : V[k] >= 80 ? 'green' : V[k] >= 60 ? 'amber' : 'red';
        tone(a, s.id('c' + k), t);
        onoff(a, s.id('c' + k), 'taibyindust-a-weak', n >= 7 && k === W);
        onoff(a, s.id('lk' + k), 'taibyindust-a-broken', n >= 7 && k === W);
      });
      a.css(s.id('gf'), 'width', (n >= 7 ? R : 0) + '%');
      a.text(s.id('rv'), n >= 7 ? R + '%' : '');
      a.text(s.id('rn'), n >= 7 ? 'limited by: ' + CHK[W] : '');
      tone(a, s.id('rd'), n >= 7 ? (R >= 70 ? 'green' : 'red') : 'purple');
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'data-readiness', title: 'Data Readiness', pillar: 'Data', file: 'data-readiness.md',
      tag: 'Run six data checks before you promise a date; your readiness is the <b>weakest</b> of them.',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# Data Readiness', 'A model is only as good as its data', 'Check before you promise a date'),
          say: 'Kaze picked claim fraud scoring. Before promising a launch date, the team checks the <b>data</b>: a model can only be as good as what it learns from.', run: go(0), wait: 3600 },
        { line: at('# Six checks (0–100%)', '- Exists: is the data recorded at all?'),
          say: '<b>Exists</b>: five years of claims are recorded. ' + V0[0] + '%.', run: go(1, 'c0'), wait: 3000 },
        { line: at('- Accessible: can the team get it, often?'),
          say: '<b>Accessible</b>: the data sits in three systems and arrives as a monthly export. Usable, but slow: ' + V0[1] + '%.', run: go(2, 'c1'), wait: 3400 },
        { line: at('- Labelled: are the right answers known?'),
          say: '<b>Labelled</b>: only ' + NOTE[2].split(' ')[0] + ' claims are confirmed as fraud. Without known answers the model cannot learn or be tested: ' + V0[2] + '%.', run: go(3, 'c2'), wait: 3800 },
        { line: at('- Quality: complete, correct, consistent?'),
          say: '<b>Quality</b>: 7% of key fields are missing, and dates use two formats: ' + V0[3] + '%.', run: go(4, 'c3'), wait: 3200 },
        { line: at('- History: enough time and cases?'),
          say: '<b>History</b>: five years and 410,000 claims cover seasons and trends: ' + V0[4] + '%.', run: go(5, 'c4'), wait: 3200 },
        { line: at('- Right to use: purpose, consent, contracts'),
          say: '<b>Right to use</b>: the privacy policy names fraud prevention as a purpose. Japan’s APPI limits using personal data beyond its stated purpose: ' + V0[5] + '%.', run: go(6, 'c5'), wait: 4000 },
        { line: at('# Weakest link', '- Readiness = the lowest check'),
          say: 'Readiness is not the average: it is the <b>weakest link</b>. With only ' + NOTE[2].split(' ')[0] + ' labels, readiness is <b>' + R0 + '%</b>.', run: go(7, 'rd'), wait: 3800 },
        { line: at('# Fix plan', '- Fix the weakest check first', '- Then re-check, before building'),
          say: 'Fix plan: investigators label 1,200 past claims and IT sets up a daily feed. Readiness rises to <b>' + R1 + '%</b>; now quality is the weakest link.', run: go(8, 'fx'), wait: 4000 },
        { line: at('Check before you promise a date'),
          say: 'Run the six checks before you promise a date, and fix the <b>weakest</b> one first.', run: go(9), wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Build, Buy or Use a Platform ======================= */
  (function () {
    var s = scene('bb');
    var code = [
      '# Build, Buy or Use a Platform',
      'Three ways to get the same use case',
      '',
      '# Buy a product (SaaS)',
      '- Fast to start, little control',
      '# Platform: a foundation model + your data',
      '- Call a model API, add your documents',
      '- Your team builds the app around it',
      '# Build your own model',
      '- Full control, needs data scientists and MLOps',
      '',
      '# Compare over 3 years',
      '- Set-up plus running cost (TCO)',
      '- Months until first value',
      '',
      '# Rule of thumb',
      '- Common need: buy',
      '- Edge from your own data: platform or build',
      '',
      '# Hidden costs',
      '- Integration, change, lock-in and exit'
    ];
    var at = finder(code, 'build-vs-buy');
    /* ¥M: set-up, then running cost a year; months to first value */
    var OPT = [['Buy (SaaS)', 5, 24, 2, 'blue'], ['Platform', 30, 15, 4, 'purple'], ['Build', 80, 25, 12, 'amber']];
    var TCO = OPT.map(function (o) { return o[1] + 3 * o[2]; });
    var CUM = OPT.map(function (o) { return [1, 2, 3].map(function (y) { return o[1] + y * o[2]; }); });
    var MAXT = 160;
    if (TCO.join() !== '77,75,155') throw new Error('build-vs-buy: data');
    var CRIT = [['Differentiation', [1, 2, 3]], ['Control', [1, 2, 3]], ['Speed', [3, 2, 1]], ['Skills needed', [1, 2, 3]]];
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Kaze Insurance · three ways to get an AI use case</div>', { w: 772 });
    OPT.forEach(function (o, k) {
      html += s.item('o' + k, 14 + k * 132, 30, '<div class="hd">' + o[0] + '</div>' +
        '<div class="taibyindust-s">set-up ¥' + o[1] + 'M</div><div class="taibyindust-s">¥' + o[2] + 'M a year</div>',
        { w: 124, cls: 'card taibyindust-card ' + o[4] });
    });
    /* cumulative cost chart */
    html += s.item('tc', 14, 132, '<div class="hd">Cost over 3 years (¥M)</div><div class="taibyindust-a-tco">' + OPT.map(function (o, k) {
      return '<div class="taibyindust-a-tcol">' + CUM[k].map(function (v, y) {
        return '<i class="' + o[4] + '" id="' + s.id('t' + k + y) + '" style="--y:' + y + '"></i>';
      }).join('') + '<b id="' + s.id('tv' + k) + '">' + TCO[k] + '</b><span>' + o[0] + '</span></div>';
    }).join('') + '</div>', { w: 388, h: 190, cls: 'card taibyindust-card gray' });
    html += s.item('tm', 14, 330, OPT.map(function (o, k) {
      return '<span class="chip ' + o[4] + '">' + o[0] + ': ' + o[3] + ' months</span>';
    }).join(' '), { w: 388, cls: 'taibyindust-a-chips' });
    html += s.item('cr', 418, 30, '<div class="hd">How they compare</div><div class="taibyindust-a-grid"><span></span>' +
      OPT.map(function (o) { return '<b class="' + o[4] + '">' + o[0] + '</b>'; }).join('') +
      CRIT.map(function (c) {
        return '<span>' + c[0] + '</span>' + c[1].map(function (v) { return '<i>' + '●●●'.slice(0, v) + '<u>' + '●●●'.slice(v) + '</u></i>'; }).join('');
      }).join('') + '</div>', { w: 368, cls: 'card taibyindust-card gray' });
    html += s.item('ru', 418, 210, '<div class="hd">Kaze’s choice</div>' +
      '<div class="taibyindust-a-dec"><span>Call summaries</span><b class="chip blue">buy</b><small>every insurer needs it</small></div>' +
      '<div class="taibyindust-a-dec"><span>Claim fraud scoring</span><b class="chip amber">build</b><small>edge from own claims data</small></div>', { w: 368, cls: 'card taibyindust-card green' });
    html += s.item('hc', 418, 330, '<span class="chip red">+ integration</span> <span class="chip red">+ change</span> <span class="chip red">+ exit cost</span>', { w: 368, cls: 'taibyindust-a-chips' });
    html += s.item('m', 0, 402, '<span>Buy what everyone needs; build where your own data is the edge</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h';
      for (var k = 0; k < 3; k++) if (n >= k + 1) on += ' o' + k;
      if (n >= 4) on += ' tc';
      if (n >= 5) on += ' tm';
      if (n >= 6) on += ' cr';
      if (n >= 7) on += ' ru';
      if (n >= 8) on += ' hc';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      OPT.forEach(function (o, k) {
        CUM[k].forEach(function (v, y) {
          var prev = y ? CUM[k][y - 1] : 0;
          a.css(s.id('t' + k + y), 'height', (n >= 4 ? Math.round((v - prev) / MAXT * 120) : 0) + 'px');
        });
        onoff(a, s.id('tv' + k), 'taibyindust-on', n >= 4);
      });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'build-vs-buy', title: 'Build, Buy or Use a Platform', pillar: 'Sourcing', file: 'build-vs-buy.md',
      tag: 'Compare <b>buy</b>, <b>platform</b> and <b>build</b> on 3-year cost, speed and control, then match the choice to where your edge is.',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# Build, Buy or Use a Platform', 'Three ways to get the same use case'),
          say: 'Once a use case is chosen, the next question is <b>how to get it</b>. There are three common routes.', run: go(0), wait: 3000 },
        { line: at('# Buy a product (SaaS)', '- Fast to start, little control'),
          say: '<b>Buy</b> a ready product: ¥' + OPT[0][1] + 'M to set up and ¥' + OPT[0][2] + 'M a year. Fast to start, but you get the same tool as every competitor.', run: go(1, 'o0'), wait: 3600 },
        { line: at('# Platform: a foundation model + your data', '- Call a model API, add your documents', '- Your team builds the app around it'),
          say: '<b>Platform</b>: call a foundation model through an API, feed it your own documents, and build the app around it. ¥' + OPT[1][1] + 'M set-up, ¥' + OPT[1][2] + 'M a year.', run: go(2, 'o1'), wait: 3800 },
        { line: at('# Build your own model', '- Full control, needs data scientists and MLOps'),
          say: '<b>Build</b> your own model: full control, but you need data scientists and MLOps to train, deploy and watch it. ¥' + OPT[2][1] + 'M set-up.', run: go(3, 'o2'), wait: 3600 },
        { line: at('# Compare over 3 years', '- Set-up plus running cost (TCO)'),
          say: 'Compare the <b>total cost of ownership</b> over three years, not the first invoice: buy ¥' + TCO[0] + 'M, platform ¥' + TCO[1] + 'M, build ¥' + TCO[2] + 'M.', run: go(4, 'tc'), wait: 3800 },
        { line: at('- Months until first value'),
          say: 'Time matters as much as money: first value in ' + OPT[0][3] + ', ' + OPT[1][3] + ' and ' + OPT[2][3] + ' months.', run: go(5, 'tm'), wait: 3200 },
        { line: at('# Build your own model', '# Buy a product (SaaS)'),
          say: 'The trade-off: more <b>control and differentiation</b> costs more speed and skills.', run: go(6, 'cr'), wait: 3400 },
        { line: at('# Rule of thumb', '- Common need: buy', '- Edge from your own data: platform or build'),
          say: 'Rule of thumb: <b>buy</b> what every firm needs (call summaries); <b>build</b> where your own data is the edge (fraud scoring on Kaze’s own claims).', run: go(7, 'ru'), wait: 4000 },
        { line: at('# Hidden costs', '- Integration, change, lock-in and exit'),
          say: 'Add the <b>hidden costs</b> to every option: connecting to core systems, training staff, and the cost of leaving a vendor later.', run: go(8, 'hc'), wait: 3600 },
        { line: at('Three ways to get the same use case'),
          say: 'Buy what everyone needs; build where <b>your own data</b> is the edge.', run: go(9), wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Measuring ROI ======================= */
  (function () {
    var s = scene('roi');
    var code = [
      '# Measuring ROI',
      'Prove the AI caused the gain',
      '',
      '# Before / after is not enough',
      '- Seasons and promotions move numbers too',
      '',
      '# Use a control group',
      '- Pilot stores vs similar stores without AI',
      '- Net effect = pilot change − control change',
      '',
      '# Count every cost',
      '- Build once, plus run, people and licences',
      '',
      '# Report',
      '- ROI = (value − cost) ÷ cost',
      '- Payback: months until value covers cost',
      '',
      '# Watch the leading signs',
      '- Adoption: do people follow the AI?',
      '- Model error, then the business KPI'
    ];
    var at = finder(code, 'measuring-roi');
    /* Sakura Mart forecasting pilot: fresh-food waste % before / after, 20 pilot vs 20 control stores */
    var PIL = [6.0, 4.6], CTL = [6.0, 5.7], FRESH_M = 2000;
    var dP = PIL[0] - PIL[1], dC = CTL[0] - CTL[1], NET = dP - dC;
    var VALUE = FRESH_M * NET / 100;                          /* ¥M a year at full roll-out */
    var BUILD = 12, RUN = 5, YEARS = 3;
    var COST = BUILD + RUN * YEARS, GAIN = VALUE * YEARS;
    var ROI = Math.round((GAIN - COST) / COST * 100);
    var PAYBACK = BUILD / ((VALUE - RUN) / 12);
    var ADOPT = 85;
    if (Math.round(NET * 10) !== 11 || Math.round(VALUE) !== 22 || COST !== 27 || ROI !== 144 || Math.round(PAYBACK * 10) !== 85) throw new Error('measuring-roi: data');
    var f1 = function (x) { return x.toFixed(1); };
    var H = 150, MAXW = 7;
    var bar = function (k, v, t) { return '<i class="' + t + '" id="' + s.id(k) + '" style="--v:' + Math.round(v / MAXW * H) + 'px"><b>' + f1(v) + '%</b></i>'; };
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Sakura Mart · forecasting pilot · fresh-food waste</div>', { w: 772 });
    html += s.item('ch', 14, 30, '<div class="taibyindust-a-bars2">' +
      '<div class="taibyindust-a-grp"><div class="taibyindust-a-pair">' + bar('p0', PIL[0], 'gray') + bar('p1', PIL[1], 'green') + '</div><span>20 pilot stores</span></div>' +
      '<div class="taibyindust-a-grp" id="' + s.id('cg') + '"><div class="taibyindust-a-pair">' + bar('c0', CTL[0], 'gray') + bar('c1', CTL[1], 'blue') + '</div><span>20 control stores</span></div>' +
      '</div><div class="taibyindust-a-leg"><span class="chip gray">before</span><span class="chip">after</span></div>', { w: 330, h: 246, cls: 'card taibyindust-card gray' });
    html += s.item('nv', 358, 30, '<div class="taibyindust-a-eq"><span id="' + s.id('e0') + '">pilot −' + f1(dP) + ' pts</span>' +
      '<span id="' + s.id('e1') + '">− control −' + f1(dC) + ' pts</span><b id="' + s.id('e2') + '">= net −' + f1(NET) + ' pts</b></div>', { w: 200, cls: 'card taibyindust-card purple' });
    html += s.item('vl', 572, 30, '<div class="hd">Value a year</div><b class="taibyindust-big">¥' + Math.round(VALUE) + 'M</b><div class="taibyindust-s">' + f1(NET) + ' pts × ¥' + num(FRESH_M) + 'M fresh sales</div>', { w: 214, cls: 'card taibyindust-card green' });
    html += s.item('co', 572, 140, '<div class="hd">Cost over ' + YEARS + ' years</div><b class="taibyindust-big">¥' + COST + 'M</b><div class="taibyindust-s">build ¥' + BUILD + 'M + run ¥' + RUN + 'M × ' + YEARS + '</div>', { w: 214, cls: 'card taibyindust-card red' });
    html += s.item('ro', 358, 140, '<div class="hd">ROI, ' + YEARS + ' years</div><b class="taibyindust-big">' + ROI + '%</b><div class="taibyindust-s">(¥' + Math.round(GAIN) + 'M − ¥' + COST + 'M) ÷ ¥' + COST + 'M</div>', { w: 200, cls: 'card taibyindust-card purple' });
    html += s.item('pb', 358, 250, '<div class="taibyindust-a-time">' + range(13).map(function (m) {
      return '<i class="' + (m < PAYBACK ? 'taibyindust-a-neg' : 'taibyindust-a-pos') + '" style="--k:' + m + '"></i>';
    }).join('') + '</div><div class="taibyindust-s">payback after about <b>' + f1(PAYBACK) + ' months</b></div>', { w: 428 });
    html += s.item('ld', 14, 290, '<span class="chip amber">adoption ' + ADOPT + '%</span> <span class="chip blue">forecast error ↓</span> <span class="chip green">waste ↓</span>', { w: 330, cls: 'taibyindust-a-chips' });
    html += s.item('m', 0, 402, '<span>Measure against a control group and count every cost</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h ch';
      if (n >= 2) on += ' nv';
      if (n >= 3) on += ' vl';
      if (n >= 4) on += ' co';
      if (n >= 5) on += ' ro';
      if (n >= 6) on += ' pb';
      if (n >= 7) on += ' ld';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      ['p0', 'p1', 'c0', 'c1'].forEach(function (k) {
        var vis = k.charAt(0) === 'p' || n >= 1;
        onoff(a, s.id(k), 'taibyindust-on', vis);
      });
      onoff(a, s.id('cg'), 'taibyindust-a-dim', n < 1);
      onoff(a, s.id('e0'), 'taibyindust-on', n >= 2);
      onoff(a, s.id('e1'), 'taibyindust-on', n >= 2);
      onoff(a, s.id('e2'), 'taibyindust-on', n >= 2);
      onoff(a, s.id('pb'), 'taibyindust-a-go', n >= 6);
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'measuring-roi', title: 'Measuring ROI', pillar: 'ROI', file: 'measuring-roi.md',
      tag: 'Prove the gain with a <b>control group</b>, count <b>every cost</b>, then report ROI and payback.',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# Measuring ROI', 'Prove the AI caused the gain', '# Before / after is not enough'),
          say: 'Sakura Mart piloted forecasting in 20 stores. Waste fell from ' + f1(PIL[0]) + '% to ' + f1(PIL[1]) + '%: <b>−' + f1(dP) + ' points</b>. Did the AI do all of that?', run: go(0), wait: 3800 },
        { line: at('- Seasons and promotions move numbers too', '# Use a control group', '- Pilot stores vs similar stores without AI'),
          say: 'Twenty similar stores <b>without</b> the AI also improved, by ' + f1(dC) + ' points: cooler weather meant less spoilage. Before / after alone would have overstated the gain.', run: go(1, 'cg'), wait: 4000 },
        { line: at('- Net effect = pilot change − control change'),
          say: 'The <b>net effect</b> is the pilot change minus the control change: ' + f1(dP) + ' − ' + f1(dC) + ' = <b>' + f1(NET) + ' points</b>.', run: go(2, 'nv'), wait: 3600 },
        { line: at('- Net effect = pilot change − control change'),
          say: 'Rolled out to all ¥' + num(FRESH_M) + 'M of fresh sales, that is <b>¥' + Math.round(VALUE) + 'M a year</b>: less than the ¥30M the business case hoped for, but real.', run: go(3, 'vl'), wait: 3800 },
        { line: at('# Count every cost', '- Build once, plus run, people and licences'),
          say: 'Count <b>every cost</b>: ¥' + BUILD + 'M to build, then ¥' + RUN + 'M a year for cloud, licences and the people who look after it: ¥' + COST + 'M over ' + YEARS + ' years.', run: go(4, 'co'), wait: 3800 },
        { line: at('# Report', '- ROI = (value − cost) ÷ cost'),
          say: '<b>ROI</b> over ' + YEARS + ' years = (¥' + Math.round(GAIN) + 'M − ¥' + COST + 'M) ÷ ¥' + COST + 'M = <b>' + ROI + '%</b>.', run: go(5, 'ro'), wait: 3600 },
        { line: at('- Payback: months until value covers cost'),
          say: 'Leaders also ask “when do we get our money back?” Net value of ¥' + Math.round(VALUE - RUN) + 'M a year pays back the build in about <b>' + f1(PAYBACK) + ' months</b>.', run: go(6, 'pb'), wait: 3800 },
        { line: at('# Watch the leading signs', '- Adoption: do people follow the AI?', '- Model error, then the business KPI'),
          say: 'Waste figures arrive slowly, so watch <b>leading signs</b> each week: adoption (' + ADOPT + '% of orders follow the forecast) and forecast error.', run: go(7, 'ld'), wait: 3800 },
        { line: at('Prove the AI caused the gain'),
          say: 'Measure against a <b>control group</b>, count <b>every cost</b>, and report ROI and payback in the business’s own numbers.', run: go(8), wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'value-feasibility-risk': {
      facts: [
        ['Value', 'size of the effect on revenue, cost or risk, ideally in money a year'],
        ['Feasibility', 'data readiness, proven technique, systems access and a business owner who will change the process'],
        ['Quick win', 'high value and high feasibility: a good first pilot'],
        ['Big bet', 'high value but hard: plan it, fix its data, do it later'],
        ['Risk gate', 'high-risk ideas need a redesign, human review or legal sign-off before they are ranked'],
        ['Human in the loop', 'a redesign that keeps a person deciding, which usually lowers risk']
      ],
      pitfalls: [
        'Scoring by gut feel in a meeting, so the loudest person’s idea wins.',
        'Adding risk into one score, so a dangerous idea with huge value still ranks first.',
        'Ignoring feasibility and promising a big bet as the first pilot.',
        'Never re-scoring as data and tools improve.'
      ],
      uses: [
        'Building an AI roadmap for a business unit.',
        'Deciding which two ideas get budget in the next quarter.',
        'Explaining to a steering committee why a popular idea waits.'
      ],
      interview: [
        { q: 'Why treat risk as a gate rather than a third score?',
          a: 'Because a very valuable idea can still cause unacceptable harm. Multiplying risk in can hide it. A gate forces a redesign (for example human review) before the idea competes.' },
        { q: 'Two ideas score the same. How do you choose?',
          a: 'Prefer the one with clearer data, a committed owner, a shorter path to production and a result that is easy to measure, so the first pilot builds trust.' }
      ]
    },
    'data-readiness': {
      facts: [
        ['Labels', 'the known right answers (fraud or not, defect or not) used to train and test a model'],
        ['Data quality', 'completeness, correctness, consistency and timeliness'],
        ['Data access', 'how the team gets the data: export, feed or API, and how often'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information; personal data is used for specified purposes, and use beyond them generally needs consent'],
        ['Weakest link', 'readiness is limited by the lowest check, not the average']
      ],
      pitfalls: [
        'Starting to build because “we have lots of data”, without checking labels.',
        'Training on a one-off export, then finding no regular feed exists for production.',
        'Using personal data for a new purpose without checking the privacy policy and consent.',
        'Averaging the checks, which hides a fatal gap.'
      ],
      uses: [
        'A two-week data assessment before a pilot is approved.',
        'Planning a labelling project with business experts.',
        'Agreeing data-sharing terms with a partner or vendor.'
      ],
      interview: [
        { q: 'What do you do when there are too few labels?',
          a: 'Have experts label past cases, start with rules or anomaly detection that need fewer labels, and capture new labels from daily work so the set grows.' },
        { q: 'Why check “right to use” early?',
          a: 'If the purpose or consent does not cover the use case, the project can be stopped late by legal or by customers, after money is spent.' }
      ]
    },
    'build-vs-buy': {
      facts: [
        ['SaaS', 'software as a service: a vendor runs the product and you pay a subscription'],
        ['Foundation model', 'a large pre-trained model (for language or images) used through an API and adapted to many tasks'],
        ['RAG', 'retrieval-augmented generation: the app finds relevant documents and gives them to the model with the question'],
        ['MLOps', 'practices and tools to deploy, monitor and retrain models in production'],
        ['TCO', 'total cost of ownership: set-up plus running costs over a period, usually 3–5 years'],
        ['Lock-in', 'the cost and difficulty of moving away from a vendor']
      ],
      pitfalls: [
        'Comparing only first-year cost, not three-year TCO.',
        'Building a custom model for a common need a product already solves well.',
        'Buying a black box for the one use case that is your competitive edge.',
        'Forgetting integration and training, which can cost more than the licence.'
      ],
      uses: [
        'A sourcing decision paper for a steering committee.',
        'Vendor shortlists with must-have criteria (security, data location, exit).',
        'Planning a platform team that serves several use cases.'
      ],
      interview: [
        { q: 'When would you build rather than buy?',
          a: 'When the use case is a source of advantage that depends on your own data, when no product fits, or when you need control over the model, data location or cost at scale, and you have the skills to run it.' },
        { q: 'What hidden costs do you include in a TCO?',
          a: 'Integration with core systems, data preparation, security review, change management and training, monitoring and support, and the cost of exit or migration.' }
      ]
    },
    'measuring-roi': {
      facts: [
        ['Baseline', 'the KPI value before the change, measured the same way'],
        ['Control group', 'similar units that do not get the change, so outside effects cancel out'],
        ['Net effect', 'pilot change minus control change'],
        ['ROI', '(value − cost) ÷ cost over a stated period'],
        ['Payback period', 'months until cumulative net value covers the initial cost'],
        ['Leading indicator', 'an early signal (adoption, model error) that predicts the business result']
      ],
      pitfalls: [
        'Reporting before / after only, and claiming the season’s effect as the AI’s.',
        'Choosing pilot stores that were already the best performers.',
        'Leaving out running costs and the people who keep the model healthy.',
        'Measuring model accuracy and never the business KPI.'
      ],
      uses: [
        'Go / no-go decisions at the end of a pilot.',
        'A quarterly value report for an AI portfolio.',
        'Re-forecasting a business case with measured, not promised, numbers.'
      ],
      interview: [
        { q: 'A pilot shows a 1.4-point drop in waste. What do you ask?',
          a: 'What happened in comparable stores without the AI over the same period? Only the difference is the AI’s effect. Then: what did it cost, and do people follow the forecast?' },
        { q: 'How do you choose a control group?',
          a: 'Pick units similar in size, region and history, ideally at random, and measure them over the same period with the same KPI definition.' }
      ]
    }
  });
})();

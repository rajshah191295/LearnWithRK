/* Accounting & Finance for Non-finance People track: Foundations lessons (level 'core'):
 * the three statements, reading a P&L, the balance sheet, and profit vs cash.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes(): ['key', 'text'] pairs, so translations never break the lookup).
 * Every step paints its full end state (st.paint shows exactly the listed items), so a deep link lands on the
 * same picture as playback. Every number on stage comes from the data arrays, with checks that throw.
 * Every class and id starts with taccounting- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  /* notes panel from ['key', 'line'] pairs; at('k1', 'k2') -> line indexes (throws on a missing key) */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* one lesson's stage: items start hidden; paint(a, 'k1 k2') shows exactly those keys */
  var stage = function (pre) {
    var keys = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
      paint: function (a, shown) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); }
    };
    return st;
  };
  var yen = function (v) {
    var s = String(Math.round(Math.abs(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '−' : '') + '¥' + s;
  };
  var sgn = function (v) { return v === 0 ? '¥0' : (v > 0 ? '+' : '') + yen(v); };
  var m1 = function (v) { return (v < 0 ? '−' : '') + '¥' + Math.abs(v).toFixed(1) + 'M'; };
  var near = function (x, y) { return Math.abs(x - y) < 1e-6; };
  var keysUpTo = function (n, pre) { var o = []; for (var i = 0; i < n; i++) pre.forEach(function (p) { o.push(p + i); }); return o.join(' '); };

  /* waterfall chart: bars [{ label, from, to, kind: 'total' | 'step', tone }] in ¥M */
  var waterfall = function (st, bars, o) {
    return bars.map(function (b, i) {
      var lo = Math.min(b.from, b.to), hi = Math.max(b.from, b.to);
      var x = o.x0 + i * o.dx, top = o.base - hi * o.k, h = Math.max(3, (hi - lo) * o.k);
      var v = b.kind === 'total' ? m1(b.to) : (b.to > b.from ? '+' : '−') + Math.abs(b.to - b.from).toFixed(1);
      return st.I('b' + i, x + (o.dx - o.bw) / 2, top, '', { w: o.bw, h: h, cls: 'taccounting-bar ' + b.tone }) +
        st.I('v' + i, x, top - 19, v, { w: o.dx, cls: 'taccounting-val' }) +
        st.I('l' + i, x, o.base + 6, b.label, { w: o.dx, cls: 'taccounting-lbl' });
    }).join('');
  };

  var S = [];

  /* ======================= 1. The Three Statements ======================= */
  (function () {
    var st = stage('taccounting-c1-');
    var N = notes('three-statements', [
      ['t', '# The Three Statements'],
      ['t2', 'One business, three questions'],
      ['', ''],
      ['pl', '# P&L (income statement)'],
      ['pl1', '- Covers a period: a month, a quarter, a year'],
      ['pl2', '- Revenue − costs = profit'],
      ['', ''],
      ['bs', '# Balance sheet'],
      ['bs1', '- A snapshot on one date'],
      ['bs2', '- Assets = liabilities + equity'],
      ['', ''],
      ['cf', '# Cash flow statement'],
      ['cf1', '- Real cash in and out over the period'],
      ['cf2', '- Operating · investing · financing'],
      ['', ''],
      ['ev', '# This month at Hoshi Coffee'],
      ['ev1', '- Sell beans for ¥300,000 on credit (cost ¥120,000)'],
      ['ev2', '- The café pays a week later'],
      ['ev3', '- Buy a grinder for ¥200,000 cash'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Profit ≠ cash: read all three together']
    ]);
    /* events in yen: P&L (rev, cost), balance sheet changes, cash flow groups */
    var E = [
      { rev: 300000, cost: 120000, cash: 0, recv: 300000, inv: -120000, equip: 0, op: 0, invest: 0, fin: 0 },
      { rev: 0, cost: 0, cash: 300000, recv: -300000, inv: 0, equip: 0, op: 300000, invest: 0, fin: 0 },
      { rev: 0, cost: 0, cash: -200000, recv: 0, inv: 0, equip: 200000, op: 0, invest: -200000, fin: 0 }
    ];
    var sum = function (n) {
      var s = { rev: 0, cost: 0, cash: 0, recv: 0, inv: 0, equip: 0, op: 0, invest: 0, fin: 0 };
      for (var i = 0; i < n; i++) for (var k in s) s[k] += E[i][k];
      s.profit = s.rev - s.cost; s.eq = s.profit; s.net = s.op + s.invest + s.fin;
      return s;
    };
    E.forEach(function (e) {
      if (e.cash + e.recv + e.inv + e.equip !== e.rev - e.cost || e.cash !== e.op + e.invest + e.fin) throw new Error('three-statements: event does not balance');
    });
    var END = sum(3);
    if (END.profit !== 180000 || END.net !== 100000 || END.cash !== 100000 || sum(1).cash !== 0) throw new Error('three-statements: data drifted');

    var F = [['rev', 'pl'], ['cost', 'pl'], ['profit', 'pl'], ['cash', 'bs'], ['recv', 'bs'], ['inv', 'bs'], ['equip', 'bs'], ['eq', 'bs'], ['op', 'cf'], ['invest', 'cf'], ['fin', 'cf'], ['net', 'cf']];
    var fld = function (k, label) { return '<div class="field"><i>' + label + '</i><b id="taccounting-c1-f-' + k + '">¥0</b></div>'; };
    var setAll = function (a, n) {
      var s = sum(n);
      F.forEach(function (f) {
        var v = f[0] === 'cost' ? -s.cost : s[f[0]];
        var id = 'taccounting-c1-f-' + f[0];
        a.text(id, sgn(v)); a.rm(id, 'taccounting-pos taccounting-neg');
        if (v > 0) a.add(id, 'taccounting-pos'); else if (v < 0) a.add(id, 'taccounting-neg');
      });
    };
    var CARDS = 'pl bs cf';
    S.push({
      level: 'core', id: 'three-statements', title: 'The Three Statements', pillar: 'Big picture', file: 'three-statements.md',
      tag: 'The <b>P&amp;L</b>, the <b>balance sheet</b> and the <b>cash flow statement</b>: three views of one business.',
      code: N.code,
      html:
        st.I('ev', 200, 14, '<div class="hd">This month</div><div class="taccounting-note" id="taccounting-c1-evt">Hoshi Coffee opens its books.</div>', { w: 400, cls: 'card amber' }) +
        st.I('pl', 18, 96, '<div class="hd">P&amp;L</div><div class="taccounting-q">Did we make money?</div>' +
          fld('rev', 'Revenue') + fld('cost', 'Cost of sales') + fld('profit', 'Profit'), { w: 236, cls: 'card blue taccounting-c1-card' }) +
        st.I('bs', 282, 96, '<div class="hd">Balance sheet (change)</div><div class="taccounting-q">What do we own and owe?</div>' +
          fld('cash', 'Cash') + fld('recv', 'Receivables') + fld('inv', 'Inventory') + fld('equip', 'Equipment') + fld('eq', 'Equity'), { w: 236, cls: 'card purple taccounting-c1-card' }) +
        st.I('cf', 546, 96, '<div class="hd">Cash flow</div><div class="taccounting-q">Where did the cash go?</div>' +
          fld('op', 'Operating') + fld('invest', 'Investing') + fld('fin', 'Financing') + fld('net', 'Net cash'), { w: 236, cls: 'card green taccounting-c1-card' }) +
        st.I('gap', 546, 330, '<span class="taccounting-tag red">Profit ¥180,000 · Cash ¥0</span>', { w: 236, cls: 'taccounting-chips' }) +
        st.moral('Three views of one business: profit, position and cash'),
      steps: [
        { line: N.at('t', 't2'), say: 'Hoshi Coffee, a small roaster, keeps <b>three statements</b>. Each answers a different question about the same business.', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0);
          a.text('taccounting-c1-evt', 'Hoshi Coffee opens its books.');
        }, wait: 3200 },
        { line: N.at('pl', 'pl1', 'pl2'), say: 'The <b>P&amp;L</b> (income statement) covers a <b>period</b>: what we earned, what it cost, and the profit left.', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0); a.flash(st.id('pl'));
          a.text('taccounting-c1-evt', 'Hoshi Coffee opens its books.');
        }, wait: 3200 },
        { line: N.at('bs', 'bs1', 'bs2'), say: 'The <b>balance sheet</b> is a <b>snapshot</b> on one date: what we own, and how it was paid for. Here we watch how it changes.', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0); a.flash(st.id('bs'));
          a.text('taccounting-c1-evt', 'Hoshi Coffee opens its books.');
        }, wait: 3400 },
        { line: N.at('cf', 'cf1', 'cf2'), say: 'The <b>cash flow statement</b> tracks real cash in and out, in three groups: operating, investing and financing.', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 0); a.flash(st.id('cf'));
          a.text('taccounting-c1-evt', 'Hoshi Coffee opens its books.');
        }, wait: 3400 },
        { line: N.at('ev', 'ev1'), say: 'Hoshi sells beans for <b>¥300,000</b> on credit. The P&amp;L shows the sale at once: <b>¥180,000 profit</b> after the beans’ cost.', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 1); a.flash(st.id('pl'));
          a.text('taccounting-c1-evt', '① Sold beans for ¥300,000 on credit (cost ¥120,000)');
        }, wait: 3800 },
        { line: N.at('ev1', 'k1'), say: 'But no cash has arrived. The balance sheet holds a <b>receivable</b> of ¥300,000, and cash flow is <b>¥0</b>. Profit is not cash.', run: function (a) {
          st.paint(a, 'ev gap ' + CARDS); setAll(a, 1); a.flash(st.id('gap'));
          a.text('taccounting-c1-evt', '① Sold beans for ¥300,000 on credit (cost ¥120,000)');
        }, wait: 3800 },
        { line: N.at('ev2'), say: 'A week later the café pays. Cash rises by <b>¥300,000</b> and the receivable is gone. The P&amp;L does not change: the sale was already counted.', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 2); a.flash(st.id('cf'));
          a.text('taccounting-c1-evt', '② The café paid ¥300,000');
        }, wait: 3800 },
        { line: N.at('ev3'), say: 'Hoshi buys a <b>¥200,000 grinder</b>. Cash goes out (investing) and the balance sheet gains equipment. The P&amp;L does not change today.', run: function (a) {
          st.paint(a, 'ev ' + CARDS); setAll(a, 3); a.flash(st.id('bs'));
          a.text('taccounting-c1-evt', '③ Bought a grinder for ¥200,000 cash');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: 'Month end: profit <b>¥180,000</b>, net cash <b>+¥100,000</b>. Neither number alone tells the story, so read all three.', run: function (a) {
          st.paint(a, 'ev moral ' + CARDS); setAll(a, 3);
          a.text('taccounting-c1-evt', 'Month end: profit ¥180,000 · net cash +¥100,000');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Reading a P&L ======================= */
  (function () {
    var st = stage('taccounting-c2-');
    var REV = 120.0, COGS = 48.0, SGA = 54.0, INT = 1.0, TAX = 5.1;
    var GP = REV - COGS, OP = GP - SGA, ORD = OP - INT, NET = ORD - TAX;
    var pc = function (v) { return (v / REV * 100).toFixed(1) + '%'; };
    if (!near(GP, 72) || !near(OP, 18) || !near(ORD, 17) || !near(NET, 11.9) || pc(GP) !== '60.0%' || pc(OP) !== '15.0%' || pc(NET) !== '9.9%' || !near(TAX, ORD * 0.3)) throw new Error('pnl: data drifted');
    var N = notes('pnl', [
      ['t', '# Reading a P&L'],
      ['t2', 'Hoshi Coffee, one year, in ¥ millions'],
      ['', ''],
      ['r', 'Revenue (sales)            120.0'],
      ['c', '− Cost of sales             48.0'],
      ['g', '= Gross profit              72.0  (60.0%)'],
      ['s', '− SG&A: salaries, rent, ads 54.0'],
      ['o', '= Operating profit          18.0  (15.0%)'],
      ['i', '− Interest (net)             1.0'],
      ['d', '= Ordinary profit           17.0'],
      ['x', '− Income taxes               5.1'],
      ['n', '= Net profit                11.9   (9.9%)'],
      ['', ''],
      ['h', '# How to read it'],
      ['h1', '- Top-down: each line removes one kind of cost'],
      ['h2', '- Margin = profit ÷ revenue'],
      ['h3', '- Ordinary profit: a layer in Japanese GAAP'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Compare margins over time, not just yen']
    ]);
    var BARS = [
      { label: 'Revenue', from: 0, to: REV, kind: 'total', tone: 'blue' },
      { label: 'Cost of sales', from: REV, to: GP, kind: 'step', tone: 'red' },
      { label: 'Gross profit', from: 0, to: GP, kind: 'total', tone: 'green' },
      { label: 'SG&amp;A', from: GP, to: OP, kind: 'step', tone: 'red' },
      { label: 'Operating profit', from: 0, to: OP, kind: 'total', tone: 'green' },
      { label: 'Interest', from: OP, to: ORD, kind: 'step', tone: 'red' },
      { label: 'Ordinary profit', from: 0, to: ORD, kind: 'total', tone: 'green' },
      { label: 'Tax', from: ORD, to: NET, kind: 'step', tone: 'red' },
      { label: 'Net profit', from: 0, to: NET, kind: 'total', tone: 'purple' }
    ];
    var O = { x0: 18, dx: 85, bw: 56, base: 316, k: 2.25 };
    var mg = function (k, i, v) { return st.I(k, O.x0 + i * O.dx + 6, 352, '<span class="taccounting-tag green">' + v + '</span>', { w: O.dx - 12, cls: 'taccounting-chips' }); };
    var upto = function (n) { return 'base ' + keysUpTo(n, ['b', 'v', 'l']); };
    S.push({
      level: 'core', id: 'pnl', title: 'Reading a P&L', pillar: 'P&L', file: 'pnl.md',
      tag: 'Read the P&amp;L <b>top-down</b>: each layer removes one kind of cost, and <b>margins</b> make it comparable.',
      code: N.code,
      html:
        st.I('base', O.x0, O.base, '', { w: O.dx * 9, cls: 'taccounting-base' }) +
        waterfall(st, BARS, O) +
        mg('m2', 2, pc(GP)) + mg('m4', 4, pc(OP)) + mg('m8', 8, pc(NET)) +
        st.I('hint', 470, 20, '<div class="taccounting-note">Margin = profit ÷ revenue.<br>Compare it with last year and with peers.</div>', { w: 310, cls: 'card purple' }) +
        st.moral('Read top-down: each layer removes one kind of cost'),
      steps: [
        { line: N.at('t', 't2', 'r'), say: '<b>Revenue</b> (sales) is everything Hoshi billed customers this year: <b>¥120.0M</b>. It is the top line.', run: function (a) {
          st.paint(a, upto(1));
        }, wait: 3200 },
        { line: N.at('c'), say: '<b>Cost of sales</b> is what the products themselves cost: green beans, roasting, packaging. <b>¥48.0M</b> comes off.', run: function (a) {
          st.paint(a, upto(2));
        }, wait: 3400 },
        { line: N.at('g'), say: 'What is left is <b>gross profit</b>: ¥72.0M, a <b>60.0%</b> gross margin. It shows how much each sale earns before overheads.', run: function (a) {
          st.paint(a, upto(3) + ' m2'); a.flash(st.id('m2'));
        }, wait: 3600 },
        { line: N.at('s'), say: '<b>SG&amp;A</b> (selling, general and administrative costs) covers salaries, rent and advertising: <b>¥54.0M</b>.', run: function (a) {
          st.paint(a, upto(4) + ' m2');
        }, wait: 3400 },
        { line: N.at('o'), say: '<b>Operating profit</b> is what the core business earns: ¥18.0M, a <b>15.0%</b> margin. Many analysts look here first.', run: function (a) {
          st.paint(a, upto(5) + ' m2 m4'); a.flash(st.id('m4'));
        }, wait: 3600 },
        { line: N.at('i', 'd', 'h3'), say: 'Interest on the bank loan takes ¥1.0M, leaving <b>ordinary profit</b> (経常利益) of ¥17.0M, a layer Japanese GAAP reports show.', run: function (a) {
          st.paint(a, upto(7) + ' m2 m4');
        }, wait: 3800 },
        { line: N.at('x', 'n'), say: 'Income taxes (here an example rate of 30%) take ¥5.1M. <b>Net profit</b> is the bottom line: <b>¥11.9M</b>, a 9.9% net margin.', run: function (a) {
          st.paint(a, upto(9) + ' m2 m4 m8'); a.flash(st.id('m8'));
        }, wait: 3800 },
        { line: N.at('h', 'h1', 'h2'), say: 'Yen alone say little. <b>Margins</b> (profit ÷ revenue) let you compare years and companies of different sizes.', run: function (a) {
          st.paint(a, upto(9) + ' m2 m4 m8 hint'); a.flash(st.id('m2 m4 m8'));
        }, wait: 3600 },
        { line: N.at('k', 'k1'), say: 'Read a P&amp;L <b>top-down</b>, layer by layer, and watch how the margins move over time.', run: function (a) {
          st.paint(a, upto(9) + ' m2 m4 m8 moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. The Balance Sheet ======================= */
  (function () {
    var st = stage('taccounting-c3-');
    var N = notes('balance-sheet', [
      ['t', '# The Balance Sheet'],
      ['t2', 'Hoshi Coffee, as of 31 March, ¥ millions'],
      ['', ''],
      ['a', '# Assets: what we own'],
      ['a1', '- Cash 20 · receivables 15 · inventory 10'],
      ['a2', '- Equipment 35 · total 80'],
      ['', ''],
      ['l', '# Liabilities: what we owe'],
      ['l1', '- Supplier bills 12 · short-term loan 8'],
      ['l2', '- Long-term loan 20 · total 40'],
      ['', ''],
      ['e', '# Equity: the owners’ share'],
      ['e1', '- Money put in + profits kept = 40'],
      ['e2', '- Assets = liabilities + equity'],
      ['', ''],
      ['x', '# Every event keeps it balanced'],
      ['x1', '- Borrow 10: cash +10, loan +10'],
      ['x2', '- Buy a roaster for 8: cash −8, equipment +8'],
      ['x3', '- Earn 6 profit: cash +6, equity +6'],
      ['', ''],
      ['c', '# Current ratio'],
      ['c1', '- Current assets ÷ current liabilities'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Both sides always balance']
    ]);
    /* blocks bottom-up; cur = current item (due or usable within a year) */
    var AS = [['equip', 'Equipment', 0], ['inv', 'Inventory', 1], ['recv', 'Receivables', 1], ['cash', 'Cash', 1]];
    var LS = [['eq', 'Equity', 0], ['lt', 'Long-term loan', 0], ['st', 'Short-term loan', 1], ['pay', 'Supplier bills', 1]];
    var ST = [
      { cash: 20, recv: 15, inv: 10, equip: 35, pay: 12, st: 8, lt: 20, eq: 40 },
      { cash: 30, recv: 15, inv: 10, equip: 35, pay: 12, st: 8, lt: 30, eq: 40 },
      { cash: 22, recv: 15, inv: 10, equip: 43, pay: 12, st: 8, lt: 30, eq: 40 },
      { cash: 28, recv: 15, inv: 10, equip: 43, pay: 12, st: 8, lt: 30, eq: 46 }
    ];
    var tot = function (s, side) { return side.reduce(function (t, b) { return t + s[b[0]]; }, 0); };
    var cur = function (s, side) { return side.reduce(function (t, b) { return t + (b[2] ? s[b[0]] : 0); }, 0); };
    ST.forEach(function (s) { if (tot(s, AS) !== tot(s, LS)) throw new Error('balance-sheet: does not balance'); });
    var CR = cur(ST[3], AS) / cur(ST[3], LS);
    if (tot(ST[0], AS) !== 80 || tot(ST[3], AS) !== 96 || cur(ST[3], AS) !== 53 || cur(ST[3], LS) !== 20 || CR.toFixed(2) !== '2.65') throw new Error('balance-sheet: data drifted');
    var K = 3, BASE = 350, XA = 70, XL = 530, W = 200;
    var blocks = function (side, x, s) {
      var y = BASE;
      return side.map(function (b) {
        var h = s[b[0]] * K; y -= h;
        return st.I(b[0], x, y, '<span>' + b[1] + '</span><b id="taccounting-c3-n-' + b[0] + '">¥' + s[b[0]] + 'M</b>', { w: W, h: h, cls: 'card taccounting-blk ' + (side === AS ? 'blue' : b[0] === 'eq' ? 'green' : 'red') });
      }).join('');
    };
    var lay = function (a, n) {
      var s = ST[n];
      [[AS, XA], [LS, XL]].forEach(function (p) {
        var y = BASE;
        p[0].forEach(function (b) {
          var h = s[b[0]] * K; y -= h;
          a.css(st.id(b[0]), 'top', y + 'px'); a.css(st.id(b[0]), 'height', h + 'px');
          a.text('taccounting-c3-n-' + b[0], '¥' + s[b[0]] + 'M');
        });
      });
      a.text('taccounting-c3-tot', '¥' + tot(s, AS) + 'M = ¥' + tot(s, LS) + 'M');
      a.rm(st.id('cash recv inv pay st'), 'taccounting-cur');
    };
    var ALLB = 'cash recv inv equip pay st lt eq';
    var EV = ['', 'Borrow ¥10M from the bank', 'Buy a roaster for ¥8M cash', 'Earn ¥6M profit, kept as cash'];
    S.push({
      level: 'core', id: 'balance-sheet', title: 'The Balance Sheet', pillar: 'Balance sheet', file: 'balance-sheet.md',
      tag: 'A <b>snapshot</b> of what a company owns and owes. <b>Assets = liabilities + equity</b>, after every event.',
      code: N.code,
      html:
        st.I('ha', XA, 18, 'Assets: what we own', { w: W, cls: 'taccounting-h' }) +
        st.I('hl', XL, 18, 'Liabilities + equity: who paid', { w: W, cls: 'taccounting-h' }) +
        st.I('base', XA - 10, BASE, '', { w: XL + W - XA + 20, cls: 'taccounting-base' }) +
        blocks(AS, XA, ST[0]) + blocks(LS, XL, ST[0]) +
        st.I('ev', 290, 58, '<span class="taccounting-tag amber" id="taccounting-c3-evt">Event</span>', { w: 220, cls: 'taccounting-chips' }) +
        st.I('eq2', 300, 150, '<div class="hd center">balance check</div><div class="taccounting-big" id="taccounting-c3-tot" style="text-align:center;font-size:16px">¥80M = ¥80M</div>', { w: 200, cls: 'card green' }) +
        st.I('cr', 300, 250, '<div class="hd center">current ratio</div><div class="taccounting-note" style="text-align:center">53 ÷ 20 = <b>2.65</b></div>', { w: 200, cls: 'card amber' }) +
        st.moral('Assets always equal liabilities plus equity'),
      steps: [
        { line: N.at('t', 't2'), say: 'A balance sheet is a <b>snapshot</b> on one date. Left: what Hoshi <b>owns</b>. Right: where the money <b>came from</b>.', run: function (a) {
          st.paint(a, 'ha hl base'); lay(a, 0);
        }, wait: 3200 },
        { line: N.at('a', 'a1', 'a2'), say: '<b>Assets</b>: cash, money customers still owe (receivables), beans in stock (inventory) and equipment. Total <b>¥80M</b>.', run: function (a) {
          st.paint(a, 'ha hl base cash recv inv equip'); lay(a, 0);
        }, wait: 3600 },
        { line: N.at('l', 'l1', 'l2'), say: '<b>Liabilities</b> are what Hoshi <b>owes</b>: unpaid supplier bills and two bank loans, <b>¥40M</b> in total.', run: function (a) {
          st.paint(a, 'ha hl base cash recv inv equip pay st lt'); lay(a, 0);
        }, wait: 3600 },
        { line: N.at('e', 'e1', 'e2'), say: '<b>Equity</b> is the owners’ share: money they put in plus profits kept. ¥40M + ¥40M = ¥80M, so both sides <b>balance</b>.', run: function (a) {
          st.paint(a, 'ha hl base eq2 ' + ALLB); lay(a, 0); a.flash(st.id('eq2'));
        }, wait: 3800 },
        { line: N.at('x', 'x1'), say: 'Hoshi borrows <b>¥10M</b>. Cash goes up and so does the loan: both sides grow to ¥90M.', run: function (a) {
          st.paint(a, 'ha hl base eq2 ev ' + ALLB); lay(a, 1); a.text('taccounting-c3-evt', EV[1]); a.flash(st.id('cash lt'));
        }, wait: 3600 },
        { line: N.at('x2'), say: 'It buys a roaster for <b>¥8M</b> cash. Cash falls and equipment rises: one asset became another, and the total stays ¥90M.', run: function (a) {
          st.paint(a, 'ha hl base eq2 ev ' + ALLB); lay(a, 2); a.text('taccounting-c3-evt', EV[2]); a.flash(st.id('cash equip'));
        }, wait: 3800 },
        { line: N.at('x3'), say: 'The business earns <b>¥6M</b> profit, kept as cash. Equity (retained earnings) rises with it: ¥96M = ¥96M.', run: function (a) {
          st.paint(a, 'ha hl base eq2 ev ' + ALLB); lay(a, 3); a.text('taccounting-c3-evt', EV[3]); a.flash(st.id('cash eq'));
        }, wait: 3800 },
        { line: N.at('c', 'c1'), say: '<b>Current</b> items turn into cash or fall due within a year. Current assets ÷ current liabilities = 53 ÷ 20 = <b>2.65</b>: short-term bills are well covered.', run: function (a) {
          st.paint(a, 'ha hl base eq2 cr ' + ALLB); lay(a, 3); a.add(st.id('cash recv inv pay st'), 'taccounting-cur'); a.flash(st.id('cr'));
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'Every event touches at least two lines, so the two sides <b>always balance</b>. That is double-entry bookkeeping at work.', run: function (a) {
          st.paint(a, 'ha hl base eq2 moral ' + ALLB); lay(a, 3);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Profit Is Not Cash ======================= */
  (function () {
    var st = stage('taccounting-c4-');
    var NP = 11.9, DEP = 6.0, AR = -5.0, INV = -2.0, AP = 1.1, CAPEX = -8.0, FIN = -3.0;
    var OCF = NP + DEP + AR + INV + AP, FCF = OCF + CAPEX, CHG = FCF + FIN;
    if (!near(OCF, 12) || !near(FCF, 4) || !near(CHG, 1)) throw new Error('cash-flow: data drifted');
    var N = notes('cash-flow', [
      ['t', '# Profit Is Not Cash'],
      ['t2', 'Hoshi Coffee, one year, ¥ millions'],
      ['', ''],
      ['o', '# Operating cash flow (from net profit)'],
      ['o1', '  Net profit                    11.9'],
      ['o2', '+ Depreciation (no cash paid)    6.0'],
      ['o3', '− Receivables went up            5.0'],
      ['o4', '− Inventory went up              2.0'],
      ['o5', '+ Supplier bills went up         1.1'],
      ['o6', '= Operating cash flow           12.0'],
      ['', ''],
      ['i', '# Investing'],
      ['i1', '− New roaster                    8.0'],
      ['i2', '= Free cash flow                 4.0'],
      ['', ''],
      ['f', '# Financing'],
      ['f1', '− Loan repaid                    3.0'],
      ['f2', '= Change in cash                +1.0'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Profit turns into cash only when customers pay']
    ]);
    var BARS = [
      { label: 'Net profit', from: 0, to: NP, kind: 'total', tone: 'purple' },
      { label: 'Depreciation', from: NP, to: NP + DEP, kind: 'step', tone: 'green' },
      { label: 'Receivables', from: NP + DEP, to: NP + DEP + AR, kind: 'step', tone: 'red' },
      { label: 'Inventory', from: NP + DEP + AR, to: NP + DEP + AR + INV, kind: 'step', tone: 'red' },
      { label: 'Supplier bills', from: OCF - AP, to: OCF, kind: 'step', tone: 'green' },
      { label: 'Operating cash flow', from: 0, to: OCF, kind: 'total', tone: 'blue' },
      { label: 'Roaster', from: OCF, to: FCF, kind: 'step', tone: 'red' },
      { label: 'Loan repaid', from: FCF, to: CHG, kind: 'step', tone: 'red' },
      { label: 'Change in cash', from: 0, to: CHG, kind: 'total', tone: 'blue' }
    ];
    var O = { x0: 18, dx: 85, bw: 56, base: 316, k: 14 };
    var sec = function (k, i0, n, label, t) { return st.I(k, O.x0 + i0 * O.dx + 4, 358, label, { w: n * O.dx - 8, cls: 'taccounting-sec ' + t }); };
    var upto = function (n) { return 'base ' + keysUpTo(n, ['b', 'v', 'l']); };
    S.push({
      level: 'core', id: 'cash-flow', title: 'Profit Is Not Cash', pillar: 'Cash flow', file: 'cash-flow.md',
      tag: 'The <b>cash flow statement</b> walks from net profit to real cash: what was not paid, what was not collected, what was invested.',
      code: N.code,
      html:
        st.I('base', O.x0, O.base, '', { w: O.dx * 9, cls: 'taccounting-base' }) +
        waterfall(st, BARS, O) +
        sec('so', 0, 6, 'Operating', 'blue') + sec('si', 6, 1, 'Investing', 'amber') + sec('sf', 7, 1, 'Financing', 'purple') +
        st.I('fcf', 450, 24, '<span class="taccounting-tag amber">Free cash flow ¥4.0M</span>', { w: 330, cls: 'taccounting-chips' }) +
        st.moral('Follow the cash: profit becomes cash only when customers pay'),
      steps: [
        { line: N.at('t', 't2', 'o', 'o1'), say: 'Start from <b>net profit</b>, ¥11.9M from the P&amp;L. Now ask: how much of it arrived as <b>cash</b>?', run: function (a) {
          st.paint(a, upto(1));
        }, wait: 3200 },
        { line: N.at('o2'), say: '<b>Depreciation</b> (¥6.0M) is a cost in the P&amp;L but no cash left this year: the machines were paid for earlier. Add it back.', run: function (a) {
          st.paint(a, upto(2));
        }, wait: 3800 },
        { line: N.at('o3'), say: '<b>Receivables</b> grew by ¥5.0M: sales were counted but customers have not paid yet. That cash is still missing.', run: function (a) {
          st.paint(a, upto(3));
        }, wait: 3600 },
        { line: N.at('o4'), say: '<b>Inventory</b> grew by ¥2.0M: cash went into beans that sit on the shelf, not yet sold.', run: function (a) {
          st.paint(a, upto(4));
        }, wait: 3400 },
        { line: N.at('o5'), say: '<b>Supplier bills</b> grew by ¥1.1M: Hoshi received goods but pays later, so the cash is still in its account.', run: function (a) {
          st.paint(a, upto(5));
        }, wait: 3600 },
        { line: N.at('o6'), say: 'That gives <b>operating cash flow</b> of ¥12.0M: the cash the business itself produced.', run: function (a) {
          st.paint(a, upto(6) + ' so');
        }, wait: 3400 },
        { line: N.at('i', 'i1', 'i2'), say: '<b>Investing</b>: a new roaster cost ¥8.0M. What is left, ¥4.0M, is <b>free cash flow</b>: cash free to repay, save or pay owners.', run: function (a) {
          st.paint(a, upto(7) + ' so si fcf'); a.flash(st.id('fcf'));
        }, wait: 3800 },
        { line: N.at('f', 'f1', 'f2'), say: '<b>Financing</b>: ¥3.0M of loan repaid. Cash rose by just <b>¥1.0M</b> in a year with ¥11.9M profit.', run: function (a) {
          st.paint(a, upto(9) + ' so si sf fcf');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: 'Profitable companies can still run short of cash. Read the <b>cash flow statement</b> next to the P&amp;L.', run: function (a) {
          st.paint(a, upto(9) + ' so si sf fcf moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'three-statements': {
      facts: [
        ['P&L', 'income statement (損益計算書): revenue, costs and profit over a period'],
        ['Balance sheet', '貸借対照表: assets, liabilities and equity on one date'],
        ['Cash flow statement', 'キャッシュ・フロー計算書: cash in and out, in operating, investing and financing groups'],
        ['Accrual basis', 'sales and costs are recorded when they happen, not when cash moves'],
        ['Receivable', 'money a customer owes for something already delivered']
      ],
      pitfalls: [
        'Judging a business by profit alone: a profitable company can run out of cash.',
        'Mixing up the period (P&L, cash flow) with the point in time (balance sheet).',
        'Thinking a big purchase is a cost on the day you pay: equipment goes to the balance sheet first.'
      ],
      uses: [
        'Reading a client’s or supplier’s annual report before signing a contract.',
        'Understanding why finance asks you to invoice before the month ends.',
        'Explaining to your team why a busy, profitable month can still be tight on cash.'
      ],
      interview: [
        { q: 'Which statement would you look at first, and why?', a: 'It depends on the question. For “is it profitable?” the P&L; for “can it pay its bills?” the cash flow statement and the balance sheet. In practice I read all three, because they explain each other.' },
        { q: 'How can a company report a profit and still have less cash?', a: 'Sales on credit not yet collected, cash spent on stock or equipment, or loan repayments. Profit counts value earned; cash counts money moved.' }
      ]
    },
    'pnl': {
      facts: [
        ['Revenue (売上高)', 'the top line: what customers were billed for the period'],
        ['Gross profit (売上総利益)', 'revenue minus the cost of the goods or services sold'],
        ['SG&A (販管費)', 'selling, general and administrative costs: salaries, rent, marketing'],
        ['Operating profit (営業利益)', 'profit from the core business'],
        ['Ordinary profit (経常利益)', 'Japanese GAAP layer: operating profit plus or minus non-operating items such as interest'],
        ['Net profit (当期純利益)', 'the bottom line, after extraordinary items and income taxes']
      ],
      pitfalls: [
        'Comparing yen between companies of very different size: compare margins.',
        'Reading one year in isolation: look at the trend over three to five years.',
        'Forgetting one-off items: a land sale can lift net profit without the business improving.',
        'Assuming every company shows ordinary profit: companies reporting under IFRS do not use that line.'
      ],
      uses: [
        'Checking whether a price increase improved the gross margin.',
        'Seeing which cost line grew faster than sales.',
        'Talking with finance about your department’s share of SG&A.'
      ],
      interview: [
        { q: 'Revenue grew 20% but operating profit fell. What could explain it?', a: 'Costs grew faster than sales: discounts or rising input prices hurt the gross margin, or SG&A such as hiring and marketing jumped. I would compare each line’s growth and the margins year on year.' },
        { q: 'What is the difference between gross margin and operating margin?', a: 'Gross margin only subtracts the cost of what was sold. Operating margin also subtracts running costs like salaries and rent, so it shows the core business after overheads.' }
      ]
    },
    'balance-sheet': {
      facts: [
        ['Assets (資産)', 'what the company owns or is owed: cash, receivables, inventory, equipment'],
        ['Liabilities (負債)', 'what it owes: supplier bills, loans, taxes due'],
        ['Equity (純資産)', 'the owners’ share: capital paid in plus retained earnings'],
        ['Current', 'turns into cash or falls due within one year'],
        ['Current ratio', 'current assets ÷ current liabilities; above 1 is a common rough comfort level'],
        ['Double entry', 'every transaction touches at least two accounts, so the balance sheet always balances']
      ],
      pitfalls: [
        'Reading book values as market values: a building bought decades ago may be worth far more or less.',
        'Treating a high current ratio as always good: idle cash or slow stock also push it up.',
        'Forgetting the date: a balance sheet can look very different a month later.'
      ],
      uses: [
        'Checking whether a new customer can pay its bills before you give credit terms.',
        'Seeing how much debt a supplier carries before a long contract.',
        'Understanding why a large equipment purchase does not hit profit all at once.'
      ],
      interview: [
        { q: 'Why does a balance sheet always balance?', a: 'Every asset was paid for by someone: a creditor (liability) or the owners (equity). Double entry records both sides of every transaction, so assets equal liabilities plus equity.' },
        { q: 'A company buys a machine with cash. What changes on the balance sheet?', a: 'Cash goes down and equipment goes up by the same amount. Total assets do not change, and liabilities and equity are untouched.' }
      ]
    },
    'cash-flow': {
      facts: [
        ['Operating cash flow', 'cash produced by the day-to-day business'],
        ['Investing cash flow', 'cash spent on, or received from, long-term assets such as machines'],
        ['Financing cash flow', 'cash from or to lenders and owners: loans, repayments, dividends'],
        ['Free cash flow', 'operating cash flow minus investment; definitions vary slightly between companies'],
        ['Indirect method', 'starts from net profit and adjusts for non-cash costs and working-capital changes'],
        ['Depreciation', 'spreads the cost of equipment over its useful life; no cash moves when it is booked']
      ],
      pitfalls: [
        'Celebrating profit while receivables pile up: the cash may never arrive.',
        'Reading negative investing cash flow as bad: growing companies invest.',
        'Ignoring financing: a company can show rising cash only because it borrowed.'
      ],
      uses: [
        'Asking why a profitable product line still needs a loan.',
        'Checking whether a company funds its growth from operations or from debt.',
        'Explaining to a manager why collecting invoices faster matters.'
      ],
      interview: [
        { q: 'Why is depreciation added back in operating cash flow?', a: 'It is a cost in the P&L but no cash leaves when it is recorded. The cash left when the asset was bought, which shows in investing cash flow.' },
        { q: 'Operating cash flow is much lower than net profit for three years. What would you check?', a: 'Whether receivables and inventory are growing faster than sales, whether revenue is booked before it is earned, and any large non-cash gains in profit.' }
      ]
    }
  });
})();

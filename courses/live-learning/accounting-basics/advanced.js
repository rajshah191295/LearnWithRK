/* Accounting & Finance for Non-finance People track: Advanced lessons (level 'adv'):
 * fixed costs and break-even, working capital and the cash cycle, red flags in the numbers.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with taccounting- (CSS: core.css shared pieces + advanced.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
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
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-6; };

  var S = [];

  /* ======================= 1. Fixed Costs and Break-even ======================= */
  (function () {
    var st = stage('taccounting-a1-');
    var PRICE = 500, VC = 200, FIXED = 1800000, PRICE2 = 550;
    var CM = PRICE - VC, BE = FIXED / CM, BE2 = Math.ceil(FIXED / (PRICE2 - VC));
    var profit = function (q) { return q * CM - FIXED; };
    var P1 = profit(7000), P2 = profit(7700), UP = Math.round((P2 - P1) / P1 * 100);
    if (CM !== 300 || BE !== 6000 || P1 !== 300000 || P2 !== 510000 || UP !== 70 || BE2 !== 5143) throw new Error('break-even: data drifted');
    var N = notes('break-even', [
      ['t', '# Fixed Costs and Break-even'],
      ['t2', 'Hoshi’s coffee kiosk, one month'],
      ['', ''],
      ['c', '# Costs'],
      ['c1', '- Fixed: rent and staff ¥1.8M a month'],
      ['c2', '- Variable: beans, milk, cup ¥200 a cup'],
      ['', ''],
      ['r', '# Revenue'],
      ['r1', '- Price ¥500 a cup'],
      ['r2', '- Contribution = 500 − 200 = ¥300 a cup'],
      ['', ''],
      ['b', '# Break-even'],
      ['b1', '- Fixed costs ÷ contribution'],
      ['b2', '- 1,800,000 ÷ 300 = 6,000 cups'],
      ['', ''],
      ['l', '# Operating leverage'],
      ['l1', '- 7,000 cups → profit ¥0.30M'],
      ['l2', '- 7,700 cups (+10%) → ¥0.51M (+70%)'],
      ['', ''],
      ['v', '# Levers'],
      ['v1', '- Price ¥550 → break-even about 5,143 cups'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Know your break-even before you commit']
    ]);
    var X0 = 70, KX = 0.044, YB = 340, KY = 60;
    var px = function (q) { return X0 + q * KX; }, py = function (yen) { return YB - yen / 1e6 * KY; };
    var line = function (id, p, q1, t, cls) { return wire('taccounting-a1-' + id, 'M' + px(0) + ' ' + py(p(0)) + ' L' + px(q1) + ' ' + py(p(q1)), { cls: 'taccounting-w ' + t + (cls ? ' ' + cls : ''), marker: 'none' }); };
    var WIRES = ['ax', 'ay', 'wf', 'wc', 'wr', 'wr2'];
    var draw = function (a, on) {
      WIRES.forEach(function (w) { var id = 'taccounting-a1-' + w; if (on.indexOf(w) >= 0) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
    };
    var html = svg(
      wire('taccounting-a1-ax', 'M' + X0 + ' ' + YB + ' L' + (px(10000) + 10) + ' ' + YB, { cls: 'taccounting-w gray', marker: 'none' }) +
      wire('taccounting-a1-ay', 'M' + X0 + ' ' + YB + ' L' + X0 + ' 30', { cls: 'taccounting-w gray', marker: 'none' }) +
      line('wf', function () { return FIXED; }, 10000, 'gray', 'dashed') +
      line('wc', function (q) { return FIXED + q * VC; }, 10000, 'red') +
      line('wr', function (q) { return q * PRICE; }, 10000, 'blue') +
      line('wr2', function (q) { return q * PRICE2; }, 9500, 'green', 'dashed')) +
      st.I('t0', X0 - 30, YB + 6, '0', { w: 60, cls: 'taccounting-lbl' }) +
      st.I('t5', px(5000) - 40, YB + 6, '5,000', { w: 80, cls: 'taccounting-lbl' }) +
      st.I('t10', px(10000) - 100, YB + 6, '10,000 cups', { w: 120, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('yf', 4, py(FIXED) - 8, '¥1.8M', { w: 60, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('ym', 4, py(5e6) - 8, '¥5.0M', { w: 60, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('leg', X0 + 10, 8, '<span class="chip gray">Fixed cost</span> <span class="chip red">Total cost</span> <span class="chip blue">Revenue</span>', { w: 420, cls: 'taccounting-chips' }) +
      st.I('dot', px(BE) - 8, py(BE * PRICE) - 8, '', { w: 16, h: 16, cls: 'taccounting-dot amber' }) +
      st.I('dotl', px(BE) - 80, py(BE * PRICE) + 12, '<span class="taccounting-tag amber">6,000 cups</span>', { w: 160, cls: 'taccounting-chips' }) +
      st.I('loss', px(2500) - 50, py(1.75e6) - 12, '<span class="taccounting-tag red">loss</span>', { w: 100, cls: 'taccounting-chips' }) +
      st.I('prof', px(9000) - 50, py(4.05e6) - 12, '<span class="taccounting-tag green">profit</span>', { w: 100, cls: 'taccounting-chips' }) +
      st.I('unit', 540, 20, '<div class="hd">one cup</div>' +
        '<div class="taccounting-ln"><span>Price</span><b>¥500</b></div>' +
        '<div class="taccounting-ln"><span>Variable cost</span><b>−¥200</b></div>' +
        '<div class="taccounting-ln"><span>Contribution</span><b>¥300</b></div>', { w: 245, cls: 'card blue' }) +
      st.I('be', 540, 156, '<div class="hd">break-even</div><div class="taccounting-note">¥1,800,000 ÷ ¥300<br>= <b>6,000 cups</b> a month</div>', { w: 245, cls: 'card amber' }) +
      st.I('lev', 540, 256, '<div class="hd">operating leverage</div>' +
        '<div class="taccounting-ln"><span>7,000 cups</span><b>¥0.30M</b></div>' +
        '<div class="taccounting-ln"><span>7,700 cups (+10%)</span><b>¥0.51M (+70%)</b></div>', { w: 245, cls: 'card green' }) +
      st.I('lvr', 540, 256, '<div class="hd">lever: price ¥550</div><div class="taccounting-note">Contribution ¥350 a cup.<br>Break-even about <b>5,143 cups</b>, if customers stay.</div>', { w: 245, cls: 'card green' }) +
      st.moral('Fixed costs set the bar; each unit’s contribution climbs over it');
    var AX = 't0 t5 t10 yf ym leg';
    var dotAt = function (a, q, p) {
      a.move(st.id('dot'), px(q) - 8, py(q * p) - 8); a.move(st.id('dotl'), px(q) - 80, py(q * p) + 12);
      a.text('taccounting-a1-dotl', T('<span class="taccounting-tag amber">{n} cups</span>', { n: String(q).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }));
    };
    S.push({
      level: 'adv', id: 'break-even', title: 'Fixed Costs and Break-even', pillar: 'Cost behaviour', file: 'break-even.md',
      tag: 'Split costs into <b>fixed</b> and <b>variable</b>, find the <b>break-even</b> point, and see why small sales changes swing profit.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'c', 'c1'), say: 'Hoshi’s coffee kiosk pays <b>¥1.8M</b> a month for rent and staff, whether it sells 0 cups or 10,000. These are <b>fixed costs</b>.', run: function (a) {
          st.paint(a, AX); draw(a, ['ax', 'ay', 'wf']); dotAt(a, BE, PRICE);
        }, wait: 3800 },
        { line: N.at('c2'), say: 'Each cup also needs beans, milk and a cup: <b>¥200</b>. These <b>variable costs</b> grow with every cup, so total cost climbs from ¥1.8M.', run: function (a) {
          st.paint(a, AX); draw(a, ['ax', 'ay', 'wf', 'wc']); dotAt(a, BE, PRICE);
        }, wait: 3800 },
        { line: N.at('r', 'r1'), say: 'Each cup sells for <b>¥500</b>. Revenue starts at zero but climbs faster than cost.', run: function (a) {
          st.paint(a, AX); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE);
        }, wait: 3400 },
        { line: N.at('r2'), say: 'So each cup leaves <b>¥300</b> of <b>contribution</b> (price − variable cost) to pay for the fixed costs.', run: function (a) {
          st.paint(a, AX + ' unit'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE);
        }, wait: 3600 },
        { line: N.at('b', 'b1', 'b2'), say: '<b>Break-even</b> = fixed costs ÷ contribution = ¥1,800,000 ÷ ¥300 = <b>6,000 cups</b> a month. There the two lines cross.', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE); a.flash(st.id('dot'));
        }, wait: 4000 },
        { line: N.at('b2'), say: 'Below 6,000 cups the kiosk makes a <b>loss</b>. Above it, every extra cup adds ¥300 of <b>profit</b>.', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl loss prof'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE);
        }, wait: 3600 },
        { line: N.at('l', 'l1', 'l2'), say: 'At 7,000 cups profit is ¥0.30M. Sell 10% more and profit jumps to ¥0.51M: <b>+70%</b>. High fixed costs give this <b>operating leverage</b>, both ways.', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl loss prof lev'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE); a.flash(st.id('lev'));
        }, wait: 4200 },
        { line: N.at('v', 'v1'), say: 'Levers: raise the price to ¥550 and contribution becomes ¥350, so break-even drops to about <b>5,143 cups</b>, if customers stay.', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl lvr'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr', 'wr2']); dotAt(a, BE2, PRICE2);
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'Before you open a shop or launch a product, know your <b>break-even</b> and how far above it you expect to be.', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl lvr moral'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr', 'wr2']); dotAt(a, BE2, PRICE2);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Working Capital and the Cash Cycle ======================= */
  (function () {
    var st = stage('taccounting-a2-');
    var SALES = 365, PERDAY = SALES / 365;
    var ST = [{ dio: 60, dso: 45, dpo: 30 }, { dio: 60, dso: 30, dpo: 30 }, { dio: 60, dso: 30, dpo: 45 }];
    var ccc = function (s) { return s.dio + s.dso - s.dpo; };
    var FREED = (ST[0].dso - ST[1].dso) * PERDAY;
    if (ccc(ST[0]) !== 75 || ccc(ST[1]) !== 60 || ccc(ST[2]) !== 45 || PERDAY !== 1 || FREED !== 15) throw new Error('working-capital: data drifted');
    var N = notes('working-capital', [
      ['t', '# Working Capital and the Cash Cycle'],
      ['t2', 'Hoshi sells roasted beans to cafés on credit'],
      ['', ''],
      ['d', '# Three clocks'],
      ['d1', '- Inventory days (DIO): beans wait 60 days'],
      ['d2', '- Payable days (DPO): we pay suppliers in 30'],
      ['d3', '- Receivable days (DSO): cafés pay in 45'],
      ['', ''],
      ['c', '# Cash conversion cycle'],
      ['c1', '- DIO + DSO − DPO = 60 + 45 − 30 = 75 days'],
      ['c2', '- Cash is out of the business for 75 days'],
      ['', ''],
      ['s', '# Shorten it'],
      ['s1', '- Sales ¥365M a year ≈ ¥1.0M a day'],
      ['s2', '- Collect in 30 days: about ¥15M freed'],
      ['s3', '- Supplier terms 45 days (fair, legal): 45-day gap'],
      ['', ''],
      ['g', '# Growth eats cash'],
      ['g1', '- Double the sales, double the cash tied up'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Profitable and growing can still mean short of cash']
    ]);
    var X0 = 160, KD = 5.6, ROWS = [['inv', 'Beans in stock', 64, 'amber'], ['pay', 'We owe the supplier', 112, 'purple'], ['rec', 'A café owes us', 160, 'blue'], ['gap', 'Cash gap', 218, 'red']];
    var span = function (k, s) {
      return k === 'inv' ? [0, s.dio] : k === 'pay' ? [0, s.dpo] : k === 'rec' ? [s.dio, s.dio + s.dso] : [s.dpo, s.dio + s.dso];
    };
    var txt = function (k, s) {
      return T(k === 'inv' ? 'DIO {n} days' : k === 'pay' ? 'DPO {n} days' : k === 'rec' ? 'DSO {n} days' : '{n} days', { n: k === 'inv' ? s.dio : k === 'pay' ? s.dpo : k === 'rec' ? s.dso : ccc(s) });
    };
    var html = '';
    ROWS.forEach(function (r) {
      var sp = span(r[0], ST[0]);
      html += st.I('rl-' + r[0], 6, r[2] + 6, r[1], { w: 146, cls: 'taccounting-lbl taccounting-left' }) +
        st.I(r[0], X0 + sp[0] * KD, r[2], '<span id="taccounting-a2-n-' + r[0] + '">' + txt(r[0], ST[0]) + '</span>', { w: (sp[1] - sp[0]) * KD, h: 32, cls: 'taccounting-bar taccounting-tbar ' + r[3] });
    });
    [0, 30, 45, 60, 90, 105].forEach(function (d) {
      html += st.I('d' + d, X0 + d * KD - 20, 262, String(d), { w: 40, cls: 'taccounting-lbl' });
    });
    html += st.I('axis', X0, 256, '', { w: 105 * KD, cls: 'taccounting-base' }) +
      st.I('dl', X0 + 105 * KD - 60, 278, 'day', { w: 60, cls: 'taccounting-lbl' });
    var EVS = [['e0', 'Beans arrive'], ['e1', 'Pay supplier'], ['e2', 'Sell to café'], ['e3', 'Cash in']];
    var EY = [12, 36, 12, 36];
    EVS.forEach(function (e, i) { html += st.I(e[0], X0 - 70, EY[i], '<span class="chip gray">' + e[1] + '</span>', { w: 140, cls: 'taccounting-chips taccounting-ev' }); });
    html += st.I('f', 20, 304, '<div class="hd">cash conversion cycle</div><div class="taccounting-note" id="taccounting-a2-ft">DIO 60 + DSO 45 − DPO 30 = <b>75 days</b></div>', { w: 340, cls: 'card red' }) +
      st.I('cash', 380, 304, '<div class="hd">what a day is worth</div><div class="taccounting-note">Sales ¥365M a year ≈ ¥1.0M a day.<br>15 days faster collection frees about <b>¥15M</b>.</div>', { w: 400, cls: 'card green' }) +
      st.I('grow', 380, 304, '<div class="hd">growth eats cash</div><div class="taccounting-note">Sales ×2 → stock and receivables ×2.<br>The cash goes out <b>before</b> the profit comes in.</div>', { w: 400, cls: 'card amber' }) +
      st.moral('Shorten the cycle: sell stock sooner, collect faster, agree fair supplier terms');
    var lay = function (a, n) {
      var s = ST[n];
      ROWS.forEach(function (r) {
        var sp = span(r[0], s), id = st.id(r[0]);
        a.css(id, 'left', (X0 + sp[0] * KD) + 'px'); a.css(id, 'width', ((sp[1] - sp[0]) * KD) + 'px');
        a.text('taccounting-a2-n-' + r[0], txt(r[0], s));
      });
      var at = [0, s.dpo, s.dio, s.dio + s.dso];
      EVS.forEach(function (e, i) { a.move(st.id(e[0]), X0 + at[i] * KD - 70, EY[i]); });
      a.text('taccounting-a2-ft', T('DIO {a} + DSO {b} − DPO {c} = <b>{d} days</b>', { a: s.dio, b: s.dso, c: s.dpo, d: ccc(s) }));
    };
    var TL = 'axis dl d0 d30 d45 d60 d90 d105 rl-inv rl-pay rl-rec rl-gap';
    S.push({
      level: 'adv', id: 'working-capital', title: 'Working Capital and the Cash Cycle', pillar: 'Cash', file: 'working-capital.md',
      tag: 'Cash leaves when you pay suppliers and returns when customers pay. The <b>cash conversion cycle</b> measures the gap.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'd', 'd1'), say: 'Day 0: green beans arrive. They sit as <b>inventory</b> for 60 days while they are roasted and sold.', run: function (a) {
          st.paint(a, TL + ' inv e0'); lay(a, 0);
        }, wait: 3600 },
        { line: N.at('d2'), say: 'Day 30: Hoshi pays the bean supplier. That is 30 <b>days payable</b> (DPO).', run: function (a) {
          st.paint(a, TL + ' inv pay e0 e1'); lay(a, 0);
        }, wait: 3400 },
        { line: N.at('d3'), say: 'Day 60: the roasted beans go to a café on credit. The café pays 45 days later: <b>days sales outstanding</b> (DSO).', run: function (a) {
          st.paint(a, TL + ' inv pay rec e0 e1 e2'); lay(a, 0);
        }, wait: 3800 },
        { line: N.at('d3'), say: 'Day 105: the cash finally comes in, more than three months after the beans arrived.', run: function (a) {
          st.paint(a, TL + ' inv pay rec e0 e1 e2 e3'); lay(a, 0);
        }, wait: 3400 },
        { line: N.at('c', 'c1', 'c2'), say: 'From paying out (day 30) to getting paid (day 105) is a <b>75-day cash gap</b>: DIO + DSO − DPO, the cash conversion cycle.', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f'); lay(a, 0); a.flash(st.id('gap'));
        }, wait: 4000 },
        { line: N.at('s', 's1', 's2'), say: 'Sales are ¥365M a year, about ¥1.0M a day. Collect in <b>30 days</b> instead of 45 and about <b>¥15M</b> of cash comes back into the business.', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f cash'); lay(a, 1); a.flash(st.id('rec'));
        }, wait: 4200 },
        { line: N.at('s3'), say: 'Agree <b>45-day</b> terms with the supplier, fairly and within the law, and the gap shrinks to 45 days.', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f cash'); lay(a, 2); a.flash(st.id('pay'));
        }, wait: 3800 },
        { line: N.at('g', 'g1'), say: '<b>Growth eats cash</b>: if sales double, the money tied up in stock and receivables doubles too, before any profit arrives.', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f grow'); lay(a, 2);
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'A profitable, growing company can still <b>run short of cash</b>. Watch the cycle, not only the profit.', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f moral'); lay(a, 2);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Red Flags in the Numbers ======================= */
  (function () {
    var st = stage('taccounting-a3-');
    var ONEOFF = 3;
    var D = [
      ['sales', 'Sales', 100, 110],
      ['np', 'Net profit', 8, 10],
      ['rec', 'Receivables', 12, 18],
      ['inv', 'Inventory', 15, 24],
      ['ocf', 'Operating cash flow', 9, 2],
      ['und', 'Profit without the one-off', 8, 10 - ONEOFF]
    ];
    var chg = function (r) { var v = Math.round((r[3] - r[2]) / r[2] * 1000) / 10; return (v > 0 ? '+' : '−') + Math.abs(v) + '%'; };
    var CH = D.map(chg);
    if (CH.join(' ') !== '+10% +25% +50% +60% −77.8% −12.5%') throw new Error('red-flags: data drifted');
    var N = notes('red-flags', [
      ['t', '# Red Flags in the Numbers'],
      ['t2', 'Nami Gadgets (fictional), ¥ millions'],
      ['', ''],
      ['h', '# The headline'],
      ['h1', '- Net profit 8 → 10 (+25%) on sales +10%'],
      ['', ''],
      ['f', '# Look underneath'],
      ['f1', '- Receivables +50%: slow payers or early sales?'],
      ['f2', '- Inventory +60%: unsold stock piling up'],
      ['f3', '- Operating cash flow 9 → 2'],
      ['', ''],
      ['n', '# Read the notes'],
      ['n1', '- One-off gain: land sold for a ¥3M profit'],
      ['n2', '- Underlying profit 8 → 7 (−12.5%)'],
      ['', ''],
      ['a', '# What to do'],
      ['a1', '- Flags are questions, not proof of fraud'],
      ['a2', '- Compare profit and cash over several years'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- When profit and cash disagree, ask why']
    ]);
    var Y0 = 58, DY = 44;
    var tone = function (i) { return i === 0 ? 'gray' : i === 1 ? 'green' : 'red'; };
    var FLAGS = [
      '',
      '',
      'Growing 5× faster than sales: slow payers, or sales booked early?',
      'Stock piling up: discounts or write-downs may follow',
      'Profit up, cash down: profit is not becoming cash',
      'The real trend is down, not up'
    ];
    var html = st.I('head', 20, 6, '<span class="taccounting-tag green">Headline: net profit +25%</span>', { w: 420, cls: 'taccounting-chips' }) +
      st.I('th', 20, Y0 - 24, '<div class="taccounting-a3-row taccounting-a3-th"><span></span><span>Year 1</span><span>Year 2</span><span>change</span></div>', { w: 420 });
    D.forEach(function (r, i) {
      html += st.I('r' + i, 20, Y0 + i * DY, '<div class="taccounting-a3-row ' + tone(i) + '"><span>' + r[1] + '</span><b>' + r[2] + '</b><b>' + r[3] + '</b><span class="taccounting-tag ' + tone(i) + '">' + CH[i] + '</span></div>', { w: 420 });
      if (FLAGS[i]) html += st.I('f' + i, 456, Y0 + i * DY, '<span>⚑</span> ' + FLAGS[i], { w: 330, cls: 'taccounting-a3-flag' });
    });
    html += st.I('note', 20, Y0 + 6 * DY + 6, '<div class="hd">note 12: other income</div><div class="taccounting-note">Gain on sale of land: <b>¥3M</b> (one-off)</div>', { w: 420, cls: 'card purple' }) +
      st.I('act', 456, Y0 + 6 * DY + 6, '<div class="hd">what to do</div><div class="taccounting-note">Ask management, read the notes, and compare cash with profit over 3–5 years.</div>', { w: 330, cls: 'card blue' }) +
      st.moral('When profit and cash disagree, trust cash and ask why');
    var R = function (n) { var o = ['head', 'th']; for (var i = 0; i < n; i++) o.push('r' + i); return o.join(' '); };
    S.push({
      level: 'adv', id: 'red-flags', title: 'Red Flags in the Numbers', pillar: 'Analysis', file: 'red-flags.md',
      tag: 'A rising profit can hide trouble. Check <b>receivables</b>, <b>inventory</b>, <b>cash flow</b> and <b>one-off gains</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'h', 'h1'), say: 'Nami Gadgets announces <b>net profit +25%</b> on sales up 10%. Good news?', run: function (a) {
          st.paint(a, R(2));
        }, wait: 3400 },
        { line: N.at('f', 'f1'), say: '<b>Receivables</b> grew 50%, five times faster than sales. Customers pay slower, or sales were booked too early.', run: function (a) {
          st.paint(a, R(3) + ' f2'); a.flash(st.id('f2'));
        }, wait: 3800 },
        { line: N.at('f2'), say: '<b>Inventory</b> grew 60%: goods are piling up unsold. They may need discounts or write-downs later.', run: function (a) {
          st.paint(a, R(4) + ' f2 f3'); a.flash(st.id('f3'));
        }, wait: 3600 },
        { line: N.at('f3'), say: '<b>Operating cash flow</b> fell from ¥9M to ¥2M while profit rose. The profit is not turning into cash.', run: function (a) {
          st.paint(a, R(5) + ' f2 f3 f4'); a.flash(st.id('f4'));
        }, wait: 3800 },
        { line: N.at('n', 'n1'), say: 'The notes to the accounts show a one-off <b>¥3M gain</b> from selling land. It is real, but it will not repeat.', run: function (a) {
          st.paint(a, R(5) + ' f2 f3 f4 note'); a.flash(st.id('note'));
        }, wait: 3800 },
        { line: N.at('n2'), say: 'Without it, underlying profit <b>fell</b> from ¥8M to ¥7M (−12.5%). The headline told the opposite story.', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note'); a.flash(st.id('r5'));
        }, wait: 3800 },
        { line: N.at('f', 'n'), say: 'Four flags, one pattern: growth <b>on paper</b>, not in cash. Each flag alone could be innocent; together they need answers.', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note'); a.flash(st.id('f2 f3 f4 f5'));
        }, wait: 3800 },
        { line: N.at('a', 'a1', 'a2'), say: 'Red flags are <b>questions, not proof</b> of fraud. Ask management, read the notes, and compare cash with profit over several years.', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note act');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: 'When profit and cash disagree for long, <b>trust cash</b> and ask why.', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note act moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'break-even': {
      facts: [
        ['Fixed cost (固定費)', 'stays the same within a range of activity: rent, salaried staff, leases'],
        ['Variable cost (変動費)', 'rises with each unit: materials, packaging, card fees'],
        ['Contribution margin', 'price − variable cost per unit; what each unit adds toward fixed costs'],
        ['Break-even point (損益分岐点)', 'fixed costs ÷ contribution per unit'],
        ['Margin of safety', 'how far expected sales sit above break-even'],
        ['Operating leverage', 'with high fixed costs, a small change in sales gives a large change in profit']
      ],
      pitfalls: [
        'Treating fixed costs as fixed forever: past a capacity limit you need more staff or space.',
        'Assuming a price rise keeps the same volume: check how customers react.',
        'Forgetting that operating leverage works both ways: a 10% drop hurts as much as a 10% rise helps.'
      ],
      uses: [
        'Checking whether a new shop, event or product can pay for itself.',
        'Deciding the minimum number of seats or users for a paid service to make sense.',
        'Explaining to a team why a small sales drop can wipe out profit.'
      ],
      interview: [
        { q: 'Fixed costs ¥3M a month, price ¥2,000, variable cost ¥800. What is the break-even?', a: 'Contribution is ¥1,200 per unit, so ¥3,000,000 ÷ ¥1,200 = 2,500 units a month.' },
        { q: 'Why can a business with high fixed costs be risky?', a: 'Its costs do not fall when sales fall, so profit swings strongly. That is great in good years and painful in bad ones.' }
      ]
    },
    'working-capital': {
      facts: [
        ['Working capital (運転資本)', 'mainly receivables + inventory − payables: cash tied up in daily operations'],
        ['DIO', 'days inventory outstanding: inventory ÷ cost of sales × 365'],
        ['DSO', 'days sales outstanding: receivables ÷ revenue × 365'],
        ['DPO', 'days payables outstanding: payables ÷ cost of sales × 365'],
        ['Cash conversion cycle', 'DIO + DSO − DPO, in days'],
        ['Japan context', 'monthly closing and payment at the end of the following month (月末締め翌月末払い) is a common pattern']
      ],
      pitfalls: [
        'Squeezing small suppliers with ever-longer terms: it is unfair and can break the law. Japan protects small subcontractors from late payment; check the current rules (Japan Fair Trade Commission) before changing terms.',
        'Cutting stock so far that you run out and lose sales.',
        'Planning growth with a profit forecast but no cash forecast.'
      ],
      uses: [
        'Agreeing payment terms in a new customer contract.',
        'Sending invoices on time, because each late day delays the cash.',
        'Building a 13-week cash forecast before a fast-growth plan.'
      ],
      interview: [
        { q: 'How can a growing, profitable company run out of cash?', a: 'It pays for stock and staff before customers pay. As sales grow, receivables and inventory grow, tying up more cash, which can outrun profit and credit lines.' },
        { q: 'Name three ways to shorten the cash conversion cycle.', a: 'Collect faster (clear terms, prompt invoicing, reminders), hold less stock (better forecasting), and agree fair, longer supplier terms where it is legal and acceptable.' }
      ]
    },
    'red-flags': {
      facts: [
        ['Notes to the accounts', 'the pages after the statements that explain policies, one-off items and details'],
        ['One-off (extraordinary) item', 'a gain or loss that will not repeat, such as selling land; Japanese GAAP shows 特別利益 / 特別損失'],
        ['Underlying profit', 'profit with one-off items taken out; companies define it differently'],
        ['Write-down', 'reducing the value of stock or assets that are worth less than their book value'],
        ['Quality of earnings', 'how much profit is repeatable and backed by cash']
      ],
      pitfalls: [
        'Reading only the headline or the press release.',
        'Calling every flag fraud: there are often honest reasons, like a big order delivered at year end.',
        'Looking at one year: patterns show over three to five years.'
      ],
      uses: [
        'Due diligence on a supplier, partner or acquisition target.',
        'Reviewing a client’s health before extending credit.',
        'Asking sharper questions in an investor or management meeting.'
      ],
      interview: [
        { q: 'Profit rose but operating cash flow fell sharply. What would you check?', a: 'Changes in receivables and inventory, revenue recognition near the year end, any one-off or non-cash gains, and whether costs were moved to the balance sheet.' },
        { q: 'Why look at the notes, not just the statements?', a: 'The notes explain one-off items, accounting policy changes, related-party deals and risks that the summary numbers hide.' }
      ]
    }
  });
})();

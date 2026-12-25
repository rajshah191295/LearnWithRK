/* Accounting & Finance for Non-finance People track: Real-world lessons (level 'pro'):
 * a business case with NPV and a ringi, reading a Japanese earnings summary (kessan tanshin),
 * and a team's budget season.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with taccounting- (CSS: core.css shared pieces + realworld.css).
 * People, companies and figures are fictional examples. General education, not financial, tax or
 * investment advice; for rules and filings, check the official source. */
(function () {
  'use strict';
  var I = LL.item;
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
  var list = function (pre, n, from) { var o = []; for (var i = from || 0; i < n; i++) o.push(pre + i); return o.join(' '); };

  var S = [];

  /* ======================= 1. Making a Business Case ======================= */
  (function () {
    var st = stage('taccounting-p1-');
    var INV = 30, CF = 8, YEARS = 5, RATE = 0.06, CF_LOW = 6.5;
    var pv = function (c, t) { return c / Math.pow(1 + RATE, t); };
    var PV = []; for (var t = 1; t <= YEARS; t++) PV.push(pv(CF, t));
    var SUMPV = PV.reduce(function (s, v) { return s + v; }, 0), NPV = SUMPV - INV;
    var NPV_LOW = PV.reduce(function (s, v) { return s + v; }, 0) * CF_LOW / CF - INV;
    var PAYBACK = INV / CF;
    if (SUMPV.toFixed(2) !== '33.70' || NPV.toFixed(2) !== '3.70' || NPV_LOW.toFixed(2) !== '-2.62' || PAYBACK !== 3.75 || PV[4].toFixed(2) !== '5.98') throw new Error('business-case: data drifted');
    var N = notes('business-case', [
      ['t', '# Making a Business Case'],
      ['t2', 'Aoi Mori, team lead at Hoshi Coffee: open a second café?'],
      ['', ''],
      ['c', '# The cash flows (¥ millions)'],
      ['c1', '- Year 0: invest 30 (fit-out, machines, deposit)'],
      ['c2', '- Years 1–5: net cash in 8 a year'],
      ['', ''],
      ['p', '# Payback'],
      ['p1', '- 30 ÷ 8 = 3.75 years (ignores timing)'],
      ['', ''],
      ['n', '# Net present value at 6%'],
      ['n1', '- Year t is worth 8 ÷ 1.06^t today'],
      ['n2', '- Sum 33.70 − 30 = NPV +3.70'],
      ['', ''],
      ['s', '# Sensitivity'],
      ['s1', '- Cash in 6.5 a year → NPV −2.62'],
      ['', ''],
      ['r', '# Get it approved'],
      ['r1', '- One page: problem, numbers, risks, ask'],
      ['r2', '- Ringi (稟議): approvers review and stamp in turn'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Decide on cash, timing and risk']
    ]);
    var X0 = 30, DX = 72, BW = 46, YB = 186, K = 5;
    var cx = function (i) { return X0 + i * DX + (DX - BW) / 2; };
    var html = st.I('base', X0, YB, '', { w: DX * 6, cls: 'taccounting-base' }) +
      st.I('b0', cx(0), YB, '<span class="taccounting-inbar">−30.0</span>', { w: BW, h: INV * K, cls: 'taccounting-bar red' });
    for (var i = 0; i <= YEARS; i++) html += st.I('y' + i, X0 + i * DX, i ? YB + 6 : YB + INV * K + 6, T('Year {n}', { n: i }), { w: DX, cls: 'taccounting-lbl' });
    for (var j = 1; j <= YEARS; j++) {
      html += st.I('b' + j, cx(j), YB - CF * K, '', { w: BW, h: CF * K, cls: 'taccounting-bar green' }) +
        st.I('p' + j, cx(j) + 6, YB - PV[j - 1] * K, '', { w: BW - 12, h: PV[j - 1] * K, cls: 'taccounting-bar purple' }) +
        st.I('v' + j, X0 + j * DX, YB - CF * K - 19, '+8.0', { w: DX, cls: 'taccounting-val' }) +
        st.I('pv' + j, X0 + j * DX, YB - CF * K - 19, PV[j - 1].toFixed(2), { w: DX, cls: 'taccounting-val taccounting-pvv' });
    }
    html += st.I('pay', X0 + DX, 250, '<span class="taccounting-tag amber">Payback 3.75 years</span>', { w: DX * 5, cls: 'taccounting-chips' }) +
      st.I('rate', X0 + DX, 250, '<span class="taccounting-tag purple">Present value at 6%: ¥8.0M in year 5 = ¥5.98M today</span>', { w: DX * 5, cls: 'taccounting-chips' }) +
      st.I('ask', 474, 14, '<div class="hd">proposal: second café</div>' +
        '<div class="taccounting-ln"><span>Investment (year 0)</span><b>¥30.0M</b></div>' +
        '<div class="taccounting-ln"><span>Net cash in, years 1–5</span><b>¥8.0M a year</b></div>' +
        '<div class="taccounting-ln"><span>Hurdle rate</span><b>6%</b></div>', { w: 310, cls: 'card blue' }) +
      st.I('npv', 474, 150, '<div class="hd">net present value</div>' +
        '<div class="taccounting-ln"><span>Present value of cash in</span><b>¥33.70M</b></div>' +
        '<div class="taccounting-ln"><span>NPV = −30.00 + 33.70</span><b class="taccounting-pos">+¥3.70M</b></div>', { w: 310, cls: 'card green' }) +
      st.I('sens', 474, 262, '<div class="hd">what if sales are weaker?</div>' +
        '<div class="taccounting-ln"><span>Cash in ¥6.5M a year</span><b class="taccounting-neg">NPV −¥2.62M</b></div>', { w: 310, cls: 'card red' }) +
      st.I('one', 474, 150, '<div class="hd">one-page proposal</div><div class="taccounting-chips">' +
        '<span class="chip blue">Problem</span><span class="chip green">Numbers</span><span class="chip red">Risks</span><span class="chip amber">Ask + date</span></div>' +
        '<div class="taccounting-note" style="margin-top:6px">Risks: sales forecast, rent rise, hiring baristas.</div>', { w: 310, cls: 'card purple' }) +
      st.I('ringi', 474, 150, '<div class="hd">ringi (稟議) route</div><div class="taccounting-stamps">' +
        '<span id="taccounting-p1-s0">Aoi</span><span id="taccounting-p1-s1">Section chief</span><span id="taccounting-p1-s2">Dept. head</span><span id="taccounting-p1-s3">CFO</span></div>', { w: 310, cls: 'card amber' }) +
      st.moral('Decide on cash, timing and risk: payback, NPV and a sensitivity test');
    var BARS = 'base b0 ' + list('y', 6) + ' ' + list('b', 6, 1);
    var stamps = function (a, on) {
      for (var k = 0; k < 4; k++) {
        var id = 'taccounting-p1-s' + k;
        if (!on) a.rm(id, 'taccounting-on');
        else (function (idk, d) { a.later(d, function () { a.add(idk, 'taccounting-on'); }); })(id, 350 * k);
      }
    };
    S.push({
      level: 'pro', id: 'business-case', title: 'Making a Business Case', pillar: 'Investment', file: 'business-case.md',
      tag: 'Turn an idea into numbers a manager can approve: <b>cash flows</b>, <b>payback</b>, <b>NPV</b>, a <b>sensitivity</b> test, and a ringi.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'c', 'c1'), say: 'Aoi, a team lead at Hoshi Coffee, proposes a second café. Year 0: it costs <b>¥30M</b> to open.', run: function (a) {
          st.paint(a, 'base b0 y0 ask'); stamps(a, false);
        }, wait: 3400 },
        { line: N.at('c2'), say: 'She expects <b>¥8M</b> of net cash a year for 5 years, after rent, staff and beans.', run: function (a) {
          st.paint(a, BARS + ' ' + list('v', 6, 1) + ' ask'); stamps(a, false);
        }, wait: 3400 },
        { line: N.at('p', 'p1'), say: '<b>Payback</b>: ¥30M ÷ ¥8M = 3.75 years. Easy to explain, but it ignores timing and any cash after payback.', run: function (a) {
          st.paint(a, BARS + ' ' + list('v', 6, 1) + ' ask pay'); stamps(a, false);
        }, wait: 3800 },
        { line: N.at('n', 'n1'), say: 'Money later is worth less than money now. At Hoshi’s <b>6% hurdle rate</b>, year 5’s ¥8M is worth only ¥5.98M today.', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate'); stamps(a, false);
        }, wait: 4000 },
        { line: N.at('n2'), say: 'Add the present values: ¥33.70M. <b>NPV</b> = −¥30M + ¥33.70M = <b>+¥3.70M</b>. Positive, so it beats the 6% hurdle.', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate npv'); stamps(a, false); a.flash(st.id('npv'));
        }, wait: 4000 },
        { line: N.at('s', 's1'), say: 'Now test the key assumption: at <b>¥6.5M</b> a year the NPV is <b>−¥2.62M</b>. The decision hangs on the sales forecast.', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate npv sens'); stamps(a, false); a.flash(st.id('sens'));
        }, wait: 4000 },
        { line: N.at('r', 'r1'), say: 'Aoi writes <b>one page</b>: the problem, the numbers, the risks and the ask. She proposes a 6-month review of actual sales.', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate one'); stamps(a, false);
        }, wait: 3800 },
        { line: N.at('r2'), say: 'In many Japanese companies the proposal travels as a <b>ringi</b> (稟議): each approver reviews it and stamps it in turn.', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate ringi'); stamps(a, true);
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'Good cases show <b>cash, timing and risk</b>. Approvers trust an honest downside more than a perfect forecast.', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask ringi moral'); stamps(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Reading a Japanese Earnings Summary ======================= */
  (function () {
    var st = stage('taccounting-p2-');
    /* ¥ millions, April–December cumulative; prior year in brackets */
    var R = [['sales', 'Net sales', 46200, 42000], ['op', 'Operating profit', 3600, 3000], ['ord', 'Ordinary profit', 3700, 3200], ['np', 'Profit attributable to owners of parent', 2400, 2000]];
    var FC = { sales: 62000, op: 4500 };
    var yoy = function (r) { return (Math.round((r[2] - r[3]) / r[3] * 1000) / 10).toFixed(1); };
    var Y = R.map(yoy);
    var M0 = (R[1][3] / R[0][3] * 100).toFixed(1), M1 = (R[1][2] / R[0][2] * 100).toFixed(1);
    var PS = (R[0][2] / FC.sales * 100).toFixed(1), PO = (R[1][2] / FC.op * 100).toFixed(1);
    if (Y.join(' ') !== '10.0 20.0 15.6 20.0' || M0 !== '7.1' || M1 !== '7.8' || PS !== '74.5' || PO !== '80.0') throw new Error('kessan-tanshin: data drifted');
    var fmt = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var N = notes('kessan-tanshin', [
      ['t', '# Reading a Japanese Earnings Summary'],
      ['t2', 'Sakura Foods (fictional), Q3, ¥ millions'],
      ['', ''],
      ['w', '# What it is'],
      ['w1', '- Kessan tanshin (決算短信): results summary'],
      ['w2', '- Listed companies post it on TDnet (TSE)'],
      ['w3', '- Year ends in March; Q3 = April–December'],
      ['', ''],
      ['y', '# Year on year (YoY)'],
      ['y1', '- Net sales 46,200 (+10.0%)'],
      ['y2', '- Operating profit 3,600 (+20.0%)'],
      ['y3', '- Operating margin 7.1% → 7.8%'],
      ['', ''],
      ['f', '# Full-year forecast (業績予想)'],
      ['f1', '- Sales 62,000 · operating profit 4,500'],
      ['f2', '- Progress (進捗率): 74.5% and 80.0%'],
      ['f3', '- Watch seasonality and forecast revisions'],
      ['', ''],
      ['e', '# Go deeper'],
      ['e1', '- Securities report (有価証券報告書) on EDINET'],
      ['e2', '- IFRS companies show no ordinary profit'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- YoY, margins, progress, then cash']
    ]);
    var html = st.I('doc', 20, 12, '<div class="hd">Sakura Foods K.K. (fictional)</div><div class="taccounting-q">Q3 results summary · Japanese GAAP · consolidated · ¥ millions</div>', { w: 440, cls: 'card gray' }) +
      st.I('per', 20, 84, '<span class="taccounting-tag blue">April–December (9 months) · year ends 31 March</span>', { w: 440, cls: 'taccounting-chips' }) +
      st.I('th', 20, 116, '<div class="taccounting-p2-row taccounting-p2-th"><span></span><span>Apr–Dec</span><span>YoY</span></div>', { w: 440 });
    R.forEach(function (r, i) {
      html += st.I('r' + i, 20, 138 + i * 40, '<div class="taccounting-p2-row"><span>' + r[1] + '</span><b>' + fmt(r[2]) + '</b><span class="taccounting-tag green">+' + Y[i] + '%</span></div>', { w: 440 });
    });
    html += st.I('fc', 20, 304, '<div class="hd">full-year forecast (業績予想)</div>' +
        '<div class="taccounting-ln"><span>Net sales</span><b>62,000</b></div>' +
        '<div class="taccounting-ln"><span>Operating profit</span><b>4,500</b></div>', { w: 440, cls: 'card purple' }) +
      st.I('mg', 480, 12, '<div class="hd">operating margin</div><div class="taccounting-big">7.1% → 7.8%</div><div class="taccounting-q">profit grew twice as fast as sales</div>', { w: 300, cls: 'card green' }) +
      st.I('pr', 480, 120, '<div class="hd">progress vs forecast</div>' +
        '<div class="taccounting-prog"><span>Net sales</span><i><em style="width:74.5%"></em><u></u></i><b>74.5%</b></div>' +
        '<div class="taccounting-prog"><span>Operating profit</span><i><em style="width:80%"></em><u></u></i><b>80.0%</b></div>' +
        '<div class="taccounting-q">marker = 75%, three quarters of the year</div>', { w: 300, cls: 'card amber' }) +
      st.I('cau', 480, 250, '<div class="hd">before you conclude</div><div class="taccounting-note">Is Q4 seasonally strong or weak? Was the forecast <b>revised</b> (修正)?</div>', { w: 300, cls: 'card red' }) +
      st.I('src', 480, 250, '<div class="hd">go deeper</div><div class="taccounting-note">Annual securities report (有価証券報告書) on <b>EDINET</b>. Companies on IFRS show no ordinary profit.</div>', { w: 300, cls: 'card blue' }) +
      st.moral('Read YoY, margins and progress against the forecast, then check the cash');
    var TB = 'doc per th ' + list('r', 1);
    S.push({
      level: 'pro', id: 'kessan-tanshin', title: 'Reading a Japanese Earnings Summary', pillar: 'Japan market', file: 'kessan-tanshin.md',
      tag: 'A <b>kessan tanshin</b> (決算短信) in five minutes: year-on-year change, margins, and <b>progress against the forecast</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'w', 'w1', 'w2'), say: 'Listed Japanese companies publish a <b>kessan tanshin</b> (決算短信), a results summary, on the stock exchange’s TDnet. Here is a fictional one.', run: function (a) {
          st.paint(a, 'doc');
        }, wait: 3800 },
        { line: N.at('w3'), say: 'Sakura Foods’ year ends in <b>March</b>, as at many Japanese companies. Q3 figures are cumulative: April to December.', run: function (a) {
          st.paint(a, 'doc per');
        }, wait: 3600 },
        { line: N.at('y', 'y1'), say: 'Net sales: ¥46,200M, <b>+10.0%</b> year on year (YoY), against the same nine months last year.', run: function (a) {
          st.paint(a, TB);
        }, wait: 3400 },
        { line: N.at('y2', 'y3'), say: 'Operating profit grew <b>20.0%</b>, twice as fast as sales, so the operating margin rose from 7.1% to 7.8%. Ordinary profit and profit attributable to owners of the parent follow.', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg'); a.flash(st.id('mg'));
        }, wait: 4400 },
        { line: N.at('f', 'f1'), say: 'The summary also shows the company’s own <b>full-year forecast</b> (業績予想): sales ¥62,000M, operating profit ¥4,500M.', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc');
        }, wait: 3800 },
        { line: N.at('f2'), say: '<b>Progress rate</b> (進捗率): operating profit 3,600 ÷ 4,500 = <b>80.0%</b> after three quarters, ahead of a simple 75% pace. Sales are at 74.5%.', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr'); a.flash(st.id('pr'));
        }, wait: 4200 },
        { line: N.at('f3'), say: 'Careful: many businesses are <b>seasonal</b>, so Q4 may be strong or weak. Check whether the forecast was revised, and why.', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr cau');
        }, wait: 3800 },
        { line: N.at('e', 'e1', 'e2'), say: 'For the full picture, including cash flow, read the annual <b>securities report</b> (有価証券報告書) on EDINET. Companies on IFRS show no ordinary profit.', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr src');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: 'Five minutes with a tanshin: <b>YoY</b>, <b>margins</b>, <b>progress</b> against the forecast, then the cash. Check the official filing before any decision.', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Your Team's Budget Season ======================= */
  (function () {
    var st = stage('taccounting-p3-');
    var HEAD = 6, LOADED = 9.0, MONTH = 0.6, BONUS = 0.9; /* per person: 12 × 0.6 + 2 × 0.9 = 9.0 (example) */
    var CAT = [['ppl', 'People', 54.0, 'blue'], ['con', 'Contractors', 6.5, 'purple'], ['tool', 'Tools', 6.0, 'green'], ['trav', 'Travel', 2.0, 'amber'], ['trn', 'Training', 1.5, 'gray']];
    var TOTAL = CAT.reduce(function (s, c) { return s + c[2]; }, 0), TARGET = TOTAL * 0.9;
    var HIRE_FULL = 12 * MONTH + 2 * BONUS, HIRE_OCT = 6 * MONTH, CUT_A = HIRE_FULL - HIRE_OCT, CUT_B = 1.6;
    var AFTER = { ppl: 54.0 - CUT_A, con: 6.5 - CUT_B, tool: 6.0, trav: 2.0, trn: 1.5 };
    /* monthly people cost, April..March: 5 people, 6th from October; bonuses in June and December for the 5 */
    var MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    var PH = MONTHS.map(function (m, i) { return (i < 6 ? 5 : 6) * MONTH + (i === 2 || i === 8 ? 5 * BONUS : 0); });
    var PHSUM = PH.reduce(function (s, v) { return s + v; }, 0);
    var afterTotal = Object.keys(AFTER).reduce(function (s, k) { return s + AFTER[k]; }, 0);
    if (!near(HEAD * LOADED, 54) || !near(HIRE_FULL, LOADED) || !near(TOTAL, 70) || !near(TARGET, 63) || !near(CUT_A, 5.4) || !near(afterTotal, 63) || !near(PHSUM, AFTER.ppl) || !near(PH[8], 8.1)) throw new Error('team-budget: data drifted');
    var N = notes('team-budget', [
      ['t', '# Your Team’s Budget Season'],
      ['t2', 'Ren Ito, Kaze Systems (fictional), year April–March'],
      ['', ''],
      ['d', '# Draft: ¥70.0M'],
      ['d1', '- People 54.0 = 6 × 9.0 fully loaded (example)'],
      ['d2', '- Contractors 6.5 · tools 6.0 · travel 2.0 · training 1.5'],
      ['', ''],
      ['g', '# Target: −10% = ¥63.0M'],
      ['g1', '- Option A: 6th hire from October: −5.4'],
      ['g2', '- Option B: fewer contractor hours: −1.6'],
      ['g3', '- Rejected: cut all training (skills, morale)'],
      ['', ''],
      ['p', '# Phase it by month'],
      ['p1', '- People ¥3.0M a month, ¥3.6M from October'],
      ['p2', '- Bonus months: June and December (example)'],
      ['', ''],
      ['r', '# The review'],
      ['r1', '- Show the trade-offs, not just the total'],
      ['r2', '- Track actual vs budget every month'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- A budget is a plan with choices']
    ]);
    var X0 = 40, KB = 10, BY = 62, BH = 44;
    var html = '', x = X0;
    CAT.forEach(function (c) {
      html += st.I(c[0], x, BY, '', { w: c[2] * KB, h: BH, cls: 'taccounting-bar taccounting-seg ' + c[3] });
      x += c[2] * KB;
    });
    html += st.I('tot', X0, 30, '<b id="taccounting-p3-tt">Draft ¥70.0M</b>', { w: 300, cls: 'taccounting-note' }) +
      st.I('ppll', X0 + 10, BY + 13, 'People ¥54.0M · 77%', { w: 300, cls: 'taccounting-note taccounting-onbar' }) +
      st.I('leg', X0, 114, '<span class="chip blue">People</span><span class="chip purple" id="taccounting-p3-lc">Contractors ¥6.5M</span><span class="chip green">Tools ¥6.0M</span><span class="chip amber">Travel ¥2.0M</span><span class="chip gray">Training ¥1.5M</span>', { w: 720, cls: 'taccounting-chips' }) +
      st.I('tgt', X0 + TARGET * KB - 1, BY - 12, '', { w: 3, h: BH + 24, cls: 'taccounting-tline' }) +
      st.I('tgtl', X0 + TARGET * KB - 160, 30, '<span class="taccounting-tag red">Target ¥63.0M</span>', { w: 160, cls: 'taccounting-chips taccounting-right' });
    var opt = function (k, xx, hd, cut, risk, t) {
      return st.I(k, xx, 164, '<div class="hd">' + hd + '</div><div class="taccounting-big">' + cut + '</div><div class="taccounting-q">' + risk + '</div>', { w: 240, cls: 'card ' + t });
    };
    html += opt('oa', 20, 'A · 6th hire from October', '−¥5.4M', 'Risk: the new project starts slower.', 'blue') +
      opt('ob', 280, 'B · fewer contractor hours', '−¥1.6M', 'Risk: the team covers more support work.', 'purple') +
      opt('oc', 540, 'Rejected · no training', '−¥1.5M', 'Skills and morale would pay the price.', 'gray') +
      st.I('ok', 20, 290, '<span class="taccounting-tag green">70.0 − 5.4 − 1.6 = 63.0 ✓ on target</span>', { w: 500, cls: 'taccounting-chips' });
    var PX = 70, PDX = 58, PBW = 38, PY = 372, PK = 11;
    PH.forEach(function (v, i) {
      html += st.I('m' + i, PX + i * PDX, PY - v * PK, '', { w: PBW, h: v * PK, cls: 'taccounting-bar ' + (i === 2 || i === 8 ? 'amber' : 'blue') }) +
        st.I('ml' + i, PX + i * PDX - 10, PY + 3, MONTHS[i], { w: PBW + 20, cls: 'taccounting-lbl' });
    });
    html += st.I('mb', PX + 2 * PDX - 40, PY - PH[2] * PK - 24, '<span class="taccounting-tag amber">bonus</span>', { w: PBW + 80, cls: 'taccounting-chips' }) +
      st.I('mb2', PX + 8 * PDX - 40, PY - PH[8] * PK - 24, '<span class="taccounting-tag amber">bonus</span>', { w: PBW + 80, cls: 'taccounting-chips' }) +
      st.I('mh', PX + 6 * PDX - 40, PY - PH[6] * PK - 24, '<span class="taccounting-tag blue">+1 hire</span>', { w: PBW + 80, cls: 'taccounting-chips' }) +
      st.I('rev', 290, 150, '<div class="hd">budget review</div><div class="taccounting-note">Show the options and risks, not just the total. Then compare actual with budget <b>every month</b>.</div>', { w: 490, cls: 'card green' }) +
      st.moral('A budget is a plan with choices: show the trade-offs, then track it');
    var BAR = 'ppl con tool trav trn tot leg';
    var PHASE = list('m', 12) + ' ' + list('ml', 12) + ' mb mb2 mh';
    var lay = function (a, cut) {
      var xx = X0;
      CAT.forEach(function (c) {
        var v = cut ? AFTER[c[0]] : c[2];
        a.css(st.id(c[0]), 'left', xx + 'px'); a.css(st.id(c[0]), 'width', (v * KB) + 'px'); xx += v * KB;
      });
      a.text('taccounting-p3-tt', cut ? 'New total ¥63.0M' : 'Draft ¥70.0M');
      a.text('taccounting-p3-lc', cut ? 'Contractors ¥4.9M' : 'Contractors ¥6.5M');
      a.text(st.id('ppll'), cut ? 'People ¥48.6M' : 'People ¥54.0M · 77%');
    };
    S.push({
      level: 'pro', id: 'team-budget', title: 'Your Team’s Budget Season', pillar: 'Planning', file: 'team-budget.md',
      tag: 'Build a team budget, meet a <b>−10% target</b> with clear trade-offs, and <b>phase</b> it by month.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'd'), say: 'Ren Ito leads a 6-person team at Kaze Systems (fictional). The year runs April to March. His draft budget: <b>¥70.0M</b>.', run: function (a) {
          st.paint(a, BAR); lay(a, false);
        }, wait: 3600 },
        { line: N.at('d1', 'd2'), say: 'People are <b>¥54.0M</b>, 77% of it: 6 × ¥9.0M <b>fully loaded</b>, meaning salary, bonuses, the employer’s social insurance and benefits (example figure).', run: function (a) {
          st.paint(a, BAR + ' ppll'); lay(a, false); a.flash(st.id('ppl'));
        }, wait: 4200 },
        { line: N.at('g'), say: 'Finance asks every team for <b>−10%</b>: a target of ¥63.0M. Ren must find ¥7.0M.', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl'); lay(a, false); a.flash(st.id('tgtl'));
        }, wait: 3600 },
        { line: N.at('g1'), say: 'Option A: start the planned 6th hire in <b>October</b>, not April. Six months of pay and no bonus in the first half-year: <b>−¥5.4M</b>.', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl oa'); lay(a, false);
        }, wait: 4000 },
        { line: N.at('g2'), say: 'Option B: fewer contractor hours, <b>−¥1.6M</b>. ¥70.0M − 5.4 − 1.6 = <b>¥63.0M</b>: on target.', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl oa ob ok'); lay(a, true);
        }, wait: 3800 },
        { line: N.at('g3'), say: 'Cutting all training would also save ¥1.5M, but skills and morale would pay. Ren <b>keeps it</b> and says why.', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl oa ob oc ok'); lay(a, true);
        }, wait: 3800 },
        { line: N.at('p', 'p1', 'p2'), say: 'Then he <b>phases</b> it by month: people cost ¥3.0M a month, ¥3.6M from October, with bonus months in June and December (example).', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl ' + PHASE); lay(a, true);
        }, wait: 4200 },
        { line: N.at('r', 'r1', 'r2'), say: 'In the budget review he shows the <b>trade-offs</b>, not just the total. Each month he will compare actual with budget.', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl rev ' + PHASE); lay(a, true); a.flash(st.id('rev'));
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'A budget is a <b>plan with choices</b>. Name the trade-offs, phase it honestly, then track it.', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl moral ' + PHASE); lay(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'business-case': {
      facts: [
        ['Payback period', 'how long until cumulative cash in repays the investment'],
        ['Hurdle rate', 'the minimum return the company asks of a project, set by finance'],
        ['Present value', 'future cash ÷ (1 + rate)^years: what it is worth today'],
        ['NPV (正味現在価値)', 'present value of cash in − investment; above zero beats the hurdle rate'],
        ['Sensitivity analysis', 'changing one assumption to see how the result moves'],
        ['Ringi (稟議)', 'a Japanese approval document that circulates to approvers, who review and stamp it, often after informal agreement (根回し)']
      ],
      pitfalls: [
        'An optimistic forecast with no downside case.',
        'Counting profit instead of cash, or forgetting the deposit and working capital.',
        'Skipping nemawashi (根回し): in Japan, surprising approvers in the formal step can stall a good case.'
      ],
      uses: [
        'Asking for budget for a new system, tool or hire.',
        'Comparing build vs buy for software.',
        'Deciding whether to open a site, launch a service or enter a market.'
      ],
      interview: [
        { q: 'A project has a 3-year payback but a negative NPV. How?', a: 'Payback ignores the time value of money and any cash after payback. If the cash in stops soon after payback, or the hurdle rate is high, discounted value can fall short of the investment.' },
        { q: 'How do you make a business case credible?', a: 'Show the assumptions openly, a base and a downside case, the main risks with mitigations, and a clear ask with a review point to check actuals.' }
      ]
    },
    'kessan-tanshin': {
      facts: [
        ['Kessan tanshin (決算短信)', 'the stock exchange’s results summary format, published by listed companies each quarter'],
        ['TDnet', 'the Tokyo Stock Exchange’s timely disclosure system where tanshin are posted'],
        ['Securities report (有価証券報告書)', 'the full annual statutory report, filed on EDINET (run by the Financial Services Agency)'],
        ['Profit attributable to owners of parent', '親会社株主に帰属する当期純利益: group profit after the minority owners’ share'],
        ['Progress rate (進捗率)', 'year-to-date result ÷ full-year forecast'],
        ['Forecast revision (業績予想の修正)', 'companies announce when they change their forecast']
      ],
      pitfalls: [
        'Judging progress by a straight 25% per quarter in a seasonal business.',
        'Comparing ordinary profit with a company reporting under IFRS, which has no such line.',
        'Using a summary alone for an investment decision: read the full filings and check the official source.'
      ],
      uses: [
        'Preparing for a meeting with a listed client or partner.',
        'Checking a customer’s health before a large contract.',
        'Following competitors’ results each quarter.'
      ],
      interview: [
        { q: 'Q3 operating profit is at 80% of the full-year forecast. Is the company beating its forecast?', a: 'Maybe. 80% after three quarters is ahead of a 75% straight-line pace, but I would check seasonality in past years, one-off items, and whether management revised or explained the forecast.' },
        { q: 'Where would you find a Japanese listed company’s full annual statements?', a: 'In its securities report (有価証券報告書) on EDINET, and usually in the investor relations section of its website.' }
      ]
    },
    'team-budget': {
      facts: [
        ['Fully loaded cost', 'salary plus bonuses, employer social insurance, benefits and sometimes space and equipment'],
        ['Phasing', 'spreading the annual budget across months as the costs will really fall'],
        ['Fiscal year', 'many Japanese companies run April–March, so budgets are set in winter and spring'],
        ['Bonuses (賞与)', 'many Japanese companies pay them twice a year, often in summer and winter'],
        ['Run-rate', 'the monthly cost at the end of the year, which carries into next year']
      ],
      pitfalls: [
        'Budgeting salaries only and forgetting employer costs.',
        'Spreading cost evenly by twelve when bonuses and hires are lumpy.',
        'Cutting what is easy (training) instead of what matters least.',
        'Forgetting the run-rate: an October hire costs half this year but a full year next year.'
      ],
      uses: [
        'Preparing your team’s annual budget request.',
        'Answering a mid-year request to cut spend.',
        'Explaining a monthly over-spend that is really a phasing difference.'
      ],
      interview: [
        { q: 'Finance asks you to cut 10%. How do you approach it?', a: 'List options with savings and risks, prefer delays and efficiency over cuts that damage capability, show the run-rate effect on next year, and agree the trade-offs with my manager before the review.' },
        { q: 'Your team is ¥2M over budget in June. Is that bad?', a: 'Check phasing first: June may hold the summer bonus or an annual licence that the budget placed elsewhere. If it is real over-spend, explain the cause and the plan to recover.' }
      ]
    }
  });
})();

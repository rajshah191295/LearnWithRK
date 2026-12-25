/* Fashion & Apparel track: Advanced lessons (level 'adv'): risks, regulations, digital and AI use cases.
 * 1. Markdown timing and price optimisation  2. Online returns and AI size advice
 * 3. Traceability, labels and supply-chain risk.
 * Uses the stage kit window.TFASHION from core.js (paint() shows exactly the listed keys, so every step
 * paints its full end state). Notes lines are found by fixed keys with at(). Every number on stage comes from
 * the fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
 * People, companies and figures are fictional examples; laws are named only where the facts are settled. */
(function () {
  'use strict';
  var K = window.TFASHION;
  var yen = K.yen, ym = K.ym, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];
  var sideOf = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Markdown timing ======================= */
  (function () {
    var st = K.stage('tfashion-a1-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('markdown-timing', [
      ['h1', '# 2,000 coats left in week 10 of 16'],
      ['px', 'Ticket ¥20,000 · cost ¥7,000 (already paid)'],
      ['', ''],
      ['h2', '# Plan A: wait, then cut deep'],
      ['pa', 'Full price to week 13 · 50% off from week 14'],
      ['h3', '# Plan B: cut early and shallow'],
      ['pb', '20% off from week 11 · 40% off from week 14'],
      ['left', 'Left at the end → jobber at ¥2,000 each'],
      ['', ''],
      ['h4', '# Price optimisation model'],
      ['model', 'Inputs: sales, stock, weeks left, price response'],
      ['rules', 'Rules: price floor, brand rules, sale calendar'],
      ['', ''],
      ['take', '→ Early, shallow markdowns usually beat late, deep ones']
    ]);
    var at = nt.at;
    var START = 2000, TICKET = 20000, COST = 7000, JOB = 2000;
    var WK = [11, 12, 13, 14, 15, 16];
    /* weekly units sold and the price each week (model estimates for a fictional coat) */
    var PA = { u: [100, 90, 80, 400, 350, 300], p: [1, 1, 1, 0.5, 0.5, 0.5] };
    var PB = { u: [200, 190, 180, 380, 330, 290], p: [0.8, 0.8, 0.8, 0.6, 0.6, 0.6] };
    var calc = function (P) {
      var sold = sum(P.u), rev = sum(P.u.map(function (u, k) { return u * TICKET * P.p[k]; }));
      var lft = START - sold;
      return { sold: sold, left: lft, rev: rev, job: lft * JOB, total: rev + lft * JOB };
    };
    var A = calc(PA), B = calc(PB), GAIN = B.total - A.total;
    if (A.sold !== 1320 || A.left !== 680 || A.total !== 17260000 || B.sold !== 1570 || B.left !== 430 || B.total !== 21980000 ||
      GAIN !== 4720000 || START * COST !== 14000000) throw new Error('markdown-timing: data');
    var X0 = 120, DX = 62, BW = 40, SCL = 0.25;
    var rows = { a: 190, b: 340 };
    var hy = function (v) { return Math.round(v * SCL); };
    var bx = function (k) { return X0 + k * DX; };
    var row = function (t, P, R, tone) {
      return I(t + 'lab', 16, rows[t] - 60, '<b>' + (t === 'a' ? 'Plan A' : 'Plan B') + '</b>', { w: 96, cls: 'tfashion-blab ' + tone }) +
        I(t + 'ax', X0 - 10, rows[t], '', { w: 6 * DX, h: 2, cls: 'tfashion-axis' }) +
        P.u.map(function (u, k) {
          var off = Math.round((1 - P.p[k]) * 100);
          return I(t + 'b' + k, bx(k), rows[t] - hy(u), '<span>' + n(u) + '</span>', { w: BW, h: hy(u), cls: 'tfashion-col tfashion-vbar ' + (off ? (off >= 50 ? 'red' : 'amber') : 'green') }) +
            I(t + 'p' + k, bx(k) - 10, rows[t] + 4, off ? '−' + off + '%' : 'Full', { w: BW + 20, cls: 'tfashion-tick' });
        }).join('') +
        I(t + 'res', 484, rows[t] - 92, K.tile('Cash in', ym(R.total), F('sold {0} · left {1}', n(R.sold), n(R.left))), { w: 108, cls: 'tfashion-tile ' + tone });
    };
    var rowKeys = function (t) { return [t + 'lab', t + 'ax'].concat(range(6).map(function (k) { return t + 'b' + k + ' ' + t + 'p' + k; })).join(' '); };
    var axis = 'wk ' + K.keys('wl', 6);
    S.push({
      level: 'adv', id: 'markdown-timing', title: 'Markdown Timing and Price Optimisation', pillar: 'Pricing', file: 'markdown-timing.md',
      tag: 'The same 2,000 coats bring in <b>' + ym(GAIN) + ' more</b> when the markdown starts early and shallow instead of late and deep.',
      code: nt.code,
      html:
        I('wk', 16, 30, 'Week', { w: 96, cls: 'tfashion-cap' }) +
        WK.map(function (w, k) { return I('wl' + k, bx(k) - 10, 30, String(w), { w: BW + 20, cls: 'tfashion-mon' }); }).join('') +
        row('a', PA, A, 'blue') + row('b', PB, B, 'green') +
        I('t0', 600, 236, K.tile('Coats left', n(START), F('{0} weeks to sell them', WK.length)), { w: 188, cls: 'tfashion-tile gray' }) +
        I('t1', 600, 310, K.tile('Cost already paid', ym(START * COST, 1), 'sunk: it does not change the choice'), { w: 188, cls: 'tfashion-tile purple' }) +
        I('gain', 600, 236, K.tile('Plan B brings in', '+' + ym(GAIN), F('{0} vs {1}', ym(B.total), ym(A.total))), { w: 188, cls: 'tfashion-tile green' }) +
        I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
        /* the model */
        I('mi0', 30, 70, K.node('Sales history', 'by SKU, store, week'), { w: 150, h: 50, cls: 'tfashion-node blue' }) +
        I('mi1', 30, 132, K.node('Stock and weeks left', 'what must clear'), { w: 150, h: 50, cls: 'tfashion-node blue' }) +
        I('mi2', 30, 194, K.node('Price response', 'sales vs price'), { w: 150, h: 50, cls: 'tfashion-node blue' }) +
        I('mm', 240, 120, K.node('Optimisation model', 'tries many price paths'), { w: 150, h: 76, cls: 'tfashion-node purple' }) +
        I('mo', 450, 120, K.node('Recommended markdown', 'per SKU and week'), { w: 130, h: 76, cls: 'tfashion-node green' }) +
        I('mh', 440, 220, K.node('Merchandiser approves', 'or overrides'), { w: 150, h: 56, cls: 'tfashion-node amber' }) +
        LL.svg(st.W('w0', 'M 180 95 L 236 140') + st.W('w1', 'M 180 157 L 236 157') + st.W('w2', 'M 180 219 L 236 176') +
          st.W('w3', 'M 390 158 L 446 158') + st.W('w4', 'M 515 196 L 515 216')) +
        I('rules', 30, 282, li('<b>Guardrails:</b> a price floor, brand rules (some brands never discount), the store sale calendar, and no cutting a style while it is still being chased.'), { w: 550, cls: 'card amber tfashion-card' }) +
        I('moral', 0, 392, '<span>Early, shallow markdowns usually beat late, deep ones</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'px'), say: F('Week 10 of a 16-week season: <b>{0} coats</b> are still in stock at {1}. Six weeks to sell them.', n(START), yen(TICKET)), run: function (a) {
          side(a, 'The markdown decision', ['When to cut the price, and how far?', 'Every week waited is a selling week lost.']);
          st.paint(a, axis + ' side t0 t1');
        }, wait: 3600 },
        { line: at('px'), say: F('The cost, {0}, is already paid: it is <b>sunk</b>. The only question is how much cash the remaining coats bring in.', ym(START * COST, 1)), run: function (a) {
          side(a, 'Sunk cost', ['Ignore what was paid.', 'Compare future cash only.']);
          st.paint(a, axis + ' side t0 t1');
          a.flash(st.id('t1'));
        }, wait: 3800 },
        { line: at('h2', 'pa'), say: 'Plan A waits: <b>full price</b> to week 13 (sales keep falling), then <b>50% off</b> for the last three weeks.', run: function (a) {
          side(a, 'Plan A', ['Hope demand comes back.', 'Then a deep cut at the end.']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' side');
        }, wait: 3800 },
        { line: at('left'), say: F('Plan A sells {0}; <b>{1} coats</b> are left and go to a jobber (a stock buyer) at {2}. Cash: <b>{3}</b>.', n(A.sold), n(A.left), yen(JOB), ym(A.total)), run: function (a) {
          side(a, 'Plan A result', [F('Sales {0}', ym(A.rev)), F('Jobber {0}', ym(A.job))]);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares side');
        }, wait: 3800 },
        { line: at('h3', 'pb'), say: 'Plan B cuts early: <b>20% off</b> from week 11, while demand is still alive, then 40% off from week 14.', run: function (a) {
          side(a, 'Plan B', ['A small cut doubles weekly sales here.', 'More weeks at a good price.']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' side');
        }, wait: 3800 },
        { line: at('left'), say: F('Plan B sells <b>{0}</b>, leaves {1}, and brings in <b>{2}</b>.', n(B.sold), n(B.left), ym(B.total)), run: function (a) {
          side(a, 'Plan B result', [F('Sales {0}', ym(B.rev)), F('Jobber {0}', ym(B.job))]);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' bres side');
        }, wait: 3800 },
        { line: at('pb', 'left'), say: F('Plan B wins by <b>{0}</b>: the coats sold while people still wanted coats, and fewer went to the jobber.', ym(GAIN)), run: function (a) {
          side(a, 'Why B wins', ['Demand fades as the season ends.', 'A late cut sells into a falling market.']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' bres side gain');
          a.flash(st.id('gain'));
        }, wait: 4000 },
        { line: at('h4', 'model'), say: '<b>Price optimisation</b> software does this for every SKU and store: it estimates how sales respond to price and tries many paths.', run: function (a) {
          st.paint(a, 'mi0 mi1 mi2 mm mo w0 w1 w2 w3');
          a.send(st.id('mm'), st.id('mo'), '%');
        }, wait: 4200 },
        { line: at('rules'), say: 'People stay in charge: the model proposes, a <b>merchandiser approves</b>, inside guardrails set by the brand.', run: function (a) {
          st.paint(a, 'mi0 mi1 mi2 mm mo mh w0 w1 w2 w3 w4 rules');
        }, wait: 4200 },
        { line: at('take'), say: 'The lesson holds without software: act <b>while demand is alive</b>. Waiting for a miracle costs the most.', run: function (a) {
          side(a, 'Takeaway', ['Decide on future cash, not sunk cost.', 'Cut early and shallow; leave less for clearance.']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' bres side gain moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'markdown-timing': {
        facts: [['Markdown', 'A permanent price cut to clear stock; a promotion is temporary.'],
          ['Sunk cost', 'Money already spent that no decision can recover; it should not drive the choice.'],
          ['Price elasticity', 'How much the units sold change when the price changes.'],
          ['Jobber', 'A trader who buys leftover stock in bulk at a low price.'],
          ['Price optimisation', 'Software that estimates price response and recommends the markdown path that earns the most.']],
        pitfalls: ['Waiting for full-price sales to recover late in the season.',
          'Judging a markdown by the margin per unit instead of the total cash it brings in.',
          'Letting a model cut prices on a style that is being chased or that the brand never discounts.'],
        uses: ['Weekly markdown meetings in the second half of a season.', 'Choosing clearance paths: markdown, outlet, jobber.',
          'Business cases for price optimisation software.'],
        interview: [{ q: 'Why is the cost already paid for leftover stock irrelevant to the markdown decision?',
          a: 'It is sunk: it is the same whatever you do next. The right choice is the price path that brings in the most future cash from the remaining units.' }]
      }
    });
  })();

  /* ======================= 2. Online returns and AI size advice ======================= */
  (function () {
    var st = K.stage('tfashion-a2-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('returns-fit', [
      ['h1', '# Kaze Mode online store (fictional), one month'],
      ['orders', '10,000 orders · 3,000 returned (30%)'],
      ['', ''],
      ['h2', '# The cost of one return'],
      ['cost', 'Return shipping + inspection and repacking + resale loss'],
      ['why', 'Reasons: too small, too big, looks different, quality, changed mind'],
      ['brk', 'Bracketing: order M and L, send one back'],
      ['', ''],
      ['h3', '# AI size advice'],
      ['ai', 'Uses height, usual size, past keeps and returns'],
      ['eff', 'Fit returns −30% → 495 fewer returns a month'],
      ['grade', 'Returned items graded A / B / C, fast'],
      ['', ''],
      ['take', '→ Most returns are about fit: fix fit, not only the policy']
    ]);
    var at = nt.at;
    var ORD = 10000, RATE = 0.3, RET = Math.round(ORD * RATE);
    var COSTS = [['Return shipping', 700], ['Inspection and repacking', 700], ['Resale loss (average)', 800]];
    var PER = sum(COSTS.map(function (c) { return c[1]; })), MONTH = RET * PER;
    var WHY = [['Too small', 0.30, 'red'], ['Too big', 0.25, 'red'], ['Looks different', 0.20, 'amber'], ['Quality', 0.10, 'gray'], ['Changed mind', 0.15, 'gray']];
    var FIT = WHY[0][1] + WHY[1][1], FIT_N = Math.round(RET * FIT), CUT = 0.3, SAVED = Math.round(FIT_N * CUT), SAVE_Y = SAVED * PER;
    if (RET !== 3000 || PER !== 2200 || MONTH !== 6600000 || Math.abs(sum(WHY.map(function (w) { return w[1]; })) - 1) > 1e-9 ||
      FIT_N !== 1650 || SAVED !== 495 || SAVE_Y !== 1089000) throw new Error('returns-fit: data');
    /* reason bars */
    var RX = 170, RY = 70, RH = 34, RW = 360;
    var why = range(5).map(function (k) { return 'rl' + k + ' rb' + k; }).join(' ');
    /* cost bar */
    var CX = 30, CY = 120, CW = 540;
    var cx = [];
    COSTS.reduce(function (x, c, k) { cx[k] = x; return x + c[1]; }, 0);
    var html =
      /* funnel */
      I('f0', 30, 90, K.tile('Orders', n(ORD)), { w: 160, cls: 'tfashion-tile blue' }) +
      I('f1', 230, 90, K.tile('Kept', n(ORD - RET), pct(1 - RATE)), { w: 160, cls: 'tfashion-tile green' }) +
      I('f2', 230, 186, K.tile('Returned', n(RET), pct(RATE)), { w: 160, cls: 'tfashion-tile red' }) +
      LL.svg(st.W('fw0', 'M 190 120 L 226 120') + st.W('fw1', 'M 190 130 C 210 130, 205 214, 226 214') +
        st.W('aw0', 'M 175 210 L 213 210') + st.W('aw1', 'M 362 210 L 428 210')) +
      /* cost of one return */
      I('ccap', CX, CY - 32, F('One return costs {0}', yen(PER)), { w: 400, cls: 'tfashion-cap' }) +
      COSTS.map(function (c, k) {
        return I('c' + k, CX + Math.round(cx[k] / PER * CW), CY, '<span>' + yen(c[1]) + '</span>', { w: Math.round(c[1] / PER * CW) - 2, h: 40, cls: 'tfashion-seg ' + ['blue', 'purple', 'red'][k] }) +
          I('cl' + k, CX + Math.round(cx[k] / PER * CW), CY + 46, c[0], { w: Math.round(c[1] / PER * CW) - 2, cls: 'tfashion-xl' });
      }).join('') +
      I('cm', CX, 230, K.tile('Returns cost per month', yen(MONTH), F('{0} × {1}', n(RET), yen(PER))), { w: 260, cls: 'tfashion-tile red' }) +
      /* reasons */
      I('rcap', 30, 36, F('Why {0} items came back', n(RET)), { w: 400, cls: 'tfashion-cap' }) +
      WHY.map(function (w, k) {
        return I('rl' + k, 16, RY + k * RH, w[0], { w: RX - 26, cls: 'tfashion-xl tfashion-rl' }) +
          I('rb' + k, RX, RY + k * RH, '<span>' + pct(w[1]) + '</span>', { w: Math.round(w[1] / 0.3 * RW * 0.9), h: RH - 8, cls: 'tfashion-bar ' + w[2] });
      }).join('') +
      I('fit', RX, RY + 5 * RH + 8, F('Fit: {0} of returns = {1} items', pct(FIT), n(FIT_N)), { w: 300, cls: 'tfashion-tag red' }) +
      /* bracketing */
      I('bk0', 30, 90, K.node('Order', 'M + L of one jacket'), { w: 145, h: 60, cls: 'tfashion-node blue' }) +
      I('bk1', 217, 90, K.node('Try both at home', 'L fits'), { w: 145, h: 60, cls: 'tfashion-node gray' }) +
      I('bk2', 404, 90, K.node('Return M', 'one more return'), { w: 145, h: 60, cls: 'tfashion-node red' }) +
      LL.svg(st.W('bw0', 'M 175 120 L 213 120') + st.W('bw1', 'M 362 120 L 400 120')) +
      /* AI size advice */
      I('ai0', 30, 180, K.node('Your height, usual size', 'and brands you wear'), { w: 145, h: 60, cls: 'tfashion-node blue' }) +
      I('ai1', 217, 180, K.node('Size model', 'learns from keeps and returns'), { w: 145, h: 60, cls: 'tfashion-node purple' }) +
      I('ai2', 432, 180, K.node('“We suggest L”', 'most people like you kept L'), { w: 145, h: 60, cls: 'tfashion-node green' }) +
      I('save', 30, 266, K.tile('Fewer returns a month', n(SAVED), F('{0} fit returns × {1}', n(FIT_N), pct(CUT))), { w: 200, cls: 'tfashion-tile green' }) +
      I('save2', 250, 266, K.tile('Saved per month', yen(SAVE_Y), F('{0} × {1}', n(SAVED), yen(PER))), { w: 200, cls: 'tfashion-tile green' }) +
      /* grading */
      I('g0', 30, 80, K.node('A: as new', 'back on sale this week'), { w: 170, h: 56, cls: 'tfashion-node green' }) +
      I('g1', 215, 80, K.node('B: small fault', 'outlet or second-hand'), { w: 170, h: 56, cls: 'tfashion-node amber' }) +
      I('g2', 400, 80, K.node('C: damaged', 'recycle'), { w: 170, h: 56, cls: 'tfashion-node red' }) +
      I('glev', 30, 160, li('Other levers: real measurements and model photos, “runs small” notes from reviews, and a return fee, which cuts returns but also cuts orders.'), { w: 540, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>Most returns are about fit: fix fit, not only the policy</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'adv', id: 'returns-fit', title: 'Online Returns and AI Size Advice', pillar: 'Digital', file: 'returns-fit.md',
      tag: 'Every return costs <b>' + yen(PER) + '</b>, and more than half are about <b>fit</b>, which data can predict.',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'orders'), say: F('An online store ships <b>{0}</b> orders a month, and <b>{1}</b> come back. In fashion e-commerce, high return rates are normal.', n(ORD), n(RET)), run: function (a) {
          side(a, 'Free returns', ['Customers try clothes at home.', 'The store pays for what comes back.']);
          st.paint(a, 'f0 f1 f2 fw0 fw1 side');
        }, wait: 3600 },
        { line: at('h2', 'cost'), say: F('One return costs <b>{0}</b>: shipping back, inspection and repacking, and the loss when an item can no longer sell at full price.', yen(PER)), run: function (a) {
          side(a, 'Cost per return', ['Resale loss: some items come back late, worn or out of season.']);
          st.paint(a, 'ccap ' + K.keys('c', 3) + ' ' + K.keys('cl', 3) + ' side');
        }, wait: 4000 },
        { line: at('cost'), say: F('Across the month that is <b>{0}</b>, before counting the customer service time.', yen(MONTH)), run: function (a) {
          side(a, 'Per month', [F('{0} returns', n(RET)), F('× {0} each', yen(PER))]);
          st.paint(a, 'ccap ' + K.keys('c', 3) + ' ' + K.keys('cl', 3) + ' cm side');
          a.flash(st.id('cm'));
        }, wait: 3600 },
        { line: at('why'), say: F('Why do items come back? <b>Too small</b> and <b>too big</b> together are {0}: fit is the biggest reason.', pct(FIT)), run: function (a) {
          side(a, 'Return reasons', ['Customers pick a reason when they send it back.', 'Fit leads by far.']);
          st.paint(a, 'rcap ' + why + ' fit side');
        }, wait: 4000 },
        { line: at('brk'), say: 'Unsure of their size, many customers <b>bracket</b>: they order two sizes and return one. The return is planned from the start.', run: function (a) {
          side(a, 'Bracketing', ['A sign customers do not trust the size chart.', 'Doubles picking and shipping.']);
          st.paint(a, 'bk0 bk1 bk2 bw0 bw1 side');
        }, wait: 3800 },
        { line: at('h3', 'ai'), say: '<b>AI size advice</b> learns from millions of orders: which size people of a similar build, who wear similar brands, <b>kept</b>.', run: function (a) {
          side(a, 'Size model', ['Learns from keeps and returns.', 'Gets better as data grows.', 'Customers can ignore it.']);
          st.paint(a, 'bk0 bk1 bk2 bw0 bw1 ai0 ai1 ai2 aw0 aw1 side');
          a.send(st.id('ai1'), st.id('ai2'), 'L');
        }, wait: 4000 },
        { line: at('eff'), say: F('If the advice cuts fit returns by {0}, that is <b>{1} fewer returns</b> and about <b>{2}</b> saved every month.', pct(CUT), n(SAVED), yen(SAVE_Y)), run: function (a) {
          side(a, 'The business case', ['Measure with an A/B test:', 'half the visitors see the advice.']);
          st.paint(a, 'ai0 ai1 ai2 aw0 aw1 save save2 side');
          a.flash(st.ids('save save2'));
        }, wait: 4000 },
        { line: at('grade'), say: 'Returns that do come back must be <b>graded fast</b>: an A-grade coat back on sale this week is worth more than next month.', run: function (a) {
          side(a, 'Speed matters', ['Seasonal value falls every week.', 'Grade, restock, or route out.']);
          st.paint(a, 'g0 g1 g2 side');
        }, wait: 3800 },
        { line: at('grade'), say: 'Other levers: honest photos and measurements, review notes like “runs small”, and return fees, which have a cost of their own.', run: function (a) {
          side(a, 'Trade-off', ['A return fee lowers returns,', 'but some customers stop ordering.']);
          st.paint(a, 'g0 g1 g2 glev side');
        }, wait: 4000 },
        { line: at('take'), say: 'Tightening the policy treats the symptom. Most returns start with <b>fit</b>, and better data and content can prevent them.', run: function (a) {
          side(a, 'Takeaway', ['Measure the reasons.', 'Fix fit and content first.']);
          st.paint(a, 'rcap ' + why + ' fit side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'returns-fit': {
        facts: [['Return rate', 'Returned items ÷ items shipped (or returned orders ÷ orders): define which one you report.'],
          ['Bracketing', 'Ordering several sizes or colours to keep one and return the rest.'],
          ['Reverse logistics', 'Everything that happens after a return: transport, inspection, grading, restocking.'],
          ['Size recommendation', 'A model that suggests a size from body data, brand history and past keeps and returns.'],
          ['A/B test', 'Show a change to half the visitors and compare results with the other half.']],
        pitfalls: ['Counting a return fee’s savings without counting the orders it loses.',
          'Training a size model on sales only, without the returns that show which size did not fit.',
          'Leaving returned stock unsorted for weeks while its season ends.'],
        uses: ['Business cases for fit technology.', 'Designing return reason codes that analysts can use.',
          'Planning reverse-logistics capacity after big sale events.'],
        interview: [{ q: 'A size tool vendor claims returns will fall 30%. How would you test the claim?',
          a: 'Run an A/B test: half of visitors see the size advice, half do not, for enough weeks. Compare fit-related returns and conversion between the groups, not the total return rate before and after, which seasons and promotions distort.' }]
      }
    });
  })();

  /* ======================= 3. Traceability, labels and supply-chain risk ======================= */
  (function () {
    var st = K.stage('tfashion-a3-');
    var I = st.I, side = sideOf(st);
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var nt = K.notes('supply-chain-risk', [
      ['h1', '# One T-shirt, five tiers'],
      ['t0', 'Brand → sewing factory (tier 1) → fabric mill (tier 2)'],
      ['t1', '→ yarn spinner (tier 3) → cotton farm and gin (tier 4)'],
      ['vis', 'Visibility falls with every tier'],
      ['', ''],
      ['h2', '# Due diligence loop'],
      ['dd', 'Map → assess risk → act → track → report'],
      ['laws', 'Laws and guidelines make it a duty, not a choice'],
      ['', ''],
      ['h3', '# Labels in Japan'],
      ['lbl', 'Fibre content, care symbols, who is responsible'],
      ['', ''],
      ['h4', '# Tools'],
      ['tools', 'Supplier mapping, fibre testing, digital product passport'],
      ['', ''],
      ['take', '→ You cannot manage a risk in a tier you cannot see']
    ]);
    var at = nt.at;
    /* tiers: [key, title, sub, share of suppliers known (Kumo Apparel, fictional), tone] */
    var T = [['b', 'Brand', 'Kumo Apparel', 1, 'blue'],
      ['t1', 'Tier 1', 'sewing factory', 1, 'green'],
      ['t2', 'Tier 2', 'fabric mill', 0.7, 'green'],
      ['t3', 'Tier 3', 'yarn spinner', 0.3, 'amber'],
      ['t4', 'Tier 4', 'cotton farm, gin', 0.05, 'red']];
    var RISKS = [['r1', 'Fire safety', 1], ['r2', 'Chemicals', 2], ['r3', 'Forced labour', 4]];
    if (T.length !== 5 || T[3][3] !== 0.3 || T[4][3] !== 0.05) throw new Error('supply-chain-risk: data');
    var NX = 24, DX = 156, NW = 132, NY = 70, NH = 58;
    var tx = function (k) { return NX + k * DX; };
    var VB = 262, VH = 70;
    var chain = T.map(function (t) { return 'n' + t[0]; }).join(' ') + ' ' + range(4).map(function (k) { return 'cw' + k; }).join(' ');
    var vis = range(5).map(function (k) { return 'v' + k + ' vl' + k; }).join(' ') + ' vax vcap';
    var dd = ['Map', 'Assess risk', 'Act', 'Track', 'Report'];
    var DC = [300, 240], DR = 105;
    var dpos = function (k) { var ang = -Math.PI / 2 + k * 2 * Math.PI / 5; return [Math.round(DC[0] + DR * Math.cos(ang)), Math.round(DC[1] + DR * Math.sin(ang))]; };
    var html =
      LL.svg(range(4).map(function (k) { return st.W('cw' + k, 'M ' + (tx(k) + NW) + ' ' + (NY + NH / 2) + ' L ' + (tx(k + 1) - 4) + ' ' + (NY + NH / 2)); }).join('') +
        st.W('ring', 'M ' + DC[0] + ' ' + (DC[1] - DR) + ' A ' + DR + ' ' + DR + ' 0 1 1 ' + (DC[0] - 1) + ' ' + (DC[1] - DR), { cls: 'dashed', marker: 'none' })) +
      T.map(function (t, k) {
        var h = Math.round(t[3] * VH);
        return I('n' + t[0], tx(k), NY, K.node(t[1], t[2]), { w: NW, h: NH, cls: 'tfashion-node ' + t[4] }) +
          I('v' + k, tx(k) + 36, VB - h, '<span>' + pct(t[3]) + '</span>', { w: 60, h: Math.max(h, 2), cls: 'tfashion-col tfashion-vbar ' + t[4] }) +
          I('vl' + k, tx(k), VB + 6, t[1], { w: NW, cls: 'tfashion-xl' });
      }).join('') +
      I('vax', NX, VB, '', { w: 5 * DX - 24, h: 2, cls: 'tfashion-axis' }) +
      I('vcap', NX, VB + 26, 'Share of suppliers the brand can name (fictional)', { w: 520, cls: 'tfashion-cap' }) +
      RISKS.map(function (r) { return I(r[0], tx(r[2]) + 4, NY + NH + 8, '⚠ ' + r[1], { w: NW - 8, cls: 'tfashion-tag red' }); }).join('') +
      dd.map(function (d, k) { var p = dpos(k); return I('d' + k, p[0] - 60, p[1] - 18, d, { w: 120, cls: 'tfashion-tag ' + ['blue', 'amber', 'green', 'purple', 'gray'][k] }); }).join('') +
      I('dcap', 200, 228, 'Due diligence', { w: 200, cls: 'tfashion-cap tfashion-c' }) +
      I('laws', 16, 60, '<table class="tfashion-tbl tfashion-law"><tr><th>Where</th><th>Rule</th><th>What it asks</th></tr>' +
        '<tr><td>Japan</td><td>Government guidelines on human rights in supply chains (2022)</td><td>Companies identify and address human-rights risks with suppliers.</td></tr>' +
        '<tr><td>USA</td><td>Uyghur Forced Labor Prevention Act (2022)</td><td>Goods made wholly or partly in Xinjiang are presumed made with forced labour unless the importer proves otherwise.</td></tr>' +
        '<tr><td>EU</td><td>Ecodesign rules (2024)</td><td>Large companies may not destroy unsold clothing and footwear; product passports are planned.</td></tr>' +
        '<tr><td>OECD</td><td>Due diligence guidance for garment and footwear</td><td>The step-by-step loop that many brands follow.</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      I('lbl', 30, 70, '<div class="tfashion-label"><b>Cotton 60% · Polyester 40%</b><span class="tfashion-care">◯ ⊡ △ ▭ ◻</span><small>Responsible: Kumo Apparel Co. · 03-0000-0000</small></div>', { w: 260, cls: 'tfashion-lbl' }) +
      I('lbltxt', 320, 70, li(F('Japan’s <b>Household Goods Quality Labeling Act</b> ({0}) requires clothing to show <b>fibre content</b>, <b>care symbols</b> and the name and contact of who is responsible.', '家庭用品品質表示法')) +
        li('Since December 2016 the care symbols follow <b>JIS L 0001</b>, aligned with the international ISO 3758 set.'), { w: 260, cls: 'card blue tfashion-card' }) +
      I('tl0', 30, 90, K.node('Supplier mapping', 'every tier, every site'), { w: 170, h: 60, cls: 'tfashion-node blue' }) +
      I('tl1', 215, 90, K.node('Fibre testing', 'checks where cotton grew'), { w: 170, h: 60, cls: 'tfashion-node purple' }) +
      I('tl2', 400, 90, K.node('Digital product passport', 'data carried by a QR code'), { w: 170, h: 60, cls: 'tfashion-node green' }) +
      I('tlnote', 30, 176, li('AI helps read audit reports and news about suppliers in many languages, but a person still decides what to do about a supplier.'), { w: 540, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('note', 16, 312, '', { w: 768, cls: 'card gray tfashion-card' }) +
      I('moral', 0, 392, '<span>You cannot manage a risk in a tier you cannot see</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'adv', id: 'supply-chain-risk', title: 'Traceability, Labels and Supply-Chain Risk', pillar: 'Risk', file: 'supply-chain-risk.md',
      tag: 'Brands know their sewing factories well, but the biggest risks often sit <b>three or four tiers</b> down, where they can see least.',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 't0', 't1'), say: 'A cotton T-shirt passes through <b>five tiers</b>: the brand, the sewing factory, the fabric mill, the yarn spinner and the cotton farm.', run: function (a) {
          note(a, 'Each tier is a different company, often in a different country.');
          st.paint(a, chain + ' note');
        }, wait: 3800 },
        { line: at('vis'), say: 'The brand can name all its <b>tier-1</b> factories, but only 30% of spinners and 5% of farms behind them.', run: function (a) {
          note(a, '<b>Tier 1:</b> direct contracts and audits. <b>Deeper tiers:</b> suppliers of suppliers, often unknown.');
          st.paint(a, chain + ' ' + vis + ' note');
        }, wait: 4000 },
        { line: at('vis'), say: 'Risks sit along the whole chain: <b>building safety</b> at factories, <b>chemicals</b> at mills and dye houses, <b>forced labour</b> in fibre.', run: function (a) {
          note(a, 'The tiers the brand sees least carry some of the worst risks.');
          st.paint(a, chain + ' r1 r2 r3 ' + vis + ' note');
        }, wait: 4000 },
        { line: at('h2', 'dd'), say: 'Responsible brands run a <b>due diligence loop</b>: map suppliers, assess risk, act, track results and report, then repeat.', run: function (a) {
          side(a, 'The loop', ['Start with the highest risks.', 'Work with suppliers to fix problems; leaving is a last resort.']);
          st.paint(a, 'ring ' + K.keys('d', 5) + ' dcap side');
        }, wait: 4000 },
        { line: at('laws'), say: 'Rules make it a duty: Japan’s 2022 <b>guidelines</b>, the US <b>forced-labour</b> import law, and EU rules against <b>destroying unsold clothes</b>.', run: function (a) {
          st.paint(a, 'laws');
        }, wait: 4800 },
        { line: at('h3', 'lbl'), say: 'Every garment sold in Japan carries a <b>quality label</b>: fibre content, care symbols and who is responsible.', run: function (a) {
          side(a, 'The label', ['Wrong fibre content is a legal problem.', 'Test fabric before labels are printed.']);
          st.paint(a, 'lbl lbltxt side');
        }, wait: 4200 },
        { line: at('h4', 'tools'), say: 'Tools help: <b>supplier mapping</b> platforms, <b>fibre tests</b> that check where cotton grew, and <b>digital product passports</b>.', run: function (a) {
          side(a, 'Digital tools', ['Data from every tier, joined by item.']);
          st.paint(a, 'tl0 tl1 tl2 side');
        }, wait: 4000 },
        { line: at('tools'), say: 'AI can read thousands of audit reports and news items about suppliers, but <b>people decide</b> what to do about a supplier.', run: function (a) {
          side(a, 'AI, with care', ['Flags risks early.', 'Can be wrong: check sources.']);
          st.paint(a, 'tl0 tl1 tl2 tlnote side');
        }, wait: 4000 },
        { line: at('take'), say: 'The first step is always the same: <b>see deeper</b> into the chain. You cannot manage a risk in a tier you cannot see.', run: function (a) {
          note(a, 'Map the tiers, act on the biggest risks first, and keep the evidence.');
          st.paint(a, chain + ' r1 r2 r3 ' + vis + ' note moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'supply-chain-risk': {
        facts: [['Tier 1 / 2 / 3 / 4', 'Sewing factory / fabric mill / yarn spinner / raw fibre: each a step further from the brand.'],
          ['Due diligence', 'A repeating process to find, prevent and address harm in the supply chain.'],
          ['UFLPA', 'US Uyghur Forced Labor Prevention Act (2022): Xinjiang-linked goods are presumed made with forced labour.'],
          ['家庭用品品質表示法', 'Japan’s Household Goods Quality Labeling Act: clothing labels must show fibre content, care and who is responsible.'],
          ['JIS L 0001', 'Japan’s care-symbol standard since December 2016, aligned with ISO 3758.'],
          ['Digital product passport', 'Product data (materials, origin, care, recycling) linked to an item, planned under EU ecodesign rules.']],
        pitfalls: ['Auditing only tier-1 factories and calling the chain “checked”.',
          'Dropping a supplier at the first problem, which can leave workers worse off; fix first where possible.',
          'Printing labels from the tech pack before the fabric has been tested.'],
        uses: ['Preparing for customs or customer questions about where materials came from.', 'Building a supplier risk dashboard.',
          'Checking labels before goods are shipped to Japan.'],
        interview: [{ q: 'Why are deeper tiers often the riskiest part of an apparel supply chain?',
          a: 'The brand has no contract with them, so it rarely audits them and often cannot even name them. Yet fibre and fabric steps carry serious risks such as forced labour and chemical pollution, and laws increasingly hold the brand responsible.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();

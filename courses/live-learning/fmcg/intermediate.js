/* Consumer Goods & FMCG track: Intermediate lessons (level 'mid'): trade promotion maths, S&OP and demand
 * planning, and the maker's systems map (sample architecture) with its KPIs. Uses the kit window.TFMCG from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tfmcg- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFMCG;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];
  var sider = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Trade promotion: does the deal pay? ======================= */
  (function () {
    var st = K.stage('tfmcg-m1-');
    var I = st.I, side = sider(st);
    var nt = K.notes('trade-promotion', [
      ['h1', '# Trade Promotion: Does the Deal Pay?'],
      ['base', 'Baseline: what would sell with no promotion'],
      ['lift', 'Uplift: extra cases in the promotion week'],
      ['dip', '- Post-promotion dip: shoppers stocked up'],
      ['cann', '- Cannibalisation: sales taken from our own brands'],
      ['', ''],
      ['h2', '# Cost and return'],
      ['cost', 'Cost = discount × all promoted cases + fees'],
      ['gain', 'Gain = net extra cases × gross profit per case'],
      ['roi', 'ROI = (gain − cost) ÷ cost'],
      ['', ''],
      ['h3', '# Redesign'],
      ['fix', 'Smaller discount + display: less cost, similar lift'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Count only what would not have sold anyway']
    ]);
    var at = nt.at;
    /* Karin Chips at Sakura Market, cases per week; promotion in week 3 */
    var BASE = 100, GP = 780;                     /* gross profit per case: net ¥1,560 − cost ¥780 */
    var A = [100, 100, 220, 80, 90, 100];          /* design A: ¥30 off a bag (¥360 a case) + ¥30,000 display fee */
    var CANN_A = 15, DISC_A = 360, FEE_A = 30000;
    var PROMO_B = 200, DIP_B = 10, CANN_B = 10, DISC_B = 180, FEE_B = 20000;   /* design B: ¥15 off + ¥20,000 fee */
    var LIFT_A = A[2] - BASE, DIP_A = (BASE - A[3]) + (BASE - A[4]);
    var INC_A = LIFT_A - DIP_A - CANN_A;
    var COST_A = A[2] * DISC_A + FEE_A, GAIN_A = INC_A * GP;
    var ROI_A = (GAIN_A - COST_A) / COST_A;
    var SUBSIDY = BASE * DISC_A;
    var INC_B = (PROMO_B - BASE) - DIP_B - CANN_B;
    var COST_B = PROMO_B * DISC_B + FEE_B, GAIN_B = INC_B * GP;
    var ROI_B = (GAIN_B - COST_B) / COST_B;
    if (LIFT_A !== 120 || DIP_A !== 30 || INC_A !== 75 || COST_A !== 109200 || GAIN_A !== 58500 || SUBSIDY !== 36000 ||
      Math.round(ROI_A * 100) !== -46 || INC_B !== 80 || COST_B !== 56000 || GAIN_B !== 62400 || Math.round(ROI_B * 100) !== 11) throw new Error('trade-promotion: data');
    var Y0 = 320, X0 = 40, DX = 84, CW = 50, SC = 1;
    var wk = range(6);
    var base = wk.map(function (k) { return 'b' + k; }).join(' ');
    var lab = wk.map(function (k) { return 'w' + k; }).join(' ');
    var frame = 'axis bl cap ' + lab;
    var tiles = 't0 t1 t2';
    var rate = function (r) { return (r < 0 ? '−' : '+') + Math.abs(Math.round(r * 100)) + '%'; };
    S.push({
      level: 'mid', id: 'trade-promotion', title: 'Trade Promotion: Does the Deal Pay?', pillar: 'Promotion', file: 'trade-promotion.md',
      tag: 'A promotion pays only if the <b>extra</b> cases earn more than the discount given on <b>all</b> cases.',
      code: nt.code,
      html:
        I('cap', X0 - 10, 22, 'Karin Chips at Sakura Market, cases per week (dashed line: baseline ' + BASE + ')', { w: 520, cls: 'tfmcg-cap' }) +
        I('axis', X0 - 10, Y0, '', { w: 6 * DX + 6, h: 2, cls: 'tfmcg-axis' }) +
        wk.map(function (k) {
          var x = X0 + k * DX, h = Math.min(A[k], BASE) * SC;
          return I('b' + k, x, Y0 - h, '<span class="tfmcg-bin">' + Math.min(A[k], BASE) + '</span>', { w: CW, h: h, cls: 'tfmcg-col blue' }) +
            I('w' + k, x - 4, Y0 + 6, 'W' + (k + 1), { w: CW + 8, cls: 'tfmcg-tag gray' });
        }).join('') +
        I('up', X0 + 2 * DX, Y0 - A[2] * SC, '<span class="tfmcg-bv">+' + LIFT_A + '</span>', { w: CW, h: LIFT_A * SC, cls: 'tfmcg-col green' }) +
        I('d3', X0 + 3 * DX, Y0 - BASE * SC, '<span class="tfmcg-bv">−' + (BASE - A[3]) + '</span>', { w: CW, h: (BASE - A[3]) * SC, cls: 'tfmcg-col red tfmcg-ghost' }) +
        I('d4', X0 + 4 * DX, Y0 - BASE * SC, '<span class="tfmcg-bv">−' + (BASE - A[4]) + '</span>', { w: CW, h: (BASE - A[4]) * SC, cls: 'tfmcg-col red tfmcg-ghost' }) +
        I('bl', X0 - 10, Y0 - BASE * SC - 1, '', { w: 6 * DX + 6, h: 2, cls: 'tfmcg-grid tfmcg-bline' }) +
        I('cann', X0 + 3 * DX, 64, 'Karin Light: −' + CANN_A + ' cases', { w: 160, cls: 'tfmcg-tag red' }) +
        I('t0', 30, 90, '', { w: 160, cls: 'tfmcg-tile amber' }) +
        I('t1', 210, 90, '', { w: 160, cls: 'tfmcg-tile green' }) +
        I('t2', 390, 90, '', { w: 160, cls: 'tfmcg-tile red' }) +
        I('cmp', 30, 210, '', { w: 520, cls: 'card gray tfmcg-card' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Count only the cases that would not have sold anyway</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'base'), say: 'Without a promotion, Sakura sells about <b>' + BASE + ' cases</b> of Karin Chips a week. That is the <b>baseline</b>.', run: function (a) {
          side(a, 'Baseline', ['Expected sales with no promotion.', 'Estimated from recent weeks without deals.']);
          st.paint(a, frame + ' ' + base + ' side');
        }, wait: 3600 },
        { line: at('lift'), say: 'Week 3: ¥30 off a bag plus an end-of-aisle display. Shoppers buy <b>' + A[2] + ' cases</b>: an uplift of <b>+' + LIFT_A + '</b>.', run: function (a) {
          side(a, 'Design A', ['¥30 off a bag (¥' + DISC_A + ' a case).', 'Display fee: ' + yen(FEE_A) + '.']);
          st.paint(a, frame + ' ' + base + ' up side');
          a.flash(st.id('up'));
        }, wait: 3800 },
        { line: at('dip'), say: 'Weeks 4 and 5 fall <b>below</b> baseline: shoppers filled their cupboards. The dip takes back <b>' + DIP_A + ' cases</b>.', run: function (a) {
          side(a, 'Post-promotion dip', ['W4: ' + A[3] + ' · W5: ' + A[4] + '.', 'Some of the uplift was only bought earlier.']);
          st.paint(a, frame + ' ' + base + ' up d3 d4 side');
        }, wait: 3800 },
        { line: at('cann'), say: 'Some shoppers switched from Hoshino’s own <b>Karin Light</b>: ' + CANN_A + ' cases. Net extra volume is only <b>' + INC_A + ' cases</b>.', run: function (a) {
          side(a, 'Net extra cases', [row('Uplift', '+' + LIFT_A) + row('Dip', '−' + DIP_A) + row('Cannibalised', '−' + CANN_A) + row('Net extra', INC_A, 'tfmcg-sum')]);
          st.paint(a, frame + ' ' + base + ' up d3 d4 cann side');
        }, wait: 4000 },
        { line: at('h2', 'cost'), say: 'The discount is paid on <b>all ' + A[2] + ' cases</b>, including the ' + BASE + ' that would have sold anyway. Cost: <b>' + yen(COST_A) + '</b>.', run: function (a) {
          st.text(a, 't0', K.tile('Cost', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + fee'));
          side(a, 'Where the cost goes', [yen(SUBSIDY) + ' is discount on baseline cases.', 'That money buys no extra sales.']);
          st.paint(a, 't0 side');
        }, wait: 4000 },
        { line: at('gain'), say: 'Each extra case earns <b>' + yen(GP) + '</b> of gross profit. ' + INC_A + ' × ' + yen(GP) + ' = <b>' + yen(GAIN_A) + '</b>.', run: function (a) {
          st.text(a, 't0', K.tile('Cost', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + fee'));
          st.text(a, 't1', K.tile('Gain', yen(GAIN_A), INC_A + ' × ' + yen(GP)));
          side(a, 'Gross profit per case', ['Net price ¥1,560 − cost ¥780.', 'Use profit, not sales value.']);
          st.paint(a, 't0 t1 side');
        }, wait: 3800 },
        { line: at('roi'), say: 'ROI = (' + yen(GAIN_A) + ' − ' + yen(COST_A) + ') ÷ ' + yen(COST_A) + ' = <b>' + rate(ROI_A) + '</b>. Sales looked great; the deal lost money.', run: function (a) {
          st.text(a, 't0', K.tile('Cost', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + fee'));
          st.text(a, 't1', K.tile('Gain', yen(GAIN_A), INC_A + ' × ' + yen(GP)));
          st.text(a, 't2', K.tile('ROI', rate(ROI_A), 'loses ' + yen(COST_A - GAIN_A)));
          side(a, 'Design A', ['A big spike in the chart.', 'A loss in the P&amp;L.']);
          st.paint(a, tiles + ' side');
          a.flash(st.id('t2'));
        }, wait: 4200 },
        { line: at('h3', 'fix'), say: 'Design B: <b>¥15 off</b> with the same display. Shoppers buy ' + PROMO_B + ' cases, net extra ' + INC_B + '. ROI: <b>' + rate(ROI_B) + '</b>.', run: function (a) {
          st.text(a, 't0', K.tile('Cost', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + fee'));
          st.text(a, 't1', K.tile('Gain', yen(GAIN_A), INC_A + ' × ' + yen(GP)));
          st.text(a, 't2', K.tile('ROI', rate(ROI_A), 'loses ' + yen(COST_A - GAIN_A)));
          st.text(a, 'cmp', hd('Design B: ¥15 off a bag + display') + row('Cost', PROMO_B + ' × ¥' + DISC_B + ' + ' + yen(FEE_B) + ' = ' + yen(COST_B)) +
            row('Gain', INC_B + ' × ' + yen(GP) + ' = ' + yen(GAIN_B)) + row('ROI', rate(ROI_B), 'tfmcg-sum'));
          side(a, 'Why B wins', ['The display drives most of the lift.', 'Half the discount on every case.']);
          st.paint(a, tiles + ' cmp side');
          a.flash(st.id('cmp'));
        }, wait: 4200 },
        { line: at('h4', 'take'), say: 'Judge every promotion by <b>net extra profit</b>, not by the size of the spike. Then keep the deals that pay.', run: function (a) {
          side(a, 'Takeaway', ['Baseline first.', 'Subtract dip and cannibalisation.', 'Discount counts on every case.']);
          st.paint(a, frame + ' ' + base + ' up d3 d4 cann side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'trade-promotion': {
        facts: [['Baseline', 'The volume expected with no promotion; usually estimated from non-promoted weeks.'],
          ['Uplift (incremental volume)', 'Promoted-period volume above baseline.'],
          ['Post-promotion dip', 'Lower sales after a deal, because shoppers bought ahead (pantry loading).'],
          ['Cannibalisation', 'Sales a promotion takes from the maker’s own other products.'],
          ['Promotion ROI', '(incremental gross profit − promotion cost) ÷ promotion cost.']],
        pitfalls: ['Judging a deal by promoted volume instead of incremental volume.',
          'Forgetting that the discount is also paid on baseline cases.',
          'Using sales value instead of gross profit for the gain.',
          'Ignoring forward buying by the retailer, which shows up as sell-in, not as shopper demand.'],
        uses: ['Post-event analysis of every promotion with the key-account team.', 'Building next year’s promotion calendar from deals that paid.',
          'Explaining to a buyer why a smaller discount with a display works better for both sides.'],
        interview: [{ q: 'A promotion doubled sales for one week. Is it a success?',
          a: 'Not yet. Compare with the baseline, subtract the post-promotion dip and cannibalisation of our own brands, then multiply the net extra cases by gross profit per case and compare with the full cost, including the discount on baseline cases and any fees.' }]
      }
    });
  })();

  /* ======================= 2. S&OP and demand planning ======================= */
  (function () {
    var st = K.stage('tfmcg-m2-');
    var I = st.I, side = sider(st);
    var nt = K.notes('sop-planning', [
      ['h1', '# S&OP: One Plan for Demand and Supply'],
      ['cycle', 'A fixed monthly cycle, five steps'],
      ['', ''],
      ['h2', '# Demand'],
      ['stat', '1. Statistical forecast from history'],
      ['rev', '2. Demand review: sales and marketing add promotions'],
      ['acc', 'Accuracy = 1 − Σ|forecast − actual| ÷ Σ actual'],
      ['bias', 'Bias = (Σ forecast − Σ actual) ÷ Σ actual'],
      ['', ''],
      ['h3', '# Supply'],
      ['sup', '3. Supply review: can the factory make it?'],
      ['pre', '4. Pre-S&OP: options for each gap'],
      ['exec', '5. Executive S&OP: decide, one number'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'One agreed plan beats four department plans']
    ]);
    var at = nt.at;
    /* last month, cases (thousands of cases is too big for a lesson: these are cases): [SKU, statistical, promo add, actual] */
    var SKU = [['Karin Chips', 900, 100, 1120], ['Karin Light', 300, 0, 240], ['Sora Green Tea', 800, 0, 880], ['Pika Protein Bar', 200, 0, 160]];
    var F = SKU.map(function (s) { return s[1] + s[2]; });
    var ACT = SKU.map(function (s) { return s[3]; });
    var ERR = SKU.map(function (s, k) { return Math.abs(F[k] - ACT[k]); });
    var SF = sum(F), SA = sum(ACT), SE = sum(ERR);
    var ACC = 1 - SE / SA, BIAS = (SF - SA) / SA;
    /* next month on the snack line: demand vs capacity, and the options */
    var NEXT = 2500, CAP = 2300, GAP = NEXT - CAP, OT = 150, PRE = 100, OTCOST = 450;   /* overtime ¥450 extra a case */
    if (SF !== 2300 || SA !== 2400 || SE !== 300 || ACC !== 0.875 || Math.round(BIAS * 1000) !== -42 || GAP !== 200 || OT + PRE < GAP || OT * OTCOST !== 67500) throw new Error('sop-planning: data');
    var STEPS = [['Data', 'statistical forecast', 'blue'], ['Demand review', 'sales + marketing', 'green'], ['Supply review', 'factory + buying', 'amber'], ['Pre-S&amp;OP', 'gaps + options', 'purple'], ['Executive', 'decide', 'red']];
    var nodes = range(5).map(function (k) { return 'n' + k; }).join(' ');
    var wires = '';
    range(4).forEach(function (k) { wires += st.W('a' + k, 'M ' + (20 + k * 110 + 98) + ' 73 L ' + (20 + (k + 1) * 110 - 2) + ' 73', { cls: 'tfmcg-wire' }); });
    var arr = 'a0 a1 a2 a3';
    var on = function (a, k) { st.mark(a, nodes, k === null ? '' : 'n' + k, 'tfmcg-on'); };
    var table = function (a, cols) {
      var head = '<div class="tfmcg-tr tfmcg-th"><span>SKU</span><span>Fcst</span>' + (cols > 1 ? '<span>Actual</span><span>|Err|</span>' : '') + '</div>';
      var body = SKU.map(function (s, k) {
        return '<div class="tfmcg-tr"><span>' + s[0] + '</span><span>' + F[k] + (s[2] ? '<em>+' + s[2] + '</em>' : '') + '</span>' + (cols > 1 ? '<span>' + ACT[k] + '</span><span>' + ERR[k] + '</span>' : '') + '</div>';
      }).join('');
      var foot = '<div class="tfmcg-tr tfmcg-tf"><span>Total</span><span>' + SF + '</span>' + (cols > 1 ? '<span>' + SA + '</span><span>' + SE + '</span>' : '') + '</div>';
      st.text(a, 'tbl', hd('Last month, cases') + head + body + foot);
    };
    var capbars = 'cd cc cdl ccl cgap';
    S.push({
      level: 'mid', id: 'sop-planning', title: 'S&OP: One Plan for Demand and Supply', pillar: 'Planning', file: 'sop-planning.md',
      tag: 'Sales and operations planning (<b>S&amp;OP</b>) turns many department guesses into <b>one agreed plan</b> each month.',
      code: nt.code,
      html:
        LL.svg(wires) +
        STEPS.map(function (s, k) { return I('n' + k, 20 + k * 110, 40, K.node((k + 1) + '. ' + s[0], s[1]), { w: 98, h: 66, cls: 'tfmcg-node ' + s[2] }); }).join('') +
        I('tbl', 20, 128, '', { w: 330, cls: 'card gray tfmcg-card' }) +
        I('ttl', 372, 112, 'Next month, snack line', { w: 180, cls: 'tfmcg-cap' }) +
        I('cd', 380, 330 - NEXT / 16, '<span class="tfmcg-bv">' + NEXT + '</span>', { w: 60, h: NEXT / 16, cls: 'tfmcg-col green' }) +
        I('cc', 470, 330 - CAP / 16, '<span class="tfmcg-bv">' + CAP + '</span>', { w: 60, h: CAP / 16, cls: 'tfmcg-col amber' }) +
        I('cdl', 372, 336, 'Demand', { w: 76, cls: 'tfmcg-xl' }) +
        I('ccl', 462, 336, 'Capacity', { w: 76, cls: 'tfmcg-xl' }) +
        I('cgap', 440, 134, 'gap ' + GAP, { w: 90, cls: 'tfmcg-tag red' }) +
        I('acc', 30, 330, '', { w: 150, cls: 'tfmcg-tile green' }) +
        I('bias', 196, 330, '', { w: 150, cls: 'tfmcg-tile amber' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>One agreed plan beats four department plans</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'cycle'), say: 'Every month Hoshino runs the same <b>five-step cycle</b>. Each step has an owner, a date and a meeting.', run: function (a) {
          side(a, 'Why a cycle', ['Sales want stock, the factory wants long runs, finance wants low stock.', 'S&amp;OP makes them agree.']);
          on(a, null);
          st.paint(a, nodes + ' ' + arr + ' side');
        }, wait: 3800 },
        { line: at('h2', 'stat'), say: 'Step 1: a <b>statistical forecast</b> from sales history, per SKU. Pure maths, no opinions yet.', run: function (a) {
          side(a, 'Statistical forecast', ['Trend and season from past sell-in and sell-out.', 'The neutral starting point.']);
          on(a, 0); table(a, 1);
          st.paint(a, nodes + ' ' + arr + ' tbl side');
        }, wait: 3600 },
        { line: at('rev'), say: 'Step 2: in the <b>demand review</b>, sales add a promotion for Karin Chips: <b>+' + SKU[0][2] + ' cases</b>. Every change needs a reason.', run: function (a) {
          side(a, 'Demand review', ['Promotions, listings, price changes.', 'Log who changed what, so you can learn later.']);
          on(a, 1); table(a, 1);
          st.paint(a, nodes + ' ' + arr + ' tbl side');
        }, wait: 3800 },
        { line: at('acc'), say: 'A month later the actuals arrive. Errors add up to <b>' + SE + ' cases</b> on ' + SA + ' sold: accuracy <b>' + pct(ACC, 1) + '</b>.', run: function (a) {
          side(a, 'Forecast accuracy', ['Weighted: big SKUs count more.', 'Error ' + SE + ' ÷ ' + SA + ' = ' + pct(SE / SA, 1) + '.']);
          on(a, null); table(a, 2);
          st.text(a, 'acc', K.tile('Accuracy', pct(ACC, 1), '1 − ' + SE + ' ÷ ' + SA));
          st.paint(a, nodes + ' ' + arr + ' tbl acc side');
        }, wait: 4000 },
        { line: at('bias'), say: 'Bias is <b>' + (BIAS * 100).toFixed(1).replace('-', '−') + '%</b>: too low in total. But the small, new items were forecast <b>too high</b>, a common optimism.', run: function (a) {
          side(a, 'Read the pattern', ['Karin Chips: under by ' + ERR[0] + '.', 'Light and Pika: over by ' + (ERR[1] + ERR[3]) + '.', 'Bias shows direction; accuracy shows size.']);
          on(a, null); table(a, 2);
          st.text(a, 'acc', K.tile('Accuracy', pct(ACC, 1), '1 − ' + SE + ' ÷ ' + SA));
          st.text(a, 'bias', K.tile('Bias', (BIAS * 100).toFixed(1).replace('-', '−') + '%', '(' + SF + ' − ' + SA + ') ÷ ' + SA));
          st.paint(a, nodes + ' ' + arr + ' tbl acc bias side');
        }, wait: 4200 },
        { line: at('h3', 'sup'), say: 'Step 3: next month’s demand on the snack line is <b>' + NEXT + ' cases</b>, but the line can make only <b>' + CAP + '</b>.', run: function (a) {
          side(a, 'Supply review', ['Capacity, materials and staff.', 'Gap: ' + GAP + ' cases.']);
          on(a, 2); table(a, 2);
          st.paint(a, nodes + ' ' + arr + ' tbl ttl ' + capbars + ' side');
          a.flash(st.id('cgap'));
        }, wait: 3800 },
        { line: at('pre'), say: 'Step 4: the planners prepare <b>options</b> with costs, so the leaders can choose rather than argue.', run: function (a) {
          side(a, 'Options for ' + GAP + ' cases', ['Make ' + PRE + ' early this month (spare capacity).', 'Overtime: ' + OT + ' cases, ' + yen(OT * OTCOST) + ' extra.', 'Or cut the promotion size.']);
          on(a, 3); table(a, 2);
          st.paint(a, nodes + ' ' + arr + ' tbl ttl ' + capbars + ' side');
        }, wait: 4000 },
        { line: at('exec'), say: 'Step 5: the executives pick <b>early build + overtime</b>. Sales, factory and finance now work to <b>one number</b>.', run: function (a) {
          side(a, 'Decision', [row('Early build', PRE) + row('Overtime', OT) + row('Covers', (PRE + OT) + ' ≥ ' + GAP, 'tfmcg-sum'), 'Recorded, with owners.']);
          on(a, 4); table(a, 2);
          st.paint(a, nodes + ' ' + arr + ' tbl ttl ' + capbars + ' side');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: 'S&amp;OP is a habit, not software: <b>same cycle, same numbers, one decision</b>, every month.', run: function (a) {
          side(a, 'Takeaway', ['Measure accuracy and bias.', 'Show options with costs.', 'Decide once, at the top.']);
          on(a, null);
          st.paint(a, nodes + ' ' + arr + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'sop-planning': {
        facts: [['S&OP', 'Sales and operations planning: a monthly process that agrees one demand and supply plan.'],
          ['Statistical forecast', 'A forecast made by a model from history (trend, season), before human changes.'],
          ['Weighted accuracy', '1 − Σ|forecast − actual| ÷ Σ actual; large SKUs count more.'],
          ['Bias', 'Whether forecasts lean high or low over time; should stay near zero.'],
          ['Forecast value added (FVA)', 'Whether each human change made the forecast better or worse than the model.']],
        pitfalls: ['Each department keeping its own forecast, so the factory builds to one number and sales sell to another.',
          'Only measuring accuracy: a forecast can be accurate in total while always too high on new items.',
          'Bringing problems to the executive meeting without options and costs.'],
        uses: ['Monthly planning calendar at a consumer goods maker.', 'Deciding overtime, early builds or smaller promotions when capacity is short.',
          'Reviewing which forecast changes added value.'],
        interview: [{ q: 'Forecast accuracy is good in total, yet stock of new products keeps piling up. Why?',
          a: 'Total accuracy hides direction and mix. Check bias per segment: new items are often forecast too high and big items too low, which cancel out in the total. Track bias by SKU group and measure the value added by each manual change.' }]
      }
    });
  })();

  /* ======================= 3. Systems map and maker KPIs ======================= */
  (function () {
    var st = K.stage('tfmcg-m3-');
    var I = st.I, side = sider(st);
    var nt = K.notes('maker-systems', [
      ['h1', '# The Maker’s Systems Map (sample architecture)'],
      ['erp', 'ERP: orders, invoices, stock, the official numbers'],
      ['edi', 'EDI: orders and invoices with wholesalers as data'],
      ['tpm', 'TPM: plans promotions, books and settles trade spend'],
      ['pos', 'Shared POS data + market panel data → data platform'],
      ['plan', 'Demand planning and BI read from the platform'],
      ['', ''],
      ['h2', '# KPIs a maker watches'],
      ['dist', 'Distribution: numeric = % of stores that stock it'],
      ['wdist', 'Weighted = % of category sales those stores make'],
      ['otif', 'OTIF = orders on time and in full ÷ all orders'],
      ['share', 'Market share = our sales ÷ category sales'],
      ['', ''],
      ['h3', '# Takeaway'],
      ['take', 'Connect shipment data with shopper data']
    ]);
    var at = nt.at;
    /* ten stores of a region: [category sales ¥M per month, stocks Karin Light?] */
    var STORES = [[9, 1], [8, 1], [7, 1], [6, 0], [5, 1], [4, 1], [3, 0], [3, 0], [3, 1], [2, 0]];
    var NSTOCK = STORES.filter(function (s) { return s[1]; }).length;
    var CAT = sum(STORES.map(function (s) { return s[0]; }));
    var CATIN = sum(STORES.filter(function (s) { return s[1]; }).map(function (s) { return s[0]; }));
    var ORDERS = 200, OTIF_OK = 184, LATE = 9, SHORT = 7;
    var MKT = 240, OURS = 72;    /* snack category ¥bn per year in the region panel, Hoshino share */
    if (NSTOCK !== 6 || CAT !== 50 || CATIN !== 36 || OTIF_OK + LATE + SHORT !== ORDERS || OURS * 10 !== MKT * 3) throw new Error('maker-systems: data');
    /* architecture nodes: [key, x, y, title, sub, tone] */
    var N = [['pos', 20, 52, 'Retailer POS', 'shopper sales', 'green'], ['panel', 20, 140, 'Market panel', 'category sales', 'green'],
      ['ord', 20, 250, 'Wholesalers', 'orders · invoices', 'blue'], ['erp', 214, 250, 'ERP', 'orders · stock · finance', 'purple'],
      ['tpm', 214, 330, 'TPM', 'promotions · trade spend', 'amber'], ['dp', 410, 96, 'Data platform', 'all data, one place', 'gray'],
      ['plan', 410, 218, 'Demand planning', 'forecasts', 'blue'], ['bi', 410, 310, 'BI dashboards', 'KPIs', 'blue']];
    var NW = 130, NH = 50;
    var mid = function (k, side2) { var n = N.filter(function (x) { return x[0] === k; })[0]; return side2 === 'r' ? [n[1] + NW, n[2] + NH / 2] : side2 === 'l' ? [n[1], n[2] + NH / 2] : side2 === 't' ? [n[1] + NW / 2, n[2]] : [n[1] + NW / 2, n[2] + NH]; };
    var path = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
    var wires = st.W('e1', path(mid('ord', 'r'), mid('erp', 'l')), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e2', path(mid('tpm', 't'), mid('erp', 'b')), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e3', path(mid('pos', 'r'), [410, 112]), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e4', path(mid('panel', 'r'), [410, 130]), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e5', path([344, 262], [410, 136]), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e6', path(mid('dp', 'b'), mid('plan', 't')), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e7', 'M 540 243 L 556 243 L 556 335 L 540 335', { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e8', path([410, 250], [344, 270]), { cls: 'tfmcg-wire tfmcg-hot' });
    var nodeIds = N.map(function (n) { return n[0]; }).join(' ');
    var arch = function (nodesOn, wiresOn) { return nodesOn + ' ' + wiresOn + ' elab'; };
    var hot = function (a, ks) { st.mark(a, nodeIds, ks, 'tfmcg-on'); };
    var storeIds = range(10).map(function (k) { return 's' + k; }).join(' ');
    var kpi = 'k0 k1 k2 k3';
    S.push({
      level: 'mid', id: 'maker-systems', title: 'Systems, Data and Maker KPIs', pillar: 'Systems', file: 'maker-systems.md',
      tag: 'A maker’s systems see <b>shipments</b> at once, but shopper demand only through <b>shared and bought data</b>.',
      code: nt.code,
      html:
        LL.svg(wires) +
        N.map(function (n) { return I(n[0], n[1], n[2], K.node(n[3], n[4]), { w: NW, h: NH, cls: 'tfmcg-node ' + n[5] }); }).join('') +
        I('elab', 158, 232, 'EDI', { w: 50, cls: 'tfmcg-tag blue' }) +
        I('scap', 20, 30, 'Karin Light in 10 stores of one region (category sales ¥M a month)', { w: 530, cls: 'tfmcg-cap' }) +
        STORES.map(function (s, k) {
          return I('s' + k, 20 + (k % 5) * 106, 64 + Math.floor(k / 5) * 84, '<b>Store ' + (k + 1) + '</b><small>¥' + s[0] + 'M</small>', { w: 96, h: 70, cls: 'tfmcg-node gray tfmcg-store' });
        }).join('') +
        range(4).map(function (k) { return I('k' + k, 20 + k * 134, 248, '', { w: 124, cls: 'tfmcg-tile ' + ['blue', 'green', 'purple', 'amber'][k] }); }).join('') +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Connect what you ship with what shoppers buy</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'erp'), say: 'At the centre sits the <b>ERP</b>: customer orders, invoices, stock and the official financial numbers.', run: function (a) {
          side(a, 'ERP', ['Every shipment and invoice.', 'Sell-in is known here, at once.']);
          hot(a, 'erp');
          st.paint(a, 'erp side');
        }, wait: 3600 },
        { line: at('edi'), say: 'Wholesalers send orders and receive invoices by <b>EDI</b>: business documents exchanged as data, not paper or fax.', run: function (a) {
          side(a, 'EDI', ['Orders in, delivery notes and invoices out.', 'Fewer typing errors, faster cash.']);
          hot(a, 'erp ord');
          st.paint(a, 'ord erp e1 elab side');
          a.send(st.id('ord'), st.id('erp'), 'order', 'tfmcg-pk');
        }, wait: 3800 },
        { line: at('tpm'), say: 'The <b>TPM</b> system (trade promotion management) plans each deal, books its cost and matches the retailer’s deductions.', run: function (a) {
          side(a, 'TPM', ['Plan → book the expected cost → settle.', 'Feeds gross-to-net into the ERP.']);
          hot(a, 'erp tpm');
          st.paint(a, 'ord erp tpm e1 e2 elab side');
        }, wait: 3800 },
        { line: at('pos'), say: 'Shopper demand comes from outside: <b>POS data</b> shared by retailers and <b>panel data</b> bought from research firms, joined in a data platform.', run: function (a) {
          side(a, 'Outside data', ['POS: what sold in each store.', 'Panel: the whole category, rivals too.', 'Both must be mapped to our SKU codes.']);
          hot(a, 'pos panel dp');
          st.paint(a, arch('pos panel ord erp tpm dp', 'e1 e2 e3 e4 e5') + ' side');
        }, wait: 4200 },
        { line: at('plan'), say: '<b>Demand planning</b> and <b>BI dashboards</b> read from the platform, and the plan goes back to the ERP for production.', run: function (a) {
          side(a, 'Sample architecture', ['Sources → platform → planning and BI.', 'One SKU master keeps it joined up.']);
          hot(a, 'dp plan bi');
          st.paint(a, arch(nodeIds, 'e1 e2 e3 e4 e5 e6 e7 e8') + ' side');
        }, wait: 4000 },
        { line: at('h2', 'dist', 'wdist'), say: 'Karin Light is in <b>' + NSTOCK + ' of 10</b> stores: numeric distribution ' + pct(NSTOCK / 10) + '. Those stores make <b>' + pct(CATIN / CAT) + '</b> of category sales: weighted distribution.', run: function (a) {
          side(a, 'Distribution', [row('Numeric', NSTOCK + ' ÷ 10 = ' + pct(NSTOCK / 10)) + row('Weighted', CATIN + ' ÷ ' + CAT + ' = ' + pct(CATIN / CAT), 'tfmcg-sum'), 'The big stores stock it; small ones do not.']);
          st.mark(a, storeIds, range(10).filter(function (k) { return STORES[k][1]; }).map(function (k) { return 's' + k; }).join(' '), 'tfmcg-on');
          st.tone(a, storeIds, 'gray');
          st.tone(a, range(10).filter(function (k) { return STORES[k][1]; }).map(function (k) { return 's' + k; }).join(' '), 'green');
          st.paint(a, 'scap ' + storeIds + ' side');
        }, wait: 4400 },
        { line: at('otif'), say: 'Of ' + ORDERS + ' orders, <b>' + OTIF_OK + '</b> arrived on time and in full: <b>OTIF ' + pct(OTIF_OK / ORDERS) + '</b>. ' + LATE + ' were late, ' + SHORT + ' were short.', run: function (a) {
          st.text(a, 'k0', K.tile('Numeric dist.', pct(NSTOCK / 10), NSTOCK + ' of 10 stores'));
          st.text(a, 'k1', K.tile('Weighted dist.', pct(CATIN / CAT), '¥' + CATIN + 'M of ¥' + CAT + 'M'));
          st.text(a, 'k2', K.tile('OTIF', pct(OTIF_OK / ORDERS), OTIF_OK + ' of ' + ORDERS));
          side(a, 'OTIF', ['Retailers measure their makers on it.', 'Short deliveries mean empty shelves.']);
          st.paint(a, 'scap ' + storeIds + ' k0 k1 k2 side');
        }, wait: 4200 },
        { line: at('share'), say: 'Panel data says the region’s snack category is <b>¥' + MKT + 'bn</b> a year and Hoshino sells ¥' + OURS + 'bn: a <b>' + pct(OURS / MKT) + ' market share</b>.', run: function (a) {
          st.text(a, 'k0', K.tile('Numeric dist.', pct(NSTOCK / 10), NSTOCK + ' of 10 stores'));
          st.text(a, 'k1', K.tile('Weighted dist.', pct(CATIN / CAT), '¥' + CATIN + 'M of ¥' + CAT + 'M'));
          st.text(a, 'k2', K.tile('OTIF', pct(OTIF_OK / ORDERS), OTIF_OK + ' of ' + ORDERS));
          st.text(a, 'k3', K.tile('Market share', pct(OURS / MKT), '¥' + OURS + 'bn ÷ ¥' + MKT + 'bn'));
          side(a, 'Market share', ['Needs outside data: our ERP never sees rivals.', 'Track it in value and in volume.']);
          st.paint(a, 'scap ' + storeIds + ' ' + kpi + ' side');
        }, wait: 4200 },
        { line: at('h3', 'take'), say: 'Shipments live in the ERP; <b>shoppers live in POS and panel data</b>. Good decisions need both, joined by one product master.', run: function (a) {
          side(a, 'Takeaway', ['ERP: sell-in.', 'POS and panel: sell-out and share.', 'KPIs join the two.']);
          hot(a, '');
          st.paint(a, arch(nodeIds, 'e1 e2 e3 e4 e5 e6 e7 e8') + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'maker-systems': {
        facts: [['ERP', 'Enterprise resource planning: orders, production, stock and accounting in one system.'],
          ['EDI', 'Electronic data interchange: orders, delivery notes and invoices exchanged as structured data.'],
          ['TPM / TPO', 'Trade promotion management (plan, book, settle deals) and trade promotion optimisation (predict which deals pay).'],
          ['Panel data', 'Category sales bought from research firms, from store or household panels; includes rivals.'],
          ['Numeric vs weighted distribution', 'Share of stores stocking a product, versus the share of category sales those stores make.'],
          ['OTIF', 'On time, in full: share of orders delivered on the agreed day with every line complete.']],
        pitfalls: ['Running promotions from spreadsheets, so trade spend is only known when deductions arrive.',
          'Mixing product codes between ERP, POS feeds and panel data, so reports never match.',
          'Chasing numeric distribution in small stores while weighted distribution is what drives sales.'],
        uses: ['Designing a data platform that joins sell-in, sell-out and panel data.', 'Monthly KPI reviews with key accounts (OTIF, distribution, share).',
          'Choosing where to send the field sales team to win listings.'],
        interview: [{ q: 'Numeric distribution is 60% but weighted distribution is 72%. What does that tell you?',
          a: 'The product is mostly in the larger stores, which make more of the category’s sales. Gaining the remaining small stores adds little; check whether the big stores give it enough shelf and stay in stock before chasing more listings.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();

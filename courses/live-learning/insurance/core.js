/* Insurance track: Foundations lessons (level 'core'): risk pooling and premiums, life vs non-life,
 * and how an insurer makes money (the value chain).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by text (finder
 * throws if a line is missing). Every step paints its full end state (paint() shows exactly the listed items),
 * so a deep link or a jump lands on the same picture as playback. Every number on stage comes from the fixed
 * data below, with checks that throw if it drifts. Every class and id starts with isr1- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="isr1-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral isr1-moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('insurance core ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Risk pooling and premiums ======================= */
  var rpCode = [
    '# Risk pooling',
    'One household: a rare loss it cannot afford',
    'Many households: each pays a small, certain amount',
    '',
    '# Expected loss',
    'households × chance × cost of one loss',
    'pure premium = expected loss per member',
    '',
    '# Law of large numbers',
    'Small pool: results swing wildly year to year',
    'Large pool: results stay close to the average',
    '',
    '# Premium',
    'premium = pure premium + expenses + margin',
    'The pot pays claims, costs and a small profit',
    '',
    '# When pooling breaks',
    'Adverse selection: mostly high risks join',
    'Moral hazard: insured people take less care',
    '',
    '# Takeaway',
    'An uncertain big loss becomes a small known cost'
  ];
  var rpAt = finder('risk-pooling', rpCode);
  /* Hikari Town fire pool: 1,000 households, 1% yearly chance of a ¥3,000,000 fire */
  var RP = { hh: 1000, pct: 1, loss: 3000000, expense: 9000, margin: 3000 };
  var RP_FIRES = RP.hh * RP.pct / 100;
  var RP_EXP = RP_FIRES * RP.loss;
  var RP_PURE = RP_EXP / RP.hh;
  var RP_PREM = RP_PURE + RP.expense + RP.margin;
  var RP_POT = RP_PREM * RP.hh;
  /* eight years of fires: a pool of 10 households vs a pool of 1,000 */
  var RP_SMALL = [0, 1, 0, 0, 2, 0, 0, 0], RP_BIG = [9, 12, 10, 8, 11, 10, 9, 11];
  var RP_SMALL_COST = RP_SMALL.map(function (n) { return n * RP.loss / 10; });
  var RP_BIG_COST = RP_BIG.map(function (n) { return n * RP.loss / RP.hh; });
  if (RP_FIRES !== 10 || RP_EXP !== 30000000 || RP_PURE !== 30000 || RP_PREM !== 42000 || RP_POT !== 42000000 ||
    sum(RP_BIG) / RP_BIG.length !== 10 || Math.max.apply(null, RP_SMALL_COST) !== 600000 || Math.max.apply(null, RP_BIG_COST) !== 36000) throw new Error('risk-pooling: data');
  /* dot grid: 50 dots, each 20 households; fires hit 10 dots */
  var RP_DOTS = ids('isr1-a-d', 50), RP_FIREDOTS = [3, 9, 14, 18, 22, 29, 33, 37, 41, 46].map(function (k) { return 'isr1-a-d' + k; });
  var RP_LOW = [0, 2, 5, 7, 10, 12, 15, 17, 20, 21, 24, 26, 28, 31, 34, 36, 39, 40, 43, 45, 48, 49].map(function (k) { return 'isr1-a-d' + k; });
  if (RP_FIREDOTS.length !== RP_FIRES) throw new Error('risk-pooling: dots');
  /* bar charts: same scale for both pools, 600,000 -> 120 px */
  var RP_SC = 120 / 600000;
  var RP_SB = ids('isr1-a-sb', 8), RP_SV = ids('isr1-a-sv', 8), RP_BB = ids('isr1-a-bb', 8), RP_BV = ids('isr1-a-bv', 8);
  var RP_CHART = RP_SB.concat(RP_SV, RP_BB, RP_BV, ['isr1-a-sh', 'isr1-a-bh', 'isr1-a-ax1', 'isr1-a-ax2']);
  /* premium build: 0.008 px per yen */
  var RP_PX = 0.008;
  var RP_SEG = [['isr1-a-p0', RP_PURE, 'blue'], ['isr1-a-p1', RP.expense, 'amber'], ['isr1-a-p2', RP.margin, 'green']];
  var RP_SEGX = [40, 40 + RP_PURE * RP_PX, 40 + (RP_PURE + RP.expense) * RP_PX];
  var RP_W = ['isr1-a-w0', 'isr1-a-w1', 'isr1-a-w2'];
  var RP_ALL = RP_DOTS.concat(RP_CHART, RP_SEG.map(function (s) { return s[0]; }), ['isr1-a-house', 'isr1-a-risk', 'isr1-a-calc', 'isr1-a-pl', 'isr1-a-pt',
    'isr1-a-pot', 'isr1-a-o0', 'isr1-a-o1', 'isr1-a-o2', 'isr1-a-spiral', 'isr1-a-side', 'isr1-a-moral']);
  var rpDots = function (a, fire, gone) { mark(a, RP_DOTS, fire, 'isr1-fire'); mark(a, RP_DOTS, gone, 'isr1-gone'); };
  S.push({
    level: 'core', id: 'risk-pooling', title: 'Risk Pooling and Premiums', pillar: 'Business', file: 'pooling.md',
    tag: 'Many people each pay a <b>small, certain premium</b> so the few who suffer a big loss are paid.',
    code: rpCode.join('\n'),
    html: svg(
      wire('isr1-a-w0', 'M 180 150 L 80 250', {}) + wire('isr1-a-w1', 'M 260 150 L 260 250', {}) + wire('isr1-a-w2', 'M 340 150 L 440 250', {})) +
      I('isr1-a-house', 60, 60, '<div class="isr1-house">🏠</div><div class="isr1-cap">' + 'The Mori household' + '</div>', { w: 160, cls: 'isr1-c hidden' }) +
      I('isr1-a-risk', 240, 60, hd('One household alone') +
        '<div class="field"><i>' + 'Chance of a fire this year' + '</i><b>' + RP.pct + '%</b></div>' +
        '<div class="field"><i>' + 'Cost to rebuild' + '</i><b>' + yen(RP.loss) + '</b></div>', { w: 270, cls: 'card red hidden' }) +
      RP_DOTS.map(function (d, k) { return I(d, 46 + (k % 10) * 45, 56 + Math.floor(k / 10) * 45, '', { w: 30, h: 30, cls: 'isr1-dot hidden' }); }).join('') +
      I('isr1-a-calc', 30, 292, '', { w: 480, cls: 'card blue hidden' }) +
      /* charts */
      I('isr1-a-sh', 30, 40, 'Pool of 10 households · cost per household each year', { w: 480, cls: 'isr1-cap hidden' }) +
      I('isr1-a-bh', 30, 230, 'Pool of 1,000 households · same scale', { w: 480, cls: 'isr1-cap hidden' }) +
      RP_SMALL_COST.map(function (v, k) {
        var h = Math.max(2, Math.round(v * RP_SC));
        return I('isr1-a-sb' + k, 50 + k * 56, 196 - h, '', { w: 36, h: h, cls: 'isr1-bar red hidden' }) +
          I('isr1-a-sv' + k, 38 + k * 56, 176 - h, v ? (v / 1000) + 'k' : '0', { w: 60, cls: 'isr1-bl isr1-c hidden' });
      }).join('') +
      RP_BIG_COST.map(function (v, k) {
        var h = Math.max(2, Math.round(v * RP_SC));
        return I('isr1-a-bb' + k, 50 + k * 56, 386 - h, '', { w: 36, h: h, cls: 'isr1-bar green hidden' }) +
          I('isr1-a-bv' + k, 38 + k * 56, 366 - h, (v / 1000) + 'k', { w: 60, cls: 'isr1-bl isr1-c hidden' });
      }).join('') +
      I('isr1-a-ax1', 30, 200, 'Year 1 → year 8', { w: 480, cls: 'isr1-ax hidden' }) +
      I('isr1-a-ax2', 30, 390, 'Year 1 → year 8', { w: 480, cls: 'isr1-ax hidden' }) +
      /* premium build */
      I('isr1-a-pt', 30, 60, f('Yearly premium per household · {0}', yen(RP_PREM)), { w: 480, cls: 'isr1-cap hidden' }) +
      RP_SEG.map(function (s, k) { return I(s[0], RP_SEGX[k], 96, '', { w: Math.round(s[1] * RP_PX), cls: 'isr1-seg ' + s[2] + ' hidden' }); }).join('') +
      I('isr1-a-pl', 30, 160,
        '<div class="field blue"><i>' + 'Pure premium (expected claims)' + '</i><b>' + yen(RP_PURE) + '</b></div>' +
        '<div class="field amber"><i>' + 'Expenses (sales, admin, claims staff)' + '</i><b>' + yen(RP.expense) + '</b></div>' +
        '<div class="field green"><i>' + 'Margin (profit and safety)' + '</i><b>' + yen(RP.margin) + '</b></div>', { w: 400, cls: 'card gray hidden' }) +
      /* the pot */
      I('isr1-a-pot', 160, 70, hd('The pool’s pot') + '<div class="isr1-big">' + yen(RP_POT) + '</div><small class="isr1-cap">' +
        f('{0} households × {1}', num(RP.hh), yen(RP_PREM)) + '</small>', { w: 200, cls: 'isr1-node blue hidden' }) +
      I('isr1-a-o0', 10, 256, '<b>' + 'Claims' + '</b><small>' + f('{0} fires × {1}', RP_FIRES, yen(RP.loss)) + '</small><b>' + yen(RP_EXP) + '</b>', { w: 150, cls: 'isr1-node red hidden' }) +
      I('isr1-a-o1', 185, 256, '<b>' + 'Expenses' + '</b><small>' + f('{0} × {1}', num(RP.hh), yen(RP.expense)) + '</small><b>' + yen(RP.expense * RP.hh) + '</b>', { w: 150, cls: 'isr1-node amber hidden' }) +
      I('isr1-a-o2', 360, 256, '<b>' + 'Margin' + '</b><small>' + f('{0} × {1}', num(RP.hh), yen(RP.margin)) + '</small><b>' + yen(RP.margin * RP.hh) + '</b>', { w: 150, cls: 'isr1-node green hidden' }) +
      I('isr1-a-spiral', 30, 300, '', { w: 480, cls: 'card amber hidden' }) +
      I('isr1-a-side', 540, 20, '', { w: 240, cls: 'card gray isr1-side hidden' }) +
      moral('isr1-a-moral', 0, 400, 800, 'A big, uncertain loss becomes a small, known cost'),
    steps: [
      { line: rpAt('# Risk pooling', 'One household'), say: f('Alone, a household faces a <b>rare but ruinous</b> loss: a {0}% chance each year that a fire costs {1}.', RP.pct, yen(RP.loss)), run: function (a) {
        side(a, 'isr1-a-side', 'Why insurance exists', ['A fire is <b>unlikely</b> in any one year…', '…but if it happens, few families can pay to rebuild.', 'Saving ¥3,000,000 “just in case” is not realistic for most.']);
        paint(a, RP_ALL, 'isr1-a-house isr1-a-risk isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 3600 },
      { line: rpAt('Many households'), say: 'Now <b>1,000 households</b> join one pool. Each dot is 20 households; together they share the risk.', run: function (a) {
        side(a, 'isr1-a-side', 'A pool', ['<b>1,000</b> households in Hikari Town join together.', 'Each pays a small amount into a shared pot.', 'The pot pays whoever has a fire.']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 3600 },
      { line: rpAt('# Expected loss', 'households × chance'), say: f('On average <b>{0}% of {1} = {2} fires</b> a year, costing {3} in total.', RP.pct, num(RP.hh), RP_FIRES, yen(RP_EXP)), run: function (a) {
        a.text('isr1-a-calc', hd('Expected loss for the pool') + '<div class="field"><i>' + f('{0} × {1}% × {2}', num(RP.hh), RP.pct, yen(RP.loss)) + '</i><b>' + yen(RP_EXP) + '</b></div>');
        side(a, 'isr1-a-side', 'Expected loss', ['Nobody knows <b>which</b> houses will burn.', 'But across 1,000 houses, about <b>10</b> fires a year is a good estimate.', 'The red dots: this year’s fires.']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-calc isr1-a-side'); rpDots(a, RP_FIREDOTS, []); wires(a, RP_W, '');
      }, wait: 3800 },
      { line: rpAt('pure premium ='), say: 'Split across everyone, the expected loss is <b>¥30,000 per household</b>: the <b>pure premium</b>.', run: function (a) {
        a.text('isr1-a-calc', hd('Pure premium') + '<div class="field"><i>' + f('{0} ÷ {1} households', yen(RP_EXP), num(RP.hh)) + '</i><b>' + yen(RP_PURE) + '</b></div>');
        side(a, 'isr1-a-side', 'Pure premium', ['The share of expected claims each member must pay.', f('<b>{0}</b> a year instead of a {1}% risk of losing <b>{2}</b>.', yen(RP_PURE), RP.pct, yen(RP.loss))]);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-calc isr1-a-side'); rpDots(a, RP_FIREDOTS, []); wires(a, RP_W, '');
      }, wait: 3800 },
      { line: rpAt('# Law of large numbers', 'Small pool', 'Large pool'), say: f('The <b>law of large numbers</b>: a pool of 10 swings from ¥0 to {0} per household; a pool of 1,000 stays near {1}.', yen(Math.max.apply(null, RP_SMALL_COST)), yen(RP_PURE)), run: function (a) {
        side(a, 'isr1-a-side', 'Size matters', ['<b>10 households</b>: most years nothing, then one fire costs each member ¥300,000.', f('<b>1,000 households</b>: between {0} and {1} every year.', yen(Math.min.apply(null, RP_BIG_COST)), yen(Math.max.apply(null, RP_BIG_COST))), 'A large pool makes the cost <b>predictable</b>.']);
        paint(a, RP_ALL, RP_CHART.join(' ') + ' isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 4200 },
      { line: rpAt('# Premium', 'premium = pure'), say: 'The real premium adds <b>expenses</b> and a <b>margin</b>: ¥30,000 + ¥9,000 + ¥3,000 = <b>¥42,000</b>.', run: function (a) {
        side(a, 'isr1-a-side', 'Building the premium', ['<b>Expenses</b> pay agents, staff, systems and claims handling.', 'The <b>margin</b> is profit plus a cushion for bad years.', 'Pricing too low is as dangerous as pricing too high.']);
        paint(a, RP_ALL, 'isr1-a-pt isr1-a-p0 isr1-a-p1 isr1-a-p2 isr1-a-pl isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 4000 },
      { line: rpAt('The pot pays'), say: 'The pot of <b>¥42,000,000</b> pays the claims, the expenses and the margin.', run: function (a) {
        side(a, 'isr1-a-side', 'Where the money goes', [f('Claims {0}%, expenses {1}%, margin {2}%.', Math.round(100 * RP_EXP / RP_POT), Math.round(100 * RP.expense * RP.hh / RP_POT), Math.round(100 * RP.margin * RP.hh / RP_POT)), f('In a bad year ({0} fires) claims alone would be {1}: the margin and the insurer’s capital absorb it.', 15, yen(15 * RP.loss))]);
        paint(a, RP_ALL, 'isr1-a-pot isr1-a-o0 isr1-a-o1 isr1-a-o2 isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, RP_W.join(' '));
        a.send('isr1-a-pot', 'isr1-a-o0', '¥');
      }, wait: 4000 },
      { line: rpAt('# When pooling breaks', 'Adverse selection:', 'Moral hazard:'), say: 'Pooling breaks if mostly <b>high risks</b> join (adverse selection) or people take less care once insured (<b>moral hazard</b>).', run: function (a) {
        a.text('isr1-a-spiral', hd('The spiral to avoid') + li('Low-risk households think ¥42,000 is too much and leave.') + li('The pool is now riskier, so the premium must rise…') + li('…and more low risks leave. Underwriting and deductibles stop this.'));
        side(a, 'isr1-a-side', 'Two classic problems', ['<b>Adverse selection</b>: buyers know more about their risk than the insurer.', '<b>Moral hazard</b>: being insured changes behaviour.', 'Fixes: underwriting, risk-based prices, deductibles.']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-spiral isr1-a-side'); rpDots(a, [], RP_LOW); wires(a, RP_W, '');
      }, wait: 4200 },
      { line: rpAt('# Takeaway', 'An uncertain'), say: 'Insurance turns an <b>uncertain, unaffordable loss</b> into a <b>small, certain premium</b>.', run: function (a) {
        a.text('isr1-a-calc', hd('Each household') + '<div class="field"><i>' + 'Pays every year' + '</i><b>' + yen(RP_PREM) + '</b></div><div class="field"><i>' + 'Is protected against' + '</i><b>' + yen(RP.loss) + '</b></div>');
        side(a, 'isr1-a-side', 'Remember', ['Pool many similar risks.', 'Price from the expected loss, plus expenses and margin.', 'Watch who joins and how they behave.']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-calc isr1-a-side isr1-a-moral'); rpDots(a, RP_FIREDOTS, []); wires(a, RP_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Life, non-life and the third sector ======================= */
  var lnCode = [
    '# Two big families',
    'Life insurance (生命保険 seimei hoken): people',
    'Non-life insurance (損害保険 songai hoken): things and liability',
    '',
    '# Life',
    'Death, endowment, annuities, often for decades',
    'Pays a fixed sum agreed in advance',
    '',
    '# Non-life',
    'Motor, fire, liability, marine, usually one year',
    'Pays the actual loss (indemnity)',
    '',
    '# Policy anatomy',
    'Insured, sum insured, term, premium',
    'Deductible: the part the customer pays first',
    'Limit: the most the insurer pays',
    'Exclusions: what is not covered',
    '',
    '# Third sector (第三分野 daisan bunya)',
    'Medical, cancer and nursing-care cover',
    'In Japan both life and non-life insurers may sell it',
    '',
    '# Takeaway',
    'Life pays agreed sums over long terms; non-life pays losses year by year'
  ];
  var lnAt = finder('life-vs-non-life', lnCode);
  /* Kaede General Insurance motor policy */
  var LN = { ded: 50000, limit: 10000000, small: 400000, big: 12000000, term: 20000000 };
  var lnPay = function (loss) { return Math.min(Math.max(loss - LN.ded, 0), LN.limit); };
  var LN_PS = lnPay(LN.small), LN_PB = lnPay(LN.big);
  if (LN_PS !== 350000 || LN_PB !== 10000000) throw new Error('life-vs-non-life: data');
  /* typical contract length in years (bars): term life 30, whole life 50, motor 1, fire 1 */
  var LN_LEN = [['Term life', 30, 'blue'], ['Pension (annuity)', 40, 'blue'], ['Motor', 1, 'amber'], ['Home fire', 1, 'amber']];
  var LN_PX = 7;
  var LN_TB = ids('isr1-b-tb', 4), LN_TL = ids('isr1-b-tl', 4);
  var LN_ALL = LN_TB.concat(LN_TL, ['isr1-b-life', 'isr1-b-non', 'isr1-b-th', 'isr1-b-pol', 'isr1-b-ex', 'isr1-b-third', 'isr1-b-side', 'isr1-b-moral']);
  S.push({
    level: 'core', id: 'life-vs-non-life', title: 'Life, Non-life and the Third Sector', pillar: 'Products', file: 'products.md',
    tag: 'Life insurance pays <b>agreed sums</b> over long terms; non-life pays <b>actual losses</b>, usually year by year.',
    code: lnCode.join('\n'),
    html:
      I('isr1-b-life', 20, 30, hd('Life · 生命保険') + li('Covers <b>people</b>: death, survival, old age') + li('Term life, whole life, endowment, annuities'), { w: 245, cls: 'card blue hidden' }) +
      I('isr1-b-non', 280, 30, hd('Non-life · 損害保険') + li('Covers <b>things and liability</b>') + li('Motor, fire, liability, marine, travel'), { w: 245, cls: 'card amber hidden' }) +
      I('isr1-b-th', 20, 190, 'Typical contract length (years)', { w: 500, cls: 'isr1-cap hidden' }) +
      LN_LEN.map(function (r, k) {
        return I('isr1-b-tl' + k, 20, 218 + k * 38, r[0], { w: 130, cls: 'isr1-bl isr1-r hidden' }) +
          I('isr1-b-tb' + k, 160, 214 + k * 38, '<span class="isr1-bl">' + r[1] + '</span>', { w: Math.max(26, r[1] * LN_PX), h: 26, cls: 'isr1-bar ' + r[2] + ' hidden', style: 'padding:3px 6px' });
      }).join('') +
      I('isr1-b-pol', 20, 190, '', { w: 300, cls: 'card gray hidden' }) +
      I('isr1-b-ex', 335, 190, '', { w: 190, cls: 'card green hidden' }) +
      I('isr1-b-third', 20, 190, '', { w: 505, cls: 'card purple hidden' }) +
      I('isr1-b-side', 540, 20, '', { w: 240, cls: 'card gray isr1-side hidden' }) +
      moral('isr1-b-moral', 0, 400, 800, 'Know which promise you are selling: a sum or a loss'),
    steps: [
      { line: lnAt('# Two big families', 'Life insurance', 'Non-life insurance'), say: 'Insurance splits into two big families: <b>life</b> (people) and <b>non-life</b> (things and liability).', run: function (a) {
        side(a, 'isr1-b-side', 'Two families', ['In Japan they are licensed separately.', 'One company cannot hold both licences, so groups own a life company and a non-life company.']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 3800 },
      { line: lnAt('# Life', 'Death, endowment'), say: '<b>Life</b> policies cover death, survival and old age, and often run for <b>decades</b>.', run: function (a) {
        side(a, 'isr1-b-side', 'Life products', ['<b>Term life</b>: pays if you die within the term.', '<b>Whole life</b>: cover for life, with a savings part.', '<b>Annuity</b>: pays an income, for example in retirement.']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-side'); tone(a, 'isr1-b-non', 'gray');
      }, wait: 3800 },
      { line: lnAt('# Non-life', 'Motor, fire'), say: '<b>Non-life</b> policies cover cars, homes, liability and cargo, usually for <b>one year</b>, then renew.', run: function (a) {
        side(a, 'isr1-b-side', 'Non-life products', ['<b>Motor</b>: damage to your car and to others.', '<b>Fire</b>: your home or factory.', '<b>Liability</b>: harm you cause to others.']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-side'); tone(a, 'isr1-b-life', 'gray'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 3800 },
      { line: lnAt('Death, endowment', 'Motor, fire'), say: 'The length differs hugely: a <b>term life</b> policy may run 30 years; a <b>motor</b> policy runs 1 year.', run: function (a) {
        side(a, 'isr1-b-side', 'Why length matters', ['Life insurers hold money for decades: <b>investment and interest rates</b> drive results.', 'Non-life insurers re-price every year: <b>claims and catastrophes</b> drive results.']);
        paint(a, LN_ALL, LN_TB.concat(LN_TL).join(' ') + ' isr1-b-life isr1-b-non isr1-b-th isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4000 },
      { line: lnAt('Pays a fixed sum', 'Pays the actual loss'), say: 'Life pays a <b>fixed sum</b> agreed in advance; non-life pays the <b>actual loss</b> (indemnity), so you cannot profit from a claim.', run: function (a) {
        a.text('isr1-b-pol', hd('Two ways to pay') + li(f('<b>Term life</b>, sum assured {0}: the family receives {0}, whatever the “loss”.', yen(LN.term))) + li(f('<b>Motor</b>: the repair costs {0}, so the payment is based on {0}, not more.', yen(LN.small))));
        side(a, 'isr1-b-side', 'Indemnity', ['Non-life puts you back where you were, <b>no better off</b>.', 'A life cannot be valued, so life cover pays the agreed sum.']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-pol isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4200 },
      { line: lnAt('# Policy anatomy', 'Insured, sum insured', 'Exclusions:'), say: 'Every policy has the same parts: the <b>insured</b>, what is covered, the <b>term</b>, the premium, a <b>deductible</b>, a <b>limit</b> and <b>exclusions</b>.', run: function (a) {
        a.text('isr1-b-pol', hd('Motor policy · Kaede General') +
          '<div class="field"><i>' + 'Insured' + '</i><b>' + 'Aoi Tanaka' + '</b></div>' +
          '<div class="field"><i>' + 'Term' + '</i><b>' + '1 year' + '</b></div>' +
          '<div class="field"><i>' + 'Deductible' + '</i><b>' + yen(LN.ded) + '</b></div>' +
          '<div class="field"><i>' + 'Limit (own car)' + '</i><b>' + yen(LN.limit) + '</b></div>');
        a.text('isr1-b-ex', hd('Exclusions') + li('Racing') + li('Drunk driving') + li('Wear and tear'));
        side(a, 'isr1-b-side', 'Read the wording', ['The <b>policy wording</b> is the contract.', 'Most disputes are about exclusions and definitions, not about the premium.']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-pol isr1-b-ex isr1-b-side'); tone(a, 'isr1-b-life', 'gray'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4200 },
      { line: lnAt('Deductible:', 'Limit:'), say: f('With a {0} deductible, a {1} repair pays <b>{2}</b>; a {3} loss is capped at the <b>{4} limit</b>.', yen(LN.ded), yen(LN.small), yen(LN_PS), yen(LN.big), yen(LN.limit)), run: function (a) {
        a.text('isr1-b-pol', hd('Payment = min(loss − deductible, limit)') +
          '<div class="field"><i>' + f('Repair {0}', yen(LN.small)) + '</i><b>' + yen(LN_PS) + '</b></div>' +
          '<div class="field"><i>' + f('Total loss {0}', yen(LN.big)) + '</i><b>' + yen(LN_PB) + '</b></div>');
        a.text('isr1-b-ex', hd('Why a deductible?') + li('Stops many tiny claims') + li('Lowers the premium') + li('Customer keeps some care'));
        side(a, 'isr1-b-side', 'Deductible and limit', ['The <b>deductible</b> is paid by the customer first.', 'The <b>limit</b> caps what the insurer can lose on one claim.']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-pol isr1-b-ex isr1-b-side'); tone(a, 'isr1-b-life', 'gray'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4400 },
      { line: lnAt('# Third sector', 'Medical, cancer', 'In Japan both'), say: 'Japan also names a <b>third sector</b>: medical, cancer and nursing-care cover, which both life and non-life insurers may sell.', run: function (a) {
        a.text('isr1-b-third', hd('Third sector · 第三分野') + li('<b>Medical</b>: a daily amount while in hospital, or a lump sum for surgery.') + li('<b>Cancer</b>: a lump sum on diagnosis.') + li('<b>Nursing care</b>: pays when the insured needs long-term care.'));
        side(a, 'isr1-b-side', 'Between the two', ['It covers <b>people</b> like life insurance…', '…but often pays <b>costs</b> like non-life.', 'Popular in an ageing society.']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-third isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4200 },
      { line: lnAt('# Takeaway', 'Life pays agreed'), say: 'Life: <b>agreed sums, long terms</b>. Non-life: <b>actual losses, yearly</b>. Third sector: health in between.', run: function (a) {
        side(a, 'isr1-b-side', 'Remember', ['Long terms → investment and interest risk.', 'Short terms → claims and catastrophe risk.', 'The wording, deductible and limit decide each payment.']);
        paint(a, LN_ALL, LN_TB.concat(LN_TL).join(' ') + ' isr1-b-life isr1-b-non isr1-b-th isr1-b-side isr1-b-moral'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. How an insurer makes money ======================= */
  var vcCode = [
    '# The value chain',
    'Product → Distribution → Underwriting → Policy admin → Claims',
    'Behind them: reinsurance and investment',
    '',
    '# Each step',
    'Product: cover, wording, price',
    'Distribution: agents, brokers, banks, online',
    'Underwriting: accept the risk, at what price?',
    'Policy admin: issue, bill, change, renew',
    'Claims: the promise kept',
    '',
    '# The float',
    'Premiums come in first, claims are paid later',
    'The insurer invests the money in between',
    '',
    '# Two profit engines',
    'Underwriting result = premiums − claims − expenses',
    'Investment income on the float',
    '',
    '# Takeaway',
    'Profit from underwriting first; investment is a bonus, not a rescue'
  ];
  var vcAt = finder('insurer-value-chain', vcCode);
  var VC = [['Product', 'Cover · price', 'purple'], ['Distribution', 'Sell', 'blue'], ['Underwriting', 'Select risk', 'amber'], ['Policy admin', 'Issue · bill', 'gray'], ['Claims', 'Pay', 'red']];
  var VC_N = ids('isr1-c-n', 5), VC_W = ids('isr1-c-w', 4);
  /* Kaede General Insurance, ¥ bn: a normal year and a bad year */
  var VC_GOOD = { prem: 100, claims: 65, exp: 30, inv: 4 }, VC_BAD = { prem: 100, claims: 80, exp: 30, inv: 4 };
  var vcUw = function (y) { return y.prem - y.claims - y.exp; };
  if (vcUw(VC_GOOD) !== 5 || vcUw(VC_GOOD) + VC_GOOD.inv !== 9 || vcUw(VC_BAD) !== -10 || vcUw(VC_BAD) + VC_BAD.inv !== -6) throw new Error('insurer-value-chain: data');
  var VC_PX = 3.2;
  /* P&L bars: [id, label, value, tone] */
  var vcRows = function (y) {
    return [['Premiums', y.prem, 'blue'], ['Claims', -y.claims, 'red'], ['Expenses', -y.exp, 'amber'], ['Underwriting result', vcUw(y), vcUw(y) >= 0 ? 'green' : 'red'],
      ['Investment income', y.inv, 'purple'], ['Profit', vcUw(y) + y.inv, vcUw(y) + y.inv >= 0 ? 'green' : 'red']];
  };
  var VC_B = ids('isr1-c-b', 6), VC_L = ids('isr1-c-l', 6), VC_V = ids('isr1-c-v', 6);
  var VC_PL = VC_B.concat(VC_L, VC_V, ['isr1-c-ph']);
  var VC_X0 = 200;
  var vcBars = function (a, y, n, title) {
    a.text('isr1-c-ph', title);
    vcRows(y).forEach(function (r, k) {
      var w = Math.max(4, Math.round(Math.abs(r[1]) * VC_PX));
      a.text('isr1-c-l' + k, r[0]);
      a.text('isr1-c-v' + k, (r[1] > 0 ? '+' : '') + r[1]);
      a.css('isr1-c-b' + k, 'width', w + 'px');
      tone(a, 'isr1-c-b' + k, r[2]);
    });
    return VC_PL.join(' ');
  };
  var VC_ALL = VC_N.concat(VC_PL, ['isr1-c-re', 'isr1-c-iv', 'isr1-c-cust', 'isr1-c-fund', 'isr1-c-tl', 'isr1-c-side', 'isr1-c-moral']);
  S.push({
    level: 'core', id: 'insurer-value-chain', title: 'How an Insurer Makes Money', pillar: 'Business', file: 'value-chain.md',
    tag: 'An insurer earns from <b>underwriting</b> (premiums minus claims and costs) and from <b>investing the float</b>.',
    code: vcCode.join('\n'),
    html: svg(VC_W.map(function (w, k) { var x = 20 + k * 102 + 92; return wire(w, 'M ' + x + ' 75 L ' + (x + 10) + ' 75', {}); }).join('')) +
      VC.map(function (s, k) { return I('isr1-c-n' + k, 20 + k * 102, 40, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 92, h: 70, cls: 'isr1-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr1-c-re', 20, 130, '<b>' + 'Reinsurance' + '</b><small>' + 'Insures the insurer' + '</small>', { w: 245, h: 50, cls: 'isr1-node purple hidden' }) +
      I('isr1-c-iv', 280, 130, '<b>' + 'Investment' + '</b><small>' + 'Bonds, loans, shares' + '</small>', { w: 245, h: 50, cls: 'isr1-node green hidden' }) +
      I('isr1-c-cust', 20, 210, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr1-c-tl', 20, 210, '', { w: 505, cls: 'card green hidden' }) +
      I('isr1-c-fund', 20, 330, '', { w: 505, cls: 'isr1-tag green hidden' }) +
      I('isr1-c-ph', 20, 196, '', { w: 505, cls: 'isr1-cap hidden' }) +
      range(6).map(function (k) {
        return I('isr1-c-l' + k, 0, 222 + k * 28, '', { w: 145, cls: 'isr1-bl isr1-r hidden' }) +
          I('isr1-c-b' + k, VC_X0, 220 + k * 28, '', { w: 10, h: 20, cls: 'isr1-bar gray hidden' }) +
          I('isr1-c-v' + k, 150, 222 + k * 28, '', { w: 44, cls: 'isr1-bl isr1-r hidden' });
      }).join('') +
      I('isr1-c-side', 540, 20, '', { w: 240, cls: 'card gray isr1-side hidden' }) +
      moral('isr1-c-moral', 0, 400, 800, 'Underwriting discipline first; investment income is a bonus'),
    steps: [
      { line: vcAt('# The value chain', 'Product → Distribution'), say: 'An insurer’s <b>value chain</b> runs from product design to sales, underwriting, policy admin and claims.', run: function (a) {
        side(a, 'isr1-c-side', 'The value chain', ['Each step adds value and cost.', 'Our example: <b>Kaede General Insurance</b>, a mid-sized non-life insurer.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 3600 },
      { line: vcAt('Product: cover', 'Distribution: agents'), say: '<b>Product</b> decides the cover, wording and price; <b>distribution</b> sells it through agents, brokers, banks or online.', run: function (a) {
        side(a, 'isr1-c-side', 'Product and distribution', ['Agents and brokers earn a <b>commission</b>, often 10–20% of premium in non-life (example figure).', 'In Japan many non-life policies are sold through agencies such as car dealers.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, ['isr1-c-n0', 'isr1-c-n1'], 'isr1-on');
      }, wait: 4000 },
      { line: vcAt('Underwriting: accept', 'Policy admin: issue'), say: '<b>Underwriting</b> decides whether to accept a risk and at what price; <b>policy admin</b> issues, bills, changes and renews.', run: function (a) {
        side(a, 'isr1-c-side', 'Selecting and servicing', ['Good underwriting keeps the pool healthy.', 'Policy admin is the system of record: who is covered, for what, until when.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, ['isr1-c-n2', 'isr1-c-n3'], 'isr1-on');
      }, wait: 4000 },
      { line: vcAt('Claims: the promise'), say: '<b>Claims</b> is where the promise is kept, and the biggest cost line.', run: function (a) {
        side(a, 'isr1-c-side', 'The moment of truth', ['Customers judge an insurer by how it handles a claim.', 'Claims often take 60–70% of premium in non-life (example range).']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, ['isr1-c-n4'], 'isr1-on');
      }, wait: 3600 },
      { line: vcAt('Behind them'), say: 'Behind the chain: <b>reinsurance</b> protects the insurer from huge losses, and <b>investment</b> puts the money to work.', run: function (a) {
        side(a, 'isr1-c-side', 'Support functions', ['<b>Reinsurance</b>: the insurer buys insurance for itself.', '<b>Investment</b>: premiums are invested until claims are paid.', 'Also: actuarial, finance, risk, compliance, IT.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-re isr1-c-iv isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 3800 },
      { line: vcAt('# The float', 'Premiums come in', 'The insurer invests'), say: 'Premiums arrive <b>before</b> claims are paid. The money held in between is the <b>float</b>, and it is invested.', run: function (a) {
        a.text('isr1-c-cust', hd('Timing of the money') + li('<b>April</b>: Kaede collects a year’s premiums.') + li('<b>Over months or years</b>: claims are reported, agreed and paid.') + li('Liability claims can take years to settle; life claims may come decades later.'));
        a.text('isr1-c-fund', 'Float = money held for future claims → invested (mostly in bonds)');
        side(a, 'isr1-c-side', 'The float', ['The float belongs to policyholders’ future claims, not to the insurer.', 'So it is invested <b>safely</b>, matched to when claims are due.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-re isr1-c-iv isr1-c-cust isr1-c-fund isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
        a.send('isr1-c-n1', 'isr1-c-iv', '¥');
      }, wait: 4200 },
      { line: vcAt('# Two profit engines', 'Underwriting result =', 'Investment income on'), say: 'A normal year at Kaede (¥ billion): premiums 100 − claims 65 − expenses 30 = <b>underwriting result +5</b>; investment adds 4, profit <b>+9</b>.', run: function (a) {
        var on = vcBars(a, VC_GOOD, 6, 'Kaede General · normal year (¥ billion)');
        side(a, 'isr1-c-side', 'Two engines', [f('<b>Underwriting result</b>: +{0}.', vcUw(VC_GOOD)), f('<b>Investment income</b>: +{0}.', VC_GOOD.inv), f('Claims + expenses = {0}% of premiums: the <b>combined ratio</b>, below 100% is good.', VC_GOOD.claims + VC_GOOD.exp)]);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side ' + on); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 4600 },
      { line: vcAt('Underwriting result ='), say: 'In a bad year claims jump to 80: the underwriting result is <b>−10</b>, and investment income of 4 cannot save it.', run: function (a) {
        var on = vcBars(a, VC_BAD, 6, 'Kaede General · bad year, a typhoon (¥ billion)');
        side(a, 'isr1-c-side', 'When underwriting fails', [f('Combined ratio: {0}%.', VC_BAD.claims + VC_BAD.exp), 'Selling cheap policies to grow and hoping investment covers the gap is a classic way insurers get into trouble.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side ' + on); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
        a.flash('isr1-c-b3');
      }, wait: 4600 },
      { line: vcAt('# Takeaway', 'Profit from underwriting'), say: 'Two engines, one rule: earn an <b>underwriting profit</b> first; treat investment income as a bonus.', run: function (a) {
        a.text('isr1-c-tl', hd('Who earns what') + li('<b>Non-life</b>: mostly the underwriting result, yearly.') + li('<b>Life</b>: long float, so investment returns and interest rates matter much more.'));
        side(a, 'isr1-c-side', 'Remember', ['Value chain: product → distribution → underwriting → policy admin → claims.', 'Reinsurance and investment work behind it.', 'Price for risk; invest prudently.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-re isr1-c-iv isr1-c-tl isr1-c-side isr1-c-moral'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'risk-pooling': {
      facts: [
        ['Risk pooling', 'Many similar risks share the cost of the few losses that happen'],
        ['Expected loss', 'Number insured × probability × cost of one loss'],
        ['Pure premium', 'Expected loss per insured: the part of the premium that pays claims'],
        ['Law of large numbers', 'The bigger the pool, the closer the actual result is to the expected one'],
        ['Adverse selection', 'Higher risks are more eager to buy; without risk-based prices the pool gets worse'],
        ['Moral hazard', 'Being insured can make people less careful; deductibles keep some cost with them']
      ],
      pitfalls: [
        'Pooling only works for risks that are fairly independent. One earthquake can hit thousands of homes at once, so the pool needs reinsurance and capital.',
        'Pricing from the average of a small or unusual sample: a few years without fires can make a pool look far cheaper than it is.',
        'Ignoring expenses: a premium equal to expected claims loses money every year.'
      ],
      uses: [
        'Every premium quote starts from an expected-loss estimate.',
        'Mutual insurers (common in Japanese life insurance) are owned by their policyholders: pooling in its original form.'
      ],
      interview: [
        { q: 'Why does an insurer want a large book of similar policies?', a: 'By the law of large numbers its claims become predictable, so it can price close to the expected loss and needs less capital per policy.' },
        { q: 'What is the difference between adverse selection and moral hazard?', a: 'Adverse selection happens before the contract (riskier people buy more); moral hazard happens after it (insured people take less care).' }
      ]
    },
    'life-vs-non-life': {
      facts: [
        ['生命保険 seimei hoken', 'Life insurance: death, survival, savings and annuities'],
        ['損害保険 songai hoken', 'Non-life (property and casualty) insurance: motor, fire, liability, marine'],
        ['第三分野 daisan bunya', 'Third sector: medical, cancer, nursing care; sold by both kinds of insurer in Japan'],
        ['Indemnity', 'Paying the actual loss so the insured is no better off than before'],
        ['Deductible', 'The amount the customer pays before the insurer pays'],
        ['Limit', 'The most the insurer pays for one claim or one year']
      ],
      pitfalls: [
        'Assuming “life insurance” only means death cover: in Japan much of it is savings, annuity and medical products.',
        'Forgetting the deductible when explaining a claim payment to a customer.',
        'Treating the third sector as a minor niche: medical and cancer products are a major line for Japanese life insurers.'
      ],
      uses: [
        'Systems differ: life policy systems track decades of values; non-life systems handle yearly renewals and many claims.',
        'Product and pricing teams design the deductible and limit to balance premium and protection.'
      ],
      interview: [
        { q: 'Why do life insurers care so much about interest rates?', a: 'They hold premiums for decades and often promise a guaranteed return, so falling rates can leave investment income below what was promised.' },
        { q: 'A ¥400,000 repair with a ¥50,000 deductible and a ¥10,000,000 limit: what is paid?', a: '¥350,000: the loss minus the deductible, which is below the limit.' }
      ]
    },
    'insurer-value-chain': {
      facts: [
        ['Value chain', 'Product → distribution → underwriting → policy admin → claims; with reinsurance and investment behind'],
        ['Float', 'Premiums held before claims are paid; invested for policyholders’ future claims'],
        ['Underwriting result', 'Earned premiums − incurred claims − expenses'],
        ['Combined ratio', '(Claims + expenses) ÷ premiums; below 100% means an underwriting profit'],
        ['Commission', 'What an agent or broker earns for selling a policy']
      ],
      pitfalls: [
        'Cash-flow underwriting: selling under-priced cover and hoping investment income fills the gap.',
        'Seeing claims only as a cost: a fair, fast claim is what keeps customers renewing.',
        'Mixing written and earned premium when you compute results (the intermediate level explains the difference).'
      ],
      uses: [
        'IT and data projects are usually framed by one step of the value chain: a new sales portal, a claims system, an underwriting engine.',
        'Japanese life insurers suffered when interest rates fell far below the returns they had guaranteed (逆ざや gyakuzaya, negative spread), and several failed around 1997–2001.'
      ],
      interview: [
        { q: 'Name the two ways an insurer makes money.', a: 'The underwriting result (premiums minus claims and expenses) and investment income on the float.' },
        { q: 'Premiums 100, claims 80, expenses 30, investment income 4: what is the profit?', a: 'Underwriting result −10, plus 4 investment income = −6. The combined ratio is 110%.' }
      ]
    }
  });
})();

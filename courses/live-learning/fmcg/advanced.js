/* Consumer Goods & FMCG track: Advanced lessons (level 'adv'): labels, claims and recalls in Japan; rising
 * costs and price increases; AI demand sensing and its limits. Uses the kit window.TFMCG from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tfmcg- (CSS: core.css + advanced.css).
 * Rules are described in general terms for learning, not as legal advice.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFMCG;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];
  var sider = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Labels, claims and recalls ======================= */
  (function () {
    var st = K.stage('tfmcg-a1-');
    var I = st.I, side = sider(st);
    var nt = K.notes('labels-recalls', [
      ['h1', '# Labels, Claims and Recalls'],
      ['law', 'Food Labeling Act: what every pack must show'],
      ['allergen', '- Allergens: 8 ingredients must be named'],
      ['claim', 'Misleading Representations Act: no false claims'],
      ['stealth', '- Paid posts must say they are ads (since Oct 2023)'],
      ['', ''],
      ['h2', '# A label error on lot L-0412'],
      ['find', 'New seasoning contains milk; old label film used'],
      ['trace', 'Trace the lot: factory → DCs → stores → shoppers'],
      ['stop', 'Block stock, pull shelves, tell shoppers'],
      ['report', '- Food recalls must be reported (since June 2021)'],
      ['', ''],
      ['h3', '# Why lot codes matter'],
      ['scope', 'Recall one lot, not a whole month of production'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'The label is part of the product']
    ]);
    var at = nt.at;
    var ALLERGENS = ['Shrimp', 'Crab', 'Walnut', 'Wheat', 'Buckwheat', 'Egg', 'Milk', 'Peanut'];
    /* lot L-0412, cases: where they were when the error was found */
    var LOT = [['Factory store', 1500, 'purple'], ['Distribution centres', 1600, 'blue'], ['Store shelves', 1300, 'green'], ['Already sold', 1600, 'red']];
    var MADE = sum(LOT.map(function (l) { return l[1]; }));
    var BACK = LOT[0][1] + LOT[1][1] + LOT[2][1];
    var MONTH = 40000;
    if (ALLERGENS.length !== 8 || MADE !== 6000 || BACK !== 4400 || Math.round(BACK / MADE * 1000) !== 733 || MONTH / MADE < 6) throw new Error('labels-recalls: data');
    var PACK = [['Name', 'Potato snack · Karin Chips'], ['Ingredients', 'potatoes, vegetable oil, seasoning…'], ['Allergens', 'wheat'], ['Best before', '2027.03'], ['Net weight', '60 g'], ['Nutrition', 'energy, protein, fat, carbs, salt'], ['Maker', 'Hoshino Brands (fictional)']];
    var chips = range(8).map(function (k) { return 'g' + k; }).join(' ');
    var claims = 'c0 c1 c2';
    var flow = range(4).map(function (k) { return 'f' + k + ' v' + k; }).join(' ') + ' fa0 fa1 fa2';
    var wires = st.W('fa0', 'M 140 190 L 158 190', { cls: 'tfmcg-wire tfmcg-hot' }) + st.W('fa1', 'M 278 190 L 296 190', { cls: 'tfmcg-wire tfmcg-hot' }) + st.W('fa2', 'M 416 190 L 434 190', { cls: 'tfmcg-wire tfmcg-hot' });
    var packHtml = function (fix) {
      return hd('Back of pack') + PACK.map(function (p) {
        var v = p[0] === 'Allergens' ? (fix ? 'wheat, <b class="tfmcg-ok">milk</b>' : 'wheat <b class="tfmcg-ng">(milk missing)</b>') : p[1];
        return row(p[0], v);
      }).join('');
    };
    S.push({
      level: 'adv', id: 'labels-recalls', title: 'Labels, Claims and Recalls', pillar: 'Regulation', file: 'labels-recalls.md',
      tag: 'In Japan a pack must tell the truth in a fixed format, and a <b>label error</b> is handled like a product defect.',
      code: nt.code,
      html:
        LL.svg(wires) +
        I('pack', 20, 40, '', { w: 300, cls: 'card gray tfmcg-card tfmcg-pack' }) +
        ALLERGENS.map(function (g, k) { return I('g' + k, 340 + (k % 2) * 108, 44 + Math.floor(k / 2) * 44, g, { w: 100, cls: 'tfmcg-tag ' + (g === 'Milk' ? 'red' : 'amber') }); }).join('') +
        I('c0', 340, 40, hd('“No.1 snack in Japan”') + li('Needs data: which survey, which year, which market.'), { w: 210, cls: 'card amber tfmcg-card' }) +
        I('c1', 340, 150, hd('Influencer post') + li('Paid by the brand? It must say it is an ad.'), { w: 210, cls: 'card amber tfmcg-card' }) +
        I('c2', 340, 260, hd('Health claim') + li('Needs evidence; some types need notice before sale.'), { w: 210, cls: 'card amber tfmcg-card' }) +
        I('alert', 340, 290, '', { w: 210, cls: 'card red tfmcg-card' }) +
        LOT.map(function (l, k) {
          return I('f' + k, 20 + k * 138, 160, K.node(l[0], 'lot L-0412'), { w: 120, h: 60, cls: 'tfmcg-node ' + l[2] }) +
            I('v' + k, 20 + k * 138, 230, K.tile('cases', K.n(l[1])), { w: 120, cls: 'tfmcg-tile ' + l[2] });
        }).join('') +
        I('lotcap', 20, 128, 'Lot L-0412: ' + K.n(MADE) + ' cases made', { w: 530, cls: 'tfmcg-cap' }) +
        I('sc0', 40, 300, '', { w: Math.round(480 * MADE / MONTH), h: 30, cls: 'tfmcg-seg red' }) +
        I('sl0', 50 + Math.round(480 * MADE / MONTH), 306, 'With lot codes: ' + K.n(MADE) + ' cases', { w: 380, cls: 'tfmcg-cap' }) +
        I('sc1', 40, 340, '<b>Without lot codes: ' + K.n(MONTH) + ' cases</b>', { w: 480, h: 30, cls: 'tfmcg-seg gray' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>The label is part of the product</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'law'), say: 'Japan’s <b>Food Labeling Act</b> sets what a pre-packed food must show: name, ingredients, allergens, date, weight, nutrition and who is responsible.', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, 'Food Labeling Act', ['One law for food labels since 2015.', 'Best-before (賞味期限) or use-by (消費期限).']);
          st.paint(a, 'pack side');
        }, wait: 4000 },
        { line: at('allergen'), say: 'Eight allergens must always be named when used: shrimp, crab, walnut, wheat, buckwheat, egg, <b>milk</b> and peanut. Others are recommended.', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, 'Allergens', ['Walnut became mandatory most recently.', 'Even small amounts in a seasoning count.']);
          st.paint(a, 'pack ' + chips + ' side');
        }, wait: 4200 },
        { line: at('claim', 'stealth'), say: 'Claims on packs and ads fall under the <b>Act against Misleading Representations</b> (景品表示法): no claim may make a product look better than it is.', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, 'Claims', ['“Best”, “No.1”, “only”: keep the proof.', 'Undisclosed paid posts count as misleading since October 2023.']);
          st.paint(a, 'pack ' + claims + ' side');
        }, wait: 4200 },
        { line: at('h2', 'find'), say: 'A customer calls: her child reacted to Karin Chips. A new seasoning with <b>milk</b> went into lot L-0412, but the line still used the <b>old label film</b>.', run: function (a) {
          st.text(a, 'pack', packHtml(false));
          st.text(a, 'alert', hd('Customer call, 09:10') + li('Reaction after eating. Pack lists no milk.'));
          side(a, 'First hour', ['Confirm the recipe and the film used.', 'Stop shipping the lot at once.']);
          st.paint(a, 'pack alert side');
          a.flash(st.id('alert'));
        }, wait: 4200 },
        { line: at('trace'), say: 'Traceability shows where all <b>' + K.n(MADE) + ' cases</b> of the lot are now, from the factory to shoppers’ homes.', run: function (a) {
          side(a, 'Trace the lot', ['ERP: shipments by lot.', 'Wholesalers and DCs: stock by lot.', 'Retail POS: what has sold.']);
          st.tone(a, 'v0 v1 v2 v3', ''); LOT.forEach(function (l, k) { st.tone(a, 'v' + k, l[2]); });
          st.paint(a, 'lotcap ' + flow + ' side');
        }, wait: 4000 },
        { line: at('stop'), say: 'Stock in the factory and DCs is blocked, and stores pull it from the shelves: <b>' + K.n(BACK) + ' cases</b> (' + pct(BACK / MADE, 1) + ') never reach a shopper.', run: function (a) {
          side(a, 'Stop the flow', [row('Blocked or pulled', K.n(BACK)) + row('Already sold', K.n(LOT[3][1]), 'tfmcg-sum'), 'Hours matter: stores sell all day.']);
          st.tone(a, 'v0 v1 v2', 'green'); st.tone(a, 'v3', 'red');
          st.paint(a, 'lotcap ' + flow + ' side');
          a.flash(st.ids('v0 v1 v2'));
        }, wait: 4200 },
        { line: at('report'), say: 'For the <b>' + K.n(LOT[3][1]) + ' cases</b> already sold, Hoshino publishes a notice, offers refunds and <b>reports the recall</b> to the authorities.', run: function (a) {
          side(a, 'Tell people', ['Public notice: product, lot, date, risk.', 'Refund and contact line.', 'Recall report: required since June 2021.']);
          st.tone(a, 'v0 v1 v2', 'green'); st.tone(a, 'v3', 'red');
          st.paint(a, 'lotcap ' + flow + ' side');
          a.flash(st.id('v3'));
        }, wait: 4200 },
        { line: at('h3', 'scope'), say: 'Because every case carries a <b>lot code</b>, only ' + K.n(MADE) + ' cases are recalled. Without it, the whole month, <b>' + K.n(MONTH) + ' cases</b>, would have to go.', run: function (a) {
          side(a, 'Scope', [row('With lot codes', K.n(MADE)) + row('Without', K.n(MONTH), 'tfmcg-sum'), 'Lot codes on cases, pallets and invoices.']);
          st.tone(a, 'v0 v1 v2', 'green'); st.tone(a, 'v3', 'red');
          st.paint(a, 'lotcap ' + flow + ' sc0 sc1 sl0 side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: 'A wrong label is a <b>product defect</b>. Check labels at every recipe change, and keep lot codes so a mistake stays small.', run: function (a) {
          st.text(a, 'pack', packHtml(true));
          side(a, 'Takeaway', ['Recipe change → label check.', 'Keep proof for every claim.', 'Lot codes keep recalls small.']);
          st.paint(a, 'pack ' + claims + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'labels-recalls': {
        facts: [['Food Labeling Act (食品表示法)', 'Japan’s law on food labels, in force since 2015; detailed rules sit in the Food Labeling Standards.'],
          ['Specified allergens (特定原材料)', 'Eight ingredients that must be labelled: shrimp, crab, walnut, wheat, buckwheat, egg, milk and peanut. More are recommended.'],
          ['Act against Unjustifiable Premiums and Misleading Representations (景品表示法)', 'Bans claims that make goods look better or cheaper than they are; covers stealth marketing since October 2023.'],
          ['Best-before vs use-by', '賞味期限: tastes best until; 消費期限: safe to eat until (for foods that spoil fast).'],
          ['Lot code', 'A code tying each case to a production run, so a problem can be traced and recalled narrowly.']],
        pitfalls: ['Changing a recipe or supplier without re-checking the label.',
          'Printing claims such as “No.1” without keeping the data behind them.',
          'Paying influencers without clear ad labelling.',
          'Lot codes that stop at the factory gate, so DCs and stores cannot find the stock.'],
        uses: ['Label sign-off workflow in product development.', 'Mock recall drills with wholesalers and retailers.',
          'Reviewing marketing copy before launch.'],
        interview: [{ q: 'A label is missing an allergen on one production lot. What are your first steps?',
          a: 'Stop shipping that lot, confirm the facts (recipe, film, lot range), trace where every case is, block stock in factories and DCs, ask retailers to pull it from shelves, publish a notice with refunds for what was sold, report the recall to the authorities, and fix the cause in the label-change process.' }]
      }
    });
  })();

  /* ======================= 2. Rising costs and price increases ======================= */
  (function () {
    var st = K.stage('tfmcg-a2-');
    var I = st.I, side = sider(st);
    var nt = K.notes('cost-inflation', [
      ['h1', '# Rising Costs and Price Increases'],
      ['cost', 'Cost of one bag: ingredients, pack, factory, freight'],
      ['rise', 'Potatoes, oil, film, energy and freight all go up'],
      ['sq', 'Same price → less profit per bag'],
      ['', ''],
      ['h2', '# Options, per 100 bags'],
      ['opA', 'A. Do nothing: keep the price, lose margin'],
      ['opB', 'B. Raise the list price, lose some volume'],
      ['opC', 'C. Smaller pack, same price: say so clearly'],
      ['more', '- Also: hedge, cut waste, sell a richer mix'],
      ['', ''],
      ['h3', '# With the retailer'],
      ['buyer', 'Evidence, notice, timing; the shelf price is theirs'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Price with evidence, early and honestly']
    ]);
    var at = nt.at;
    /* cost of one bag (¥): [part, before, increase, tone] */
    var C = [['Ingredients', 35, 6, 'amber'], ['Packaging', 15, 3, 'blue'], ['Factory & energy', 15, 2, 'purple'], ['Freight', 10, 1, 'gray']];
    var PRICE = 130;
    var BEFORE = sum(C.map(function (c) { return c[1]; })), UP = sum(C.map(function (c) { return c[2]; })), AFTER = BEFORE + UP;
    var P0 = PRICE - BEFORE, P1 = PRICE - AFTER;
    var M0 = P0 / PRICE, M1 = P1 / PRICE;
    var POOL0 = 100 * P0, POOLA = 100 * P1;
    var PB = 142, VB = 94, POOLB = VB * (PB - AFTER);
    var CC = AFTER - 6, VC = 98, POOLC = VC * (PRICE - CC);
    var KEEP = Math.ceil(AFTER / (1 - M0));
    if (BEFORE !== 75 || AFTER !== 87 || P0 !== 55 || P1 !== 43 || POOL0 !== 5500 || POOLA !== 4300 || POOLB !== 5170 || POOLC !== 4802 || KEEP !== 151 || PB - PRICE !== UP) throw new Error('cost-inflation: data');
    var Y0 = 340, SC = 2, BW = 70, XB = 50, XA = 170;
    var seg = function (key, x, vals) {
      var y = Y0, out = '';
      C.forEach(function (c, k) {
        var h = vals[k] * SC; y -= h;
        out += I(key + k, x, y, '<b>' + vals[k] + '</b>', { w: BW, h: h, cls: 'tfmcg-seg ' + c[3] });
      });
      return out;
    };
    var bef = range(4).map(function (k) { return 'b' + k; }).join(' ') + ' bt';
    var aft = range(4).map(function (k) { return 'n' + k; }).join(' ') + ' nt';
    var chart = 'axis pline plab leg ' + bef;
    var opts = 'oA oB oC';
    var tone = function (a, best) { st.tone(a, opts, 'gray'); if (best) st.tone(a, best, 'green'); };
    S.push({
      level: 'adv', id: 'cost-inflation', title: 'Rising Costs and Price Increases', pillar: 'Pricing', file: 'cost-inflation.md',
      tag: 'When costs rise, a maker must choose between <b>margin, volume and trust</b>. Do the sums first.',
      code: nt.code,
      html:
        I('axis', 30, Y0, '', { w: 230, h: 2, cls: 'tfmcg-axis' }) +
        I('pline', 30, Y0 - PRICE * SC, '', { w: 230, h: 2, cls: 'tfmcg-grid tfmcg-pline' }) +
        I('plab', 30, Y0 - PRICE * SC - 22, 'List price ' + yen(PRICE), { w: 230, cls: 'tfmcg-cap' }) +
        seg('b', XB, C.map(function (c) { return c[1]; })) +
        seg('n', XA, C.map(function (c) { return c[1] + c[2]; })) +
        I('bt', XB - 10, Y0 + 6, 'Before<br><b>' + yen(BEFORE) + '</b>', { w: BW + 20, cls: 'tfmcg-xl' }) +
        I('nt', XA - 10, Y0 + 6, 'Now<br><b>' + yen(AFTER) + '</b>', { w: BW + 20, cls: 'tfmcg-xl' }) +
        I('leg', 30, 22, C.map(function (c) { return '<span style="color:var(--' + c[3] + ')">■</span> ' + c[0]; }).join(' &nbsp;'), { w: 530, cls: 'tfmcg-cap' }) +
        I('t0', 290, 70, '', { w: 120, cls: 'tfmcg-tile green' }) +
        I('t1', 430, 70, '', { w: 120, cls: 'tfmcg-tile red' }) +
        I('oA', 290, 70, '', { w: 260, cls: 'card gray tfmcg-card' }) +
        I('oB', 290, 170, '', { w: 260, cls: 'card gray tfmcg-card' }) +
        I('oC', 290, 270, '', { w: 260, cls: 'card gray tfmcg-card' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Price with evidence, early and honestly</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'cost'), say: 'One bag of Karin Chips cost Hoshino <b>' + yen(BEFORE) + '</b> to make and deliver. It sells to the trade at ' + yen(PRICE) + ', leaving ' + yen(P0) + '.', run: function (a) {
          side(a, 'Cost of one bag', C.map(function (c) { return c[0] + ': ' + yen(c[1]); }));
          st.paint(a, chart + ' side');
        }, wait: 3800 },
        { line: at('rise'), say: 'In one year every part rises: ingredients +' + yen(C[0][2]) + ', packaging +' + yen(C[1][2]) + ', energy +' + yen(C[2][2]) + ', freight +' + yen(C[3][2]) + '. The bag now costs <b>' + yen(AFTER) + '</b>.', run: function (a) {
          side(a, 'Why costs rise', ['Crop prices and cooking oil.', 'Film made from oil; a weak yen raises import costs.', 'Drivers’ hours are capped, so freight costs more.']);
          st.paint(a, chart + ' ' + aft + ' side');
        }, wait: 4200 },
        { line: at('sq'), say: 'At the same price, profit per bag falls from ' + yen(P0) + ' to <b>' + yen(P1) + '</b>: margin from ' + pct(M0, 1) + ' to ' + pct(M1, 1) + '.', run: function (a) {
          st.text(a, 't0', K.tile('Before', yen(P0), pct(M0, 1) + ' margin'));
          st.text(a, 't1', K.tile('Now', yen(P1), pct(M1, 1) + ' margin'));
          side(a, 'Margin squeeze', ['+' + yen(UP) + ' of cost comes straight off profit.', 'To keep a ' + pct(M0, 1) + ' margin the price would need to be ' + yen(KEEP) + '.']);
          st.paint(a, chart + ' ' + aft + ' t0 t1 side');
        }, wait: 4200 },
        { line: at('h2', 'opA'), say: 'Option A, do nothing: per 100 bags profit falls from ' + yen(POOL0) + ' to <b>' + yen(POOLA) + '</b>. Easy now, painful all year.', run: function (a) {
          st.text(a, 'oA', hd('A. Keep ' + yen(PRICE)) + row('Profit per 100 bags', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          tone(a, '');
          side(a, 'Do nothing', ['No talks with buyers.', 'Profit drops ' + pct(1 - POOLA / POOL0) + '.']);
          st.paint(a, chart + ' ' + aft + ' oA side');
        }, wait: 4000 },
        { line: at('opB'), say: 'Option B: list price <b>' + yen(PB) + '</b>. Hoshino expects to lose ' + (100 - VB) + '% of volume, yet profit is <b>' + yen(POOLB) + '</b>: the best of the three.', run: function (a) {
          st.text(a, 'oA', hd('A. Keep ' + yen(PRICE)) + row('Profit per 100 bags', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. List price ' + yen(PB)) + row('Profit per 100 bags', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          tone(a, 'oB');
          side(a, 'Raise the price', ['Volume loss is a guess: test it with past price moves.', 'Rivals may move too, or may not.']);
          st.paint(a, chart + ' ' + aft + ' oA oB side');
        }, wait: 4200 },
        { line: at('opC'), say: 'Option C: a 54 g bag instead of 60 g at the same price. Cost falls to ' + yen(CC) + ', profit <b>' + yen(POOLC) + '</b>, but shoppers notice and may stop trusting the brand.', run: function (a) {
          st.text(a, 'oA', hd('A. Keep ' + yen(PRICE)) + row('Profit per 100 bags', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. List price ' + yen(PB)) + row('Profit per 100 bags', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          st.text(a, 'oC', hd('C. 54 g at ' + yen(PRICE)) + row('Profit per 100 bags', VC + ' × ' + yen(PRICE - CC) + ' = ' + yen(POOLC)));
          tone(a, 'oB');
          side(a, 'Smaller pack', ['The weight on the pack must be right.', 'Hidden size cuts draw media criticism.', 'If you do it, say it openly.']);
          st.paint(a, chart + ' ' + aft + ' ' + opts + ' side');
        }, wait: 4400 },
        { line: at('more'), say: 'Other levers soften the blow: <b>hedge</b> oil and currency for some months, cut factory waste, and grow premium items with better margins.', run: function (a) {
          st.text(a, 'oA', hd('A. Keep ' + yen(PRICE)) + row('Profit per 100 bags', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. List price ' + yen(PB)) + row('Profit per 100 bags', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          st.text(a, 'oC', hd('C. 54 g at ' + yen(PRICE)) + row('Profit per 100 bags', VC + ' × ' + yen(PRICE - CC) + ' = ' + yen(POOLC)));
          tone(a, 'oB');
          side(a, 'Other levers', ['Hedging buys time, not a lower cost.', 'Thinner film, fewer changeovers.', 'Richer mix: more premium flavours.']);
          st.paint(a, chart + ' ' + aft + ' ' + opts + ' side');
        }, wait: 4000 },
        { line: at('h3', 'buyer'), say: 'With buyers: show the <b>cost evidence</b>, give notice months ahead, agree a start date. Hoshino may suggest a shelf price, but <b>the retailer sets it</b>.', run: function (a) {
          st.text(a, 'oA', hd('A. Keep ' + yen(PRICE)) + row('Profit per 100 bags', '100 × ' + yen(P1) + ' = ' + yen(POOLA)));
          st.text(a, 'oB', hd('B. List price ' + yen(PB)) + row('Profit per 100 bags', VB + ' × ' + yen(PB - AFTER) + ' = ' + yen(POOLB)));
          st.text(a, 'oC', hd('C. 54 g at ' + yen(PRICE)) + row('Profit per 100 bags', VC + ' × ' + yen(PRICE - CC) + ' = ' + yen(POOLC)));
          tone(a, 'oB');
          side(a, 'Talking to buyers', ['Forcing a resale price breaks Japan’s Antimonopoly Act.', 'Announce: “from shipments on 1 April”.', 'Bring a plan for the shelf too.']);
          st.paint(a, chart + ' ' + aft + ' ' + opts + ' side');
        }, wait: 4400 },
        { line: at('h4', 'take'), say: 'Rising costs are a <b>numbers decision</b> and a <b>trust decision</b>. Do the sums, move early, and be open with buyers and shoppers.', run: function (a) {
          side(a, 'Takeaway', ['Know cost per unit by part.', 'Compare options in profit, not sales.', 'Be honest about pack changes.']);
          st.paint(a, chart + ' ' + aft + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'cost-inflation': {
        facts: [['Cost of goods per unit', 'Ingredients, packaging, factory labour and energy, and often freight, for one unit.'],
          ['Price elasticity', 'How much volume changes when price changes; estimated from past price moves.'],
          ['Shrinkflation', 'Cutting pack size while keeping the price; legal if the weight is labelled correctly, but it can damage trust.'],
          ['Hedging', 'Contracts that fix the price of a material or currency for a period; it delays a cost rise rather than removing it.'],
          ['Resale price maintenance', 'A maker forcing retailers’ selling prices; generally prohibited under Japan’s Antimonopoly Act.']],
        pitfalls: ['Waiting too long, so a larger price jump is needed later.',
          'Comparing options on sales instead of profit.',
          'Assuming no volume loss, or guessing it without looking at past price moves.',
          'Cutting pack size quietly and being found out.'],
        uses: ['Annual pricing round with key accounts.', 'Board paper comparing price, pack and cost options.',
          'Explaining a cost rise to a buyer with clear evidence.'],
        interview: [{ q: 'Costs rose 16% per unit. Would you raise the price 16%?',
          a: 'Not automatically. Work out profit per unit by part, estimate volume loss for a few price points from past data, compare total profit for each option, and add other levers such as mix and efficiency. Then agree timing with retailers early, with evidence.' }]
      }
    });
  })();

  /* ======================= 3. AI demand sensing ======================= */
  (function () {
    var st = K.stage('tfmcg-a3-');
    var I = st.I, side = sider(st);
    var nt = K.notes('ai-demand', [
      ['h1', '# AI Demand Sensing and Its Limits'],
      ['act', 'Sora Green Tea: weekly sell-out, 8 weeks'],
      ['old', 'Old way: average of the last 4 weeks'],
      ['err', 'Error = Σ|forecast − actual| ÷ Σ actual'],
      ['', ''],
      ['h2', '# Add what drives demand'],
      ['drv', 'Temperature, promotions, holidays, POS trends'],
      ['ai', 'A machine-learning model learns their effect'],
      ['val', '- Smaller error → less safety stock, fewer stockouts'],
      ['', ''],
      ['h3', '# Limits'],
      ['lim', 'New items, one-off events, models that drift'],
      ['hum', 'Planners review exceptions; measure value added'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'AI forecasts well; people own the decision']
    ]);
    var at = nt.at;
    var A = [500, 520, 700, 560, 900, 600, 540, 760];
    var OLD = [520, 510, 510, 560, 570, 670, 690, 650];
    var AI = [530, 490, 620, 600, 790, 660, 500, 690];
    var TEMP = [22, 23, 30, 24, 31, 25, 23, 29];
    var SA = sum(A);
    var EO = sum(A.map(function (v, k) { return Math.abs(OLD[k] - v); }));
    var EA = sum(A.map(function (v, k) { return Math.abs(AI[k] - v); }));
    if (SA !== 5080 || EO !== 880 || EA !== 460 || Math.round(EO / SA * 1000) !== 173 || Math.round(EA / SA * 1000) !== 91) throw new Error('ai-demand: data');
    var Y0 = 300, X0 = 40, DX = 64, BW = 38;
    var yv = function (v) { return Y0 - (v - 200) * 0.22; };
    var wk = range(8);
    var bars = wk.map(function (k) { return 'b' + k + ' w' + k; }).join(' ');
    var olds = wk.map(function (k) { return 'o' + k; }).join(' ');
    var ais = wk.map(function (k) { return 'i' + k; }).join(' ');
    var temps = wk.map(function (k) { return 't' + k; }).join(' ') + ' tl';
    var frame = 'axis leg ' + bars;
    S.push({
      level: 'adv', id: 'ai-demand', title: 'AI Demand Sensing and Its Limits', pillar: 'AI', file: 'ai-demand.md',
      tag: 'Machine learning can halve forecast error when demand follows <b>weather and promotions</b>, but people still own the plan.',
      code: nt.code,
      html:
        I('axis', X0 - 8, Y0, '', { w: 8 * DX + 4, h: 2, cls: 'tfmcg-axis' }) +
        I('leg', X0 - 8, 22, '<span style="color:var(--blue)">■</span> Actual &nbsp; <span style="color:var(--muted)">●</span> Old forecast &nbsp; <span style="color:var(--purple)">●</span> AI forecast', { w: 520, cls: 'tfmcg-cap' }) +
        wk.map(function (k) {
          var x = X0 + k * DX, top = yv(A[k]);
          return I('b' + k, x, top, '<span class="tfmcg-bin tfmcg-low">' + A[k] + '</span>', { w: BW, h: Y0 - top, cls: 'tfmcg-col blue' }) +
            I('w' + k, x - 6, Y0 + 6, 'W' + (k + 1), { w: BW + 12, cls: 'tfmcg-tag gray' }) +
            I('o' + k, x + 3, yv(OLD[k]) - 7, '', { w: 14, h: 14, cls: 'tfmcg-dot gray' }) +
            I('i' + k, x + 21, yv(AI[k]) - 7, '', { w: 14, h: 14, cls: 'tfmcg-dot purple' }) +
            I('t' + k, x - 6, Y0 + 36, TEMP[k] + '°C', { w: BW + 12, cls: 'tfmcg-tag ' + (TEMP[k] >= 28 ? 'red' : 'gray') });
        }).join('') +
        I('tl', X0 - 8, Y0 + 66, 'Max temperature · W5 also has a promotion', { w: 520, cls: 'tfmcg-cap' }) +
        I('e0', 300, 40, '', { w: 120, cls: 'tfmcg-tile gray' }) +
        I('e1', 430, 40, '', { w: 120, cls: 'tfmcg-tile purple' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>AI forecasts well; people own the decision</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'act'), say: 'Weekly sell-out of <b>Sora Green Tea</b> in one region. Bottled tea jumps in hot weeks and in promotions.', run: function (a) {
          side(a, 'The data', ['POS sell-out shared by retailers.', 'Range: ' + Math.min.apply(null, A) + ' to ' + Math.max.apply(null, A) + ' cases a week.']);
          st.paint(a, frame + ' side');
        }, wait: 3600 },
        { line: at('old'), say: 'The old forecast is the <b>average of the last 4 weeks</b>. It is always late: it misses every spike and then overshoots.', run: function (a) {
          side(a, 'Moving average', ['Simple and stable.', 'Blind to what causes demand.']);
          st.paint(a, frame + ' ' + olds + ' side');
        }, wait: 3800 },
        { line: at('err'), say: 'Over 8 weeks the old forecast is off by <b>' + EO + ' cases</b> on ' + K.n(SA) + ' sold: an error of ' + pct(EO / SA, 1) + '.', run: function (a) {
          st.text(a, 'e0', K.tile('Old error', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          side(a, 'Weighted error', ['Big weeks count more.', 'W5 alone is off by ' + Math.abs(OLD[4] - A[4]) + '.']);
          st.paint(a, frame + ' ' + olds + ' e0 side');
        }, wait: 3800 },
        { line: at('h2', 'drv'), say: 'The spikes have causes: weeks over 28°C, and the <b>promotion in week 5</b>. These are known a few days ahead.', run: function (a) {
          st.text(a, 'e0', K.tile('Old error', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          side(a, 'Demand drivers', ['Weather forecast.', 'Promotion calendar from TPM.', 'Holidays such as Golden Week and Obon.', 'Latest daily POS.']);
          st.paint(a, frame + ' ' + olds + ' ' + temps + ' e0 side');
        }, wait: 4000 },
        { line: at('ai'), say: 'A <b>machine-learning model</b> trained on years of these drivers follows the spikes. Its error is <b>' + pct(EA / SA, 1) + '</b>, about half.', run: function (a) {
          st.text(a, 'e0', K.tile('Old error', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AI error', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, 'Demand sensing', ['Short-range forecast, updated daily.', 'Learns how much 1°C or a promotion adds.']);
          st.paint(a, frame + ' ' + olds + ' ' + ais + ' ' + temps + ' e0 e1 side');
          a.flash(st.id('e1'));
        }, wait: 4200 },
        { line: at('val'), say: 'Safety stock covers forecast error, so <b>a smaller error needs less stock</b> for the same service, with fewer empty shelves in hot weeks.', run: function (a) {
          st.text(a, 'e0', K.tile('Old error', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AI error', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, 'What it buys', ['Less stock and waste (tea has a best-before date).', 'Fewer lost sales on hot days.', 'Better truck and factory plans.']);
          st.paint(a, frame + ' ' + olds + ' ' + ais + ' ' + temps + ' e0 e1 side');
        }, wait: 4000 },
        { line: at('h3', 'lim'), say: 'Limits: a <b>new product</b> has no history, a <b>one-off event</b> (a TV mention, a typhoon) is not in the data, and models <b>drift</b> as habits change.', run: function (a) {
          st.text(a, 'e0', K.tile('Old error', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AI error', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, 'Where it fails', ['New items: use similar products.', 'Events: planners add them.', 'Drift: re-check error every month.']);
          st.paint(a, frame + ' ' + ais + ' e0 e1 side');
        }, wait: 4200 },
        { line: at('hum'), say: 'Planners review only the <b>exceptions</b>, log every override, and check whether their changes added value (<b>FVA</b>).', run: function (a) {
          st.text(a, 'e0', K.tile('Old error', pct(EO / SA, 1), EO + ' ÷ ' + K.n(SA)));
          st.text(a, 'e1', K.tile('AI error', pct(EA / SA, 1), EA + ' ÷ ' + K.n(SA)));
          side(a, 'People in the loop', ['Exceptions: big gaps vs plan.', 'Overrides need a reason.', 'Keep a simple model as a fallback.']);
          st.paint(a, frame + ' ' + ais + ' e0 e1 side');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: 'Use AI where demand has <b>causes you can measure</b>. Keep people for the judgement calls, and keep measuring the error.', run: function (a) {
          side(a, 'Takeaway', ['Drivers beat averages.', 'Measure error before and after.', 'People own the final plan.']);
          st.paint(a, frame + ' ' + ais + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ai-demand': {
        facts: [['Demand sensing', 'Short-range forecasting that uses the latest POS, weather and promotion data, updated often.'],
          ['Demand driver', 'A known cause of demand change: temperature, price, promotion, holiday, display.'],
          ['Weighted error (WAPE)', 'Σ|forecast − actual| ÷ Σ actual; big periods count more.'],
          ['Model drift', 'A model gets worse over time as shopper habits or the market change.'],
          ['Forecast value added (FVA)', 'Whether a step in the process (a person or a model) made the forecast better than the step before.']],
        pitfalls: ['Judging a model on one good month instead of a long test period.',
          'Feeding it sell-in, which includes retailer forward buying, instead of sell-out.',
          'Letting planners override everything, so the model adds no value.',
          'No fallback when the data feed breaks.'],
        uses: ['Daily replenishment of fast-moving drinks and snacks.', 'Planning extra production before a heat wave.',
          'Finding which promotions really lift sales.'],
        interview: [{ q: 'A vendor promises 50% lower forecast error with AI. How would you check?',
          a: 'Run a back-test on our own history with a fair baseline, measure weighted error and bias by product group over many weeks, check new products and promotion weeks separately, and run a pilot in parallel with the current process before switching.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
